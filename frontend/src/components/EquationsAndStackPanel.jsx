import React from 'react';

export default function EquationsAndStackPanel({ config, predictionData }) {
  const pred = predictionData?.prediction || {};
  const stack = pred.cost_stack || {};
  const usd = predictionData?.usd_prediction || {};

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Sequential FENEGOSIDA Cost Stack
        </h3>
        <div className="space-y-1.5 font-mono text-xs text-slate-700">
          <div className="flex justify-between">
            <span>1. Raw Spot (Without Customs)</span>
            <span>Rs {Number(stack.raw_npr || 0).toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between">
            <span>2. + CIF ({config.LOCKED_CIF_PCT}%)</span>
            <span>Rs {Number(stack.cif_npr || 0).toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between">
            <span>3. + Customs ({stack.customs_pct ?? 0}%)</span>
            <span>Rs {Number(stack.after_customs || 0).toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between">
            <span>4. + Bank Cap ({config.LOCKED_BANK_PCT}%)</span>
            <span>Rs {Number(stack.after_bank || 0).toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between">
            <span>5. + Dealer Cap ({config.LOCKED_DEALER_PCT}%)</span>
            <span>Rs {Number(stack.formula_landed_npr || 0).toLocaleString('en-IN')}</span>
          </div>
          <div className="border-t border-slate-200 pt-1.5 flex justify-between font-semibold text-slate-900">
            <span>6. Final Predicted (Stage1+Stage2+Bias)</span>
            <span>Rs {Number(pred.predicted_nepal_tola || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          NRB USD/NPR & Residual Equations
        </h3>
        <div className="space-y-1.5 font-mono text-xs text-slate-700">
          <div className="flex justify-between">
            <span>Peg Implied (USD/INR × {config.NPR_INR_PEG})</span>
            <span>Rs {usd.peg_implied_usd ?? '—'}</span>
          </div>
          <div className="flex justify-between">
            <span>Predicted NRB USD/NPR</span>
            <span>
              Rs {usd.predicted_nrb_usd ?? '—'} ({usd.usd_direction || '—'})
            </span>
          </div>
          <div className="flex justify-between">
            <span>Anchored Base</span>
            <span>Rs {Number(pred.anchored_base_npr || 0).toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between">
            <span>Stage-1 Residual / Stage-2 Residual</span>
            <span>
              {pred.stage1_res ?? 0} / {pred.stage2_res ?? 0}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Online EWMA Bias</span>
            <span>Rs {pred.online_bias_npr ?? 0}</span>
          </div>
          <div className="flex justify-between">
            <span>Favoring / Unfavoring Odds</span>
            <span>
              {pred.favoring_odds ?? '—'} / {pred.unfavoring_odds ?? '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
