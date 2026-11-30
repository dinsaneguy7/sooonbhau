import React, { useState } from 'react';

export default function CleanPriceChart({ reports = [], selectedReport }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const items = [...reports].reverse().slice(-40);
  if (items.length < 2) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center text-xs text-slate-400 shadow-sm">
        Chart will appear once at least 2 prediction records are logged.
      </div>
    );
  }

  const prices = items.map((r) => Number(r.predicted_nepal_tola || 0));
  const minP = Math.min(...prices) * 0.997;
  const maxP = Math.max(...prices) * 1.003;
  const span = Math.max(maxP - minP, 100);

  const width = 860;
  const height = 230;
  const padL = 68;
  const padR = 20;
  const padT = 16;
  const padB = 28;

  const points = items.map((r, i) => {
    const x = padL + (i / (items.length - 1)) * (width - padL - padR);
    const y = height - padB - ((Number(r.predicted_nepal_tola || 0) - minP) / span) * (height - padT - padB);
    return { x, y, item: r };
  });

  const yTicks = [0, 0.5, 1].map((t) => {
    const val = minP + t * span;
    const y = height - padB - t * (height - padT - padB);
    return { val: Math.round(val / 100) * 100, y };
  });

  const xTickIndices = [0, Math.floor((items.length - 1) / 2), items.length - 1];

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const selectedIdx = selectedReport
    ? items.findIndex((r) => r.logged_at_npt === selectedReport.logged_at_npt)
    : -1;

  const activePoint = hoverIdx !== null ? points[hoverIdx] : selectedIdx >= 0 ? points[selectedIdx] : null;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Predicted Nepal Price Trajectory (NPR / Tola)
        </h3>
        {activePoint && (
          <div className="text-xs font-mono text-slate-600">
            {activePoint.item.target_date} · Rs {Number(activePoint.item.predicted_nepal_tola).toLocaleString('en-IN')}
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-56 w-full overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {yTicks.map((yt, i) => (
          <g key={i}>
            <line x1={padL} y1={yt.y} x2={width - padR} y2={yt.y} stroke="#f1f5f9" strokeWidth="1" />
            <text x={padL - 8} y={yt.y + 3} textAnchor="end" fontSize="10" fill="#94a3b8" fontFamily="monospace">
              {yt.val.toLocaleString('en-IN')}
            </text>
          </g>
        ))}

        {xTickIndices.map((idx) => (
          <text
            key={idx}
            x={points[idx].x}
            y={height - 6}
            textAnchor={idx === 0 ? 'start' : idx === items.length - 1 ? 'end' : 'middle'}
            fontSize="10"
            fill="#94a3b8"
            fontFamily="monospace"
          >
            {String(points[idx].item.target_date || '').slice(5)}
          </text>
        ))}

        <polyline
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polylinePoints}
        />

        {selectedIdx >= 0 && (
          <line
            x1={points[selectedIdx].x}
            y1={padT}
            x2={points[selectedIdx].x}
            y2={height - padB}
            stroke="#d97706"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        )}

        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={hoverIdx === i || selectedIdx === i ? 5 : 2.5}
            fill={selectedIdx === i ? '#d97706' : '#0f172a'}
            className="cursor-pointer transition-all"
            onMouseEnter={() => setHoverIdx(i)}
          />
        ))}
      </svg>
    </div>
  );
}
