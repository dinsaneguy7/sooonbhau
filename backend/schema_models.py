"""Dual-Stage Schema-Expansion Residual Modeling & 7-Factor Macro Attribution."""

from typing import Any, Dict, List, Optional, Tuple
import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge

try:
    from lightgbm import LGBMRegressor
except ImportError:
    from sklearn.ensemble import GradientBoostingRegressor as LGBMRegressor

from backend.config import (
    BIAS_EWMA_SPAN_DAYS,
    BIAS_LOOKBACK_DAYS,
    FUEL_LAG_LONG_DAYS,
    MAX_TRAIN_WINDOW_DAYS,
    MEDIUM_ROLLING_DAYS,
    NEW_SCHEMA_DAYS,
    NPR_INR_PEG,
    ONLINE_BIAS_CAP_NPR,
    SHORT_ROLLING_DAYS,
    STAGE1_RES_CLIP,
    STAGE2_MAX_SHRINKAGE,
    STAGE2_RES_CLIP,
    TARIFF_SHOCK_PROXIMITY_DAYS,
)
from backend.formulas import (
    compute_final_nepal_prediction,
    compute_locked_cost_stack,
    compute_probabilities_and_odds,
    days_since_tariff_shock,
    get_customs_pct_for_date,
)

STAGE1_FEATURES = [
    "locked_ret",
    "lag1_spread_mult",
    "gap_short_mean",
    "gap_med_mean",
    "customs_pct",
    "tariff_shock_flag",
    "dow",
    "sunday_gap_flag",
]

STAGE2_FEATURES = [
    "india_div",
    "china_div",
    "fuel_ret",
    "usd_inr_ret",
    "peg_gap_npr",
    "dxy_ret",
]

MACRO_7_FACTORS = [
    "Global COMEX Gold",
    "Nepal Customs Policy",
    "USD/NPR FX",
    "India Parity",
    "China/Shanghai Gold",
    "Fuel/Crude",
    "Local Committee Discretion",
]


def engineer_schema_features(df: pd.DataFrame) -> pd.DataFrame:
    """Engineer strictly past-only anchored-delta features for Stage 1 and Stage 2."""
    work = df.copy().reset_index(drop=True)
    work["nepal_tola_npr"] = pd.to_numeric(work["nepal_tola_npr"], errors="coerce")
    work["xau_usd"] = pd.to_numeric(work["xau_usd"], errors="coerce").ffill()
    usd_col = "usd_sell" if "usd_sell" in work.columns else "usd_mid"
    work["usd_sell"] = pd.to_numeric(work[usd_col], errors="coerce").ffill()

    # Locked formula landed price per row
    landed_list = []
    mult_list = []
    shock_flags = []
    for _, row in work.iterrows():
        stack = compute_locked_cost_stack(row["xau_usd"], row["usd_sell"], row["customs_pct"])
        landed_list.append(stack["formula_landed_npr"])
        mult_list.append(stack["locked_statutory_mult"])
        shock_flags.append(1.0 if days_since_tariff_shock(str(row["date"])) <= TARIFF_SHOCK_PROXIMITY_DAYS else 0.0)

    work["formula_landed_npr"] = landed_list
    work["locked_statutory_mult"] = mult_list
    work["tariff_shock_flag"] = shock_flags

    work["locked_ret"] = work["formula_landed_npr"].pct_change(1).fillna(0.0)
    work["prev_actual"] = work["nepal_tola_npr"].shift(1)
    work["anchored_base"] = work["prev_actual"] * (1.0 + work["locked_ret"])

    # Strictly lagged spread multiplier & spread gap (actual vs formula)
    spread_mult = (work["nepal_tola_npr"] / work["formula_landed_npr"].replace(0, np.nan)).clip(0.90, 1.18)
    work["lag1_spread_mult"] = spread_mult.shift(1).fillna(1.0)
    raw_gap = (work["nepal_tola_npr"] - work["formula_landed_npr"]) / work["formula_landed_npr"].replace(0, np.nan)
    work["gap_short_mean"] = raw_gap.shift(1).rolling(SHORT_ROLLING_DAYS, min_periods=1).mean().fillna(0.0)
    work["gap_med_mean"] = raw_gap.shift(1).rolling(MEDIUM_ROLLING_DAYS, min_periods=1).mean().fillna(0.0)

    dt_series = pd.to_datetime(work["date"])
    work["dow"] = dt_series.dt.weekday
    work["sunday_gap_flag"] = (work["dow"] == 6).astype(float)

    # Target residual for Stage 1
    work["target_res_base"] = (work["nepal_tola_npr"] - work["anchored_base"]) / work["anchored_base"].replace(0, np.nan)

    # Stage 2 expanded-parameter features (preserving native NaNs for older history)
    xau_ret = work["xau_usd"].pct_change(1)
    ind_ret = pd.to_numeric(work.get("india_etf"), errors="coerce").pct_change(1)
    chn_ret = pd.to_numeric(work.get("china_etf"), errors="coerce").pct_change(1)
    work["india_div"] = np.where(ind_ret == 0.0, 0.0, (ind_ret - xau_ret).clip(-0.08, 0.08))
    work["china_div"] = np.where(chn_ret == 0.0, 0.0, (chn_ret - xau_ret).clip(-0.08, 0.08))
    work["fuel_ret"] = pd.to_numeric(work.get("fuel_brent"), errors="coerce").pct_change(FUEL_LAG_LONG_DAYS).shift(1)
    work["usd_inr_ret"] = pd.to_numeric(work.get("usd_inr"), errors="coerce").pct_change(1)
    work["peg_gap_npr"] = (pd.to_numeric(work.get("usd_inr"), errors="coerce") * NPR_INR_PEG) - work["usd_sell"]
    work["dxy_ret"] = pd.to_numeric(work.get("dxy"), errors="coerce").pct_change(1)

    return work


class DualStageGoldModel:
    """Dual-stage schema-expansion LightGBM residual forecaster + 7-factor Ridge attribution."""

    def __init__(self) -> None:
        lgbm_s1_kwargs = {"n_estimators": 90, "learning_rate": 0.05, "max_depth": 4, "random_state": 42}
        lgbm_s2_kwargs = {
            "n_estimators": 60,
            "learning_rate": 0.03,
            "max_depth": 2,
            "num_leaves": 4,
            "min_child_samples": 20,
            "reg_alpha": 2.0,
            "reg_lambda": 5.0,
            "random_state": 42,
        }
        if "LGBM" in LGBMRegressor.__name__:
            lgbm_s1_kwargs["verbose"] = -1
            lgbm_s2_kwargs["verbose"] = -1
        else:
            lgbm_s2_kwargs = {"n_estimators": 60, "learning_rate": 0.03, "max_depth": 2, "min_samples_leaf": 20, "random_state": 42}
        self.stage1_model = LGBMRegressor(**lgbm_s1_kwargs)
        self.stage2_model = LGBMRegressor(**lgbm_s2_kwargs)
        self.stage2_blend: float = STAGE2_MAX_SHRINKAGE
        self.attribution_ridge = Ridge(alpha=1.0)
        self.residual_std_npr: float = 420.0
        self.online_bias_npr: float = 0.0
        self.is_fitted: bool = False
        self.macro_attribution: Dict[str, float] = {k: 0.0 for k in MACRO_7_FACTORS}

    def fit(self, df_feat: pd.DataFrame, sample_weights: Optional[np.ndarray] = None) -> Dict[str, Any]:
        """Train Stage 1 on full capped history and Stage 2 on expanded-parameter residuals."""
        valid = df_feat.dropna(subset=["target_res_base", "anchored_base"]).copy()
        if len(valid) > MAX_TRAIN_WINDOW_DAYS:
            valid = valid.iloc[-MAX_TRAIN_WINDOW_DAYS:].copy()

        if len(valid) < 25:
            self.is_fitted = False
            return {"fitted": False, "rows": len(valid)}

        X1 = valid[STAGE1_FEATURES].values
        y1 = valid["target_res_base"].values

        if sample_weights is not None and len(sample_weights) == len(df_feat):
            w1 = sample_weights[valid.index]
        else:
            w1 = np.ones(len(valid), dtype=float)

        self.stage1_model.fit(X1, y1, sample_weight=w1)
        s1_pred = self.stage1_model.predict(X1)
        valid["target_res_stage2"] = y1 - s1_pred

        # Stage 2 focuses on NEW_SCHEMA_DAYS (or all available rows with native NaN handling)
        s2_slice = valid.tail(max(NEW_SCHEMA_DAYS, 45))
        X2 = s2_slice[STAGE2_FEATURES].values
        y2 = s2_slice["target_res_stage2"].values
        w2 = w1[-len(s2_slice):]
        self.stage2_model.fit(X2, y2, sample_weight=w2)

        # Validate Stage 2 out-of-sample on tail 20% of s2_slice; disable if it degrades MAE
        val_n = max(10, len(s2_slice) // 5)
        s1_val_mae = float(np.mean(np.abs(y2[-val_n:])))
        s2_val_pred = self.stage2_model.predict(X2[-val_n:]) * STAGE2_MAX_SHRINKAGE
        s2_val_mae = float(np.mean(np.abs(y2[-val_n:] - s2_val_pred)))
        self.stage2_blend = STAGE2_MAX_SHRINKAGE if s2_val_mae < s1_val_mae else 0.0

        # Calibrate residual std & online EWMA bias (clamped to ONLINE_BIAS_CAP_NPR)
        full_s2_pred = np.clip(self.stage2_model.predict(valid[STAGE2_FEATURES].values) * self.stage2_blend, -STAGE2_RES_CLIP, STAGE2_RES_CLIP)
        pred_prices = valid["anchored_base"].values * (1.0 + np.clip(s1_pred, -STAGE1_RES_CLIP, STAGE1_RES_CLIP) + full_s2_pred)
        errors_npr = valid["nepal_tola_npr"].values - pred_prices
        self.residual_std_npr = float(np.std(errors_npr[-min(len(errors_npr), 60):]) or 420.0)
        raw_bias = float(
            pd.Series(errors_npr[-BIAS_LOOKBACK_DAYS:]).ewm(span=BIAS_EWMA_SPAN_DAYS).mean().iloc[-1]
        )
        self.online_bias_npr = float(np.clip(raw_bias, -ONLINE_BIAS_CAP_NPR, ONLINE_BIAS_CAP_NPR))

        # 7-Factor Macro Shift Attribution via Ridge
        self._fit_macro_attribution(valid)
        self.is_fitted = True

        return {
            "fitted": True,
            "stage1_rows": len(valid),
            "stage2_rows": len(s2_slice),
            "residual_std_npr": round(self.residual_std_npr, 2),
            "online_bias_npr": round(self.online_bias_npr, 2),
        }

    def _fit_macro_attribution(self, valid: pd.DataFrame) -> None:
        """Decompose daily Nepal price shifts deterministically first, then Ridge on remaining residual."""
        try:
            p_prev = valid["prev_actual"].replace(0, np.nan).ffill()
            act_chg = (valid["nepal_tola_npr"] - p_prev).fillna(0.0)

            imp_global = p_prev * valid["xau_usd"].pct_change(1).fillna(0.0)
            imp_fx = p_prev * valid["usd_sell"].pct_change(1).fillna(0.0)
            c_pct = valid["customs_pct"].fillna(15.0)
            c_prev = c_pct.shift(1).fillna(c_pct)
            imp_policy = p_prev * (((1.0 + c_pct / 100.0) / (1.0 + c_prev / 100.0)) - 1.0)

            residual_pct = ((act_chg - imp_global - imp_fx - imp_policy) / p_prev).clip(-0.06, 0.06).fillna(0.0)
            fuel_1d = pd.to_numeric(valid.get("fuel_brent"), errors="coerce").pct_change(1).fillna(0.0)
            fuel_5d = valid["fuel_ret"].fillna(0.0)
            X_macro = np.column_stack([
                valid["india_div"].fillna(0.0).values,
                valid["china_div"].fillna(0.0).values,
                fuel_1d.values,
                fuel_5d.values,
            ])
            self.attribution_ridge.fit(X_macro, residual_pct.values)
            c_ind, c_chn, c_f1, c_f5 = self.attribution_ridge.coef_

            imp_india = p_prev * (c_ind * valid["india_div"].fillna(0.0))
            imp_china = p_prev * (c_chn * valid["china_div"].fillna(0.0))
            imp_fuel = p_prev * (c_f1 * fuel_1d + c_f5 * fuel_5d)
            imp_local = act_chg - (imp_global + imp_policy + imp_fx + imp_india + imp_china + imp_fuel)

            abs_totals = [
                float(imp_global.abs().sum()),
                float(imp_policy.abs().sum()),
                float(imp_fx.abs().sum()),
                float(imp_india.abs().sum()),
                float(imp_china.abs().sum()),
                float(imp_fuel.abs().sum()),
                float(imp_local.abs().sum()),
            ]
            grand = sum(abs_totals) or 1.0
            self.macro_attribution = {
                name: round((val / grand) * 100.0, 2)
                for name, val in zip(MACRO_7_FACTORS, abs_totals)
            }
        except Exception:
            self.macro_attribution = {k: round(100.0 / len(MACRO_7_FACTORS), 2) for k in MACRO_7_FACTORS}

    def predict_live(
        self,
        df_feat: pd.DataFrame,
        live_xau: float,
        effective_usd_npr: float,
        target_date: str,
        live_drivers: Dict[str, float],
    ) -> Dict[str, Any]:
        """Run dual-stage inference and return full cost stack, dual outputs, and probabilities."""
        last_row = df_feat.iloc[-1]
        prev_actual = float(last_row["nepal_tola_npr"])
        customs_pct, customs_label = get_customs_pct_for_date(target_date)

        stack = compute_locked_cost_stack(live_xau, effective_usd_npr, customs_pct)
        prev_landed = float(last_row["formula_landed_npr"])
        locked_ret = (stack["formula_landed_npr"] / prev_landed) - 1.0 if prev_landed > 0 else 0.0
        anchored_base = prev_actual * (1.0 + locked_ret)

        shock_flag = 1.0 if days_since_tariff_shock(target_date) <= TARIFF_SHOCK_PROXIMITY_DAYS else 0.0
        dow = pd.to_datetime(target_date).weekday()
        sunday_flag = 1.0 if dow == 6 else 0.0

        lag1_spread = float(last_row.get("lag1_spread_mult", 1.0))
        X1 = np.array(
            [
                [
                    locked_ret,
                    lag1_spread,
                    float(last_row["gap_short_mean"]),
                    float(last_row["gap_med_mean"]),
                    customs_pct,
                    shock_flag,
                    dow,
                    sunday_flag,
                ]
            ]
        )

        xau_ret = (live_xau / float(last_row["xau_usd"])) - 1.0 if float(last_row["xau_usd"]) > 0 else 0.0
        india_div = (live_drivers.get("india_etf", float(last_row["india_etf"])) / float(last_row["india_etf"]) - 1.0) - xau_ret
        china_div = (live_drivers.get("china_etf", float(last_row["china_etf"])) / float(last_row["china_etf"]) - 1.0) - xau_ret
        fuel_ret = float(last_row.get("fuel_ret", 0.0))
        usd_inr_ret = (live_drivers.get("usd_inr", float(last_row["usd_inr"])) / float(last_row["usd_inr"]) - 1.0)
        peg_gap_npr = (live_drivers.get("usd_inr", float(last_row["usd_inr"])) * NPR_INR_PEG) - effective_usd_npr
        dxy_ret = (live_drivers.get("dxy", float(last_row["dxy"])) / float(last_row["dxy"]) - 1.0)

        X2 = np.array([[india_div, china_div, fuel_ret, usd_inr_ret, peg_gap_npr, dxy_ret]])

        if self.is_fitted:
            s1_res = float(np.clip(self.stage1_model.predict(X1)[0], -STAGE1_RES_CLIP, STAGE1_RES_CLIP))
            s2_res = float(np.clip(self.stage2_model.predict(X2)[0] * self.stage2_blend, -STAGE2_RES_CLIP, STAGE2_RES_CLIP))
            param_rupee_weights = {}
            try:
                c1 = self.stage1_model.predict(X1, pred_contrib=True)[0][:-1]
                c2 = self.stage2_model.predict(X2, pred_contrib=True)[0][:-1] * self.stage2_blend
                for fname, val in zip(STAGE1_FEATURES, c1):
                    param_rupee_weights[fname] = round(float(val) * anchored_base, 2)
                for fname, val in zip(STAGE2_FEATURES, c2):
                    param_rupee_weights[fname] = round(float(val) * anchored_base, 2)
            except Exception:
                param_rupee_weights = {f: 0.0 for f in STAGE1_FEATURES + STAGE2_FEATURES}
        else:
            s1_res, s2_res = 0.0, 0.0
            param_rupee_weights = {f: 0.0 for f in STAGE1_FEATURES + STAGE2_FEATURES}

        total_abs_w = sum(abs(v) for v in param_rupee_weights.values()) or 1.0
        param_pct_weights = {
            k: round((abs(v) / total_abs_w) * 100.0, 2) for k, v in param_rupee_weights.items()
        }

        pred_tola, pred_without_customs = compute_final_nepal_prediction(
            anchored_base=anchored_base,
            stage1_res=s1_res,
            stage2_res=s2_res,
            online_bias_npr=self.online_bias_npr,
            locked_statutory_mult=stack["locked_statutory_mult"],
        )

        delta_npr = round(pred_tola - prev_actual, 2)
        rate_pct = round((delta_npr / prev_actual) * 100.0, 3) if prev_actual > 0 else 0.0
        prob_info = compute_probabilities_and_odds(delta_npr, self.residual_std_npr)

        return {
            "predicted_nepal_tola": pred_tola,
            "pred_without_customs": pred_without_customs,
            "prev_nepal_tola": prev_actual,
            "delta_npr": delta_npr,
            "rate_pct": rate_pct,
            "range_low_npr": float(round(pred_tola - self.residual_std_npr, -2)),
            "range_high_npr": float(round(pred_tola + self.residual_std_npr, -2)),
            "anchored_base_npr": round(anchored_base, 2),
            "stage1_res": round(s1_res, 6),
            "stage2_res": round(s2_res, 6),
            "online_bias_npr": round(self.online_bias_npr, 2),
            "customs_label": customs_label,
            "cost_stack": stack,
            "param_rupee_weights": param_rupee_weights,
            "param_pct_weights": param_pct_weights,
            **prob_info,
        }
