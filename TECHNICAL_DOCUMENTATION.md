# Nepal Gold Price & Ratio Self-Learning Forecasting Platform — Technical Documentation

## 1. System Architecture & Deployment Topology

The platform is a decoupled, zero-cost production quantitative forecasting system:
- **`main` branch**: Application source code (`backend/`, `frontend/`, `.github/workflows/`, `vercel.json`, `requirements.txt`). Connected to Vercel for static SPA deployment.
- **`data` orphan branch**: Stores exclusively automated JSON and CSV outputs (`01_` through `15_`) updated by GitHub Actions so automated polling never triggers Vercel's daily deployment limit.
- **GitHub Release (`latest-brain`)**: Stores and overwrites `06_persistent_brain_checkpoint.pkl` as a single release asset so binary weights never bloat Git history.
- **Dual-Mode Frontend Fetching ([frontend/src/api.js](file:///d:/Projects/Gold/frontend/src/api.js))**: Reads live endpoints from `VITE_API_BASE_URL` when FastAPI is running, and automatically falls back to `VITE_DATA_BRANCH_RAW_URL` (GitHub `data` branch raw files) when deployed statically on Vercel.

---

## 2. Central Configuration ([backend/config.py](file:///d:/Projects/Gold/backend/config.py) & [frontend/src/config.js](file:///d:/Projects/Gold/frontend/src/config.js))

All temporal windows, dataset boundaries, cluster counts, cutoff hours, retry caps, and sanity bounds are centralized in `backend/config.py` and exposed at runtime via `GET /api/config`:

| Parameter | Default | Purpose |
| :--- | :--- | :--- |
| `TOTAL_HISTORY_DAYS` | `None` | Dynamic full dataset span (`None` = all rows from `REGIME_START_DATE`) |
| `INITIAL_TRAIN_DAYS` | `180` | Initial historical slice seeding Movie Mode |
| `AUDIT_WINDOW_DAYS` | `60` | Rolling lookback for wrong-slot suppression & ensemble evaluation |
| `CLUSTER_MIN_DAYS` | `30` | Minimum graded days before full behavioral clustering activates |
| `NEW_SCHEMA_DAYS` | `90` | Recent expanded-parameter window for Stage-2 residual training |
| `NUM_CLUSTERS` | `5` | Number of `KMeans` behavioral performance regimes |
| `PRE_CUTOFF_HOUR` | `10` | Local NPT cutoff hour for pre-fix sub-window elbow discovery |
| `MAX_RETRIES_PER_STEP` | `3` | Maximum Reverse Rewind attempts per Movie Mode step |
| `REGIME_START_DATE` | `"2023-05-30"` | First FENEGOSIDA 11:00 AM fix under `%` customs regime |

---

## 3. Locked Official Nepal Bullion Math ([backend/formulas.py](file:///d:/Projects/Gold/backend/formulas.py))

### 3.1 Sequential FENEGOSIDA Cost Stack
Let $X$ be global gold (`GC=F` in USD/oz), $U$ be effective `USD/NPR`, $c$ be statutory customs duty (`%`), and $\text{TOLA\_FACTOR} = \frac{11.6638}{31.1034768} \approx 0.37499988$:

1. **Raw International Spot (Without Customs)**:
   $$\text{raw\_npr} = X \times \text{TOLA\_FACTOR} \times U$$
2. **Freight & Insurance CIF ($0.50\%$)**:
   $$\text{cif\_npr} = \text{raw\_npr} \times \left(1 + \frac{0.50}{100}\right)$$
3. **Statutory Customs Duty ($c\%$)**:
   $$\text{after\_customs} = \text{cif\_npr} \times \left(1 + \frac{c}{100}\right)$$
4. **Commercial Bank Cap ($0.50\%$)**:
   $$\text{after\_bank} = \text{after\_customs} \times \left(1 + \frac{0.50}{100}\right)$$
5. **Bullion Dealer Cap ($0.50\%$)**:
   $$\text{formula\_landed\_npr} = \text{after\_bank} \times \left(1 + \frac{0.50}{100}\right)$$

### 3.2 Statutory Tariff Schedule
- `2023-05-30`: `15.0%` (FY 2080/81: Fixed Fee → 15%)
- `2024-05-29`: `20.0%` (FY 2081/82: 15% → 20%)
- `2024-11-25`: `10.0%` (Cabinet Cut: 20% → 10%)
- `2026-05-31`: `20.0%` (FY 2083/84: 10% → 20%)

### 3.3 Final Prediction, Deadband & Odds
$$\text{predicted\_nepal\_tola} = \text{round}\!\left(\text{anchored\_base} \times (1 + r_1 + r_2) + \text{online\_bias\_npr},\ -2\right)$$
$$\text{pred\_without\_customs} = \text{round}\!\left(\frac{\text{predicted\_nepal\_tola}}{\text{locked\_statutory\_mult} \times \text{base\_spread\_mult}},\ 0\right)$$

- **Direction**: `INCREASE` if $\Delta \ge 300$, `DECREASE` if $\Delta \le -300$, else `UNCHANGED` (`DEADBAND_NPR = 300.0`).
- **Probabilities & Odds**: Computed via normal CDF over $(\Delta, \sigma_{\text{res}})$, yielding `prob_increase_pct`, `prob_decrease_pct`, `prob_flat_pct`, `favoring_odds` ($p/(1-p) : 1$), and `unfavoring_odds`.

---

## 4. Data Ingestion, Thread-Safety & Sanity Bounds ([backend/data_pipeline.py](file:///d:/Projects/Gold/backend/data_pipeline.py))

- **FENEGOSIDA API**: Incremental threaded fetch from `api.fenegosida.org/api/website/v1/Dashboard/datewisehistory`, extracting `छापावाल` + `तोला` via `baseRatePerGram`.
- **NRB Forex API**: Incremental fetch from `nrb.org.np/api/forex/v1/rates` in `NRB_API_CHUNK_DAYS` (`90`) slices. When `nrb_latest_date == today_npt`, `runner_live.py` locks `effective_usd_npr` directly to NRB's published selling rate.
- **Thread-Safe Yahoo Finance**: Uses isolated `yf.Ticker(symbol).history(..., auto_adjust=False)` calls—never `yf.download()` inside threads—to prevent ticker cross-contamination.
- **Hard Per-Instrument Sanity Bounds (`INSTRUMENT_SANITY_BOUNDS`)**:
  - `GC=F`: $[1500, 10000]$ (falls back to `data-asg.goldprice.org` / Stooq if out of bounds)
  - `INR=X`: $[70, 120]$, `DX-Y.NYB`: $[75, 135]$, `GOLDBEES.NS`: $[35, 350]$, `518880.SS` / `159934.SZ`: $[2, 40]$, `BZ=F` / `CL=F`: $[25, 220]$.
- **Zero-Leakage Fill**: Uses `.ffill()` only—never `.bfill()`.

---

## 5. Machine Learning Algorithms & Weighting

### 5.1 NRB USD/NPR Predictor ([backend/usd_predictor.py](file:///d:/Projects/Gold/backend/usd_predictor.py))
- **Models**: Expanding recency-weighted `Ridge(alpha=2.0)` + `LGBMRegressor`.
- **Features**: `peg_gap_npr`, `usd_inr_ret_short`, `usd_inr_ret_med`, `dxy_ret_short`, `prev_usd_delta`, `fx_vol`, `dow`.
- **Adaptive Inverse-MAE Blending**: Evaluates rolling out-of-sample MAE over `ENSEMBLE_EVAL_WINDOW_DAYS` and sets:
  $$w_{\text{ridge}} = \text{clip}\!\left(\frac{1/\text{MAE}_{\text{ridge}}}{1/\text{MAE}_{\text{ridge}} + 1/\text{MAE}_{\text{gbm}}},\ 0.15,\ 0.85\right),\quad w_{\text{gbm}} = 1 - w_{\text{ridge}}$$

### 5.2 Dual-Stage Schema-Expansion Gold Model ([backend/schema_models.py](file:///d:/Projects/Gold/backend/schema_models.py))
- **Stage 1 (`LGBMRegressor`)**: Trained on `TOTAL_HISTORY_DAYS` (capped at `MAX_TRAIN_WINDOW_DAYS = 730`) using core features (`locked_ret`, `gap_short_mean`, `gap_med_mean`, `customs_pct`, `tariff_shock_flag`, `dow`, `sunday_gap_flag`) to predict `target_res_base`.
- **Stage 2 (`LGBMRegressor` with native `NaN` routing)**: Trained on `NEW_SCHEMA_DAYS` (`90`) using expanded features (`india_div`, `china_div`, `fuel_ret`, `usd_inr_ret`, `peg_gap_npr`, `dxy_ret`) to predict Stage-1's residual error.
- **Per-Prediction TreeSHAP Weights**: Calls `predict(X, pred_contrib=True)` on both stages to compute exact NPR contributions (`param_rupee_weights`) and percentage shares (`param_pct_weights`).
- **7-Factor Macro Attribution (`Ridge`)**: Decomposes daily shifts into `Global COMEX Gold`, `Nepal Customs Policy`, `USD/NPR FX`, `India Parity`, `China/Shanghai Gold`, `Fuel/Crude`, and `Local Committee Discretion`.

---

## 6. Gatekeeper, Clustering, Self-Healing, Movie Mode & Q&A

- **Market Gatekeeper ([backend/market_gatekeeper.py](file:///d:/Projects/Gold/backend/market_gatekeeper.py))**: Enforces `LOCKED_SATURDAY` (`Asia/Kathmandu`), `PAUSED_MARKET_CLOSE` (Fri `17:00`–Sun `18:00` `America/New_York`), `DATE2_BARRIER_HOUR` (`12:00` NPT), `PROBABILITY_ONLY` (`12:00`–`15:00` NPT), and `AUDIT_WINDOW_DAYS` failure-slot suppression.
- **Behavioral Clustering ([backend/clustering.py](file:///d:/Projects/Gold/backend/clustering.py))**: Standardized `KMeans(n_clusters=NUM_CLUSTERS)` + `PCA(n_components=2)` over behavioral features; tags `0%` accuracy clusters as `BLACKLISTED` and `100%` accuracy clusters as `GOLD_STANDARD`; discovers pre-`PRE_CUTOFF_HOUR` MAE elbow.
- **Self-Healing ([backend/self_healing.py](file:///d:/Projects/Gold/backend/self_healing.py))**: Detects `NaN`/zero/frozen/stale/outlier ticks, flags `DRIFT_ALERT` over `DRIFT_WINDOW_DAYS`, and promotes candidate checkpoints to `06_persistent_brain_checkpoint.pkl` **only** when out-of-sample accuracy and confidence both strictly improve.
- **Movie Mode ([backend/movie_replay.py](file:///d:/Projects/Gold/backend/movie_replay.py))**: Chronological expanding-window simulation from `INITIAL_TRAIN_DAYS` with error-triggered Reverse Rewind (`MAX_RETRIES_PER_STEP = 3`).
- **Explainability Q&A ([backend/qa_engine.py](file:///d:/Projects/Gold/backend/qa_engine.py))**: Generates 60+ data-backed Q&A items including datewise cause-of-move and error attribution via `GET /api/qa`.
