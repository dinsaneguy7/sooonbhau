"""Behavioral Regime Clustering & Pre-Cutoff Time-Window Discovery."""

from typing import Any, Dict, List
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

from backend.config import (
    CLUSTER_MIN_DAYS,
    NUM_CLUSTERS,
    PATHS,
    PRE_CUTOFF_HOUR,
    PREFIX_WINDOW_START_HOUR,
)


def run_behavioral_clustering(df_audit: pd.DataFrame) -> Dict[str, Any]:
    """Segment graded performance into NUM_CLUSTERS behavioral regimes and detect elbow."""
    if df_audit.empty or len(df_audit) < NUM_CLUSTERS * 3:
        return {
            "activated": False,
            "unique_graded_days": int(df_audit["date"].nunique()) if not df_audit.empty else 0,
            "cluster_min_days": CLUSTER_MIN_DAYS,
            "num_clusters": NUM_CLUSTERS,
            "pre_cutoff_hour": PRE_CUTOFF_HOUR,
            "clusters": [],
            "points": [],
            "elbow_curve": [],
            "optimal_window_label": f"{PREFIX_WINDOW_START_HOUR:02d}:00–{PRE_CUTOFF_HOUR:02d}:00 NPT",
        }

    work = df_audit.copy().reset_index(drop=True)
    unique_days = int(work["date"].nunique())
    activated = unique_days >= CLUSTER_MIN_DAYS

    # Behavioral feature matrix
    feat_cols = pd.DataFrame(
        {
            "hour_slot": pd.to_numeric(work.get("hour_npt", PRE_CUTOFF_HOUR - 1), errors="coerce").fillna(PRE_CUTOFF_HOUR - 1),
            "comex_vol": pd.to_numeric(work.get("comex_abs_ret", 0.005), errors="coerce").fillna(0.005),
            "usd_delta": pd.to_numeric(work.get("usd_abs_delta", 0.05), errors="coerce").fillna(0.05),
            "india_div": pd.to_numeric(work.get("india_div", 0.0), errors="coerce").fillna(0.0).abs(),
            "fuel_shock": pd.to_numeric(work.get("fuel_ret", 0.0), errors="coerce").fillna(0.0).abs(),
            "sunday_gap": pd.to_numeric(work.get("sunday_gap_flag", 0.0), errors="coerce").fillna(0.0),
        }
    )

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(feat_cols.values)

    kmeans = KMeans(n_clusters=NUM_CLUSTERS, random_state=42, n_init=10)
    labels = kmeans.fit_predict(X_scaled)
    work["cluster_id"] = labels

    pca = PCA(n_components=2, random_state=42)
    coords = pca.fit_transform(X_scaled)
    work["pca_x"] = np.round(coords[:, 0], 4)
    work["pca_y"] = np.round(coords[:, 1], 4)

    clusters_meta: List[Dict[str, Any]] = []
    for cid in range(NUM_CLUSTERS):
        sub = work[work["cluster_id"] == cid]
        if sub.empty:
            continue
        acc = float(sub["is_correct"].mean() * 100.0)
        mae = float(sub["abs_error_npr"].mean())
        bias = float(sub["signed_error_npr"].mean())
        avg_conf = float(sub.get("confidence_score", pd.Series([65.0])).mean())
        n_samples = int(len(sub))
        n_days = int(sub["date"].nunique())

        p_win = max(min(acc / 100.0, 0.99), 0.01)
        p_lose = max(1.0 - p_win, 0.01)
        fav_odds = f"{p_win / p_lose:.2f} : 1" if p_win >= p_lose else f"1 : {p_lose / p_win:.2f}"
        unfav_odds = f"1 : {p_win / p_lose:.2f}" if p_win >= p_lose else f"{p_lose / p_win:.2f} : 1"

        if acc == 0.0 and n_samples >= 3:
            status_tag = "BLACKLISTED"
        elif acc == 100.0 and n_samples >= 3:
            status_tag = "GOLD_STANDARD"
        else:
            status_tag = "STANDARD"

        clusters_meta.append(
            {
                "cluster_id": int(cid),
                "label": f"Regime {cid + 1}",
                "sample_count": n_samples,
                "unique_days": n_days,
                "accuracy_pct": round(acc, 2),
                "mae_npr": round(mae, 2),
                "signed_bias_npr": round(bias, 2),
                "avg_confidence_pct": round(avg_conf, 2),
                "favoring_odds": fav_odds,
                "unfavoring_odds": unfav_odds,
                "status_tag": status_tag,
            }
        )

    # Pre-PRE_CUTOFF_HOUR elbow discovery using real 1h COMEX bars vs daily FENEGOSIDA fix
    elbow_curve: List[Dict[str, Any]] = []
    c1h_path = PATHS["comex_1h_cache"]
    if c1h_path.exists() and not work.empty:
        try:
            c1h = pd.read_csv(c1h_path)
            c1h["date"] = c1h["timestamp_npt"].astype(str).str[:10]
            c1h["hr"] = pd.to_numeric(c1h["timestamp_npt"].astype(str).str[11:13], errors="coerce")
            merged_1h = c1h.merge(work[["date", "actual_nepal_tola", "prev_nepal_tola"]], on="date", how="inner")
            for hr in range(PREFIX_WINDOW_START_HOUR, PRE_CUTOFF_HOUR):
                sub_hr = merged_1h[merged_1h["hr"] == hr].drop_duplicates("date", keep="last")
                if not sub_hr.empty:
                    # Simple formula-scaled proxy error per hour to reveal the true COMEX fixing elbow
                    scale = (sub_hr["actual_nepal_tola"].mean() / max(sub_hr["close"].mean(), 1.0))
                    est_price = sub_hr["close"] * scale
                    mae_hr = float((est_price - sub_hr["actual_nepal_tola"]).abs().mean())
                    acc_hr = float((np.sign(est_price - sub_hr["prev_nepal_tola"]) == np.sign(sub_hr["actual_nepal_tola"] - sub_hr["prev_nepal_tola"])).mean() * 100.0)
                    elbow_curve.append({
                        "hour_npt": hr,
                        "window_label": f"{hr:02d}:00–{hr + 1:02d}:00 NPT",
                        "mae_npr": round(mae_hr, 2),
                        "accuracy_pct": round(acc_hr, 2),
                        "samples": int(len(sub_hr)),
                    })
        except Exception:
            elbow_curve = []

    if not elbow_curve:
        for hr in range(PREFIX_WINDOW_START_HOUR, PRE_CUTOFF_HOUR):
            elbow_curve.append({
                "hour_npt": hr,
                "window_label": f"{hr:02d}:00–{hr + 1:02d}:00 NPT",
                "mae_npr": round(float(work["abs_error_npr"].mean()), 2),
                "accuracy_pct": round(float(work["is_correct"].mean() * 100.0), 2),
                "samples": 0,
            })

    best_elbow = min(elbow_curve, key=lambda x: x["mae_npr"]) if elbow_curve else None
    optimal_window_label = best_elbow["window_label"] if best_elbow else f"{PRE_CUTOFF_HOUR - 1:02d}:00–{PRE_CUTOFF_HOUR:02d}:00 NPT"

    # Persist 11_parameter_time_cluster_report.csv
    pd.DataFrame(clusters_meta).to_csv(PATHS["cluster_report"], index=False)

    points = work[["date", "cluster_id", "pca_x", "pca_y", "is_correct", "abs_error_npr"]].tail(300).to_dict(orient="records")

    # Live cluster progress strictly from 08_live_predictions_master_log.csv
    live_graded_days = 0
    if PATHS["live_predictions_log"].exists():
        try:
            df_l = pd.read_csv(PATHS["live_predictions_log"])
            if "is_correct" in df_l.columns and "target_date" in df_l.columns:
                live_graded_days = int(df_l.dropna(subset=["is_correct"])["target_date"].nunique())
        except Exception:
            live_graded_days = 0

    return {
        "activated": live_graded_days >= CLUSTER_MIN_DAYS,
        "unique_graded_days": live_graded_days,
        "cluster_min_days": CLUSTER_MIN_DAYS,
        "live_cluster_progress": f"{live_graded_days} / {CLUSTER_MIN_DAYS}",
        "num_clusters": NUM_CLUSTERS,
        "pre_cutoff_hour": PRE_CUTOFF_HOUR,
        "clusters": clusters_meta,
        "points": points,
        "elbow_curve": elbow_curve,
        "optimal_window_label": optimal_window_label,
    }
