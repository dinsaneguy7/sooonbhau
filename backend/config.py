"""Centralized configuration for the Nepal Gold Price & Ratio Forecasting Platform.

All temporal durations, rolling windows, dataset boundaries, cluster parameters,
cutoff hours, retry caps, and market constants are defined here and exposed
via `/api/config` so no other module hardcodes them.
"""

from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------------------
# Core Configuration Variables
# ---------------------------------------------------------------------------
TOTAL_HISTORY_DAYS: Optional[int] = None  # None = dynamically derived from full dataset
INITIAL_TRAIN_DAYS: int = 180
AUDIT_WINDOW_DAYS: int = 60
CLUSTER_MIN_DAYS: int = 30
NEW_SCHEMA_DAYS: int = 90
NUM_CLUSTERS: int = 5
PRE_CUTOFF_HOUR: int = 10
MAX_RETRIES_PER_STEP: int = 3

# ---------------------------------------------------------------------------
# Secondary Abstracted Windows & Polling Config
# ---------------------------------------------------------------------------
REPLAY_STEP_DAYS: int = 1
SHORT_ROLLING_DAYS: int = 7
MEDIUM_ROLLING_DAYS: int = 21
RECENT_EVAL_DAYS: int = 30
MAX_TRAIN_WINDOW_DAYS: int = 730

RETRAIN_INTERVAL_DAYS: int = 1
DRIFT_WINDOW_DAYS: int = 14
BIAS_LOOKBACK_DAYS: int = 14
BIAS_EWMA_SPAN_DAYS: int = 5

NRB_API_CHUNK_DAYS: int = 90
INTRADAY_1H_LOOKBACK_DAYS: int = 720
INTRADAY_15M_LOOKBACK_DAYS: int = 30

FX_LAG_SHORT_DAYS: int = 3
FX_LAG_MEDIUM_DAYS: int = 10
FX_VOL_WINDOW_DAYS: int = 14
FUEL_LAG_LONG_DAYS: int = 14
TARIFF_SHOCK_PROXIMITY_DAYS: int = 5

LIVE_POLL_INTERVAL_MINUTES: int = 30
FORECAST_HORIZON_HOURS: int = 24
MAX_STALE_TICK_MINUTES: int = 90

# ---------------------------------------------------------------------------
# Timezone & Session Gatekeeper Config
# ---------------------------------------------------------------------------
LOCAL_TZ: str = "Asia/Kathmandu"
GLOBAL_MARKET_TZ: str = "America/New_York"

# Python weekday(): Monday=0 ... Friday=4, Saturday=5, Sunday=6
LOCKED_WEEKDAY_LOCAL: int = 5  # Saturday in Asia/Kathmandu
GLOBAL_GOLD_CLOSE_WEEKDAY_EST: int = 4  # Friday
GLOBAL_GOLD_CLOSE_HOUR_EST: int = 17  # 17:00 EST/EDT
GLOBAL_GOLD_REOPEN_WEEKDAY_EST: int = 6  # Sunday
GLOBAL_GOLD_REOPEN_HOUR_EST: int = 18  # 18:00 EST/EDT

DATE2_BARRIER_HOUR: int = 12  # Noon NPT barrier for tomorrow's forecast
PROB_ONLY_START_HOUR: int = 12
PROB_ONLY_END_HOUR: int = 15
POST_RELEASE_LOCK_END_HOUR: int = 11
POST_RELEASE_LOCK_END_MINUTE: int = 15

PREFIX_WINDOW_START_HOUR: int = 6
PREFIX_ANCHOR_CUTOFF_HOUR: int = 10
PREFIX_ANCHOR_CUTOFF_MINUTE: int = 30

# ---------------------------------------------------------------------------
# Locked Official Nepal Bullion Constants
# ---------------------------------------------------------------------------
GRAMS_PER_OZ: float = 31.1034768
GRAMS_PER_TOLA: float = 11.6638
TOLA_FACTOR: float = GRAMS_PER_TOLA / GRAMS_PER_OZ

LOCKED_CIF_PCT: float = 0.50
LOCKED_BANK_PCT: float = 0.50
LOCKED_DEALER_PCT: float = 0.50

DEADBAND_NPR: float = 300.0
NPR_INR_PEG: float = 1.60
FX_SIGNIFICANT_MOVE_NPR: float = 0.05
REGIME_START_DATE: str = "2023-05-30"

STATUTORY_TARIFF_SCHEDULE: List[Tuple[str, float, str]] = [
    ("2023-05-30", 15.0, "FY 2080/81: Fixed Fee -> 15%"),
    ("2024-05-29", 20.0, "FY 2081/82: 15% -> 20%"),
    ("2024-11-25", 10.0, "Cabinet Cut: 20% -> 10%"),
    ("2026-05-31", 20.0, "FY 2083/84: 10% -> 20%"),
]

# ---------------------------------------------------------------------------
# Per-Instrument Sanity Bounds & Adaptive Ensemble Config
# ---------------------------------------------------------------------------
INSTRUMENT_SANITY_BOUNDS: Dict[str, Tuple[float, float]] = {
    "GC=F": (1500.0, 10000.0),
    "INR=X": (70.0, 120.0),
    "DX-Y.NYB": (75.0, 135.0),
    "GOLDBEES.NS": (35.0, 350.0),
    "518880.SS": (2.0, 40.0),
    "159934.SZ": (2.0, 40.0),
    "BZ=F": (25.0, 220.0),
    "CL=F": (25.0, 220.0),
}

MIN_MODEL_WEIGHT: float = 0.15
MAX_MODEL_WEIGHT: float = 0.85
STAGE2_MAX_SHRINKAGE: float = 0.25
STAGE1_RES_CLIP: float = 0.015
STAGE2_RES_CLIP: float = 0.004
ONLINE_BIAS_CAP_NPR: float = 500.0
ENSEMBLE_EVAL_WINDOW_DAYS: int = AUDIT_WINDOW_DAYS

# ---------------------------------------------------------------------------
# Drift, Rewind & Weighting Constants
# ---------------------------------------------------------------------------
ERROR_REWIND_THRESHOLD_NPR: float = 900.0
DRIFT_MAE_SPIKE_MULTIPLIER: float = 1.50
DRIFT_CONFIDENCE_FLOOR_PCT: float = 52.0
DRIFT_ACCURACY_FLOOR_PCT: float = 55.0

OUTLIER_ZSCORE_THRESHOLD: float = 4.0
FROZEN_TICK_REPEAT_LIMIT: int = 4

WEIGHT_BOOST_LIVE_MISS: float = 1.60
WEIGHT_BOOST_LARGE_ERROR: float = 1.85
WEIGHT_BOOST_WF_MISS: float = 1.40
WEIGHT_PENALTY_CORRUPTED_ROW: float = 0.15

# ---------------------------------------------------------------------------
# Numbered Persistent File Registry
# ---------------------------------------------------------------------------
PATHS: Dict[str, Path] = {
    "fenegosida_history": DATA_DIR / "01_fenegosida_daily_history.csv",
    "nrb_usd_history": DATA_DIR / "02_nrb_usd_daily_history.csv",
    "macro_drivers_daily": DATA_DIR / "03_macro_drivers_daily.csv",
    "comex_15m_cache": DATA_DIR / "04_comex_intraday_15m_cache.csv",
    "comex_1h_cache": DATA_DIR / "05_comex_intraday_1h_cache.csv",
    "brain_checkpoint": DATA_DIR / "06_persistent_brain_checkpoint.pkl",
    "walkforward_audit": DATA_DIR / "07_walkforward_audit_history.csv",
    "live_predictions_log": DATA_DIR / "08_live_predictions_master_log.csv",
    "correct_predictions": DATA_DIR / "09_report_correct_predictions.csv",
    "wrong_predictions": DATA_DIR / "10_report_wrong_predictions.csv",
    "cluster_report": DATA_DIR / "11_parameter_time_cluster_report.csv",
    "model_versions": DATA_DIR / "12_model_versions_history.json",
    "latest_prediction": DATA_DIR / "13_latest_prediction.json",
    "system_summary": DATA_DIR / "14_system_summary.json",
    "movie_replay": DATA_DIR / "15_movie_replay_timeline.json",
    "intraday_dual_series": DATA_DIR / "16_intraday_dual_series.json",
}


def get_public_config() -> Dict[str, Any]:
    """Return serializable configuration dictionary for `/api/config`."""
    return {
        "TOTAL_HISTORY_DAYS": TOTAL_HISTORY_DAYS,
        "INITIAL_TRAIN_DAYS": INITIAL_TRAIN_DAYS,
        "AUDIT_WINDOW_DAYS": AUDIT_WINDOW_DAYS,
        "CLUSTER_MIN_DAYS": CLUSTER_MIN_DAYS,
        "NEW_SCHEMA_DAYS": NEW_SCHEMA_DAYS,
        "NUM_CLUSTERS": NUM_CLUSTERS,
        "PRE_CUTOFF_HOUR": PRE_CUTOFF_HOUR,
        "MAX_RETRIES_PER_STEP": MAX_RETRIES_PER_STEP,
        "REPLAY_STEP_DAYS": REPLAY_STEP_DAYS,
        "SHORT_ROLLING_DAYS": SHORT_ROLLING_DAYS,
        "MEDIUM_ROLLING_DAYS": MEDIUM_ROLLING_DAYS,
        "RECENT_EVAL_DAYS": RECENT_EVAL_DAYS,
        "MAX_TRAIN_WINDOW_DAYS": MAX_TRAIN_WINDOW_DAYS,
        "RETRAIN_INTERVAL_DAYS": RETRAIN_INTERVAL_DAYS,
        "DRIFT_WINDOW_DAYS": DRIFT_WINDOW_DAYS,
        "BIAS_LOOKBACK_DAYS": BIAS_LOOKBACK_DAYS,
        "BIAS_EWMA_SPAN_DAYS": BIAS_EWMA_SPAN_DAYS,
        "LIVE_POLL_INTERVAL_MINUTES": LIVE_POLL_INTERVAL_MINUTES,
        "FORECAST_HORIZON_HOURS": FORECAST_HORIZON_HOURS,
        "MAX_STALE_TICK_MINUTES": MAX_STALE_TICK_MINUTES,
        "LOCAL_TZ": LOCAL_TZ,
        "GLOBAL_MARKET_TZ": GLOBAL_MARKET_TZ,
        "LOCKED_WEEKDAY_LOCAL": LOCKED_WEEKDAY_LOCAL,
        "DATE2_BARRIER_HOUR": DATE2_BARRIER_HOUR,
        "PROB_ONLY_START_HOUR": PROB_ONLY_START_HOUR,
        "PROB_ONLY_END_HOUR": PROB_ONLY_END_HOUR,
        "POST_RELEASE_LOCK_END_HOUR": POST_RELEASE_LOCK_END_HOUR,
        "POST_RELEASE_LOCK_END_MINUTE": POST_RELEASE_LOCK_END_MINUTE,
        "PREFIX_WINDOW_START_HOUR": PREFIX_WINDOW_START_HOUR,
        "PREFIX_ANCHOR_CUTOFF_HOUR": PREFIX_ANCHOR_CUTOFF_HOUR,
        "PREFIX_ANCHOR_CUTOFF_MINUTE": PREFIX_ANCHOR_CUTOFF_MINUTE,
        "GRAMS_PER_OZ": GRAMS_PER_OZ,
        "GRAMS_PER_TOLA": GRAMS_PER_TOLA,
        "TOLA_FACTOR": TOLA_FACTOR,
        "LOCKED_CIF_PCT": LOCKED_CIF_PCT,
        "LOCKED_BANK_PCT": LOCKED_BANK_PCT,
        "LOCKED_DEALER_PCT": LOCKED_DEALER_PCT,
        "DEADBAND_NPR": DEADBAND_NPR,
        "NPR_INR_PEG": NPR_INR_PEG,
        "FX_SIGNIFICANT_MOVE_NPR": FX_SIGNIFICANT_MOVE_NPR,
        "REGIME_START_DATE": REGIME_START_DATE,
        "STATUTORY_TARIFF_SCHEDULE": [
            {"effective_date": d, "customs_pct": p, "label": lbl}
            for d, p, lbl in STATUTORY_TARIFF_SCHEDULE
        ],
        "ERROR_REWIND_THRESHOLD_NPR": ERROR_REWIND_THRESHOLD_NPR,
        "DRIFT_MAE_SPIKE_MULTIPLIER": DRIFT_MAE_SPIKE_MULTIPLIER,
        "DRIFT_CONFIDENCE_FLOOR_PCT": DRIFT_CONFIDENCE_FLOOR_PCT,
        "DRIFT_ACCURACY_FLOOR_PCT": DRIFT_ACCURACY_FLOOR_PCT,
    }
