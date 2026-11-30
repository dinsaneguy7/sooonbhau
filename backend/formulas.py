"""Locked Official Nepal Bullion Cost Stack & Dual-Output Math."""

from datetime import datetime
from typing import Any, Dict, Tuple
import math

from backend.config import (
    DEADBAND_NPR,
    LOCKED_BANK_PCT,
    LOCKED_CIF_PCT,
    LOCKED_DEALER_PCT,
    STATUTORY_TARIFF_SCHEDULE,
    TOLA_FACTOR,
)


def get_customs_pct_for_date(date_str: str) -> Tuple[float, str]:
    """Return statutory customs duty percentage and label active on `date_str` (YYYY-MM-DD)."""
    target = date_str[:10]
    active_pct = STATUTORY_TARIFF_SCHEDULE[0][1]
    active_label = STATUTORY_TARIFF_SCHEDULE[0][2]
    for eff_date, pct, label in STATUTORY_TARIFF_SCHEDULE:
        if target >= eff_date:
            active_pct = pct
            active_label = label
    return active_pct, active_label


def compute_locked_cost_stack(
    xau_usd: float,
    effective_usd_npr: float,
    customs_pct: float,
) -> Dict[str, float]:
    """Compute the sequential FENEGOSIDA wholesale cost stack in NPR per tola."""
    raw_npr = float(xau_usd) * TOLA_FACTOR * float(effective_usd_npr)
    cif_add = raw_npr * (LOCKED_CIF_PCT / 100.0)
    cif_npr = raw_npr + cif_add

    customs_add = cif_npr * (float(customs_pct) / 100.0)
    after_customs = cif_npr + customs_add

    bank_add = after_customs * (LOCKED_BANK_PCT / 100.0)
    after_bank = after_customs + bank_add

    dealer_add = after_bank * (LOCKED_DEALER_PCT / 100.0)
    formula_landed_npr = after_bank + dealer_add

    locked_statutory_mult = (
        (1.0 + LOCKED_CIF_PCT / 100.0)
        * (1.0 + float(customs_pct) / 100.0)
        * (1.0 + LOCKED_BANK_PCT / 100.0)
        * (1.0 + LOCKED_DEALER_PCT / 100.0)
    )

    return {
        "raw_npr": round(raw_npr, 2),
        "cif_add": round(cif_add, 2),
        "cif_npr": round(cif_npr, 2),
        "customs_pct": float(customs_pct),
        "customs_add": round(customs_add, 2),
        "after_customs": round(after_customs, 2),
        "bank_add": round(bank_add, 2),
        "after_bank": round(after_bank, 2),
        "dealer_add": round(dealer_add, 2),
        "formula_landed_npr": round(formula_landed_npr, 2),
        "locked_statutory_mult": round(locked_statutory_mult, 6),
    }


def compute_final_nepal_prediction(
    anchored_base: float,
    stage1_res: float,
    stage2_res: float,
    online_bias_npr: float,
    locked_statutory_mult: float,
    base_spread_mult: float = 1.0,
) -> Tuple[float, float]:
    """Compute rounded final Nepal price (nearest 100 NPR) and without-customs equivalent."""
    raw_pred = float(anchored_base) * (1.0 + float(stage1_res) + float(stage2_res)) + float(online_bias_npr)
    predicted_nepal_tola = float(round(raw_pred, -2))
    denom = max(float(locked_statutory_mult) * float(base_spread_mult), 1e-6)
    pred_without_customs = float(round(predicted_nepal_tola / denom, 0))
    return predicted_nepal_tola, pred_without_customs


def classify_ratio_direction(delta_npr: float, deadband: float = DEADBAND_NPR) -> str:
    """Classify price delta into INCREASE, DECREASE, or UNCHANGED."""
    if delta_npr >= deadband:
        return "INCREASE"
    if delta_npr <= -deadband:
        return "DECREASE"
    return "UNCHANGED"


def compute_probabilities_and_odds(
    delta_npr: float,
    residual_std_npr: float,
    deadband: float = DEADBAND_NPR,
) -> Dict[str, Any]:
    """Compute calibrated directional probabilities, favoring/unfavoring odds, and confidence."""
    sigma = max(float(residual_std_npr), 250.0)

    def _norm_cdf(x: float) -> float:
        return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))

    p_inc = 1.0 - _norm_cdf((deadband - delta_npr) / sigma)
    p_dec = _norm_cdf((-deadband - delta_npr) / sigma)
    p_flat = max(0.0, 1.0 - p_inc - p_dec)

    total = p_inc + p_dec + p_flat
    if total <= 0:
        p_inc, p_dec, p_flat = 0.34, 0.33, 0.33
    else:
        p_inc, p_dec, p_flat = p_inc / total, p_dec / total, p_flat / total

    prob_increase_pct = round(p_inc * 100.0, 2)
    prob_decrease_pct = round(p_dec * 100.0, 2)
    prob_flat_pct = round(max(0.0, 100.0 - prob_increase_pct - prob_decrease_pct), 2)

    direction = classify_ratio_direction(delta_npr, deadband)
    if direction == "INCREASE":
        p_win = max(min(p_inc, 0.99), 0.01)
    elif direction == "DECREASE":
        p_win = max(min(p_dec, 0.99), 0.01)
    else:
        p_win = max(min(p_flat, 0.99), 0.01)

    p_lose = max(1.0 - p_win, 0.01)
    if p_win >= p_lose:
        favoring_odds = f"{p_win / p_lose:.2f} : 1"
        unfavoring_odds = f"1 : {p_win / p_lose:.2f}"
    else:
        favoring_odds = f"1 : {p_lose / p_win:.2f}"
        unfavoring_odds = f"{p_lose / p_win:.2f} : 1"

    confidence_score = round(min(max(p_win * 100.0, 15.0), 98.5), 2)

    return {
        "ratio_direction": direction,
        "prob_increase_pct": prob_increase_pct,
        "prob_decrease_pct": prob_decrease_pct,
        "prob_flat_pct": prob_flat_pct,
        "favoring_odds": favoring_odds,
        "unfavoring_odds": unfavoring_odds,
        "confidence_score": confidence_score,
    }


def days_since_tariff_shock(date_str: str) -> int:
    """Return non-negative days elapsed since the most recent statutory tariff change."""
    target_dt = datetime.strptime(date_str[:10], "%Y-%m-%d")
    last_eff = STATUTORY_TARIFF_SCHEDULE[0][0]
    for eff_date, _, _ in STATUTORY_TARIFF_SCHEDULE:
        if date_str[:10] >= eff_date:
            last_eff = eff_date
    eff_dt = datetime.strptime(last_eff, "%Y-%m-%d")
    return max(0, (target_dt - eff_dt).days)
