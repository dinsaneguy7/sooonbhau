import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { triggerRetrain } from '../api';
import EquationsAndStackPanel from './EquationsAndStackPanel';
import DiagnosticPlotsPanel from './DiagnosticPlotsPanel';
import ClusterVisualizer from './ClusterVisualizer';
import MovieModePlayer from './MovieModePlayer';
import ExplainabilityQAPanel from './ExplainabilityQAPanel';

const TABS = [
  { id: 'sources', label: '1. Raw Sources & Deltas' },
  { id: 'equations', label: '2. Equations & Cost Stack' },
  { id: 'diagnostics', label: '3. Diagnostic Plots' },
  { id: 'clusters', label: '4. Cluster Visualizer' },
  { id: 'movie', label: '5. Movie Mode + Rewind' },
  { id: 'qa', label: '6. Explainability Q&A' },
];

export default function Layer2FullLab({
  config,
  predictionData,
  clustersData,
  diagnosticsData,
  movieData,
  onRefreshAll,
}) {
  const [activeTab, setActiveTab] = useState('equations');
  const [retraining, setRetraining] = useState(false);
  const [retrainMsg, setRetrainMsg] = useState('');

  const handleRetrain = async () => {
    setRetraining(true);
    setRetrainMsg('');
    try {
      const res = await triggerRetrain();
      setRetrainMsg(`Retrain complete · Model v${res.model_version}`);
      onRefreshAll();
    } catch (err) {
      setRetrainMsg(err.message || 'Retrain failed');
    } finally {
      setRetraining(false);
    }
  };

  const snap = predictionData?.market_snapshot || {};
  const paramStatus = predictionData?.parameter_status || {};
  const paramRupeeWeights = predictionData?.prediction?.param_rupee_weights || {};
  const paramPctWeights = predictionData?.prediction?.param_pct_weights || {};

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Layer 2 — Quantitative & Self-Learning Lab</h2>
          <p className="text-xs text-slate-500">
            Dual-Stage Schema Expansion ({config.NEW_SCHEMA_DAYS}d) · Accuracy-Gated Retraining
          </p>
        </div>

        <div className="flex items-center gap-3">
          {retrainMsg && <span className="text-xs font-mono text-emerald-700">{retrainMsg}</span>}
          <button
            onClick={handleRetrain}
            disabled={retraining}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${retraining ? 'animate-spin' : ''}`} />
            {retraining ? 'Retraining...' : 'Run Gated Retrain'}
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              activeTab === t.id
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'sources' && (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Parameter</th>
                  <th className="px-4 py-2.5">Live Value</th>
                  <th className="px-4 py-2.5">Feed Status</th>
                  <th className="px-4 py-2.5">Anchor Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                <tr>
                  <td className="px-4 py-2.5">COMEX Gold (XAU/USD)</td>
                  <td className="px-4 py-2.5">${snap.xau_usd ?? '—'}</td>
                  <td className="px-4 py-2.5">{paramStatus.COMEX_XAU_USD || '—'}</td>
                  <td className="px-4 py-2.5">{snap.anchor_timestamp_npt || '—'}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">NRB USD/NPR Sell</td>
                  <td className="px-4 py-2.5">Rs {snap.nrb_usd_sell ?? snap.nrb_usd_mid ?? '—'}</td>
                  <td className="px-4 py-2.5">{paramStatus.NRB_USD_NPR || 'ACTIVE'}</td>
                  <td className="px-4 py-2.5">{snap.nrb_latest_date || snap.anchor_date || '—'}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">USD/INR Peg</td>
                  <td className="px-4 py-2.5">{snap.usd_inr ?? '—'}</td>
                  <td className="px-4 py-2.5">{paramStatus.USD_INR_PEG || 'ACTIVE'}</td>
                  <td className="px-4 py-2.5">{snap.captured_at_display || '—'}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">DXY Dollar Index</td>
                  <td className="px-4 py-2.5">{snap.dxy ?? '—'}</td>
                  <td className="px-4 py-2.5">{paramStatus.DXY_INDEX || 'ACTIVE'}</td>
                  <td className="px-4 py-2.5">{snap.captured_at_display || '—'}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">India Gold ETF (GOLDBEES.NS)</td>
                  <td className="px-4 py-2.5">{snap.india_etf ?? '—'}</td>
                  <td className="px-4 py-2.5">{paramStatus.INDIA_ETF || 'ACTIVE'}</td>
                  <td className="px-4 py-2.5">{snap.captured_at_display || '—'}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">China Gold ETF (518880.SS)</td>
                  <td className="px-4 py-2.5">{snap.china_etf ?? '—'}</td>
                  <td className="px-4 py-2.5">{paramStatus.CHINA_ETF || 'ACTIVE'}</td>
                  <td className="px-4 py-2.5">{snap.captured_at_display || '—'}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">Brent Crude (BZ=F)</td>
                  <td className="px-4 py-2.5">${snap.fuel_brent ?? '—'}</td>
                  <td className="px-4 py-2.5">{paramStatus.FUEL_BRENT || 'ACTIVE'}</td>
                  <td className="px-4 py-2.5">{snap.captured_at_display || '—'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {Object.keys(paramRupeeWeights).length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-600">
                Live Parameter Weight &amp; Rupee Contribution (TreeSHAP)
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/50 text-slate-500">
                  <tr>
                    <th className="px-4 py-2">Feature</th>
                    <th className="px-4 py-2">Contribution (NPR)</th>
                    <th className="px-4 py-2">Share (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {Object.entries(paramRupeeWeights).map(([feat, rs]) => (
                    <tr key={feat}>
                      <td className="px-4 py-2 text-slate-700">{feat}</td>
                      <td className={`px-4 py-2 font-semibold ${Number(rs) >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {Number(rs) >= 0 ? '+' : ''}Rs {rs}
                      </td>
                      <td className="px-4 py-2 text-slate-600">{paramPctWeights[feat] ?? 0}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'equations' && <EquationsAndStackPanel config={config} predictionData={predictionData} />}
      {activeTab === 'diagnostics' && <DiagnosticPlotsPanel diagnosticsData={diagnosticsData} />}
      {activeTab === 'clusters' && <ClusterVisualizer config={config} clustersData={clustersData} />}
      {activeTab === 'movie' && <MovieModePlayer config={config} movieData={movieData} />}
      {activeTab === 'qa' && <ExplainabilityQAPanel />}
    </section>
  );
}
