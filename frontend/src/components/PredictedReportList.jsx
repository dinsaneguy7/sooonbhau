import React from 'react';

export default function PredictedReportList({ reports = [], selectedReport, onSelectReport }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Predicted Report Log (Click row to highlight on chart)
        </h3>
        <span className="text-xs text-slate-400">{reports.length} records</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-2.5 font-medium">Logged Time</th>
              <th className="px-4 py-2.5 font-medium">Target Date</th>
              <th className="px-4 py-2.5 font-medium">Global Gold</th>
              <th className="px-4 py-2.5 font-medium">Current → Pred USD</th>
              <th className="px-4 py-2.5 font-medium">Without Customs</th>
              <th className="px-4 py-2.5 font-medium">+Charges</th>
              <th className="px-4 py-2.5 font-medium">Final Nepal Price</th>
              <th className="px-4 py-2.5 font-medium">Rate %</th>
              <th className="px-4 py-2.5 font-medium">Odds</th>
              <th className="px-4 py-2.5 font-medium">Direction</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-slate-400">
                  No prediction logs available yet.
                </td>
              </tr>
            ) : (
              reports.slice(0, 25).map((r, idx) => {
                const isSelected = selectedReport?.logged_at_npt === r.logged_at_npt;
                return (
                  <tr
                    key={`${r.logged_at_npt}-${idx}`}
                    onClick={() => onSelectReport(isSelected ? null : r)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-amber-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-4 py-2.5 font-mono text-slate-600 whitespace-nowrap">{r.logged_at_npt}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-700 whitespace-nowrap">{r.target_date}</td>
                    <td className="px-4 py-2.5 font-mono">${r.xau_usd}</td>
                    <td className="px-4 py-2.5 font-mono whitespace-nowrap">
                      {r.current_usd} → {r.predicted_usd}
                    </td>
                    <td className="px-4 py-2.5 font-mono">
                      Rs {Number(r.without_customs_npr || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-500">
                      +Rs {Number(r.charges_npr || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">
                      Rs {Number(r.predicted_nepal_tola || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-2.5 font-mono">
                      {Number(r.rate_pct) >= 0 ? '+' : ''}{r.rate_pct}%
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-600">{r.favoring_odds}</td>
                    <td className="px-4 py-2.5 font-semibold">{r.ratio_direction}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
