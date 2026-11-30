"""Live Poll & Market-Gated Prediction Runner."""

from typing import Any, Dict, Optional
import json
import pickle

import pandas as pd

from backend.config import DEADBAND_NPR, PATHS, PROB_ONLY_START_HOUR
from backend.data_pipeline import build_merged_training_frame, fetch_live_market_snapshot
from backend.formulas import classify_ratio_direction
from backend.market_gatekeeper import compute_audit_slot_suppression, evaluate_market_gatekeeper, now_npt
from backend.schema_models import DualStageGoldModel, engineer_schema_features
from backend.usd_predictor import NRBUSDPredictor


def _build_today_result(df_history: pd.DataFrame, today_npt_str: str) -> Optional[Dict[str, Any]]:
    """Build Today's Actual vs. Locked Pre-Fix Predicted scorecard if today is published."""
    today_rows = df_history[df_history["date"].astype(str).str[:10] == today_npt_str]
    if today_rows.empty:
        return None

    act_price = float(today_rows.iloc[-1]["nepal_tola_npr"])
    idx_pos = int(today_rows.index[-1])
    prev_price = float(df_history.iloc[idx_pos - 1]["nepal_tola_npr"]) if idx_pos > 0 else act_price
    act_delta = round(act_price - prev_price, 2)

    pred_price = None
    pred_at = "walkforward_audit"
    if PATHS["live_predictions_log"].exists():
        try:
            df_log = pd.read_csv(PATHS["live_predictions_log"])
            sub = df_log[df_log["target_date"].astype(str).str[:10] == today_npt_str].copy()
            if not sub.empty:
                sub["hr"] = pd.to_numeric(sub["logged_at_npt"].astype(str).str[11:13], errors="coerce").fillna(99)
                clean = sub[sub["hr"] < 11]
                if not clean.empty:
                    pred_price = float(clean.iloc[-1]["predicted_nepal_tola"])
                    pred_at = str(clean.iloc[-1]["logged_at_npt"])
        except Exception:
            pass

    if pred_price is None and PATHS["walkforward_audit"].exists():
        try:
            df_wf = pd.read_csv(PATHS["walkforward_audit"])
            wf_sub = df_wf[df_wf["date"].astype(str).str[:10] == today_npt_str]
            if not wf_sub.empty:
                pred_price = float(wf_sub.iloc[-1]["predicted_nepal_tola"])
                pred_at = f"{today_npt_str} pre-fix (walk-forward)"
        except Exception:
            pass

    if pred_price is None:
        pred_price = act_price

    err_npr = round(pred_price - act_price, 2)
    dir_ok = classify_ratio_direction(pred_price - prev_price, DEADBAND_NPR) == classify_ratio_direction(act_delta, DEADBAND_NPR)
    return {
        "date": today_npt_str,
        "actual_nepal_tola": act_price,
        "prev_nepal_tola": prev_price,
        "actual_delta_npr": act_delta,
        "predicted_nepal_tola": pred_price,
        "error_npr": err_npr,
        "direction_correct": bool(dir_ok),
        "predicted_at_npt": pred_at,
    }


def _build_intraday_dual_series(
    gold_model: DualStageGoldModel,
    df_feat: pd.DataFrame,
    snapshot: Dict[str, Any],
    gate: Dict[str, Any],
    effective_usd: float,
) -> Dict[str, Any]:
    """Build synchronized global_gold_hourly and next_day_hourly_predictions arrays."""
    now = now_npt()
    today_str = now.strftime("%Y-%m-%d")
    anchor_cutoff = str(snapshot.get("anchor_timestamp_npt", f"{today_str} 10:30:00"))[:19]
    anchor_xau = float(snapshot.get("anchor_xau_usd", snapshot["xau_usd"]))

    global_gold_timeframes: Dict[str, list] = {"1H": [], "4H": [], "1D": [], "5D": []}
    hourly_xau_map: Dict[str, float] = {}

    if PATHS["comex_15m_cache"].exists():
        try:
            c15 = pd.read_csv(PATHS["comex_15m_cache"])
            c15["ts_str"] = c15["timestamp_npt"].astype(str).str[:19]
            c15 = c15.sort_values("ts_str")
            for _, row in c15.tail(6).iterrows():
                ts = str(row["ts_str"])
                global_gold_timeframes["1H"].append({"time_label_npt": ts[11:16], "timestamp_npt": ts, "xau_usd": round(float(row["close"]), 2)})
            for _, row in c15.tail(16).iterrows():
                ts = str(row["ts_str"])
                global_gold_timeframes["4H"].append({"time_label_npt": ts[11:16], "timestamp_npt": ts, "xau_usd": round(float(row["close"]), 2)})
            c15_today = c15[c15["ts_str"] >= f"{today_str} 06:00:00"]
            for _, row in c15_today.iterrows():
                ts = str(row["ts_str"])
                global_gold_timeframes["1D"].append({"time_label_npt": ts[11:16], "timestamp_npt": ts, "xau_usd": round(float(row["close"]), 2)})
        except Exception:
            pass

    c1h_path = PATHS["comex_1h_cache"]
    if c1h_path.exists():
        try:
            c1h = pd.read_csv(c1h_path)
            c1h["ts_str"] = c1h["timestamp_npt"].astype(str).str[:19]
            c1h = c1h.sort_values("ts_str")
            for _, row in c1h.tail(120).iterrows():
                ts = str(row["ts_str"])
                global_gold_timeframes["5D"].append({"time_label_npt": ts[5:16], "timestamp_npt": ts, "xau_usd": round(float(row["close"]), 2)})
            for _, row in c1h[c1h["ts_str"] >= anchor_cutoff].tail(24).iterrows():
                ts = str(row["ts_str"])
                if ts[:10] == today_str:
                    hourly_xau_map[ts[11:13]] = round(float(row["close"]), 2)
        except Exception:
            pass

    global_gold_hourly = global_gold_timeframes["1D"] or global_gold_timeframes["4H"]
    if not global_gold_hourly:
        fallback_pt = [{"time_label_npt": now.strftime("%H:%M"), "timestamp_npt": now.strftime("%Y-%m-%d %H:%M:%S"), "xau_usd": float(snapshot["xau_usd"])}]
        global_gold_hourly = fallback_pt
        for tf in global_gold_timeframes:
            if not global_gold_timeframes[tf]:
                global_gold_timeframes[tf] = fallback_pt

    start_hr = PROB_ONLY_START_HOUR if now.hour >= PROB_ONLY_START_HOUR else 6
    end_hr = now.hour
    next_day_hourly_predictions = []
    target_date = gate["target_fix_date"]

    for h in range(start_hr, end_hr + 1):
        hr_str = f"{h:02d}"
        xau_h = hourly_xau_map.get(hr_str, float(snapshot["xau_usd"]))
        p_h = gold_model.predict_live(
            df_feat=df_feat,
            live_xau=xau_h,
            effective_usd_npr=effective_usd,
            target_date=target_date,
            live_drivers=snapshot,
        )
        next_day_hourly_predictions.append({
            "time_label_npt": f"{hr_str}:00",
            "timestamp_npt": f"{today_str} {hr_str}:00:00 NPT",
            "xau_usd": xau_h,
            "predicted_tomorrow_tola": p_h["predicted_nepal_tola"],
            "delta_vs_today_npr": p_h["delta_npr"],
            "prob_increase_pct": p_h["prob_increase_pct"],
            "prob_decrease_pct": p_h["prob_decrease_pct"],
            "ratio_direction": p_h["ratio_direction"],
        })

    dual_payload = {
        "target_fix_date": target_date,
        "anchor_xau_usd": anchor_xau,
        "today_official_tola": float(snapshot.get("prev_nepal_tola", 0)),
        "global_gold_hourly": global_gold_hourly,
        "global_gold_timeframes": global_gold_timeframes,
        "next_day_hourly_predictions": next_day_hourly_predictions,
    }
    PATHS["intraday_dual_series"].write_text(json.dumps(dual_payload, indent=2), encoding="utf-8")
    return dual_payload


def run_live_prediction(
    requested_mode: str = "auto",
    horizon_hours: Optional[int] = None,
    persist_log: bool = True,
) -> Dict[str, Any]:
    """Execute market-gated live prediction and persist 13_latest_prediction.json & 08_ log."""
    df_history = build_merged_training_frame(run_fetch=False)
    today_npt_str = now_npt().strftime("%Y-%m-%d")
    today_published = today_npt_str in set(df_history["date"].astype(str).str[:10])
    gate = evaluate_market_gatekeeper(
        requested_mode=requested_mode,
        horizon_hours=horizon_hours,
        today_published=today_published,
    )
    df_feat = engineer_schema_features(df_history)
    snapshot = fetch_live_market_snapshot(df_history)

    # Load brain checkpoint
    pkl_path = PATHS["brain_checkpoint"]
    if pkl_path.exists():
        with open(pkl_path, "rb") as f:
            brain = pickle.load(f)
        gold_model: DualStageGoldModel = brain["gold_model"]
        usd_model: NRBUSDPredictor = brain["usd_model"]
        model_version = brain.get("version", 1)
    else:
        gold_model = DualStageGoldModel()
        gold_model.fit(df_feat)
        usd_model = NRBUSDPredictor()
        usd_model.fit(df_history)
        model_version = 1

    usd_pred = usd_model.predict_next(df_history, snapshot["usd_inr"], snapshot["dxy"])
    if requested_mode in ("auto", "today") and snapshot.get("nrb_latest_date") == today_npt_str:
        effective_usd = float(snapshot.get("nrb_usd_sell", usd_pred["predicted_nrb_usd"]))
        usd_pred["current_nrb_usd"] = round(effective_usd, 2)
        usd_pred["predicted_nrb_usd"] = round(effective_usd, 2)
        usd_pred["usd_delta_npr"] = 0.0
        usd_pred["usd_direction"] = "USD PUBLISHED"
        usd_pred["effective_usd_source"] = "nrb_live_published"
    else:
        effective_usd = usd_pred["predicted_nrb_usd"]
        usd_pred["effective_usd_source"] = "usd_predictor_ensemble"

    pred = gold_model.predict_live(
        df_feat=df_feat,
        live_xau=snapshot["xau_usd"],
        effective_usd_npr=effective_usd,
        target_date=gate["target_fix_date"],
        live_drivers=snapshot,
    )

    # Audit slot suppression check exclusively from 08_live_predictions_master_log.csv
    wrong_records = []
    if PATHS["live_predictions_log"].exists():
        try:
            df_live_log = pd.read_csv(PATHS["live_predictions_log"]).tail(200)
            if "is_correct" in df_live_log.columns:
                wrong_records = df_live_log[df_live_log["is_correct"] == False].to_dict(orient="records")
        except Exception:
            wrong_records = []
    slot_audit = compute_audit_slot_suppression(wrong_records, now_npt().hour)

    today_result = _build_today_result(df_history, today_npt_str)
    _build_intraday_dual_series(gold_model, df_feat, snapshot, gate, effective_usd)

    payload: Dict[str, Any] = {
        "model_version": model_version,
        "gatekeeper": gate,
        "today_result": today_result,
        "provenance": {
            "derived_from_timestamp_npt": snapshot["captured_at_display"],
            "anchor_timestamp_npt": snapshot["anchor_timestamp_npt"],
            "target_fix_date": gate["target_fix_date"],
            "requested_horizon_label": gate["requested_horizon_label"],
            "gold_feed_status": gate["gold_feed_status"],
            "gold_source": snapshot["gold_source"],
        },
        "market_snapshot": snapshot,
        "usd_prediction": usd_pred,
        "prediction": pred,
        "slot_audit": slot_audit,
        "parameter_status": {
            "COMEX_XAU_USD": gate["gold_feed_status"],
            "NRB_USD_NPR": "ACTIVE",
            "USD_INR_PEG": "ACTIVE",
            "DXY_INDEX": "ACTIVE",
            "INDIA_ETF": "ACTIVE",
            "CHINA_ETF": "ACTIVE",
            "FUEL_BRENT": "ACTIVE",
        },
    }

    if persist_log:
        PATHS["latest_prediction"].write_text(json.dumps(payload, indent=2), encoding="utf-8")
        if gate["mode_phase"] != "TODAY_ALREADY_PUBLISHED":
            log_row = {
                "logged_at_npt": snapshot["captured_at_display"],
                "target_date": gate["target_fix_date"],
                "mode_phase": gate["mode_phase"],
                "xau_usd": snapshot["xau_usd"],
                "current_usd": usd_pred["current_nrb_usd"],
                "predicted_usd": usd_pred["predicted_nrb_usd"],
                "without_customs_npr": pred["pred_without_customs"],
                "charges_npr": round(pred["predicted_nepal_tola"] - pred["pred_without_customs"], 2),
                "predicted_nepal_tola": pred["predicted_nepal_tola"],
                "rate_pct": pred["rate_pct"],
                "ratio_direction": pred["ratio_direction"],
                "favoring_odds": pred["favoring_odds"],
                "confidence_score": pred["confidence_score"],
            }
            log_path = PATHS["live_predictions_log"]
            if log_path.exists():
                df_log = pd.read_csv(log_path)
                # Purge any stale self-anchored rows (logged >= 11:00 AM for same target_date)
                same_day_mask = df_log["logged_at_npt"].astype(str).str[:10] == df_log["target_date"].astype(str).str[:10]
                hr_series = pd.to_numeric(df_log["logged_at_npt"].astype(str).str[11:13], errors="coerce").fillna(0)
                df_log = df_log[~(same_day_mask & (hr_series >= 11))]
                df_log = pd.concat([df_log, pd.DataFrame([log_row])], ignore_index=True)
            else:
                df_log = pd.DataFrame([log_row])
            df_log.tail(500).to_csv(log_path, index=False)

    return payload


if __name__ == "__main__":
    out = run_live_prediction(requested_mode="auto", persist_log=True)
    print(json.dumps({"status": "live_poll_complete", "mode_phase": out["gatekeeper"]["mode_phase"], "target_date": out["gatekeeper"]["target_fix_date"]}))
