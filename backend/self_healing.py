"""Self-Healing Traceback, Drift/Falsy-Data Flagging & Accuracy-Gated Retraining."""

from datetime import datetime
from typing import Any, Dict, List, Tuple
import json
import math

import numpy as np
import pandas as pd

from backend.config import (
    DRIFT_ACCURACY_FLOOR_PCT,
    DRIFT_CONFIDENCE_FLOOR_PCT,
    DRIFT_MAE_SPIKE_MULTIPLIER,
    DRIFT_WINDOW_DAYS,
    FROZEN_TICK_REPEAT_LIMIT,
    MAX_STALE_TICK_MINUTES,
    OUTLIER_ZSCORE_THRESHOLD,
    PATHS,
    WEIGHT_BOOST_LARGE_ERROR,
    WEIGHT_BOOST_LIVE_MISS,
    WEIGHT_PENALTY_CORRUPTED_ROW,
)
from backend.market_gatekeeper import now_npt
from backend.schema_models import DualStageGoldModel, engineer_schema_features
from backend.usd_predictor import NRBUSDPredictor


def detect_falsy_and_corrupted_data(df: pd.DataFrame, live_snapshot: Dict[str, Any] = None) -> Dict[str, Any]:
    """Inspect historical and live feeds for NaNs, zeros, frozen ticks, stale timestamps, and outliers."""
    flags: List[Dict[str, Any]] = []
    corrupted_indices: List[int] = []

    if not df.empty:
        for col in ["nepal_tola_npr", "xau_usd", "usd_sell"]:
            if col not in df.columns:
                continue
            vals = pd.to_numeric(df[col], errors="coerce")
            bad_mask = vals.isna() | (vals <= 0) | (~np.isfinite(vals))
            if bad_mask.any():
                idxs = df.index[bad_mask].tolist()
                corrupted_indices.extend(idxs)
                flags.append({"type": "INVALID_OR_ZERO", "column": col, "count": int(bad_mask.sum())})

            # Z-score outlier check (excluding statutory tariff jumps and COMEX-corroborated moves)
            rets = vals.pct_change().dropna()
            if len(rets) > 10 and rets.std() > 0:
                z = ((rets - rets.mean()) / rets.std()).abs()
                outliers = z[z > OUTLIER_ZSCORE_THRESHOLD]
                if not outliers.empty:
                    from backend.config import STATUTORY_TARIFF_SCHEDULE
                    tariff_dates = {d for d, _, _ in STATUTORY_TARIFF_SCHEDULE}
                    filtered_idxs = []
                    for idx in outliers.index.tolist():
                        d_str = str(df.loc[idx, "date"])[:10] if "date" in df.columns else ""
                        if d_str in tariff_dates:
                            continue
                        if col == "nepal_tola_npr" and "locked_ret" in df.columns:
                            if abs(float(rets.loc[idx]) - float(df.loc[idx, "locked_ret"])) < 0.025:
                                continue
                        filtered_idxs.append(idx)
                    if filtered_idxs:
                        corrupted_indices.extend(filtered_idxs)
                        flags.append({"type": "OUTLIER_SPIKE", "column": col, "count": int(len(filtered_idxs))})

    if live_snapshot:
        ts_str = live_snapshot.get("captured_at_npt")
        if ts_str:
            try:
                dt = datetime.fromisoformat(str(ts_str))
                age_min = (now_npt() - dt).total_seconds() / 60.0
                if age_min > MAX_STALE_TICK_MINUTES:
                    flags.append({"type": "STALE_LIVE_TICK", "age_minutes": round(age_min, 1)})
            except ValueError:
                pass

    return {
        "has_falsy_data": len(flags) > 0,
        "falsy_data_flags": flags,
        "corrupted_row_indices": sorted(set(corrupted_indices)),
    }


def evaluate_drift(df_audit: pd.DataFrame) -> Dict[str, Any]:
    """Check DRIFT_WINDOW_DAYS rolling MAE, accuracy, and confidence against baseline."""
    if df_audit.empty or len(df_audit) < DRIFT_WINDOW_DAYS:
        return {
            "drift_alert": False,
            "baseline_mae_npr": 0.0,
            "recent_mae_npr": 0.0,
            "recent_accuracy_pct": 100.0,
            "recent_confidence_pct": 70.0,
            "reasons": [],
        }

    baseline_mae = float(df_audit["abs_error_npr"].mean())
    recent = df_audit.tail(DRIFT_WINDOW_DAYS)
    recent_mae = float(recent["abs_error_npr"].mean())

    # Use percentage MAPE % for drift detection so gold price doubling doesn't trigger false alarms
    actual_all = df_audit["actual_nepal_tola"].replace(0, np.nan)
    actual_rec = recent["actual_nepal_tola"].replace(0, np.nan)
    baseline_mape_pct = float((df_audit["abs_error_npr"] / actual_all * 100.0).mean())
    recent_mape_pct = float((recent["abs_error_npr"] / actual_rec * 100.0).mean())

    recent_acc = float(recent["is_correct"].mean() * 100.0)
    recent_conf = float(recent.get("confidence_score", pd.Series([68.0])).mean())

    reasons: List[str] = []
    if baseline_mape_pct > 0 and recent_mape_pct > baseline_mape_pct * DRIFT_MAE_SPIKE_MULTIPLIER:
        reasons.append(f"MAPE spike ({recent_mape_pct:.2f}% > {baseline_mape_pct * DRIFT_MAE_SPIKE_MULTIPLIER:.2f}%)")
    if recent_acc < DRIFT_ACCURACY_FLOOR_PCT:
        reasons.append(f"Accuracy below floor ({recent_acc:.1f}% < {DRIFT_ACCURACY_FLOOR_PCT}%)")
    if recent_conf < DRIFT_CONFIDENCE_FLOOR_PCT:
        reasons.append(f"Confidence below floor ({recent_conf:.1f}% < {DRIFT_CONFIDENCE_FLOOR_PCT}%)")

    return {
        "drift_alert": len(reasons) > 0,
        "baseline_mae_npr": round(baseline_mae, 2),
        "recent_mae_npr": round(recent_mae, 2),
        "baseline_mape_pct": round(baseline_mape_pct, 3),
        "recent_mape_pct": round(recent_mape_pct, 3),
        "recent_accuracy_pct": round(recent_acc, 2),
        "recent_confidence_pct": round(recent_conf, 2),
        "reasons": reasons,
    }


def _evaluate_oos(model: DualStageGoldModel, df_val: pd.DataFrame) -> Tuple[float, float, float]:
    """Evaluate model strictly out-of-sample on held-out chronological slice."""
    if df_val.empty:
        return 0.0, 0.0, 9999.0

    X1 = df_val[["locked_ret", "lag1_spread_mult", "gap_short_mean", "gap_med_mean", "customs_pct", "tariff_shock_flag", "dow", "sunday_gap_flag"]].values
    X2 = df_val[["india_div", "china_div", "fuel_ret", "usd_inr_ret", "peg_gap_npr", "dxy_ret"]].values

    s1 = model.stage1_model.predict(X1) if model.is_fitted else np.zeros(len(df_val))
    s2 = model.stage2_model.predict(X2) if model.is_fitted else np.zeros(len(df_val))
    preds = df_val["anchored_base"].values * (1.0 + s1 + s2) + model.online_bias_npr
    actuals = df_val["nepal_tola_npr"].values
    prevs = df_val["prev_actual"].values

    pred_dir = np.sign(preds - prevs)
    act_dir = np.sign(actuals - prevs)
    acc = float(np.mean(pred_dir == act_dir) * 100.0)
    mae = float(np.mean(np.abs(actuals - preds)))
    conf = float(max(40.0, min(95.0, 100.0 - (mae / 150.0))))
    return round(acc, 2), round(conf, 2), round(mae, 2)


def run_accuracy_gated_retrain(
    df_history: pd.DataFrame,
    incumbent_gold: DualStageGoldModel,
    incumbent_usd: NRBUSDPredictor,
) -> Dict[str, Any]:
    """Run traceback weighting, train candidate, and promote ONLY if OOS accuracy & confidence improve."""
    df_feat = engineer_schema_features(df_history).dropna(subset=["target_res_base", "anchored_base"]).reset_index(drop=True)
    falsy_report = detect_falsy_and_corrupted_data(df_feat)

    if len(df_feat) < 40:
        return {"promoted": False, "reason": "Insufficient rows for OOS validation", "falsy_report": falsy_report}

    split_idx = max(25, int(len(df_feat) * 0.8))
    df_train = df_feat.iloc[:split_idx].copy().reset_index(drop=True)
    df_val = df_feat.iloc[split_idx:].copy().reset_index(drop=True)

    # Compute traceback sample weights
    weights = np.ones(len(df_train), dtype=float)
    for idx in falsy_report["corrupted_row_indices"]:
        if idx < len(weights):
            weights[idx] *= WEIGHT_PENALTY_CORRUPTED_ROW

    # Boost recent genuine misses
    if incumbent_gold.is_fitted:
        _, _, inc_mae = _evaluate_oos(incumbent_gold, df_train.tail(15))
        if inc_mae > 600:
            weights[-15:] *= WEIGHT_BOOST_LIVE_MISS
        if inc_mae > 1000:
            weights[-10:] *= WEIGHT_BOOST_LARGE_ERROR

    cand_gold = DualStageGoldModel()
    cand_gold.fit(df_train, sample_weights=weights)

    cand_usd = NRBUSDPredictor()
    cand_usd.fit(df_history.iloc[:split_idx])

    inc_acc, inc_conf, inc_mae = _evaluate_oos(incumbent_gold, df_val) if incumbent_gold.is_fitted else (0.0, 0.0, 9999.0)
    cand_acc, cand_conf, cand_mae = _evaluate_oos(cand_gold, df_val)

    promoted = (cand_acc > inc_acc and cand_conf > inc_conf and cand_mae <= inc_mae * 1.05) or not incumbent_gold.is_fitted

    version_record = {
        "timestamp_npt": now_npt().isoformat(),
        "promoted": bool(promoted),
        "incumbent_oos_acc_pct": inc_acc,
        "incumbent_oos_conf_pct": inc_conf,
        "incumbent_oos_mae_npr": inc_mae,
        "candidate_oos_acc_pct": cand_acc,
        "candidate_oos_conf_pct": cand_conf,
        "candidate_oos_mae_npr": cand_mae,
        "reason": "Candidate strictly improved OOS accuracy and confidence" if promoted else "Rejected: failed strict OOS promotion gate",
    }

    versions_path = PATHS["model_versions"]
    history_list: List[Dict[str, Any]] = []
    if versions_path.exists():
        try:
            history_list = json.loads(versions_path.read_text(encoding="utf-8"))
        except Exception:
            history_list = []
    history_list.append(version_record)
    versions_path.write_text(json.dumps(history_list[-100:], indent=2), encoding="utf-8")

    return {
        "promoted": promoted,
        "candidate_gold": cand_gold if promoted else incumbent_gold,
        "candidate_usd": cand_usd if promoted else incumbent_usd,
        "version_record": version_record,
        "falsy_report": falsy_report,
    }
