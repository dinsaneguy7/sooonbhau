"""FastAPI Backend for Nepal Gold Price & Ratio Self-Learning Forecasting Platform."""

from typing import Any, Dict, Optional
import json

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd

from backend.clustering import run_behavioral_clustering
from backend.config import PATHS, get_public_config
from backend.market_gatekeeper import evaluate_market_gatekeeper, now_npt
from backend.qa_engine import generate_qa_catalog
from backend.runner_daily import run_daily_pipeline
from backend.runner_live import run_live_prediction

app = FastAPI(
    title="Nepal Gold Price & Ratio Forecasting API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def get_health() -> Dict[str, Any]:
    """System status, NPT clock, market gatekeeper state, and active model version."""
    gate = evaluate_market_gatekeeper("auto")
    summary = {}
    if PATHS["system_summary"].exists():
        summary = json.loads(PATHS["system_summary"].read_text(encoding="utf-8"))
    return {
        "status": "ok",
        "npt_timestamp": now_npt().isoformat(),
        "gatekeeper": gate,
        "model_version": summary.get("model_version", 1),
        "total_history_rows": summary.get("total_history_rows", 0),
    }


@app.get("/api/config")
def get_config() -> Dict[str, Any]:
    """Return all central configuration variables so frontend never duplicates hardcoded numbers."""
    return get_public_config()


@app.get("/api/predict")
def get_predict(
    mode: str = Query("auto", pattern="^(auto|today|tomorrow|specific_time)$"),
    horizon: Optional[int] = Query(None, ge=1, le=24),
    cached: bool = Query(False),
) -> Dict[str, Any]:
    """Execute live market-gated prediction or serve latest cached snapshot."""
    if cached and PATHS["latest_prediction"].exists():
        return json.loads(PATHS["latest_prediction"].read_text(encoding="utf-8"))
    return run_live_prediction(requested_mode=mode, horizon_hours=horizon, persist_log=False)


@app.get("/api/reports")
def get_reports(
    type: str = Query("live_log", pattern="^(live_log|correct|wrong)$"),
    date: Optional[str] = Query(None),
    limit: int = Query(100, ge=1, le=500),
) -> Dict[str, Any]:
    """Return filtered prediction reports and clickable timestamp records."""
    path_map = {
        "live_log": PATHS["live_predictions_log"],
        "correct": PATHS["correct_predictions"],
        "wrong": PATHS["wrong_predictions"],
    }
    target_path = path_map[type]
    if not target_path.exists():
        return {"type": type, "count": 0, "records": []}

    df = pd.read_csv(target_path)
    if date and "date" in df.columns:
        df = df[df["date"].astype(str).str.startswith(date)]
    elif date and "target_date" in df.columns:
        df = df[df["target_date"].astype(str).str.startswith(date)]

    records = df.tail(limit).iloc[::-1].fillna("").to_dict(orient="records")
    return {"type": type, "count": len(records), "records": records}


@app.get("/api/clusters")
def get_clusters() -> Dict[str, Any]:
    """Return NUM_CLUSTERS metadata, blacklisted/gold-standard flags, elbow curve, and 2D points."""
    if PATHS["walkforward_audit"].exists():
        df_audit = pd.read_csv(PATHS["walkforward_audit"])
        return run_behavioral_clustering(df_audit)
    return run_behavioral_clustering(pd.DataFrame())


@app.get("/api/diagnostics")
def get_diagnostics() -> Dict[str, Any]:
    """Return parameter telemetry, drift/falsy-data alerts, 7-factor attribution, and version history."""
    summary = {}
    if PATHS["system_summary"].exists():
        summary = json.loads(PATHS["system_summary"].read_text(encoding="utf-8"))
    versions = []
    if PATHS["model_versions"].exists():
        versions = json.loads(PATHS["model_versions"].read_text(encoding="utf-8"))
    latest = {}
    if PATHS["latest_prediction"].exists():
        latest = json.loads(PATHS["latest_prediction"].read_text(encoding="utf-8"))

    return {
        "summary": summary,
        "versions_history": versions[-20:],
        "parameter_status": latest.get("parameter_status", {}),
        "usd_prediction": latest.get("usd_prediction", {}),
    }


@app.get("/api/movie-mode")
def get_movie_mode() -> Dict[str, Any]:
    """Return the full expanding-window replay timeline and reverse-rewind correction events."""
    if PATHS["movie_replay"].exists():
        return json.loads(PATHS["movie_replay"].read_text(encoding="utf-8"))
    return {"total_days": 0, "steps": [], "rewind_events": []}


@app.get("/api/intraday-series")
def get_intraday_series() -> Dict[str, Any]:
    """Return synchronized global_gold_hourly and next_day_hourly_predictions."""
    if PATHS["intraday_dual_series"].exists():
        return json.loads(PATHS["intraday_dual_series"].read_text(encoding="utf-8"))
    return {"target_fix_date": "", "anchor_xau_usd": 0, "today_official_tola": 0, "global_gold_hourly": [], "next_day_hourly_predictions": []}


@app.post("/api/retrain")
def post_retrain() -> Dict[str, Any]:
    """Trigger accuracy-gated traceback audit and candidate promotion check."""
    return run_daily_pipeline()


@app.get("/api/qa")
def get_qa(
    date: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
) -> Dict[str, Any]:
    """Return 60+ data-backed explainability Q&A items including datewise analysis."""
    return generate_qa_catalog(target_date=date, category=category)
