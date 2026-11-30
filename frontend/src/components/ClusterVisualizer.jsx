import React from 'react';

const COLORS = ['#0f172a', '#059669', '#d97706', '#e11d48', '#2563eb', '#7c3aed'];

export default function ClusterVisualizer({ config, clustersData }) {
  const clusters = clustersData?.clusters || [];
  const points = clustersData?.points || [];
  const elbow = clustersData?.elbow_curve || [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 2D PCA Cluster Scatter */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            {config.NUM_CLUSTERS}-Regime Behavioral Separation (PCA 2D)
          </h3>
          {points.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-400">No cluster points available yet.</p>
          ) : (
            <svg viewBox="-4 -4 8 8" className="h-56 w-full rounded-lg bg-white border border-slate-100">
              {points.map((pt, i) => (
                <circle
                  key={i}
                  cx={Math.max(-3.6, Math.min(3.6, pt.pca_x))}
                  cy={Math.max(-3.6, Math.min(3.6, pt.pca_y))}
                  r="0.12"
                  fill={COLORS[pt.cluster_id % COLORS.length]}
                  opacity="0.78"
                />
              ))}
            </svg>
          )}
        </div>

        {/* Pre-Cutoff Elbow Curve */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Pre-{config.PRE_CUTOFF_HOUR}:00 NPT Sub-Window MAE Elbow
          </h3>
          <div className="space-y-2">
            {elbow.map((e) => (
              <div key={e.hour_npt} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs border border-slate-100">
                <span className="font-mono text-slate-700">{e.window_label}</span>
                <span className="font-mono font-semibold text-slate-900">
                  MAE Rs {e.mae_npr} · Acc {e.accuracy_pct}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cluster Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {clusters.map((c) => (
          <div key={c.cluster_id} className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900">{c.label}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  c.status_tag === 'GOLD_STANDARD'
                    ? 'bg-emerald-100 text-emerald-700'
                    : c.status_tag === 'BLACKLISTED'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-slate-100 text-slate-600'
                }`}
              >
                {c.status_tag}
              </span>
            </div>
            <p className="mt-1 font-mono text-slate-600">Acc: {c.accuracy_pct}%</p>
            <p className="font-mono text-slate-500">MAE: Rs {c.mae_npr}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
