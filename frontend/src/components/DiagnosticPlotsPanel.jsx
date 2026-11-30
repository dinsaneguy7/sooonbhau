import React from 'react';

export default function DiagnosticPlotsPanel({ diagnosticsData }) {
  const summary = diagnosticsData?.summary || {};
  const macro = summary.macro_attribution || {};
  const versions = diagnosticsData?.versions_history || [];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          7-Factor Macro Shift Attribution (%)
        </h3>
        <div className="space-y-2">
          {Object.entries(macro).map(([factor, pct]) => (
            <div key={factor} className="space-y-1">
              <div className="flex justify-between text-xs text-slate-700">
                <span>{factor}</span>
                <span className="font-mono font-medium">{pct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200">
                <div className="h-1.5 rounded-full bg-slate-800" style={{ width: `${Math.min(100, pct)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Accuracy-Gated Model Promotion History
        </h3>
        <div className="max-h-56 overflow-y-auto space-y-2">
          {versions.length === 0 ? (
            <p className="text-xs text-slate-400">No version promotion records yet.</p>
          ) : (
            [...versions].reverse().map((v, i) => (
              <div key={i} className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className={`font-semibold ${v.promoted ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {v.promoted ? 'PROMOTED' : 'REJECTED'}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{String(v.timestamp_npt).slice(0, 19)}</span>
                </div>
                <p className="mt-1 text-slate-600">
                  OOS Acc: {v.incumbent_oos_acc_pct}% → {v.candidate_oos_acc_pct}% · MAE: Rs {v.candidate_oos_mae_npr}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
