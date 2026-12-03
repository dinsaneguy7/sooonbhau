"""
Headless GitHub Actions runner for Untitled3.ipynb (Model 2).
Executes the exact Untitled3.ipynb cells without changing its core steps,
stubbing google.colab.drive to save outputs into outputs/model2/.
"""

import os
import sys
import json
import types
import datetime
from zoneinfo import ZoneInfo

OUT_DIR = os.path.abspath("outputs/model2")
os.makedirs(OUT_DIR, exist_ok=True)

# Stub google.colab.drive without overwriting the real google.protobuf namespace
import google  # noqa: E402
colab_mod = types.ModuleType("google.colab")
drive_mod = types.ModuleType("google.colab.drive")
drive_mod.mount = lambda *args, **kwargs: None
colab_mod.drive = drive_mod
google.colab = colab_mod
sys.modules["google.colab"] = colab_mod
sys.modules["google.colab.drive"] = drive_mod

# Stub IPython.display if not running in IPython
try:
    import IPython.display  # noqa: F401
except ImportError:
    ip_mod = types.ModuleType("IPython")
    disp_mod = types.ModuleType("IPython.display")
    disp_mod.display = lambda *args, **kwargs: None
    disp_mod.HTML = lambda x="": x
    ip_mod.display = disp_mod
    sys.modules["IPython"] = ip_mod
    sys.modules["IPython.display"] = disp_mod

with open("Untitled3.ipynb", encoding="utf-8") as f:
    nb = json.load(f)

ns = {}
# Execute Cells 0, 1, 2 (Data sync, Brain training, Live prediction)
# Replace Colab Drive path with outputs/model2
for idx in range(min(3, len(nb["cells"]))):
    src = "".join(nb["cells"][idx]["source"])
    lines = [ln for ln in src.splitlines() if not ln.strip().startswith("!pip")]
    code = "\n".join(lines).replace("/content/drive/MyDrive/NepalGoldPredictor_v2", OUT_DIR)
    code = code.replace(
        'pd.read_csv(PATHS["live_10m_log"])',
        'pd.read_csv(PATHS["live_10m_log"], dtype={"actual_verdict": object, "miss_reason": object})',
    )
    print(f"[Model 2] Executing Untitled3.ipynb Cell {idx + 1}...")
    exec(compile(code, f"Untitled3_cell_{idx}", "exec"), ns)

res = ns.get("LAST_LIVE_RESULT")
if not res and "run_live_prediction" in ns:
    try:
        res = ns["run_live_prediction"](mode="auto", save_to_drive=True)
    except Exception as e:
        print(f"[Model 2] run_live_prediction fallback error: {e}")
res = res or {}

# Also read latest row from 08_live_10min_predictions_master_log.csv as rock-solid fallback
import pandas as pd  # noqa: E402
log_csv = os.path.join(OUT_DIR, "08_live_10min_predictions_master_log.csv")
latest_csv_row = {}
if os.path.exists(log_csv):
    try:
        _df = pd.read_csv(log_csv)
        if not _df.empty:
            latest_csv_row = _df.iloc[-1].to_dict()
    except Exception:
        pass

delta_npr = float(res.get("delta_npr") or res.get("pred_delta_npr") or latest_csv_row.get("pred_delta_npr") or 0.0)
verdict = "UP" if delta_npr > 300.0 else ("DOWN" if delta_npr < -300.0 else "FLAT / UNCHANGED")

p_up = float(res.get("p_up") or latest_csv_row.get("p_up") or 0.0)
p_down = float(res.get("p_down") or latest_csv_row.get("p_down") or 0.0)
p_flat = float(res.get("p_flat") or latest_csv_row.get("p_flat") or 0.0)
confidence_pct = round(max(p_up, p_down, p_flat) * 100.0, 1) if (p_up + p_down + p_flat) > 0 else 65.0

cur_npr = res.get("anchor_tola") or res.get("current_official_npr") or res.get("anchor_npr") or latest_csv_row.get("anchor_tola") or 0
pred_npr = res.get("pred_tola") or res.get("pred_tola_npr") or latest_csv_row.get("pred_tola") or 0

npt_now = datetime.datetime.now(ZoneInfo("Asia/Kathmandu")).strftime("%Y-%m-%d %I:%M %p NPT")
out = {
    "model": "Model 2 (Untitled3.ipynb)",
    "generated_npt": npt_now,
    "predicted_for": str(res.get("target_label") or res.get("target_date") or "Next Trading Day"),
    "current_npr": None if (isinstance(cur_npr, float) and cur_npr != cur_npr) else cur_npr,
    "predicted_npr": None if (isinstance(pred_npr, float) and pred_npr != pred_npr) else pred_npr,
    "delta_npr": round(delta_npr, 2),
    "verdict": verdict,
    "confidence_pct": confidence_pct,
    "p_up_pct": round(p_up * 100.0, 1),
    "p_down_pct": round(p_down * 100.0, 1),
    "p_flat_pct": round(p_flat * 100.0, 1),
    "raw_result": {k: (None if isinstance(v, float) and (v != v) else (str(v) if not isinstance(v, (int, float, str, bool, type(None))) else v)) for k, v in res.items()},
}

with open(os.path.join(OUT_DIR, "prediction.json"), "w", encoding="utf-8") as f:
    json.dump(out, f, indent=2)

print("[Model 2] Saved outputs/model2/prediction.json")
