"""Interactive 'Movie Mode' Expanding Replay & Error-Triggered Reverse Rewind Engine."""

from typing import Any, Dict, List
import json
import numpy as np
import pandas as pd

from backend.config import (
    DEADBAND_NPR,
    ERROR_REWIND_THRESHOLD_NPR,
    INITIAL_TRAIN_DAYS,
    MAX_RETRIES_PER_STEP,
    PATHS,
    REPLAY_STEP_DAYS,
    WEIGHT_BOOST_WF_MISS,
    WEIGHT_PENALTY_CORRUPTED_ROW,
)
from backend.formulas import classify_ratio_direction, compute_probabilities_and_odds
from backend.schema_models import STAGE1_FEATURES, STAGE2_FEATURES, DualStageGoldModel, engineer_schema_features


def generate_movie_replay_timeline(df_history: pd.DataFrame) -> Dict[str, Any]:
    """Run chronological expanding-window simulation with Reverse Rewind on errors."""
    df_feat = engineer_schema_features(df_history).dropna(subset=["target_res_base", "anchored_base"]).reset_index(drop=True)
    total_days = len(df_feat)
    start_idx = min(INITIAL_TRAIN_DAYS, max(30, total_days // 3))

    steps: List[Dict[str, Any]] = []
    rewind_events: List[Dict[str, Any]] = []

    if total_days <= start_idx + 1:
        payload = {
            "total_days": total_days,
            "initial_train_days": start_idx,
            "replay_step_days": REPLAY_STEP_DAYS,
            "max_retries_per_step": MAX_RETRIES_PER_STEP,
            "steps": [],
            "rewind_events": [],
        }
        PATHS["movie_replay"].write_text(json.dumps(payload, indent=2), encoding="utf-8")
        return payload

    weights = np.ones(total_days, dtype=float)
    correct_count = 0
    abs_errors: List[float] = []

    for idx in range(start_idx, total_days, REPLAY_STEP_DAYS):
        train_slice = df_feat.iloc[:idx].copy()
        target_row = df_feat.iloc[idx]

        model = DualStageGoldModel()
        model.fit(train_slice, sample_weights=weights[:idx])

        X1_t = target_row[STAGE1_FEATURES].values.reshape(1, -1)
        X2_t = target_row[STAGE2_FEATURES].values.reshape(1, -1)

        s1 = float(model.stage1_model.predict(X1_t)[0])
        s2 = float(model.stage2_model.predict(X2_t)[0])
        pred_price = float(round(target_row["anchored_base"] * (1.0 + s1 + s2) + model.online_bias_npr, -2))
        actual_price = float(target_row["nepal_tola_npr"])
        prev_price = float(target_row["prev_actual"])

        err_npr = round(pred_price - actual_price, 2)
        pred_dir = classify_ratio_direction(pred_price - prev_price, DEADBAND_NPR)
        act_dir = classify_ratio_direction(actual_price - prev_price, DEADBAND_NPR)
        is_correct = pred_dir == act_dir

        # Error-Triggered Reverse Rewind Protocol
        step_rewinds: List[Dict[str, Any]] = []
        if (not is_correct or abs(err_npr) >= ERROR_REWIND_THRESHOLD_NPR) and idx > 15:
            for attempt in range(1, MAX_RETRIES_PER_STEP + 1):
                # Scan backward for highest-residual historical rows in training window
                train_preds = train_slice["anchored_base"].values * (
                    1.0
                    + model.stage1_model.predict(train_slice[STAGE1_FEATURES].values)
                    + model.stage2_model.predict(train_slice[STAGE2_FEATURES].values)
                )
                train_res = np.abs(train_slice["nepal_tola_npr"].values - train_preds)
                worst_local_idx = int(np.argmax(train_res[-min(len(train_res), 30):]))
                global_bad_idx = max(0, idx - min(len(train_res), 30) + worst_local_idx)

                w_before = float(weights[global_bad_idx])
                weights[global_bad_idx] = round(w_before * WEIGHT_PENALTY_CORRUPTED_ROW, 4)
                weights[max(0, idx - 1)] = round(float(weights[max(0, idx - 1)]) * WEIGHT_BOOST_WF_MISS, 4)

                model.fit(train_slice, sample_weights=weights[:idx])
                s1_r = float(model.stage1_model.predict(X1_t)[0])
                s2_r = float(model.stage2_model.predict(X2_t)[0])
                pred_after = float(round(target_row["anchored_base"] * (1.0 + s1_r + s2_r) + model.online_bias_npr, -2))
                err_after = round(pred_after - actual_price, 2)
                dir_after = classify_ratio_direction(pred_after - prev_price, DEADBAND_NPR)
                solved = (dir_after == act_dir) and (abs(err_after) < ERROR_REWIND_THRESHOLD_NPR)

                attempt_rec = {
                    "step_day_index": int(idx),
                    "target_date": str(target_row["date"]),
                    "attempt_number": attempt,
                    "rewound_to_date": str(df_feat.iloc[global_bad_idx]["date"]),
                    "corrected_rows": [
                        {
                            "row_date": str(df_feat.iloc[global_bad_idx]["date"]),
                            "anomaly_reason": "High residual leverage / regime outlier",
                            "weight_before": w_before,
                            "weight_after": float(weights[global_bad_idx]),
                        }
                    ],
                    "pred_before": pred_price,
                    "pred_after": pred_after,
                    "error_before": err_npr,
                    "error_after": err_after,
                    "solved": bool(solved),
                }
                step_rewinds.append(attempt_rec)
                rewind_events.append(attempt_rec)

                pred_price = pred_after
                err_npr = err_after
                is_correct = dir_after == act_dir
                if solved:
                    break

        if is_correct:
            correct_count += 1
        abs_errors.append(abs(err_npr))

        prob_info = compute_probabilities_and_odds(pred_price - prev_price, model.residual_std_npr)
        steps.append(
            {
                "current_day_index": int(idx),
                "total_days": int(total_days),
                "remaining_days": int(total_days - idx - 1),
                "train_window_span": f"{df_feat.iloc[0]['date']} → {df_feat.iloc[idx - 1]['date']}",
                "date": str(target_row["date"]),
                "predicted_price": pred_price,
                "actual_price": actual_price,
                "error_npr": err_npr,
                "ratio_direction": prob_info["ratio_direction"],
                "rate_pct": round(((pred_price - prev_price) / prev_price) * 100.0, 2) if prev_price > 0 else 0.0,
                "is_correct": bool(is_correct),
                "rolling_mae_npr": round(float(np.mean(abs_errors[-20:])), 2),
                "cumulative_accuracy_pct": round((correct_count / len(abs_errors)) * 100.0, 2),
                "confidence_score": prob_info["confidence_score"],
                "rewind_triggered": len(step_rewinds) > 0,
                "rewinds": step_rewinds,
            }
        )

    payload = {
        "total_days": int(total_days),
        "initial_train_days": int(start_idx),
        "replay_step_days": REPLAY_STEP_DAYS,
        "max_retries_per_step": MAX_RETRIES_PER_STEP,
        "steps": steps,
        "rewind_events": rewind_events,
    }
    PATHS["movie_replay"].write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload
