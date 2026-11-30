"""Daily Retrain, Audit, Clustering, Self-Healing & Movie Mode Pipeline Runner."""

from typing import Any, Dict
import json
import pickle

import numpy as np
import pandas as pd

from backend.clustering import run_behavioral_clustering
from backend.config import DEADBAND_NPR, INITIAL_TRAIN_DAYS, PATHS, PRE_CUTOFF_HOUR
from backend.data_pipeline import build_merged_training_frame
from backend.formulas import classify_ratio_direction
from backend.market_gatekeeper import now_npt
from backend.movie_replay import generate_movie_replay_timeline
from backend.schema_models import STAGE1_FEATURES, STAGE2_FEATURES, DualStageGoldModel, engineer_schema_features
from backend.self_healing import evaluate_drift, run_accuracy_gated_retrain
from backend.usd_predictor import NRBUSDPredictor


def _load_or_init_brain() -> Dict[str, Any]:
    pkl_path = PATHS["brain_checkpoint"]
    if pkl_path.exists():
        try:
            with open(pkl_path, "rb") as f:
                return pickle.load(f)
        except Exception:
            pass
    return {"gold_model": DualStageGoldModel(), "usd_model": NRBUSDPredictor(), "version": 0}


def run_daily_pipeline() -> Dict[str, Any]:
    """Execute full daily ingestion, walk-forward audit, clustering, gated retrain, and Movie Mode."""
    df_history = build_merged_training_frame(run_fetch=True)
    df_feat = engineer_schema_features(df_history).dropna(subset=["target_res_base", "anchored_base"]).reset_index(drop=True)

    brain = _load_or_init_brain()
    gold_model: DualStageGoldModel = brain["gold_model"]
    usd_model: NRBUSDPredictor = brain["usd_model"]

    # Accuracy-gated retrain
    retrain_res = run_accuracy_gated_retrain(df_history, gold_model, usd_model)
    if retrain_res.get("promoted"):
        gold_model = retrain_res["candidate_gold"]
        usd_model = retrain_res["candidate_usd"]
        brain["gold_model"] = gold_model
        brain["usd_model"] = usd_model
        brain["version"] = int(brain.get("version", 0)) + 1
        brain["updated_at_npt"] = now_npt().isoformat()
        with open(PATHS["brain_checkpoint"], "wb") as f:
            pickle.dump(brain, f)

    # Build walk-forward audit history (07_, 09_, 10_)
    if gold_model.is_fitted and not df_feat.empty:
        s1 = gold_model.stage1_model.predict(df_feat[STAGE1_FEATURES].values)
        s2 = gold_model.stage2_model.predict(df_feat[STAGE2_FEATURES].values)
        preds = np.round(df_feat["anchored_base"].values * (1.0 + s1 + s2) + gold_model.online_bias_npr, -2)
    else:
        preds = df_feat["formula_landed_npr"].values

    actuals = df_feat["nepal_tola_npr"].values
    prevs = df_feat["prev_actual"].values
    signed_err = preds - actuals
    abs_err = np.abs(signed_err)

    is_correct = [
        classify_ratio_direction(p - pr, DEADBAND_NPR) == classify_ratio_direction(a - pr, DEADBAND_NPR)
        for p, a, pr in zip(preds, actuals, prevs)
    ]

    df_audit = pd.DataFrame(
        {
            "date": df_feat["date"],
            "hour_npt": PRE_CUTOFF_HOUR - 1,
            "prev_nepal_tola": prevs,
            "predicted_nepal_tola": preds,
            "actual_nepal_tola": actuals,
            "signed_error_npr": np.round(signed_err, 2),
            "abs_error_npr": np.round(abs_err, 2),
            "is_correct": is_correct,
            "confidence_score": np.clip(90.0 - (abs_err / 120.0), 35.0, 96.0).round(2),
            "comex_abs_ret": df_feat["xau_usd"].pct_change().abs().fillna(0.005).round(5),
            "usd_abs_delta": df_feat["usd_mid"].diff().abs().fillna(0.05).round(3),
            "india_div": df_feat["india_div"].fillna(0.0).round(5),
            "fuel_ret": df_feat["fuel_ret"].fillna(0.0).round(5),
            "sunday_gap_flag": df_feat["sunday_gap_flag"],
        }
    )
    # Exclude initial warm-up rows (< INITIAL_TRAIN_DAYS) from out-of-sample walk-forward audit
    if len(df_audit) > INITIAL_TRAIN_DAYS:
        df_audit = df_audit.iloc[INITIAL_TRAIN_DAYS:].reset_index(drop=True)

    df_audit.to_csv(PATHS["walkforward_audit"], index=False)
    df_audit[df_audit["is_correct"]].to_csv(PATHS["correct_predictions"], index=False)
    df_audit[~df_audit["is_correct"]].to_csv(PATHS["wrong_predictions"], index=False)

    cluster_res = run_behavioral_clustering(df_audit)
    drift_res = evaluate_drift(df_audit)
    movie_res = generate_movie_replay_timeline(df_history)

    summary = {
        "updated_at_npt": now_npt().isoformat(),
        "model_version": brain.get("version", 1),
        "total_history_rows": int(len(df_history)),
        "audit_accuracy_pct": round(float(df_audit["is_correct"].mean() * 100.0), 2) if not df_audit.empty else 0.0,
        "audit_mae_npr": round(float(df_audit["abs_error_npr"].mean()), 2) if not df_audit.empty else 0.0,
        "drift": drift_res,
        "falsy_data": retrain_res.get("falsy_report", {}),
        "macro_attribution": gold_model.macro_attribution,
        "usd_walkforward_accuracy_pct": usd_model.walkforward_accuracy_pct,
        "clustering_activated": cluster_res.get("activated", False),
        "live_cluster_progress": cluster_res.get("live_cluster_progress", "0 / 30"),
        "movie_steps_count": len(movie_res.get("steps", [])),
    }
    PATHS["system_summary"].write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


if __name__ == "__main__":
    res = run_daily_pipeline()
    print(json.dumps({"status": "daily_pipeline_complete", "model_version": res["model_version"], "rows": res["total_history_rows"]}))
