"""Dynamic Explainability Q&A Engine (60+ Data-Backed Questions & Datewise Answers)."""

from typing import Any, Dict, List, Optional
import json
import pandas as pd

from backend.config import AUDIT_WINDOW_DAYS, NUM_CLUSTERS, PATHS, PRE_CUTOFF_HOUR


def _load_audit() -> pd.DataFrame:
    if PATHS["walkforward_audit"].exists():
        return pd.read_csv(PATHS["walkforward_audit"])
    return pd.DataFrame()


def _load_clusters() -> pd.DataFrame:
    if PATHS["cluster_report"].exists():
        return pd.read_csv(PATHS["cluster_report"])
    return pd.DataFrame()


def _load_summary() -> Dict[str, Any]:
    if PATHS["system_summary"].exists():
        return json.loads(PATHS["system_summary"].read_text(encoding="utf-8"))
    return {}


def _load_latest() -> Dict[str, Any]:
    if PATHS["latest_prediction"].exists():
        return json.loads(PATHS["latest_prediction"].read_text(encoding="utf-8"))
    return {}


def _fmt_abs(val: Any) -> str:
    try:
        return f"Rs {abs(float(val)):,.0f}"
    except Exception:
        return "—"


def _fmt_delta(val: Any) -> str:
    try:
        v = float(val)
        sign = "+" if v > 0 else ("-" if v < 0 else "")
        return f"{sign}Rs {abs(v):,.0f}"
    except Exception:
        return "—"


def build_date_qa(df_audit: pd.DataFrame, target_date: str) -> List[Dict[str, str]]:
    """Generate date-specific Q&A for any date X in the audit history."""
    if df_audit.empty:
        return []
    sub = df_audit[df_audit["date"].astype(str).str.startswith(target_date)]
    if sub.empty:
        return [
            {
                "id": f"date_missing_{target_date}",
                "category": "Datewise Audit",
                "question": f"What happened on {target_date}?",
                "answer": f"No graded official fix record was found for {target_date} (possibly a Saturday closure or pre-regime date).",
            }
        ]

    r = sub.iloc[-1]
    prev_p = float(r.get("prev_nepal_tola", 0))
    pred_p = float(r.get("predicted_nepal_tola", 0))
    act_p = float(r.get("actual_nepal_tola", 0))
    err = float(r.get("signed_error_npr", 0))
    abs_err = float(r.get("abs_error_npr", 0))
    is_ok = bool(r.get("is_correct", False))
    act_move = act_p - prev_p
    move_word = "increased" if act_move > 0 else ("decreased" if act_move < 0 else "remained flat")

    drivers = []
    if abs(float(r.get("comex_abs_ret", 0))) >= 0.008:
        drivers.append(f"strong COMEX gold move ({float(r['comex_abs_ret'])*100:.2f}%)")
    if abs(float(r.get("usd_abs_delta", 0))) >= 0.10:
        drivers.append(f"NRB USD/NPR shift (Rs {float(r['usd_abs_delta']):.2f})")
    if abs(float(r.get("india_div", 0))) >= 0.005:
        drivers.append(f"India parity divergence ({float(r['india_div'])*100:.2f}%)")
    if int(r.get("sunday_gap_flag", 0)) == 1:
        drivers.append("Sunday weekend gap carry-over")
    driver_str = ", ".join(drivers) if drivers else "routine local committee spread & overnight COMEX alignment"

    diff_cause = (
        f"The prediction was directionally accurate with a small residual of {_fmt_delta(err)}, helped by aligned {driver_str}."
        if is_ok and abs_err <= 500
        else (
            f"The direction was correct, but a {_fmt_delta(err)} residual occurred between the locked formula/Stage-1 estimate and FENEGOSIDA's final committee fix."
            if is_ok
            else f"The prediction missed by {_fmt_delta(err)} due to unpriced committee spread shift or intraday COMEX/USD surprise relative to {driver_str}."
        )
    )

    return [
        {
            "id": f"date_pred_vs_act_{target_date}",
            "category": "Datewise Audit",
            "question": f"What was the predicted vs. actual price on {target_date}?",
            "answer": f"Predicted: {_fmt_abs(pred_p)} | Actual: {_fmt_abs(act_p)} | Error: {_fmt_delta(err)} ({'Correct' if is_ok else 'Wrong'} direction).",
        },
        {
            "id": f"date_cause_move_{target_date}",
            "category": "Datewise Audit",
            "question": f"What caused the price increase/decrease on {target_date}?",
            "answer": f"Nepal gold {move_word} by {_fmt_delta(act_move)} from {_fmt_abs(prev_p)} to {_fmt_abs(act_p)}, driven by {driver_str}.",
        },
        {
            "id": f"date_diff_reason_{target_date}",
            "category": "Datewise Audit",
            "question": f"What caused the prediction difference (or accuracy) on {target_date}?",
            "answer": diff_cause,
        },
    ]


def generate_qa_catalog(target_date: Optional[str] = None, category: Optional[str] = None) -> Dict[str, Any]:
    """Generate 60+ data-backed Q&A items across all system dimensions."""
    df_audit = _load_audit()
    df_clusters = _load_clusters()
    summary = _load_summary()
    latest = _load_latest()

    qa_list: List[Dict[str, str]] = []

    # 1. Datewise Q&A (if date provided, or latest date)
    chosen_date = target_date or (str(df_audit["date"].iloc[-1]) if not df_audit.empty else None)
    if chosen_date:
        qa_list.extend(build_date_qa(df_audit, chosen_date))

    # 2. Core Increment/Decrement & Accuracy Questions
    acc = summary.get("audit_accuracy_pct", 0)
    mae = summary.get("audit_mae_npr", 0)
    total_rows = summary.get("total_history_rows", 0)
    macro = summary.get("macro_attribution", {})
    top_factor = max(macro.items(), key=lambda x: x[1])[0] if macro else "Global COMEX Gold"

    qa_list.extend([
        {
            "id": "core_overall_acc",
            "category": "Accuracy & Performance",
            "question": "What is the overall walk-forward directional accuracy and MAE?",
            "answer": f"Across {total_rows} historical days, directional accuracy is {acc}% with a mean absolute error (MAE) of Rs {mae}.",
        },
        {
            "id": "core_top_driver",
            "category": "Macro Drivers",
            "question": "Which macro factor drives Nepal gold price changes the most?",
            "answer": f"{top_factor} is the largest driver ({macro.get(top_factor, 0)}% share), followed by USD/NPR FX, Customs Policy, and Local Committee Discretion.",
        },
        {
            "id": "core_live_pred",
            "category": "Live Forecast",
            "question": "What is the current live prediction and why?",
            "answer": (
                f"Target {latest.get('gatekeeper', {}).get('target_fix_date', '—')}: "
                f"{_fmt_abs(latest.get('prediction', {}).get('predicted_nepal_tola', 0))} "
                f"({latest.get('prediction', {}).get('ratio_direction', '—')}, "
                f"Confidence {latest.get('prediction', {}).get('confidence_score', 0)}%, "
                f"Odds {latest.get('prediction', {}).get('favoring_odds', '—')})."
            ),
        },
        {
            "id": "core_best_time",
            "category": "Timing & Cutoff",
            "question": f"Which time window before {PRE_CUTOFF_HOUR}:00 NPT is most accurate?",
            "answer": f"Pre-cutoff sub-window clustering evaluates hourly slots before {PRE_CUTOFF_HOUR}:00 NPT to isolate the lowest-MAE fixing anchor.",
        },
        {
            "id": "core_wrong_why",
            "category": "Error Analysis",
            "question": "Why do predictions occasionally miss?",
            "answer": f"Most misses occur during unannounced tariff shocks, deadband flat days (±Rs 300), Sunday weekend gaps, or sharp India parity divergences.",
        },
    ])

    # 3. Macro Factor Breakdown Questions (7 factors)
    for factor, share in macro.items():
        qa_list.append({
            "id": f"macro_{factor.lower().replace(' ', '_')}",
            "category": "Macro Drivers",
            "question": f"How much does {factor} contribute to Nepal gold price movements?",
            "answer": f"{factor} accounts for {share}% of total absolute daily price movement attribution.",
        })

    # 4. Cluster Regime Questions
    if not df_clusters.empty:
        for _, c in df_clusters.iterrows():
            qa_list.append({
                "id": f"cluster_{c['cluster_id']}",
                "category": "Behavioral Clusters",
                "question": f"How does {c['label']} ({c['status_tag']}) perform?",
                "answer": f"{c['label']} has {c['sample_count']} samples across {c['unique_days']} days with {c['accuracy_pct']}% accuracy, MAE Rs {c['mae_npr']}, and favoring odds {c['favoring_odds']}.",
            })

    # 5. Top 20 Largest Increases, Decreases, and Biggest Misses/Hits from Audit History
    if not df_audit.empty:
        df_audit = df_audit.copy()
        df_audit["actual_move"] = df_audit["actual_nepal_tola"] - df_audit["prev_nepal_tola"]

        top_inc = df_audit.nlargest(10, "actual_move")
        for _, r in top_inc.iterrows():
            qa_list.append({
                "id": f"inc_{r['date']}",
                "category": "Top Increments",
                "question": f"Why did Nepal gold surge on {r['date']}?",
                "answer": f"On {r['date']}, gold jumped {_fmt_delta(r['actual_move'])} to {_fmt_abs(r['actual_nepal_tola'])}. Model predicted {_fmt_abs(r['predicted_nepal_tola'])} (error {_fmt_delta(r['signed_error_npr'])}).",
            })

        top_dec = df_audit.nsmallest(10, "actual_move")
        for _, r in top_dec.iterrows():
            qa_list.append({
                "id": f"dec_{r['date']}",
                "category": "Top Decrements",
                "question": f"Why did Nepal gold drop on {r['date']}?",
                "answer": f"On {r['date']}, gold fell {_fmt_delta(r['actual_move'])} to {_fmt_abs(r['actual_nepal_tola'])}. Model predicted {_fmt_abs(r['predicted_nepal_tola'])} (error {_fmt_delta(r['signed_error_npr'])}).",
            })

        top_err = df_audit.nlargest(10, "abs_error_npr")
        for _, r in top_err.iterrows():
            qa_list.append({
                "id": f"err_{r['date']}",
                "category": "Error Analysis",
                "question": f"Why was the prediction off on {r['date']}?",
                "answer": f"Predicted {_fmt_abs(r['predicted_nepal_tola'])} vs Actual {_fmt_abs(r['actual_nepal_tola'])} (error {_fmt_delta(r['signed_error_npr'])}). COMEX move: {float(r.get('comex_abs_ret', 0))*100:.2f}%, USD delta: Rs {float(r.get('usd_abs_delta', 0)):.2f}.",
            })

        top_hits = df_audit[df_audit["is_correct"] == True].nsmallest(10, "abs_error_npr")
        for _, r in top_hits.iterrows():
            qa_list.append({
                "id": f"hit_{r['date']}",
                "category": "Accurate Calls",
                "question": f"What made the prediction accurate on {r['date']}?",
                "answer": f"Predicted {_fmt_abs(r['predicted_nepal_tola'])} vs Actual {_fmt_abs(r['actual_nepal_tola'])} (error {_fmt_delta(r['signed_error_npr'])}) with {r.get('confidence_score', 0)}% confidence.",
            })

    # 6. System & Self-Healing Questions
    drift = summary.get("drift", {})
    qa_list.extend([
        {
            "id": "sys_drift",
            "category": "Self-Healing & Drift",
            "question": "Is the model currently experiencing drift?",
            "answer": f"Drift Alert: {'ACTIVE' if drift.get('drift_alert') else 'Healthy'}. Recent MAE: Rs {drift.get('recent_mae_npr', 0)} vs Baseline MAE: Rs {drift.get('baseline_mae_npr', 0)}.",
        },
        {
            "id": "sys_audit_window",
            "category": "Self-Healing & Drift",
            "question": "How long is the rolling failure-slot audit window?",
            "answer": f"The system tracks recurring wrong timestamps over a rolling {AUDIT_WINDOW_DAYS}-day window across {NUM_CLUSTERS} behavioral clusters.",
        },
    ])

    if category and category != "ALL":
        qa_list = [q for q in qa_list if q["category"] == category]

    categories = sorted(list({q["category"] for q in qa_list}))
    return {
        "total_questions": len(qa_list),
        "selected_date": chosen_date,
        "categories": categories,
        "items": qa_list,
    }
