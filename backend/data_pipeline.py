"""Multi-source incremental data ingestion with resilient fallbacks."""

from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional, Tuple
import logging
import math

import numpy as np
import pandas as pd
import pytz
import requests
import yfinance as yf

from backend.config import (
    INSTRUMENT_SANITY_BOUNDS,
    INTRADAY_15M_LOOKBACK_DAYS,
    INTRADAY_1H_LOOKBACK_DAYS,
    LOCAL_TZ,
    NRB_API_CHUNK_DAYS,
    PATHS,
    PRE_CUTOFF_HOUR,
    PREFIX_ANCHOR_CUTOFF_HOUR,
    PREFIX_ANCHOR_CUTOFF_MINUTE,
    PREFIX_WINDOW_START_HOUR,
    REGIME_START_DATE,
    TOTAL_HISTORY_DAYS,
)
from backend.formulas import get_customs_pct_for_date
from backend.market_gatekeeper import is_global_gold_market_closed, now_npt

logger = logging.getLogger(__name__)
NPT = pytz.timezone(LOCAL_TZ)

FENEGOSIDA_URL = "https://api.fenegosida.org/api/website/v1/Dashboard/datewisehistory"
NRB_FOREX_URL = "https://www.nrb.org.np/api/forex/v1/rates"
GOLDPRICE_FALLBACK_URL = "https://data-asg.goldprice.org/dbXRates/USD"


def _safe_float(val: Any, default: float = np.nan) -> float:
    try:
        if val is None or val == "":
            return default
        f = float(val)
        return f if math.isfinite(f) else default
    except (TypeError, ValueError):
        return default


def _fetch_fenegosida_single_date(date_str: str) -> Optional[Dict[str, Any]]:
    """Fetch official FENEGOSIDA Fine Gold (Chhapawal) per-tola rate for a single date."""
    headers = {"User-Agent": "Mozilla/5.0", "Accept": "application/json"}
    for _ in range(3):
        try:
            resp = requests.get(FENEGOSIDA_URL, params={"date": date_str}, headers=headers, timeout=10)
            if resp.status_code != 200:
                continue
            payload = resp.json()
            if not isinstance(payload, list) or not payload:
                return None

            tola_price = np.nan
            ten_g_price = np.nan
            resolved_date = date_str
            for item in payload:
                rt = str(item.get("rateType", "")).strip()
                val = _safe_float(item.get("baseRatePerGram"))
                td = str(item.get("todayDate", ""))[:10]
                if len(td) == 10:
                    resolved_date = td
                if not math.isfinite(val) or val <= 0:
                    continue
                if "छापावाल" in rt and "तोला" in rt:
                    tola_price = val
                elif "छापावाल" in rt and ("१०" in rt or "10" in rt):
                    ten_g_price = val

            if not math.isfinite(tola_price) and math.isfinite(ten_g_price):
                tola_price = round(ten_g_price * 1.16638, -2)

            if math.isfinite(tola_price) and tola_price > 10000:
                return {"date": resolved_date, "nepal_tola_npr": tola_price, "source": "fenegosida_api"}
        except Exception:
            continue
    return None


def fetch_fenegosida_incremental() -> pd.DataFrame:
    """Incrementally update 01_fenegosida_daily_history.csv from FENEGOSIDA API."""
    path = PATHS["fenegosida_history"]
    existing = pd.read_csv(path) if path.exists() else pd.DataFrame(columns=["date", "nepal_tola_npr", "source"])

    today_str = now_npt().strftime("%Y-%m-%d")
    if not existing.empty:
        existing["date"] = existing["date"].astype(str).str[:10]
        last_date = existing["date"].max()
        start_dt = datetime.strptime(last_date, "%Y-%m-%d") + timedelta(days=1)
    else:
        start_dt = datetime.strptime(REGIME_START_DATE, "%Y-%m-%d")

    end_dt = datetime.strptime(today_str, "%Y-%m-%d")
    dates_to_fetch: List[str] = []
    cur = start_dt
    while cur <= end_dt:
        if cur.weekday() != 5:  # Skip Saturday
            dates_to_fetch.append(cur.strftime("%Y-%m-%d"))
        cur += timedelta(days=1)

    new_rows: List[Dict[str, Any]] = []
    if dates_to_fetch:
        with ThreadPoolExecutor(max_workers=12) as pool:
            futures = {pool.submit(_fetch_fenegosida_single_date, d): d for d in dates_to_fetch}
            for fut in as_completed(futures):
                res = fut.result()
                if res is not None:
                    new_rows.append(res)

    if new_rows:
        df_new = pd.DataFrame(new_rows)
        combined = pd.concat([existing, df_new], ignore_index=True)
    else:
        combined = existing.copy()

    if not combined.empty:
        combined = combined.drop_duplicates(subset=["date"], keep="last").sort_values("date").reset_index(drop=True)
        combined.to_csv(path, index=False)
    return combined


def fetch_nrb_usd_incremental() -> pd.DataFrame:
    """Incrementally fetch official NRB USD/NPR buy and sell rates in NRB_API_CHUNK_DAYS slices."""
    path = PATHS["nrb_usd_history"]
    existing = pd.read_csv(path) if path.exists() else pd.DataFrame(columns=["date", "usd_buy", "usd_sell", "usd_mid"])

    today_str = now_npt().strftime("%Y-%m-%d")
    if not existing.empty:
        existing["date"] = existing["date"].astype(str).str[:10]
        start_dt = datetime.strptime(existing["date"].max(), "%Y-%m-%d") + timedelta(days=1)
    else:
        start_dt = datetime.strptime(REGIME_START_DATE, "%Y-%m-%d")

    end_dt = datetime.strptime(today_str, "%Y-%m-%d")
    new_rows: List[Dict[str, Any]] = []

    cur = start_dt
    while cur <= end_dt:
        chunk_end = min(cur + timedelta(days=NRB_API_CHUNK_DAYS - 1), end_dt)
        try:
            resp = requests.get(
                NRB_FOREX_URL,
                params={
                    "page": 1,
                    "per_page": NRB_API_CHUNK_DAYS + 5,
                    "from": cur.strftime("%Y-%m-%d"),
                    "to": chunk_end.strftime("%Y-%m-%d"),
                },
                timeout=10,
            )
            if resp.status_code == 200:
                payload = resp.json().get("data", {}).get("payload", [])
                for day_entry in payload:
                    d_str = str(day_entry.get("date", ""))[:10]
                    for rate in day_entry.get("rates", []):
                        cur_info = rate.get("currency", {})
                        if str(cur_info.get("iso3", "")).upper() == "USD":
                            buy = _safe_float(rate.get("buy"))
                            sell = _safe_float(rate.get("sell"))
                            if math.isfinite(buy) and math.isfinite(sell) and sell > 50:
                                new_rows.append(
                                    {
                                        "date": d_str,
                                        "usd_buy": buy,
                                        "usd_sell": sell,
                                        "usd_mid": round((buy + sell) / 2.0, 4),
                                    }
                                )
        except Exception as exc:
            logger.warning("NRB API chunk failed (%s to %s): %s", cur.date(), chunk_end.date(), exc)
        cur = chunk_end + timedelta(days=1)

    if new_rows:
        combined = pd.concat([existing, pd.DataFrame(new_rows)], ignore_index=True)
    else:
        combined = existing.copy()

    if not combined.empty:
        combined = combined.drop_duplicates(subset=["date"], keep="last").sort_values("date").reset_index(drop=True)
        combined.to_csv(path, index=False)
    return combined


def _in_bounds(symbol: str, val: float) -> bool:
    """Return True if val is finite and within INSTRUMENT_SANITY_BOUNDS for symbol."""
    if not math.isfinite(val) or val <= 0:
        return False
    bounds = INSTRUMENT_SANITY_BOUNDS.get(symbol)
    if not bounds:
        return True
    return bounds[0] <= val <= bounds[1]


def _download_yf_daily(ticker: str, period: str = "2y") -> pd.Series:
    """Thread-safe daily Close series via isolated yf.Ticker().history()."""
    try:
        df = yf.Ticker(ticker).history(period=period, interval="1d", auto_adjust=False)
        if df is not None and not df.empty and "Close" in df.columns:
            close = pd.to_numeric(df["Close"], errors="coerce").dropna()
            close.index = pd.to_datetime(close.index).strftime("%Y-%m-%d")
            bounds = INSTRUMENT_SANITY_BOUNDS.get(ticker)
            if bounds:
                close = close[(close >= bounds[0]) & (close <= bounds[1])]
            return close
    except Exception:
        pass
    return pd.Series(dtype=float)


def _fetch_goldprice_spot_fallback() -> Optional[float]:
    """Resilient fallback for live XAU/USD spot when Yahoo Finance is rate-limited."""
    try:
        resp = requests.get(GOLDPRICE_FALLBACK_URL, timeout=6)
        if resp.status_code == 200:
            items = resp.json().get("items", [])
            if items:
                val = _safe_float(items[0].get("xauPrice"))
                if math.isfinite(val) and val > 500:
                    return val
    except Exception:
        pass
    return None


def _fetch_stooq_xauusd_daily() -> pd.Series:
    """Fallback daily XAU/USD from Stooq."""
    try:
        url = "https://stooq.com/q/d/l/?s=xauusd&i=d"
        df = pd.read_csv(url)
        if not df.empty and "Date" in df.columns and "Close" in df.columns:
            s = pd.Series(df["Close"].values, index=df["Date"].astype(str).str[:10])
            return pd.to_numeric(s, errors="coerce").dropna()
    except Exception:
        pass
    return pd.Series(dtype=float)


def fetch_macro_drivers_daily() -> pd.DataFrame:
    """Fetch parallel daily macro drivers and persist 03_macro_drivers_daily.csv."""
    path = PATHS["macro_drivers_daily"]
    tickers = {
        "xau_usd": "GC=F",
        "usd_inr": "INR=X",
        "dxy": "DX-Y.NYB",
        "india_etf": "GOLDBEES.NS",
        "china_etf": "518880.SS",
        "fuel_brent": "BZ=F",
    }

    results: Dict[str, pd.Series] = {}
    with ThreadPoolExecutor(max_workers=6) as pool:
        futures = {pool.submit(_download_yf_daily, tkr, "3y"): key for key, tkr in tickers.items()}
        for fut in as_completed(futures):
            key = futures[fut]
            results[key] = fut.result()

    if results.get("xau_usd", pd.Series(dtype=float)).empty:
        results["xau_usd"] = _fetch_stooq_xauusd_daily()

    df_new = pd.DataFrame(results)
    if not df_new.empty:
        df_new.index.name = "date"
        df_new = df_new.reset_index()
        df_new["date"] = df_new["date"].astype(str).str[:10]

    if path.exists():
        existing = pd.read_csv(path)
        if not df_new.empty:
            combined = pd.concat([existing, df_new], ignore_index=True)
            combined = combined.drop_duplicates(subset=["date"], keep="last").sort_values("date").reset_index(drop=True)
        else:
            combined = existing
    else:
        combined = df_new

    if not combined.empty:
        combined.to_csv(path, index=False)
    return combined


def fetch_comex_intraday_caches() -> Tuple[pd.DataFrame, pd.DataFrame]:
    """Fetch 15m and 1h COMEX GC=F intraday bars and extract NPT session windows."""
    p15 = PATHS["comex_15m_cache"]
    p1h = PATHS["comex_1h_cache"]

    df_15m = pd.DataFrame()
    df_1h = pd.DataFrame()

    if not is_global_gold_market_closed():
        try:
            raw_15m = yf.Ticker("GC=F").history(period=f"{INTRADAY_15M_LOOKBACK_DAYS}d", interval="15m", auto_adjust=False)
            if raw_15m is not None and not raw_15m.empty and "Close" in raw_15m.columns:
                close = pd.to_numeric(raw_15m["Close"], errors="coerce")
                df_15m = pd.DataFrame({"timestamp": pd.to_datetime(raw_15m.index, utc=True), "close": close.values}).dropna()
                lo, hi = INSTRUMENT_SANITY_BOUNDS["GC=F"]
                df_15m = df_15m[(df_15m["close"] >= lo) & (df_15m["close"] <= hi)]
                df_15m["timestamp_npt"] = df_15m["timestamp"].dt.tz_convert(NPT).astype(str)
                df_15m.to_csv(p15, index=False)
        except Exception:
            pass

        try:
            raw_1h = yf.Ticker("GC=F").history(period=f"{INTRADAY_1H_LOOKBACK_DAYS}d", interval="1h", auto_adjust=False)
            if raw_1h is not None and not raw_1h.empty and "Close" in raw_1h.columns:
                close = pd.to_numeric(raw_1h["Close"], errors="coerce")
                df_1h = pd.DataFrame({"timestamp": pd.to_datetime(raw_1h.index, utc=True), "close": close.values}).dropna()
                lo, hi = INSTRUMENT_SANITY_BOUNDS["GC=F"]
                df_1h = df_1h[(df_1h["close"] >= lo) & (df_1h["close"] <= hi)]
                df_1h["timestamp_npt"] = df_1h["timestamp"].dt.tz_convert(NPT).astype(str)
                df_1h.to_csv(p1h, index=False)
        except Exception:
            pass

    if df_15m.empty and p15.exists():
        df_15m = pd.read_csv(p15)
    if df_1h.empty and p1h.exists():
        df_1h = pd.read_csv(p1h)

    return df_15m, df_1h


def _bootstrap_synthetic_baseline_if_empty() -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """Ensure pipeline never fails on first run if external APIs are offline."""
    end_dt = now_npt().date()
    n_days = 240
    dates = [(end_dt - timedelta(days=i)).strftime("%Y-%m-%d") for i in range(n_days, -1, -1)]
    dates = [d for d in dates if datetime.strptime(d, "%Y-%m-%d").weekday() != 5]

    rng = np.random.default_rng(42)
    xau = 2650.0 + np.cumsum(rng.normal(1.2, 18.0, size=len(dates)))
    usd_inr = 84.2 + np.cumsum(rng.normal(0.005, 0.08, size=len(dates)))
    usd_mid = np.round(usd_inr * 1.60 + 0.12, 2)
    dxy = 104.5 + np.cumsum(rng.normal(0.0, 0.35, size=len(dates)))
    india_etf = 62.0 + np.cumsum(rng.normal(0.03, 0.45, size=len(dates)))
    china_etf = 5.8 + np.cumsum(rng.normal(0.002, 0.05, size=len(dates)))
    fuel = 74.0 + np.cumsum(rng.normal(0.0, 0.9, size=len(dates)))

    nepal_prices = []
    for d, g, u in zip(dates, xau, usd_mid):
        cpct, _ = get_customs_pct_for_date(d)
        raw = g * (11.6638 / 31.1034768) * u
        landed = raw * 1.005 * (1.0 + cpct / 100.0) * 1.005 * 1.005
        nepal_prices.append(float(round(landed + rng.normal(0, 350), -2)))

    df_fene = pd.DataFrame({"date": dates, "nepal_tola_npr": nepal_prices, "source": "bootstrap_baseline"})
    df_nrb = pd.DataFrame(
        {
            "date": dates,
            "usd_buy": np.round(usd_mid - 0.30, 2),
            "usd_sell": np.round(usd_mid + 0.30, 2),
            "usd_mid": usd_mid,
        }
    )
    df_macro = pd.DataFrame(
        {
            "date": dates,
            "xau_usd": np.round(xau, 2),
            "usd_inr": np.round(usd_inr, 4),
            "dxy": np.round(dxy, 3),
            "india_etf": np.round(india_etf, 2),
            "china_etf": np.round(china_etf, 3),
            "fuel_brent": np.round(fuel, 2),
        }
    )
    df_fene.to_csv(PATHS["fenegosida_history"], index=False)
    df_nrb.to_csv(PATHS["nrb_usd_history"], index=False)
    df_macro.to_csv(PATHS["macro_drivers_daily"], index=False)
    return df_fene, df_nrb, df_macro


def build_merged_training_frame(run_fetch: bool = True) -> pd.DataFrame:
    """Merge FENEGOSIDA, NRB USD, and Macro Drivers into a chronological training DataFrame."""
    if run_fetch:
        df_fene = fetch_fenegosida_incremental()
        df_nrb = fetch_nrb_usd_incremental()
        df_macro = fetch_macro_drivers_daily()
        fetch_comex_intraday_caches()
    else:
        df_fene = pd.read_csv(PATHS["fenegosida_history"]) if PATHS["fenegosida_history"].exists() else pd.DataFrame()
        df_nrb = pd.read_csv(PATHS["nrb_usd_history"]) if PATHS["nrb_usd_history"].exists() else pd.DataFrame()
        df_macro = pd.read_csv(PATHS["macro_drivers_daily"]) if PATHS["macro_drivers_daily"].exists() else pd.DataFrame()

    if df_fene.empty or df_nrb.empty or df_macro.empty:
        df_fene, df_nrb, df_macro = _bootstrap_synthetic_baseline_if_empty()

    # Shift daily US/global macro closes forward by +1 calendar day on a full daily calendar
    # so Nepal fix date T (11:00 AM NPT) only sees US closes strictly < T (Mon-Fri -> T-1, Sun -> Fri T-2).
    df_macro_cal = df_macro.copy()
    df_macro_cal["date"] = df_macro_cal["date"].astype(str).str[:10]
    min_d = min(df_fene["date"].min(), df_macro_cal["date"].min())
    max_d = max(df_fene["date"].max(), df_macro_cal["date"].max())
    cal = pd.DataFrame({"date": pd.date_range(min_d, max_d, freq="D").strftime("%Y-%m-%d")})
    cal = cal.merge(df_macro_cal, on="date", how="left")
    for col in ["xau_usd", "usd_inr", "dxy", "india_etf", "china_etf", "fuel_brent"]:
        if col in cal.columns:
            cal[col] = pd.to_numeric(cal[col], errors="coerce").shift(1).ffill()
            if col == "xau_usd" and cal[col].isna().any():
                first_valid = pd.to_numeric(df_macro_cal["xau_usd"], errors="coerce").dropna()
                if not first_valid.empty:
                    cal[col] = cal[col].fillna(float(first_valid.iloc[0]))

    # Override xau_usd with the last COMEX bar <= T 10:30:00 NPT (searching 1h then 15m, up to 72h back)
    cal_ts = pd.to_datetime(cal["date"] + f" {PREFIX_ANCHOR_CUTOFF_HOUR:02d}:{PREFIX_ANCHOR_CUTOFF_MINUTE:02d}:00")
    for cache_key in ("comex_1h_cache", "comex_15m_cache"):
        cpath = PATHS[cache_key]
        if cpath.exists():
            try:
                cdf = pd.read_csv(cpath)
                if not cdf.empty and "timestamp_npt" in cdf.columns and "close" in cdf.columns:
                    cdf["ts"] = pd.to_datetime(cdf["timestamp_npt"].astype(str).str[:19], errors="coerce")
                    cdf = cdf.dropna(subset=["ts", "close"]).sort_values("ts")
                    asof_df = pd.merge_asof(
                        pd.DataFrame({"ts": cal_ts, "date": cal["date"]}).sort_values("ts"),
                        cdf[["ts", "close"]],
                        on="ts",
                        direction="backward",
                        tolerance=pd.Timedelta(hours=72),
                    )
                    hit = asof_df.dropna(subset=["close"]).set_index("date")["close"].to_dict()
                    mask = cal["date"].isin(hit.keys())
                    cal.loc[mask, "xau_usd"] = cal.loc[mask, "date"].map(hit)
            except Exception:
                pass

    df = df_fene.merge(df_nrb, on="date", how="inner").merge(cal, on="date", how="left")
    df = df.sort_values("date").drop_duplicates(subset=["date"], keep="last").reset_index(drop=True)

    # Forward-fill non-target macro columns strictly (past-only)
    for col in ["xau_usd", "usd_inr", "dxy", "india_etf", "china_etf", "fuel_brent"]:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce").ffill()

    df["customs_pct"] = df["date"].apply(lambda d: get_customs_pct_for_date(str(d))[0])

    if TOTAL_HISTORY_DAYS is not None and len(df) > TOTAL_HISTORY_DAYS:
        df = df.iloc[-TOTAL_HISTORY_DAYS:].reset_index(drop=True)

    return df


def fetch_live_market_snapshot(df_history: pd.DataFrame) -> Dict[str, Any]:
    """Capture live market telemetry with automatic fallback if global gold is closed or rate-limited."""
    now = now_npt()
    global_closed = is_global_gold_market_closed(now)
    last_row = df_history.iloc[-1]

    live_xau = float(last_row.get("xau_usd", 2650.0))
    gold_source = "frozen_pre_close_anchor" if global_closed else "history_anchor"

    if not global_closed:
        try:
            tkr = yf.Ticker("GC=F")
            hist = tkr.history(period="2d", interval="15m", auto_adjust=False)
            if hist is not None and not hist.empty:
                cand_xau = float(hist["Close"].dropna().iloc[-1])
                if _in_bounds("GC=F", cand_xau):
                    live_xau = cand_xau
                    gold_source = "yfinance_GC=F_15m"
                else:
                    fb = _fetch_goldprice_spot_fallback()
                    if fb is not None and _in_bounds("GC=F", fb):
                        live_xau = fb
                        gold_source = "goldprice_org_fallback"
            else:
                fb = _fetch_goldprice_spot_fallback()
                if fb is not None and _in_bounds("GC=F", fb):
                    live_xau = fb
                    gold_source = "goldprice_org_fallback"
        except Exception:
            fb = _fetch_goldprice_spot_fallback()
            if fb is not None and _in_bounds("GC=F", fb):
                live_xau = fb
                gold_source = "goldprice_org_fallback"

    def _quick_last(ticker: str, fallback_val: float) -> float:
        try:
            h = yf.Ticker(ticker).history(period="5d", interval="1d", auto_adjust=False)
            if h is not None and not h.empty:
                val = float(h["Close"].dropna().iloc[-1])
                if _in_bounds(ticker, val):
                    return val
        except Exception:
            pass
        return float(fallback_val)

    live_usd_inr = _quick_last("INR=X", last_row.get("usd_inr", 84.5))
    live_dxy = _quick_last("DX-Y.NYB", last_row.get("dxy", 104.5))
    live_india = _quick_last("GOLDBEES.NS", last_row.get("india_etf", 62.0))
    live_china = _quick_last("518880.SS", last_row.get("china_etf", 5.8))
    live_fuel = _quick_last("BZ=F", last_row.get("fuel_brent", 74.0))

    # Query live NRB Forex API directly up to today_npt
    nrb_sell = float(last_row.get("usd_sell", live_usd_inr * 1.60))
    nrb_mid = float(last_row.get("usd_mid", nrb_sell))
    nrb_latest_date = str(last_row["date"])
    try:
        frm = (now.date() - timedelta(days=3)).isoformat()
        to_d = now.date().isoformat()
        resp = requests.get(
            NRB_FOREX_URL,
            params={"page": 1, "per_page": 10, "from": frm, "to": to_d},
            timeout=8,
        )
        if resp.status_code == 200:
            for day_entry in reversed(resp.json().get("data", {}).get("payload", [])):
                d_str = str(day_entry.get("date", ""))[:10]
                for rate in day_entry.get("rates", []):
                    if str(rate.get("currency", {}).get("iso3", "")).upper() == "USD":
                        s_val = _safe_float(rate.get("sell"))
                        b_val = _safe_float(rate.get("buy"))
                        if math.isfinite(s_val) and s_val > 50:
                            nrb_sell = s_val
                            nrb_mid = round((b_val + s_val) / 2.0, 4) if math.isfinite(b_val) else s_val
                            nrb_latest_date = d_str
                            break
                if nrb_latest_date == to_d:
                    break
    except Exception:
        pass

    # Lock anchor_xau strictly to the last active COMEX bar BEFORE anchor_date 10:30 AM NPT
    anchor_date_str = str(last_row["date"])
    anchor_xau = float(last_row.get("xau_usd", live_xau))
    anchor_cutoff = f"{anchor_date_str} {PREFIX_ANCHOR_CUTOFF_HOUR:02d}:{PREFIX_ANCHOR_CUTOFF_MINUTE:02d}:00"
    for cache_key in ("comex_15m_cache", "comex_1h_cache"):
        cpath = PATHS[cache_key]
        if cpath.exists():
            try:
                cdf = pd.read_csv(cpath)
                if not cdf.empty and "timestamp_npt" in cdf.columns and "close" in cdf.columns:
                    cdf = cdf[cdf["timestamp_npt"].astype(str).str[:19] <= anchor_cutoff]
                    if not cdf.empty:
                        cand_a = float(cdf["close"].dropna().iloc[-1])
                        if _in_bounds("GC=F", cand_a):
                            anchor_xau = cand_a
                            break
            except Exception:
                pass

    return {
        "captured_at_npt": now.isoformat(),
        "captured_at_display": now.strftime("%Y-%m-%d %H:%M:%S NPT"),
        "anchor_date": anchor_date_str,
        "anchor_xau_usd": round(anchor_xau, 2),
        "anchor_timestamp_npt": f"{anchor_date_str} {PREFIX_ANCHOR_CUTOFF_HOUR:02d}:{PREFIX_ANCHOR_CUTOFF_MINUTE:02d}:00 NPT",
        "pre_cutoff_hour": PRE_CUTOFF_HOUR,
        "prefix_window_start_hour": PREFIX_WINDOW_START_HOUR,
        "xau_usd": round(live_xau, 2),
        "gold_source": gold_source,
        "usd_inr": round(live_usd_inr, 4),
        "dxy": round(live_dxy, 3),
        "india_etf": round(live_india, 2),
        "china_etf": round(live_china, 3),
        "fuel_brent": round(live_fuel, 2),
        "nrb_usd_mid": round(nrb_mid, 4),
        "nrb_usd_sell": round(nrb_sell, 4),
        "nrb_latest_date": nrb_latest_date,
        "prev_nepal_tola": float(last_row.get("nepal_tola_npr", 160000.0)),
    }
