<p align="center">
  <img src="docs/assets/hero-banner.svg" alt="SOOONBHAU — Experimental Nepal Gold Forecasting Lab" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Nepal_Gold-24h_Forecast-D4AF37?style=for-the-badge" alt="Nepal Gold" />
  <img src="https://img.shields.io/badge/Models-2_Independent-111827?style=for-the-badge" alt="2 Models" />
  <img src="https://img.shields.io/badge/Automation-GitHub_Actions_%2B_Cron-3B82F6?style=for-the-badge" alt="Automation" />
  <img src="https://img.shields.io/badge/Frontend-Zero_Burnout_Vercel-10B981?style=for-the-badge" alt="Vercel" />
</p>

<p align="center">
  <a href="https://gold-roger-mirai-yoken.vercel.app/">🚀 Live Terminal (Model 1)</a> &nbsp;·&nbsp;
  <a href="https://gold-roger-mirai-yoken.vercel.app/model2.html">⚡ Live Terminal (Model 2)</a> &nbsp;·&nbsp;
  <a href="src/nepal_gold_model.py">🧠 Model 1 Source</a> &nbsp;·&nbsp;
  <a href="src/run_model2_notebook.py">📓 Model 2 Runner</a>
</p>

---

## 📡 Live Predictions Preview (Auto-Updated)

> Every time GitHub Actions finishes a run, it automatically refreshes this table right inside `README.md`—no laptop required.

<!-- LIVE_PREDICTIONS_START -->

| Model | Updated (NPT) | Target | Current Official | 24h Predicted | Verdict | Confidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Model 1 (Institutional)** | 2026-12-11 05:54 AM NPT | 2026-12-11 11:00 AM NPT | Rs 255,700 | Rs 255,873 (+173) | **FLAT / UNCHANGED** | 65.5% |
| **Model 2 (Untitled3.ipynb)** | 2026-12-11 06:51 AM NPT | 2026-12-11 Next Official Fix (~11:00 AM NPT) | Rs 255,700 | Rs 250,500 (-5,200) | **DECREASE (DOWN)** | 65.7% |

<!-- LIVE_PREDICTIONS_END -->

---

## The Concept

Gold in Nepal does not move on COMEX alone. Between global spot (`XAU/USD`) and the daily **11:00 AM NPT** wholesale rate published by **FENEGOSIDA** sits a chain of local mechanics: **NRB `USD/NPR` exchange rates**, the **1.60 NPR/INR statutory peg**, **0.50% CIF**, **10%–20% statutory customs duty**, **0.50% commercial bank cap**, **0.50% dealer cap**, and a `±Rs 300` official deadband where small moves are treated as flat.

**Sooonbhau** is an experimental forecasting lab built to test whether combining global macro/cross-asset signals with Nepal's exact wholesale cost stack can predict the next 24-hour move—without anyone having to open a laptop, mount Google Drive, or manually re-run a notebook.

<p align="center">
  <img src="docs/assets/divider.svg" alt="" width="100%" />
</p>

## Why Two Models?

Instead of forcing one architecture to do everything, this repository runs **two independent pipelines in parallel** and compares them side by side. They do **not** feed into each other; each has its own workflow, its own feature set, and its own output directory.

| | **Model 1 · Institutional** | **Model 2 · Notebook Runner** |
| :--- | :--- | :--- |
| **Entrypoint** | `src/nepal_gold_model.py` | `src/run_model2_notebook.py` → `Untitled3.ipynb` |
| **Workflow** | `.github/workflows/gold_forecast.yml` | `.github/workflows/model2_forecast.yml` |
| **Core Models** | `LightGBM` + `XGBoost` + `Ridge` (Huber loss, inverse-MAE re-weighted) | `Ridge` regression + 10-min live tracker |
| **Regime & Validation** | 3-cluster `K-Means` + 5-fold Purged Walk-Forward CV (5-day embargo) | Walk-forward audit (`2024-01-01` onward) |
| **Features** | 30+ stationary macro, rates, cross-asset, technicals, cyclical time, PSI drift | Intraday COMEX (`15m`/`1h`), India/China ETF parity, NRB `USD/NPR`, tariffs |
| **Uncertainty** | Empirical 95% CI (regime-specific), Error Margin, Safety Margin, MAPE | Up / Down / Flat (`±Rs 300`) probabilities & favoring odds |
| **Frontend View** | `frontend/index.html` (`/`) | `frontend/model2.html` (`/model2.html`) |

**What is tested vs. still experimental:**
- **Model 1** tests whether daily institutional macro drivers (US yields, DXY, TIPS/IEF, VIX, GVZ, rolling 20d/60d correlations, ATR-normalized targets) generalize better across macro regimes.
- **Model 2** tests whether the original Colab notebook's intraday COMEX windows and local India/China parity signals track FENEGOSIDA's 11:00 AM NPT fix more closely.
- Both remain **experimental predictors**—neither is production trading advice, and both are evaluated transparently against actual FENEGOSIDA rates.

<p align="center">
  <img src="docs/assets/divider.svg" alt="" width="100%" />
</p>

## System Architecture

<p align="center">
  <img src="docs/assets/architecture.svg" alt="Sooonbhau Parallel System Architecture" width="100%" />
</p>

1. **Ingestion (UTC → NPT):** Both pipelines pull COMEX Gold (`GC=F`), NRB `USD/NPR` (`nrb.org.np`), FENEGOSIDA official rates (`api.fenegosida.org`), and global macro/cross-asset feeds (`yfinance`) from `2023-05-29` onward (when Nepal's percentage-based customs regime began).
2. **Independent Execution:** GitHub Actions (`ubuntu-latest`) runs Model 1 and Model 2 in separate jobs and commits results to `outputs/` and `outputs/model2/` with `[skip ci]`.
3. **Zero-Burnout Static Frontend:** The vanilla HTML/JS frontend on **Vercel** (`frontend/index.html`, `frontend/model2.html`) fetches live JSON and CSV directly from `raw.githubusercontent.com/dinsaneguy7/sooonbhau/main/outputs/...`. With Vercel's Ignored Build Step (`git diff --quiet HEAD^ HEAD -- frontend/`), Vercel never rebuilds when predictions update.

<p align="center">
  <img src="docs/assets/divider.svg" alt="" width="100%" />
</p>

## The Automation Story

Opening a laptop, waiting for Colab, and clicking *Run All* gets old fast.

- **GitHub Actions** handles all training, walk-forward auditing, and prediction exports on `ubuntu-latest`.
- **External `cron-job.org` triggers** call GitHub's `workflow_dispatch` API on exact `Asia/Kathmandu` schedules (`03:00`, `13:00`, `16:00`, `20:00 NPT` for Model 1; every `10` minutes for Model 2), bypassing GitHub's native cron queue delays.
- **Clean Dataset Export:** Every Model 1 run also saves `outputs/data/clean_features_dataset.csv` and `outputs/data/past_predictions.csv` so future experiments can start from clean, aligned data.

<p align="center">
  <img src="docs/assets/divider.svg" alt="" width="100%" />
</p>

## Repository Structure

```text
.
├── .github/workflows/
│   ├── gold_forecast.yml          # Model 1: Institutional 24h forecast & clean dataset export
│   └── model2_forecast.yml        # Model 2: Headless Untitled3.ipynb runner
├── docs/assets/                   # Self-contained SVG visual assets
├── frontend/
│   ├── index.html                 # Model 1 vanilla terminal (6 tabs + training replay + clusters)
│   └── model2.html                # Model 2 vanilla terminal (4 Colab-style subtabs)
├── src/
│   ├── nepal_gold_model.py        # Model 1 pipeline (12 rules, 30+ features, regime CI)
│   └── run_model2_notebook.py     # Headless runner for Untitled3.ipynb
├── Untitled3.ipynb                # Original Colab notebook (NepalGoldPredictor_v2)
├── requirements.txt               # Python dependencies
└── vercel.json                    # Static routing for frontend/
```

<p align="center">
  <img src="docs/assets/divider.svg" alt="" width="100%" />
</p>

<p align="center">
  <sub>Built as an open forecasting experiment · No guarantees, no financial advice, just transparent numbers.</sub>
</p>
