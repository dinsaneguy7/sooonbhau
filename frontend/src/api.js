import { API_BASE_URL, DATA_BRANCH_RAW_URL } from './config';

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const vals = line.split(',');
    const obj = {};
    headers.forEach((h, i) => {
      const raw = (vals[i] ?? '').trim();
      const num = Number(raw);
      obj[h] = raw !== '' && !Number.isNaN(num) ? num : raw;
    });
    return obj;
  });
}

async function fetchJsonWithFallback(apiPath, rawFileName) {
  try {
    const res = await fetch(`${API_BASE_URL}${apiPath}`);
    if (res.ok) return await res.json();
  } catch (_) {
    // Fall back to static GitHub data branch
  }
  if (DATA_BRANCH_RAW_URL && rawFileName) {
    const res = await fetch(`${DATA_BRANCH_RAW_URL}/${rawFileName}`);
    if (res.ok) return await res.json();
  }
  throw new Error(`Failed to load ${apiPath}`);
}

export async function fetchConfig() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/config`);
    if (res.ok) return await res.json();
  } catch (_) {
    // Use DEFAULT_CONFIG
  }
  return null;
}

export async function fetchPrediction(mode = 'auto', horizon = null) {
  const params = new URLSearchParams({ mode });
  if (horizon) params.set('horizon', String(horizon));
  return fetchJsonWithFallback(`/api/predict?${params.toString()}`, '13_latest_prediction.json');
}

export async function fetchReports(type = 'live_log', limit = 100) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/reports?type=${type}&limit=${limit}`);
    if (res.ok) return await res.json();
  } catch (_) {
    // Fall back to CSV on data branch
  }
  const fileMap = {
    live_log: '08_live_predictions_master_log.csv',
    correct: '09_report_correct_predictions.csv',
    wrong: '10_report_wrong_predictions.csv',
  };
  if (DATA_BRANCH_RAW_URL && fileMap[type]) {
    const res = await fetch(`${DATA_BRANCH_RAW_URL}/${fileMap[type]}`);
    if (res.ok) {
      const records = parseCsv(await res.text()).slice(-limit).reverse();
      return { type, count: records.length, records };
    }
  }
  return { type, count: 0, records: [] };
}

export async function fetchClusters() {
  return fetchJsonWithFallback('/api/clusters', '11_parameter_time_cluster_report.csv');
}

export async function fetchDiagnostics() {
  return fetchJsonWithFallback('/api/diagnostics', '14_system_summary.json');
}

export async function fetchMovieMode() {
  return fetchJsonWithFallback('/api/movie-mode', '15_movie_replay_timeline.json');
}

export async function fetchIntradaySeries() {
  return fetchJsonWithFallback('/api/intraday-series', '16_intraday_dual_series.json');
}

export async function triggerRetrain() {
  const res = await fetch(`${API_BASE_URL}/api/retrain`, { method: 'POST' });
  if (!res.ok) throw new Error('Retrain request failed');
  return res.json();
}

export async function fetchQA(date = '', category = '') {
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (category && category !== 'ALL') params.set('category', category);
  const res = await fetch(`${API_BASE_URL}/api/qa?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to load Q&A');
  return res.json();
}
