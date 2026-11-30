import React, { useEffect, useState } from 'react';
import { DEFAULT_CONFIG } from './config';
import {
  fetchClusters,
  fetchConfig,
  fetchDiagnostics,
  fetchIntradaySeries,
  fetchMovieMode,
  fetchPrediction,
  fetchReports,
} from './api';
import Layer0MainView from './components/Layer0MainView';
import Layer1DepthDetail from './components/Layer1DepthDetail';
import Layer2FullLab from './components/Layer2FullLab';

export default function App() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [mode, setMode] = useState('auto');
  const [horizon, setHorizon] = useState(null);
  const [predictionData, setPredictionData] = useState(null);
  const [intradaySeries, setIntradaySeries] = useState(null);
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [clustersData, setClustersData] = useState(null);
  const [diagnosticsData, setDiagnosticsData] = useState(null);
  const [movieData, setMovieData] = useState(null);
  const [showLayer1, setShowLayer1] = useState(false);
  const [showLayer2, setShowLayer2] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAll = async (selectedMode = mode, selectedHorizon = horizon) => {
    setLoading(true);
    setError(null);
    try {
      const [cfg, pred, rep, intra] = await Promise.all([
        fetchConfig(),
        fetchPrediction(selectedMode, selectedHorizon),
        fetchReports('live_log', 100),
        fetchIntradaySeries().catch(() => null),
      ]);
      if (cfg) setConfig((prev) => ({ ...prev, ...cfg }));
      setPredictionData(pred);
      setReports(rep?.records || []);
      if (intra) setIntradaySeries(intra);
    } catch (err) {
      setError(err.message || 'Unable to load forecast data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleModeChange = (newMode, newHorizon = null) => {
    setMode(newMode);
    setHorizon(newHorizon);
    loadAll(newMode, newHorizon);
  };

  const handleToggleLayer1 = async () => {
    const next = !showLayer1;
    setShowLayer1(next);
    if (next && (!clustersData || !diagnosticsData)) {
      const [cls, diag] = await Promise.all([
        fetchClusters().catch(() => null),
        fetchDiagnostics().catch(() => null),
      ]);
      if (cls) setClustersData(cls);
      if (diag) setDiagnosticsData(diag);
    }
  };

  const handleToggleLayer2 = async () => {
    const next = !showLayer2;
    setShowLayer2(next);
    if (next && !movieData) {
      const mov = await fetchMovieMode().catch(() => null);
      if (mov) setMovieData(mov);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <Layer0MainView
          config={config}
          loading={loading}
          predictionData={predictionData}
          intradaySeries={intradaySeries}
          reports={reports}
          selectedReport={selectedReport}
          onSelectReport={setSelectedReport}
          mode={mode}
          horizon={horizon}
          onModeChange={handleModeChange}
          showLayer1={showLayer1}
          onToggleLayer1={handleToggleLayer1}
        />

        {showLayer1 && (
          <Layer1DepthDetail
            config={config}
            predictionData={predictionData}
            clustersData={clustersData}
            diagnosticsData={diagnosticsData}
            showLayer2={showLayer2}
            onToggleLayer2={handleToggleLayer2}
          />
        )}

        {showLayer2 && (
          <Layer2FullLab
            config={config}
            predictionData={predictionData}
            clustersData={clustersData}
            diagnosticsData={diagnosticsData}
            movieData={movieData}
            onRefreshAll={() => loadAll()}
          />
        )}
      </div>
    </div>
  );
}
