import React from 'react';

function MiniLineChart({ title, subtitle, points, yKey, refValue, refLabel, unitPrefix = '', selectedTimeLabel }) {
  if (!points || points.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center text-xs text-slate-400 shadow-sm">
        {title}: Waiting for hourly observations...
      </div>
    );
  }

  const vals = points.map((p) => Number(p[yKey] || 0));
  if (refValue) vals.push(Number(refValue));
  const minV = Math.min(...vals) * 0.998;
  const maxV = Math.max(...vals) * 1.002;
  const span = Math.max(maxV - minV, 1);

  const width = 440;
  const height = 190;
  const padL = 60;
  const padR = 16;
  const padT = 16;
  const padB = 26;

  const coords = points.map((p, i) => {
    const x = points.length === 1 ? (padL + width - padR) / 2 : padL + (i / (points.length - 1)) * (width - padL - padR);
    const y = height - padB - ((Number(p[yKey] || 0) - minV) / span) * (height - padT - padB);
    return { x, y, item: p };
  });

  const poly = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const yTicks = [0, 0.5, 1].map((t) => ({
    val: Math.round(minV + t * span),
    y: height - padB - t * (height - padT - padB),
  }));

  const refY = refValue ? height - padB - ((Number(refValue) - minV) / span) * (height - padT - padB) : null;
  const selIdx = selectedTimeLabel
    ? coords.findIndex((c) => String(c.item.time_label_npt).slice(0, 2) === String(selectedTimeLabel).slice(0, 2))
    : -1;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="mb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</h3>
        {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full overflow-visible">
        {yTicks.map((yt, i) => (
          <g key={i}>
            <line x1={padL} y1={yt.y} x2={width - padR} y2={yt.y} stroke="#f1f5f9" strokeWidth="1" />
            <text x={padL - 6} y={yt.y + 3} textAnchor="end" fontSize="9.5" fill="#94a3b8" fontFamily="monospace">
              {unitPrefix}{yt.val.toLocaleString('en-IN')}
            </text>
          </g>
        ))}

        {refY !== null && (
          <g>
            <line x1={padL} y1={refY} x2={width - padR} y2={refY} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
            <text x={width - padR} y={refY - 4} textAnchor="end" fontSize="9" fill="#64748b" fontFamily="monospace">
              {refLabel}
            </text>
          </g>
        )}

        {coords.length > 1 && (
          <polyline fill="none" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" points={poly} />
        )}

        {selIdx >= 0 && (
          <line x1={coords[selIdx].x} y1={padT} x2={coords[selIdx].x} y2={height - padB} stroke="#d97706" strokeWidth="1.5" strokeDasharray="4 4" />
        )}

        {coords.map((c, i) => (
          <g key={i}>
            <circle cx={c.x} cy={c.y} r={selIdx === i ? 4.5 : 2.5} fill={selIdx === i ? '#d97706' : '#0f172a'} />
            {(i === 0 || i === coords.length - 1 || i === Math.floor(coords.length / 2)) && (
              <text x={c.x} y={height - 6} textAnchor="middle" fontSize="9.5" fill="#94a3b8" fontFamily="monospace">
                {c.item.time_label_npt}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function DualForecastCharts({ intradaySeries, uiVisibility, selectedReport }) {
  const globalHourly = intradaySeries?.global_gold_hourly || [];
  const nextDayHourly = intradaySeries?.next_day_hourly_predictions || [];
  const anchorXau = intradaySeries?.anchor_xau_usd || null;
  const todayOfficial = intradaySeries?.today_official_tola || null;
  const targetDate = intradaySeries?.target_fix_date || 'Tomorrow';

  const isProbOnly = uiVisibility === 'PROBABILITY_ONLY';
  const selectedTimeLabel = selectedReport?.logged_at_npt ? String(selectedReport.logged_at_npt).slice(11, 16) : null;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <MiniLineChart
        title="Chart A — Live Global Gold (COMEX XAU/USD)"
        subtitle={`Hourly COMEX trajectory vs 10:30 AM NPT anchor ($${anchorXau ?? '—'})`}
        points={globalHourly}
        yKey="xau_usd"
        refValue={anchorXau}
        refLabel={anchorXau ? `Anchor $${anchorXau}` : ''}
        unitPrefix="$"
        selectedTimeLabel={selectedTimeLabel}
      />

      <MiniLineChart
        title={isProbOnly ? `Chart B — Hourly Increase Probability (${targetDate})` : `Chart B — Hourly Forecast for ${targetDate} 11:00 AM Fix`}
        subtitle={`Each point shows what live market data at that hour predicted for ${targetDate} 11:00 AM fix`}
        points={nextDayHourly}
        yKey={isProbOnly ? 'prob_increase_pct' : 'predicted_tomorrow_tola'}
        refValue={isProbOnly ? 50 : todayOfficial}
        refLabel={isProbOnly ? '50% Neutral' : todayOfficial ? `Today Rs ${Number(todayOfficial).toLocaleString('en-IN')}` : ''}
        unitPrefix={isProbOnly ? '' : 'Rs '}
        selectedTimeLabel={selectedTimeLabel}
      />
    </div>
  );
}
