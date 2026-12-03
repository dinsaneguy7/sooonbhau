"""Updates the LIVE_PREDICTIONS block in README.md from outputs/."""

import os
import json
import pandas as pd

README_PATH = "README.md"
START_MARKER = "<!-- LIVE_PREDICTIONS_START -->"
END_MARKER = "<!-- LIVE_PREDICTIONS_END -->"


def load_model1():
    p = "outputs/prediction_24h.json"
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def load_model2():
    p = "outputs/model2/08_live_10min_predictions_master_log.csv"
    if not os.path.exists(p):
        return None
    df = pd.read_csv(p)
    if df.empty:
        return None
    return df.iloc[-1].to_dict()


def main():
    if not os.path.exists(README_PATH):
        return
    with open(README_PATH, encoding="utf-8") as f:
        content = f.read()
    if START_MARKER not in content or END_MARKER not in content:
        return

    m1 = load_model1()
    m2 = load_model2()

    lines = [START_MARKER, ""]
    lines.append("| Model | Updated (NPT) | Target | Current Official | 24h Predicted | Verdict | Confidence |")
    lines.append("| :--- | :--- | :--- | :--- | :--- | :--- | :--- |")

    if m1:
        cur1 = f"Rs {float(m1.get('current_locked_npr_tola', 0)):,.0f}"
        pred1 = f"Rs {float(m1.get('predicted_locked_npr_tola_24h', 0)):,.0f} ({float(m1.get('predicted_delta_npr', 0)):+,.0f})"
        lines.append(
            f"| **Model 1 (Institutional)** | {m1.get('generated_npt', '—')} | {m1.get('predicted_for_datetime_npt', '—')} | {cur1} | {pred1} | **{m1.get('verdict_deadband_300', '—')}** | {m1.get('confidence_score_pct', '—')}% |"
        )
    else:
        lines.append("| **Model 1 (Institutional)** | Waiting for run... | — | — | — | — | — |")

    if m2:
        cur2 = f"Rs {float(m2.get('nepal_prev_gold_npr', 0)):,.0f}"
        pred2 = f"Rs {float(m2.get('predicted_nepal_tola', 0)):,.0f} ({float(m2.get('predicted_delta_npr', 0)):+,.0f})"
        target2 = f"{m2.get('target_fix_date', '')} {m2.get('requested_horizon_time', '')}".strip()
        lines.append(
            f"| **Model 2 (Untitled3.ipynb)** | {m2.get('logged_at_npt', '—')} | {target2} | {cur2} | {pred2} | **{m2.get('predicted_verdict', '—')}** | {m2.get('confidence_pct', '—')}% |"
        )
    else:
        lines.append("| **Model 2 (Untitled3.ipynb)** | Waiting for run... | — | — | — | — | — |")

    lines.extend(["", END_MARKER])
    new_block = "\n".join(lines)

    before = content.split(START_MARKER)[0]
    after = content.split(END_MARKER)[1]
    with open(README_PATH, "w", encoding="utf-8") as f:
        f.write(before + new_block + after)
    print("Updated README.md live predictions block.")


if __name__ == "__main__":
    main()
