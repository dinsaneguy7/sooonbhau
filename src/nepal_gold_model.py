"""
Institutional-Grade 24h-Ahead Nepal Gold (FENEGOSIDA) & XAU/USD Forecasting Pipeline.
Implements all 12 production modeling rules and 30+ institutional features.
Designed to run in GitHub Actions (no local laptop execution required).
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
os.makedirs(OUTPUT_DIR, exist_ok=True)


def get_statutory_customs_pct(d: datetime.date) -> float:
    if d < datetime.date(2024, 5, 29):
        return 15.0
    elif d < datetime.date(2024, 11, 25):
        return 20.0
    elif d < datetime.date(2026, 5, 29):
        return 10.0
    return 20.0


def calc_locked_fenegosida(xau_usd: float, usd_npr: float, customs_pct: float) -> float:
    raw_npr = xau_usd * TOLA_FACTOR * usd_npr
    cif_npr = raw_npr * (1.0 + LOCKED_CIF_PCT / 100.0)
    after_customs = cif_npr * (1.0 + customs_pct / 100.0)
    after_bank = after_customs * (1.0 + LOCKED_BANK_PCT / 100.0)
    after_dealer = after_bank * (1.0 + LOCKED_DEALER_PCT / 100.0)
    return after_dealer


# ---------------------------------------------------------------------------
# 2. Data Ingestion (All 30 Institutional Parameters + Nepal Local Drivers)
# ---------------------------------------------------------------------------
YF_TICKERS = {
    "xau": "GC=F",          # COMEX Gold Futures
    "dxy": "DX-Y.NYB",      # US Dollar Index
    "us10y": "^TNX",        # 10Y US Treasury Yield
    "us2y": "^IRX",         # Short-term Treasury Yield proxy (13-week)
    "us5y": "^FVX",         # 5Y US Treasury Yield
    "tip": "TIP",           # TIPS ETF (inflation-protected proxy)
    "ief": "IEF",           # 7-10Y Nominal Treasury ETF (breakeven proxy)
    "jpy": "JPY=X",         # USD/JPY
    "cnh": "CNY=X",         # USD/CNY / CNH
    "oil": "CL=F",          # WTI Crude Oil
    "silver": "SI=F",       # Silver Futures
    "sp500": "^GSPC",       # S&P 500
    "vix": "^VIX",          # CBOE VIX
    "gvz": "^GVZ",          # CBOE Gold ETF Volatility
    "gld": "GLD",           # SPDR Gold Shares
    "usd_inr": "INR=X",     # USD/INR
    "india_gold": "GOLDBEES.NS",  # India Gold ETF proxy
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
    start_d = end_d - datetime.timedelta(days=days)
    records = {}
    try:
        url = f"{NRB_API}?page=1&per_page=100&from={start_d}&to={end_d}"
        r = requests.get(url, timeout=15)
        if r.ok:
            payload = r.json().get("data", {}).get("payload", [])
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

    # Align NRB USD/NPR (fallback to USD/INR * 1.60 if missing)
    if not nrb_usd.empty:
        df["usd_npr"] = nrb_usd.reindex(df.index).ffill()
    else:
        df["usd_npr"] = np.nan
    df["usd_npr"] = df["usd_npr"].fillna(df["usd_inr_close"] * NPR_INR_PEG).ffill()

    # Rule 2: Macro Release Lagging (shift slow macro/ETF proxies by 1-2 days)
    for col in ["tip_close", "ief_close", "us10y_close", "us2y_close", "us5y_close"]:
        if col in df.columns:
            df[col] = df[col].shift(1)

    # Local Nepal Bullion Formula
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

    # Stationary returns for Macro & Cross-Asset (Blueprint 1-20)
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

    # Rule 5 & 8: Targets (24h-ahead Volatility-Normalized Return + Triple-Barrier Label)
    df["target_xau_ret_next"] = np.log(df["xau_close"].shift(-1) / df["xau_close"])
    df["target_norm_atr"] = (df["xau_close"].shift(-1) - df["xau_close"]) / (df["atr_14"] + 1e-9)

    # Rule 9: Cost-aware Triple-Barrier (1 = Up > 0.5*ATR, -1 = Down < -0.5*ATR, 0 = Flat)
    df["target_tb"] = np.where(
        df["target_norm_atr"] > 0.5, 1,
        np.where(df["target_norm_atr"] < -0.5, -1, 0)
    )

    return df


# ---------------------------------------------------------------------------
# 4. Purged Walk-Forward, Regime Gating, Ensemble & Drift (Rules 3, 11, 12)
# ---------------------------------------------------------------------------
def compute_psi(expected: np.ndarray, actual: np.ndarray, bins: int = 10) -> float:
    eps = 1e-6
    quantiles = np.linspace(0, 100, bins + 1)
    breaks = np.percentile(expected, quantiles)
    breaks[0], breaks[-1] = -np.inf, np.inf
    exp_cnt = np.histogram(expected, bins=breaks)[0] / (len(expected) + eps)
    act_cnt = np.histogram(actual, bins=breaks)[0] / (len(actual) + eps)
    exp_cnt = np.clip(exp_cnt, eps, None)
    act_cnt = np.clip(act_cnt, eps, None)
    return float(np.sum((act_cnt - exp_cnt) * np.log(act_cnt / exp_cnt)))


def run_pipeline():
    print("[1/4] Fetching institutional market & Nepal FX data...")
    panel = fetch_yfinance_panel(start_date="2020-01-01")
    nrb_usd = fetch_nrb_usd_history(days=365)

    print("[2/4] Engineering 30+ stationary, cyclical, correlation & spread features...")
    df = build_features(panel, nrb_usd)

    drop_cols = {
        "target_xau_ret_next", "target_norm_atr", "target_tb",
        "xau_high", "xau_low", "xau_open", "xau_close", "locked_npr"
    }
    feature_cols = [c for c in df.columns if c not in drop_cols and not c.endswith("_close")]

    train_df = df.dropna(subset=feature_cols + ["target_norm_atr"]).copy()
    latest_row = df.dropna(subset=feature_cols).iloc[-1:]

    # Rule 11: Regime Gating (K-Means on volatility & yield curve)
    regime_cols = ["atr_pct", "xau_vol_20d", "yield_curve_10_2"]
    km_scaler = StandardScaler()
    km = KMeans(n_clusters=3, random_state=42, n_init=10)
    train_df["regime"] = km.fit_predict(km_scaler.fit_transform(train_df[regime_cols]))
    latest_regime = int(km.predict(km_scaler.transform(latest_row[regime_cols]))[0])
    feature_cols_with_reg = feature_cols + ["regime"]

    # Rule 3: Purged Walk-Forward Cross-Validation (embargo gap = 5 days)
    print("[3/4] Running Purged Walk-Forward Cross-Validation (LightGBM + XGBoost + Ridge)...")
    n = len(train_df)
    split_points = [int(n * 0.6), int(n * 0.75), int(n * 0.9)]
    embargo = 5
    preds_all, actuals_all = [], []

    for sp in split_points:
        tr = train_df.iloc[: sp - embargo]
        te = train_df.iloc[sp : sp + int(n * 0.1)]
        if len(te) == 0:
            continue

        X_tr, y_tr = tr[feature_cols_with_reg], tr["target_norm_atr"]
        X_te, y_te = te[feature_cols_with_reg], te["target_norm_atr"]

        scaler = StandardScaler()
        ridge = Ridge(alpha=10.0).fit(scaler.fit_transform(X_tr), y_tr)
        lgbm = lgb.LGBMRegressor(n_estimators=200, learning_rate=0.03, max_depth=4, subsample=0.8, random_state=42, verbose=-1).fit(X_tr, y_tr)
        xgbr = xgb.XGBRegressor(n_estimators=200, learning_rate=0.03, max_depth=4, subsample=0.8, random_state=42, verbosity=0).fit(X_tr, y_tr)

        p_ens = (
            0.35 * lgbm.predict(X_te)
            + 0.35 * xgbr.predict(X_te)
            + 0.30 * ridge.predict(scaler.transform(X_te))
        )
        preds_all.extend(p_ens.tolist())
        actuals_all.extend(y_te.tolist())

    wf_mae = float(mean_absolute_error(actuals_all, preds_all))
    wf_rmse = float(math.sqrt(mean_squared_error(actuals_all, preds_all)))
    wf_dir_acc = float(accuracy_score(np.sign(actuals_all), np.sign(preds_all)))

    # Final Fit on all available labeled history for 24h-ahead forecast
    X_all, y_all = train_df[feature_cols_with_reg], train_df["target_norm_atr"]
    final_scaler = StandardScaler()
    final_ridge = Ridge(alpha=10.0).fit(final_scaler.fit_transform(X_all), y_all)
    final_lgbm = lgb.LGBMRegressor(n_estimators=250, learning_rate=0.03, max_depth=4, subsample=0.8, random_state=42, verbose=-1).fit(X_all, y_all)
    final_xgb = xgb.XGBRegressor(n_estimators=250, learning_rate=0.03, max_depth=4, subsample=0.8, random_state=42, verbosity=0).fit(X_all, y_all)

    latest_X = latest_row.copy()
    latest_X["regime"] = latest_regime
    latest_X = latest_X[feature_cols_with_reg]

    pred_norm_atr = float(
        0.35 * final_lgbm.predict(latest_X)[0]
        + 0.35 * final_xgb.predict(latest_X)[0]
        + 0.30 * final_ridge.predict(final_scaler.transform(latest_X))[0]
    )

    cur_xau = float(latest_row["xau_close"].iloc[0])
    cur_atr = float(latest_row["atr_14"].iloc[0])
    cur_usd_npr = float(latest_row["usd_npr"].iloc[0])
    cur_customs = float(latest_row["customs_pct"].iloc[0])

    pred_xau_24h = cur_xau + pred_norm_atr * cur_atr
    cur_npr_tola = calc_locked_fenegosida(cur_xau, cur_usd_npr, cur_customs)
    pred_npr_tola = calc_locked_fenegosida(pred_xau_24h, cur_usd_npr, cur_customs)
    delta_npr = pred_npr_tola - cur_npr_tola

    verdict = "UP" if delta_npr > DEADBAND_NPR else ("DOWN" if delta_npr < -DEADBAND_NPR else "FLAT / UNCHANGED")

    # Rule 12: Feature Drift (PSI) & Feature Importance
    psi_report = {}
    split_idx = int(len(train_df) * 0.8)
    for col in ["atr_pct", "dxy_ret_1d", "xau_ret_1d", "rsi_14", "gsr_zscore_20d"]:
        psi_report[col] = round(compute_psi(train_df[col].iloc[:split_idx].values, train_df[col].iloc[split_idx:].values), 4)

    imp_df = pd.DataFrame({
        "feature": feature_cols_with_reg,
        "lgbm_importance": final_lgbm.feature_importances_,
        "xgb_importance": final_xgb.feature_importances_,
    }).sort_values("lgbm_importance", ascending=False)
    imp_df.to_csv(os.path.join(OUTPUT_DIR, "feature_importance.csv"), index=False)

    prediction_out = {
        "generated_utc": datetime.datetime.now(UTC_TZ).isoformat(),
        "generated_npt": datetime.datetime.now(NPT_TZ).isoformat(),
        "current_xau_usd": round(cur_xau, 2),
        "predicted_xau_usd_24h": round(pred_xau_24h, 2),
        "current_usd_npr": round(cur_usd_npr, 2),
        "customs_pct": cur_customs,
        "current_locked_npr_tola": round(cur_npr_tola, 2),
        "predicted_locked_npr_tola_24h": round(pred_npr_tola, 2),
        "predicted_delta_npr": round(delta_npr, 2),
        "verdict_deadband_300": verdict,
        "regime_cluster": latest_regime,
    }
    metrics_out = {
        "purged_walkforward_mae_atr": round(wf_mae, 4),
        "purged_walkforward_rmse_atr": round(wf_rmse, 4),
        "purged_walkforward_directional_accuracy": round(wf_dir_acc, 4),
        "psi_drift_20pct_recent": psi_report,
        "total_features_used": len(feature_cols_with_reg),
    }

    with open(os.path.join(OUTPUT_DIR, "prediction_24h.json"), "w", encoding="utf-8") as f:
        json.dump(prediction_out, f, indent=2)
    with open(os.path.join(OUTPUT_DIR, "walkforward_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics_out, f, indent=2)

    print("[4/4] Done! 24h-Ahead Forecast:")
    print(json.dumps(prediction_out, indent=2))
    print("Walk-Forward Metrics:")
    print(json.dumps(metrics_out, indent=2))


if __name__ == "__main__":
    run_pipeline()
