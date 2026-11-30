import React from 'react';
import { Layers, ShieldAlert, ShieldCheck } from 'lucide-react';

export default function Layer1DepthDetail({
  config,
  predictionData,
  clustersData,
  diagnosticsData,
  showLayer2,
  onToggleLayer2,
}) {
  const paramStatus = predictionData?.parameter_status || diagnosticsData?.parameter_status || {};
  const summary = diagnosticsData?.summary || {};
  const drift = summary.drift || {};
  const falsy = summary.falsy_data || {};
  const clusters = clustersData?.clusters || [];
  const topCluster = clusters[0] || null;

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-800">Layer 1 — Depth Detail Diagnostics</h2>
        </div>
        <span className="text-xs font-mono text-slate-400">
          Audit Window: {config.AUDIT_WINDOW_DAYS}d · Clusters: {config.NUM_CLUSTERS}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Active vs Paused Parameters Matrix */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Active vs. Paused Parameters
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.entries(paramStatus).map(([key, val]) => {
              const paused = String(val).includes('PAUSED');
              return (
                <span
                  key={key}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                    paused
                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {key}: {val}
                </span>
              );
            })}
          </div>
        </div>

        {/* Assigned Behavioral Cluster Card */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Behavioral Regime Cluster ({config.NUM_CLUSTERS} Regimes)
          </h3>
          {topCluster ? (
            <div className="mt-2 space-y-1 text-xs text-slate-700">
              <p className="font-semibold text-slate-900">
                {topCluster.label} · Tag: {topCluster.status_tag}
              </p>
              <p>
                Accuracy: <span className="font-mono font-medium">{topCluster.accuracy_pct}%</span> · Odds:{' '}
                <span className="font-mono">{topCluster.favoring_odds}</span>
              </p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              Warming up: {clustersData?.live_cluster_progress || `0 / ${config.CLUSTER_MIN_DAYS}`} graded days.
            </p>
          )}
        </div>

        {/* Pre-Cutoff Window Match Card */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Pre-{config.PRE_CUTOFF_HOUR}:00 NPT Optimal Window
          </h3>
          <p className="mt-2 text-xs text-slate-700">
            Discovered Elbow Window:{' '}
            <span className="font-mono font-semibold text-slate-900">
              {clustersData?.optimal_window_label || `09:00–${config.PRE_CUTOFF_HOUR}:00 NPT`}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Cluster Activation Progress: {clustersData?.live_cluster_progress || `0 / ${config.CLUSTER_MIN_DAYS}`} days
          </p>
        </div>

        {/* Drift & Falsy-Data Flag Card */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Drift & Falsy-Data Guard
          </h3>
          <div className="mt-2 flex items-center gap-2">
            {drift.drift_alert || falsy.has_falsy_data ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                <ShieldAlert className="h-3.5 w-3.5" /> Alert Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" /> Healthy
              </span>
            )}
            <span className="text-xs text-slate-500">
              Audit Acc: {summary.audit_accuracy_pct ?? '—'}% · MAE: Rs {summary.audit_mae_npr ?? '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Second Progressive Disclosure Trigger */}
      <div className="flex justify-center pt-1">
        <button
          onClick={onToggleLayer2}
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          {showLayer2 ? 'Close Full Lab' : 'More Detail (Full Lab)'}
        </button>
      </div>
    </section>
  );
}
