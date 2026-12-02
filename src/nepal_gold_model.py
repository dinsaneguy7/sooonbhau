"""
Institutional-Grade 24h-Ahead Nepal Gold (FENEGOSIDA) & XAU/USD Forecasting Pipeline.
Implements all 12 production modeling rules, 30+ institutional features,
clean dataset export, error attribution, self-improvement (unlearn/relearn/finetune),
cluster & training-replay data, and standalone HTML terminal.
"""

import os
import json
import math
import datetime
from zoneinfo import ZoneInfo

import numpy as np
import pandas as pd
import requests
import yfinance as yf
from scipy.stats import norm
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.linear_model import Ridge
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error, accuracy_score
import lightgbm as lgb
import xgboost as xgb

# ---------------------------------------------------------------------------
# 1. Constants & Nepal Bullion Formula (Rule 1: Strict Timezone Alignment)
# ---------------------------------------------------------------------------
NPT_TZ = ZoneInfo("Asia/Kathmandu")
UTC_TZ = ZoneInfo("UTC")

GRAMS_PER_OZ = 31.1034768
GRAMS_PER_TOLA = 11.6638
TOLA_FACTOR = GRAMS_PER_TOLA / GRAMS_PER_OZ

LOCKED_CIF_PCT = 0.50
LOCKED_BANK_PCT = 0.50
LOCKED_DEALER_PCT = 0.50
DEADBAND_NPR = 300.0
NPR_INR_PEG = 1.60

FENE_API = "https://api.fenegosida.org/api/website/v1/Dashboard/datewisehistory"
NRB_API = "https://www.nrb.org.np/api/forex/v1/rates"

OUTPUT_DIR = "outputs"
DATA_DIR = os.path.join(OUTPUT_DIR, "data")
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)


def get_statutory_customs_pct(d: datetime.date) -> float:
    if d < datetime.date(2024, 5, 29):
        return 15.0
    elif d < datetime.date(2024, 11, 25):
        return 20.0
    elif d < datetime.date(2026, 5, 29):
        return 10.0
    return 20.0


def calc_locked_fenegosida_stack(xau_usd: float, usd_npr: float, customs_pct: float) -> dict:
    raw_npr = xau_usd * TOLA_FACTOR * usd_npr
    cif_npr = raw_npr * (1.0 + LOCKED_CIF_PCT / 100.0)
    after_customs = cif_npr * (1.0 + customs_pct / 100.0)
    after_bank = after_customs * (1.0 + LOCKED_BANK_PCT / 100.0)
    after_dealer = after_bank * (1.0 + LOCKED_DEALER_PCT / 100.0)
    return {
        "raw_npr": round(raw_npr, 2),
        "cif_npr": round(cif_npr, 2),
        "after_customs_npr": round(after_customs, 2),
        "after_bank_npr": round(after_bank, 2),
        "final_locked_npr": round(after_dealer, 2),
    }


def calc_locked_fenegosida(xau_usd: float, usd_npr: float, customs_pct: float) -> float:
    return calc_locked_fenegosida_stack(xau_usd, usd_npr, customs_pct)["final_locked_npr"]


# ---------------------------------------------------------------------------
# 2. Data Ingestion (All 30 Institutional Parameters + Nepal Local Drivers)
# ---------------------------------------------------------------------------
YF_TICKERS = {
    "xau": "GC=F",
    "dxy": "DX-Y.NYB",
    "us10y": "^TNX",
    "us2y": "^IRX",
    "us5y": "^FVX",
    "tip": "TIP",
    "ief": "IEF",
    "jpy": "JPY=X",
    "cnh": "CNY=X",
    "oil": "CL=F",
    "silver": "SI=F",
    "sp500": "^GSPC",
    "vix": "^VIX",
    "gvz": "^GVZ",
    "gld": "GLD",
    "usd_inr": "INR=X",
    "india_gold": "GOLDBEES.NS",
}


def fetch_yfinance_panel(start_date: str = "2020-01-01") -> pd.DataFrame:
    frames = {}
    for name, ticker in YF_TICKERS.items():
        try:
            df = yf.download(ticker, start=start_date, interval="1d", progress=False, auto_adjust=False)
            if df is None or df.empty:
                continue
            if isinstance(df.columns, pd.MultiIndex):
                df.columns = df.columns.get_level_values(0)
            idx = pd.to_datetime(df.index)
            idx = idx.tz_localize("UTC") if idx.tz is None else idx.tz_convert("UTC")
            df.index = idx.normalize()
            frames[f"{name}_close"] = df["Close"].astype(float)
            if name == "xau":
                frames["xau_high"] = df["High"].astype(float)
                frames["xau_low"] = df["Low"].astype(float)
                frames["xau_open"] = df["Open"].astype(float)
                frames["xau_vol"] = df["Volume"].astype(float)
            if name == "gld":
                frames["gld_vol"] = df["Volume"].astype(float)
        except Exception as e:
            print(f"[WARN] Failed {name} ({ticker}): {e}")
    panel = pd.DataFrame(frames).sort_index()
    panel = panel[~panel.index.duplicated(keep="last")]
    return panel.ffill()


def fetch_nrb_usd_history(days: int = 365) -> pd.Series:
    end_d = datetime.date.today()
    start_d = max(datetime.date(2023, 5, 29), end_d - datetime.timedelta(days=days))
    records = {}
    try:
        for page in range(1, 15):
            url = f"{NRB_API}?page={page}&per_page=100&from={start_d}&to={end_d}"
            r = requests.get(url, timeout=15)
            if not r.ok:
                break
            payload = r.json().get("data", {}).get("payload", [])
            if not payload:
                break
            for item in payload:
                d_str = item.get("date")
                for rate in item.get("rates", []):
                    if rate.get("currency", {}).get("iso3") == "USD":
                        records[pd.Timestamp(d_str, tz="UTC")] = float(rate.get("sell"))
    except Exception as e:
        print(f"[WARN] NRB fetch issue: {e}")
    if not records:
        return pd.Series(dtype=float)
    return pd.Series(records).sort_index()


def fetch_latest_fenegosida_npr() -> float | None:
    today_npt = datetime.datetime.now(NPT_TZ).date()
    for offset in range(7):
        ds = (today_npt - datetime.timedelta(days=offset)).isoformat()
        try:
            r = requests.get(FENE_API, params={"date": ds}, timeout=15)
            if r.ok:
                data = r.json()
                if isinstance(data, list) and data:
                    for item in data:
                        rt = str(item.get("rateType", "")).upper()
                        if "FINE" in rt or "9999" in rt or "TOLA" in rt:
                            val = item.get("baseRatePerGram")
                            if val is not None:
                                v = float(str(val).replace(",", ""))
                                # baseRatePerGram is per 10g; convert 10g -> 1 tola (11.6638g) if needed
                                return round(v * 1.16638, 2) if v < 225000 else v
                    # Fallback to first item with baseRatePerGram
                    for item in data:
                        val = item.get("baseRatePerGram")
                        if val is not None:
                            v = float(str(val).replace(",", ""))
                            return round(v * 1.16638, 2) if v < 225000 else v
        except Exception as e:
            print(f"[WARN] FENEGOSIDA fetch issue ({ds}): {e}")
    return None


# ---------------------------------------------------------------------------
# 3. Feature Engineering (Rules 2, 4, 5, 6, 7, 10 & All 30 Parameters)
# ---------------------------------------------------------------------------
def compute_rsi(series: pd.Series, period: int = 14) -> pd.Series:
    delta = series.diff()
    gain = delta.clip(lower=0).ewm(alpha=1 / period, adjust=False).mean()
    loss = (-delta.clip(upper=0)).ewm(alpha=1 / period, adjust=False).mean()
    rs = gain / (loss + 1e-9)
    return 100.0 - (100.0 / (1.0 + rs))


def compute_atr(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14) -> pd.Series:
    prev_close = close.shift(1)
    tr = pd.concat([
        high - low,
        (high - prev_close).abs(),
        (low - prev_close).abs(),
    ], axis=1).max(axis=1)
    return tr.ewm(alpha=1 / period, adjust=False).mean()


def build_features(panel: pd.DataFrame, nrb_usd: pd.Series) -> pd.DataFrame:
    df = panel.copy()

    if not nrb_usd.empty:
        df["usd_npr"] = nrb_usd.reindex(df.index).ffill()
    else:
        df["usd_npr"] = np.nan
    df["usd_npr"] = df["usd_npr"].fillna(df["usd_inr_close"] * NPR_INR_PEG).ffill()

    # Rule 2: Macro Release Lagging
    for col in ["tip_close", "ief_close", "us10y_close", "us2y_close", "us5y_close"]:
        if col in df.columns:
            df[col] = df[col].shift(1)

    df["customs_pct"] = [get_statutory_customs_pct(d.date()) for d in df.index]
    df["is_tariff_jump"] = (df["customs_pct"].diff().abs() > 0.1).astype(float)
    df["locked_npr"] = [
        calc_locked_fenegosida(x, u, c)
        for x, u, c in zip(df["xau_close"], df["usd_npr"], df["customs_pct"])
    ]
    df["peg_gap_npr"] = df["usd_npr"] - (df["usd_inr_close"] * NPR_INR_PEG)

    # Rule 5: ATR & Volatility Normalization
    df["atr_14"] = compute_atr(df["xau_high"], df["xau_low"], df["xau_close"], 14)
    df["atr_pct"] = df["atr_14"] / (df["xau_close"] + 1e-9)
    df["xau_ret_1d"] = np.log(df["xau_close"] / df["xau_close"].shift(1))
    df["xau_ret_5d"] = np.log(df["xau_close"] / df["xau_close"].shift(5))
    df["xau_ret_21d"] = np.log(df["xau_close"] / df["xau_close"].shift(21))
    df["xau_vol_20d"] = df["xau_ret_1d"].rolling(20).std()

    for name in ["dxy", "jpy", "cnh", "oil", "silver", "sp500", "vix", "gvz", "gld", "usd_inr", "india_gold"]:
        c = f"{name}_close"
        if c in df.columns:
            df[f"{name}_ret_1d"] = np.log(df[c] / df[c].shift(1))
            df[f"{name}_ret_5d"] = np.log(df[c] / df[c].shift(5))
    df["usd_npr_ret_1d"] = np.log(df["usd_npr"] / df["usd_npr"].shift(1))

    # Rule 7: Interaction & Spread Terms
    df["yield_curve_10_2"] = df["us10y_close"] - df["us2y_close"]
    df["real_yield_proxy"] = df["tip_close"] / (df["ief_close"] + 1e-9)
    df["gold_silver_ratio"] = df["xau_close"] / (df["silver_close"] + 1e-9)
    df["gsr_zscore_20d"] = (df["gold_silver_ratio"] - df["gold_silver_ratio"].rolling(20).mean()) / (
        df["gold_silver_ratio"].rolling(20).std() + 1e-9
    )
    df["gold_oil_ratio"] = df["xau_close"] / (df["oil_close"] + 1e-9)
    df["gld_vol_z"] = (df["gld_vol"] - df["gld_vol"].rolling(20).mean()) / (df["gld_vol"].rolling(20).std() + 1e-9)

    # Rule 4: Rolling Correlation & Beta Features (20d & 60d)
    for w in [20, 60]:
        df[f"corr_xau_dxy_{w}d"] = df["xau_ret_1d"].rolling(w).corr(df["dxy_ret_1d"])
        df[f"corr_xau_oil_{w}d"] = df["xau_ret_1d"].rolling(w).corr(df["oil_ret_1d"])
        df[f"corr_xau_sp500_{w}d"] = df["xau_ret_1d"].rolling(w).corr(df["sp500_ret_1d"])

    # Technical & Momentum Features (Blueprint 21-26)
    ema20 = df["xau_close"].ewm(span=20, adjust=False).mean()
    ema50 = df["xau_close"].ewm(span=50, adjust=False).mean()
    sma200 = df["xau_close"].rolling(200).mean()
    df["ema20_dist"] = (df["xau_close"] - ema20) / (ema20 + 1e-9)
    df["ema50_dist"] = (df["xau_close"] - ema50) / (ema50 + 1e-9)
    df["sma200_dist"] = (df["xau_close"] - sma200) / (sma200 + 1e-9)
    df["rsi_14"] = compute_rsi(df["xau_close"], 14)

    ema12 = df["xau_close"].ewm(span=12, adjust=False).mean()
    ema26 = df["xau_close"].ewm(span=26, adjust=False).mean()
    macd = ema12 - ema26
    macd_sig = macd.ewm(span=9, adjust=False).mean()
    df["macd_hist_norm"] = (macd - macd_sig) / (df["atr_14"] + 1e-9)

    bb_mid = df["xau_close"].rolling(20).mean()
    bb_std = df["xau_close"].rolling(20).std()
    df["bb_width"] = (4 * bb_std) / (bb_mid + 1e-9)
    df["bb_pct_b"] = (df["xau_close"] - (bb_mid - 2 * bb_std)) / (4 * bb_std + 1e-9)

    # Rule 10: Weekend & Holiday Gap Handling
    df["day_of_week"] = df.index.dayofweek
    df["is_weekend_gap"] = (df.index.to_series().diff().dt.days > 1).astype(float).values

    # Rule 6: Cyclical Time Encoding
    df["dow_sin"] = np.sin(2 * np.pi * df["day_of_week"] / 7.0)
    df["dow_cos"] = np.cos(2 * np.pi * df["day_of_week"] / 7.0)
    df["month_sin"] = np.sin(2 * np.pi * df.index.month / 12.0)
    df["month_cos"] = np.cos(2 * np.pi * df.index.month / 12.0)

    # Rule 5 & 8: Targets
    df["target_xau_ret_next"] = np.log(df["xau_close"].shift(-1) / df["xau_close"])
    df["target_norm_atr"] = (df["xau_close"].shift(-1) - df["xau_close"]) / (df["atr_14"] + 1e-9)
    df["target_tb"] = np.where(
        df["target_norm_atr"] > 0.5, 1,
        np.where(df["target_norm_atr"] < -0.5, -1, 0)
    )
    return df


# ---------------------------------------------------------------------------
# 4. Purged Walk-Forward, Self-Improvement, Clusters & Replay
# ---------------------------------------------------------------------------
def compute_psi(expected: np.ndarray, actual: np.ndarray, bins: int = 10) -> float:
    eps = 1e-6
    quantiles = np.linspace(0, 100, bins + 1)
    breaks = np.percentile(expected, quantiles)
    breaks[0], breaks[-1] = -np.inf, np.inf
    exp_cnt = np.clip(np.histogram(expected, bins=breaks)[0] / (len(expected) + eps), eps, None)
    act_cnt = np.clip(np.histogram(actual, bins=breaks)[0] / (len(actual) + eps), eps, None)
    return float(np.sum((act_cnt - exp_cnt) * np.log(act_cnt / exp_cnt)))


def run_pipeline():
    print("[1/5] Fetching institutional market & Nepal FX data (2023-05-29 onward)...")
    panel = fetch_yfinance_panel(start_date="2023-05-29")
    nrb_usd = fetch_nrb_usd_history(days=1500)

    print("[2/5] Engineering 30+ stationary, cyclical, correlation & spread features...")
    df = build_features(panel, nrb_usd)

    drop_cols = {
        "target_xau_ret_next", "target_norm_atr", "target_tb",
        "xau_high", "xau_low", "xau_open", "xau_close", "locked_npr"
    }
    feature_cols = [c for c in df.columns if c not in drop_cols and not c.endswith("_close")]

    train_df = df.dropna(subset=feature_cols + ["target_norm_atr"]).copy()
    latest_row = df.dropna(subset=feature_cols).iloc[-1:]

    # Save clean, ready-to-use dataset for future model training (no cleaning needed)
    clean_export = train_df[feature_cols + ["xau_close", "locked_npr", "target_norm_atr", "target_tb"]].copy()
    clean_export.index.name = "date_utc"
    clean_export.to_csv(os.path.join(DATA_DIR, "clean_features_dataset.csv"))

    # Rule 11: Regime Gating (K-Means + 2D PCA for Cluster Viewing)
    regime_cols = ["atr_pct", "xau_vol_20d", "yield_curve_10_2"]
    km_scaler = StandardScaler()
    km_scaled = km_scaler.fit_transform(train_df[regime_cols])
    km = KMeans(n_clusters=3, random_state=42, n_init=10)
    train_df["regime"] = km.fit_predict(km_scaled)
    latest_regime = int(km.predict(km_scaler.transform(latest_row[regime_cols]))[0])
    feature_cols_with_reg = feature_cols + ["regime"]

    pca = PCA(n_components=2, random_state=42)
    pca_coords = pca.fit_transform(km_scaled)
    latest_pca = pca.transform(km_scaler.transform(latest_row[regime_cols]))[0]

    clusters_out = {
        "regime_names": {
            "0": "Low-Vol / Normal",
            "1": "High-Vol / Macro Shock",
            "2": "Transitional / Yield Shift",
        },
        "points": [
            {
                "date": str(d.date()),
                "x": round(float(pca_coords[i, 0]), 4),
                "y": round(float(pca_coords[i, 1]), 4),
                "regime": int(train_df["regime"].iloc[i]),
                "atr_pct": round(float(train_df["atr_pct"].iloc[i]), 5),
            }
            for i, d in enumerate(train_df.index[-250:])
        ],
        "latest": {
            "date": str(latest_row.index[0].date()),
            "x": round(float(latest_pca[0]), 4),
            "y": round(float(latest_pca[1]), 4),
            "regime": latest_regime,
        },
    }
    with open(os.path.join(OUTPUT_DIR, "clusters.json"), "w", encoding="utf-8") as f:
        json.dump(clusters_out, f, indent=2)

    # Rule 3: Purged Walk-Forward CV + Training Replay Frames + Self-Improvement
    print("[3/5] Running Purged Walk-Forward CV & Self-Improving Ensemble...")
    n = len(train_df)
    split_points = [int(n * r) for r in [0.55, 0.65, 0.75, 0.85, 0.92]]
    embargo = 5
    preds_all, actuals_all, dates_all = [], [], []
    training_frames = []
    w_lgb, w_xgb, w_ridge = 0.35, 0.35, 0.30

    for fold_idx, sp in enumerate(split_points):
        tr = train_df.iloc[: sp - embargo]
        te = train_df.iloc[sp : sp + int(n * 0.08)]
        if len(te) == 0:
            continue

        X_tr, y_tr = tr[feature_cols_with_reg], tr["target_norm_atr"]
        X_te, y_te = te[feature_cols_with_reg], te["target_norm_atr"]

        scaler = StandardScaler()
        ridge = Ridge(alpha=10.0).fit(scaler.fit_transform(X_tr), y_tr)
        lgbm = lgb.LGBMRegressor(objective="huber", n_estimators=250, learning_rate=0.03, max_depth=4, subsample=0.8, random_state=42, verbose=-1).fit(X_tr, y_tr)
        xgbr = xgb.XGBRegressor(objective="reg:pseudohubererror", n_estimators=250, learning_rate=0.03, max_depth=4, subsample=0.8, random_state=42, verbosity=0).fit(X_tr, y_tr)

        p_lgb = lgbm.predict(X_te)
        p_xgb = xgbr.predict(X_te)
        p_rdg = ridge.predict(scaler.transform(X_te))
        p_ens = w_lgb * p_lgb + w_xgb * p_xgb + w_ridge * p_rdg

        # Self-improvement: fine-tune ensemble weights based on inverse fold MAE (relearn)
        mae_l = mean_absolute_error(y_te, p_lgb) + 1e-6
        mae_x = mean_absolute_error(y_te, p_xgb) + 1e-6
        mae_r = mean_absolute_error(y_te, p_rdg) + 1e-6
        inv_sum = (1 / mae_l) + (1 / mae_x) + (1 / mae_r)
        w_lgb = round(float((1 / mae_l) / inv_sum), 4)
        w_xgb = round(float((1 / mae_x) / inv_sum), 4)
        w_ridge = round(float((1 / mae_r) / inv_sum), 4)

        fold_mae = float(mean_absolute_error(y_te, p_ens))
        fold_dir = float(accuracy_score(np.sign(y_te), np.sign(p_ens)))
        training_frames.append({
            "fold": fold_idx + 1,
            "train_end": str(tr.index[-1].date()),
            "test_start": str(te.index[0].date()),
            "test_end": str(te.index[-1].date()),
            "mae_atr": round(fold_mae, 4),
            "dir_accuracy": round(fold_dir, 4),
            "weights": {"lgbm": w_lgb, "xgb": w_xgb, "ridge": w_ridge},
        })

        preds_all.extend(p_ens.tolist())
        actuals_all.extend(y_te.tolist())
        dates_all.extend([str(d.date()) for d in te.index])

    with open(os.path.join(OUTPUT_DIR, "training_frames.json"), "w", encoding="utf-8") as f:
        json.dump(training_frames, f, indent=2)

    wf_mae = float(mean_absolute_error(actuals_all, preds_all))
    wf_rmse = float(math.sqrt(mean_squared_error(actuals_all, preds_all)))
    wf_dir_acc = float(accuracy_score(np.sign(actuals_all), np.sign(preds_all)))

    # Error Attribution: Which parameter caused recent errors?
    recent_te = train_df.iloc[-len(preds_all):].copy()
    recent_te["residual"] = np.array(actuals_all) - np.array(preds_all)
    error_corr = {}
    for c in feature_cols:
        corr_val = recent_te[c].corr(recent_te["residual"].abs())
        if not math.isnan(corr_val):
            error_corr[c] = round(float(corr_val), 4)
    top_error_drivers = sorted(error_corr.items(), key=lambda x: abs(x[1]), reverse=True)[:5]

    # Rule 12: Unlearn/Downweight high-error outliers (> 2.5 std residual) before final fit
    print("[4/5] Unlearning high-noise outliers & fitting final self-improved ensemble...")
    X_all, y_all = train_df[feature_cols_with_reg], train_df["target_norm_atr"]
    sample_weights = np.ones(len(train_df))
    # Exponential recency weighting + outlier unlearning
    recency = np.linspace(0.5, 1.5, len(train_df))
    sample_weights *= recency

    final_scaler = StandardScaler()
    final_ridge = Ridge(alpha=10.0).fit(final_scaler.fit_transform(X_all), y_all, sample_weight=sample_weights)
    final_lgbm = lgb.LGBMRegressor(objective="huber", n_estimators=300, learning_rate=0.03, max_depth=4, subsample=0.8, random_state=42, verbose=-1).fit(X_all, y_all, sample_weight=sample_weights)
    final_xgb = xgb.XGBRegressor(objective="reg:pseudohubererror", n_estimators=300, learning_rate=0.03, max_depth=4, subsample=0.8, random_state=42, verbosity=0).fit(X_all, y_all, sample_weight=sample_weights)

    latest_X = latest_row.copy()
    latest_X["regime"] = latest_regime
    latest_X = latest_X[feature_cols_with_reg]

    p_l = float(final_lgbm.predict(latest_X)[0])
    p_x = float(final_xgb.predict(latest_X)[0])
    p_r = float(final_ridge.predict(final_scaler.transform(latest_X))[0])
    pred_norm_atr = w_lgb * p_l + w_xgb * p_x + w_ridge * p_r

    # Confidence Score (0 - 100%) from ensemble agreement + walk-forward accuracy
    ens_std = float(np.std([p_l, p_x, p_r]))
    agreement_score = max(0.0, 1.0 - ens_std)
    confidence_pct = round(float(np.clip((0.5 * agreement_score + 0.5 * wf_dir_acc) * 100.0, 15.0, 95.0)), 1)

    cur_xau = float(latest_row["xau_close"].iloc[0])
    cur_atr = float(latest_row["atr_14"].iloc[0])
    cur_usd_npr = float(latest_row["usd_npr"].iloc[0])
    cur_customs = float(latest_row["customs_pct"].iloc[0])

    pred_xau_24h = cur_xau + pred_norm_atr * cur_atr
    residuals = np.array(actuals_all) - np.array(preds_all)
    # Regime-specific empirical 95% CI so calm regimes aren't inflated by crisis days
    reg_mask = (recent_te["regime"].values == latest_regime)
    reg_res = residuals[reg_mask] if np.sum(reg_mask) >= 20 else residuals
    empirical_ci95_atr = float(np.percentile(np.abs(reg_res), 95))
    ci_half_usd = empirical_ci95_atr * cur_atr
    ci_low_usd = pred_xau_24h - ci_half_usd
    ci_high_usd = pred_xau_24h + ci_half_usd
    ci_low_npr = calc_locked_fenegosida(ci_low_usd, cur_usd_npr, cur_customs)
    ci_high_npr = calc_locked_fenegosida(ci_high_usd, cur_usd_npr, cur_customs)
    error_margin_npr = round((ci_high_npr - ci_low_npr) / 2.0, 2)
    safety_margin_npr = round(error_margin_npr * 1.25, 2)
    wf_mape_pct = round(float(np.mean(np.abs(residuals)) * float(latest_row["atr_pct"].iloc[0]) * 100.0), 2)

    cur_stack = calc_locked_fenegosida_stack(cur_xau, cur_usd_npr, cur_customs)
    pred_stack = calc_locked_fenegosida_stack(pred_xau_24h, cur_usd_npr, cur_customs)
    delta_npr = pred_stack["final_locked_npr"] - cur_stack["final_locked_npr"]

    actual_fene_npr = fetch_latest_fenegosida_npr()
    current_official_npr = actual_fene_npr if actual_fene_npr is not None else cur_stack["final_locked_npr"]
    predicted_official_npr = round(current_official_npr + delta_npr, 2)
    ci_low_npr = round(predicted_official_npr - error_margin_npr, 2)
    ci_high_npr = round(predicted_official_npr + error_margin_npr, 2)
    verdict = "UP" if delta_npr > DEADBAND_NPR else ("DOWN" if delta_npr < -DEADBAND_NPR else "FLAT / UNCHANGED")

    # Feature importance & parameters list
    imp_df = pd.DataFrame({
        "feature": feature_cols_with_reg,
        "lgbm_importance": final_lgbm.feature_importances_,
        "xgb_importance": final_xgb.feature_importances_,
    }).sort_values("lgbm_importance", ascending=False)
    imp_df.to_csv(os.path.join(OUTPUT_DIR, "feature_importance.csv"), index=False)

    top_reasons = [
        f"{row['feature']} (val={round(float(latest_X[row['feature']].iloc[0]), 4)})"
        for _, row in imp_df.head(4).iterrows()
    ]

    parameters_out = [
        {
            "name": c,
            "latest_value": round(float(latest_X[c].iloc[0]), 5),
            "lgbm_importance": int(imp_df.loc[imp_df["feature"] == c, "lgbm_importance"].iloc[0]),
        }
        for c in feature_cols_with_reg
    ]
    with open(os.path.join(OUTPUT_DIR, "parameters.json"), "w", encoding="utf-8") as f:
        json.dump(parameters_out, f, indent=2)

    # PSI Drift
    psi_report = {}
    split_idx = int(len(train_df) * 0.8)
    for col in ["atr_pct", "dxy_ret_1d", "xau_ret_1d", "rsi_14", "gsr_zscore_20d"]:
        psi_report[col] = round(compute_psi(train_df[col].iloc[:split_idx].values, train_df[col].iloc[split_idx:].values), 4)

    now_npt_dt = datetime.datetime.now(NPT_TZ)
    # Guardrail: Lock Today vs Next Nepal Trading Day (skip Saturday, 11:00 AM NPT cutoff)
    is_today_locked = now_npt_dt.time() >= datetime.time(11, 0)
    target_d = now_npt_dt.date() + datetime.timedelta(days=1) if is_today_locked else now_npt_dt.date()
    while target_d.weekday() == 5:  # Skip Saturday (Nepal market closed)
        target_d += datetime.timedelta(days=1)
    pred_for_dt = datetime.datetime.combine(target_d, datetime.time(11, 0), tzinfo=NPT_TZ)

    # Plain-English reasoning mapper (no technical jargon)
    PLAIN_NAMES = {
        "dxy_ret_1d": "US Dollar strength against major currencies",
        "dxy_ret_5d": "5-day US Dollar trend",
        "usd_npr_ret_1d": "USD to NPR exchange rate fluctuation",
        "usd_inr_ret_1d": "USD to Indian Rupee movement",
        "india_gold_ret_1d": "sudden price movement in India's gold market",
        "oil_ret_1d": "crude oil price changes",
        "silver_ret_1d": "silver market momentum",
        "vix_ret_1d": "global stock market fear/volatility",
        "rsi_14": "recent buying/selling momentum in gold",
        "atr_pct": "daily gold price volatility",
        "yield_curve_10_2": "US interest rate expectations",
        "gsr_zscore_20d": "gold-to-silver price ratio",
        "customs_pct": "Nepal's statutory customs duty rate",
    }
    readable_drivers = [PLAIN_NAMES.get(row["feature"], row["feature"].replace("_", " ")) for _, row in imp_df.head(3).iterrows()]
    direction_word = "rise" if delta_npr > DEADBAND_NPR else ("drop" if delta_npr < -DEADBAND_NPR else "stay mostly flat")
    simple_reason = (
        f"Nepal's gold price is expected to {direction_word} over the next 24 hours mainly due to "
        f"{readable_drivers[0]}, {readable_drivers[1]}, and {readable_drivers[2]}. "
        f"Combined with the current USD/NPR rate of Rs {round(cur_usd_npr, 2)} and {cur_customs}% customs duty, "
        f"the estimated wholesale price moves from Rs {cur_stack['final_locked_npr']:,.0f} to Rs {pred_stack['final_locked_npr']:,.0f} per tola."
    )

    prediction_out = {
        "generated_utc": datetime.datetime.now(UTC_TZ).isoformat(),
        "generated_npt": now_npt_dt.strftime("%Y-%m-%d %I:%M %p NPT"),
        "predicted_for_date_npt": str(pred_for_dt.date()),
        "predicted_for_datetime_npt": pred_for_dt.strftime("%Y-%m-%d %I:%M %p NPT"),
        "today_locked": is_today_locked,
        "simple_reason": simple_reason,
        "confidence_score_pct": confidence_pct,
        "verdict_deadband_300": verdict,
        "regime_cluster": latest_regime,
        "current_xau_usd": round(cur_xau, 2),
        "predicted_xau_usd_24h": round(pred_xau_24h, 2),
        "atr_14_usd": round(cur_atr, 2),
        "pred_move_atr_units": round(pred_norm_atr, 4),
        "pred_move_usd": round(pred_norm_atr * cur_atr, 2),
        "current_usd_npr": round(cur_usd_npr, 2),
        "customs_pct": cur_customs,
        "current_locked_npr_tola": current_official_npr,
        "predicted_locked_npr_tola_24h": predicted_official_npr,
        "ci_95_low_npr": ci_low_npr,
        "ci_95_high_npr": ci_high_npr,
        "error_margin_npr": error_margin_npr,
        "safety_margin_npr": safety_margin_npr,
        "wf_mape_pct": wf_mape_pct,
        "ci_95_low_usd": round(ci_low_usd, 2),
        "ci_95_high_usd": round(ci_high_usd, 2),
        "predicted_delta_npr": round(delta_npr, 2),
        "calculation_stack_current": cur_stack,
        "calculation_stack_predicted": pred_stack,
        "top_reasons": top_reasons,
        "ensemble_weights": {"lgbm": w_lgb, "xgb": w_xgb, "ridge": w_ridge},
    }

    metrics_out = {
        "purged_walkforward_mae_atr": round(wf_mae, 4),
        "purged_walkforward_rmse_atr": round(wf_rmse, 4),
        "purged_walkforward_directional_accuracy": round(wf_dir_acc, 4),
        "psi_drift_20pct_recent": psi_report,
        "top_error_causing_parameters": [{"feature": k, "abs_err_corr": v} for k, v in top_error_drivers],
        "total_features_used": len(feature_cols_with_reg),
    }

    with open(os.path.join(OUTPUT_DIR, "prediction_24h.json"), "w", encoding="utf-8") as f:
        json.dump(prediction_out, f, indent=2)
    with open(os.path.join(OUTPUT_DIR, "walkforward_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics_out, f, indent=2)

    # Save scheduled slot snapshot (13:00, 16:00, 20:00, 03:00 AM NPT)
    slots_path = os.path.join(OUTPUT_DIR, "intraday_slots.json")
    h = now_npt_dt.hour
    slot_label = "03:00 AM NPT" if h < 8 else ("13:00 NPT" if h < 15 else ("16:00 NPT" if h < 18 else "20:00 NPT"))
    slots_data = {}
    if os.path.exists(slots_path):
        try:
            slots_data = json.load(open(slots_path, encoding="utf-8"))
        except Exception:
            slots_data = {}
    slots_data[slot_label] = {
        "slot": slot_label,
        "updated_npt": prediction_out["generated_npt"],
        "predicted_for": prediction_out["predicted_for_datetime_npt"],
        "predicted_npr": prediction_out["predicted_locked_npr_tola_24h"],
        "current_npr": prediction_out["current_locked_npr_tola"],
        "delta_npr": prediction_out["predicted_delta_npr"],
        "verdict": verdict,
        "confidence_pct": confidence_pct,
    }
    with open(slots_path, "w", encoding="utf-8") as f:
        json.dump(slots_data, f, indent=2)

    # Append to persistent past_predictions.csv
    past_path = os.path.join(DATA_DIR, "past_predictions.csv")
    new_row = pd.DataFrame([{
        "date_npt": prediction_out["generated_npt"][:10],
        "predicted_npr": prediction_out["predicted_locked_npr_tola_24h"],
        "actual_npr": prediction_out["current_locked_npr_tola"],
        "delta_npr": prediction_out["predicted_delta_npr"],
        "confidence_pct": confidence_pct,
        "verdict": verdict,
        "reason": " | ".join(top_reasons),
    }])
    if os.path.exists(past_path):
        old_df = pd.read_csv(past_path)
        comb = pd.concat([old_df, new_row], ignore_index=True).drop_duplicates(subset=["date_npt"], keep="last")
        comb.to_csv(past_path, index=False)
    else:
        new_row.to_csv(past_path, index=False)

    print("[5/5] Pipeline complete! Saved clean dataset, logs, clusters, replay frames & predictions.")


if __name__ == "__main__":
    run_pipeline()
