import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Lock, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import DualForecastCharts from './DualForecastCharts';
import PredictedReportList from './PredictedReportList';
import LoadingIndicator from './LoadingIndicator';
import MathTooltip from './MathTooltip';

function formatNpr(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '—';
  return `Rs ${Number(val).toLocaleString('en-IN')}`;
}

export default function Layer0MainView({
  config,
  loading,
  predictionData,
  intradaySeries,
  reports,
  selectedReport,
  onSelectReport,
  mode,
  horizon,
  onModeChange,
  showLayer1,
  onToggleLayer1,
}) {
  const [nptClock, setNptClock] = useState('');
  const [inspectedHour, setInspectedHour] = useState('');

  useEffect(() => {
    const updateClock = () => {
      try {
        const fmt = new Intl.DateTimeFormat('en-GB', {
          timeZone: config.LOCAL_TZ || 'Asia/Kathmandu',
          year: 'numeric',
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });
        setNptClock(`${fmt.format(new Date())} NPT`);
      } catch (_) {
        setNptClock(new Date().toLocaleTimeString());
      }
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, [config.LOCAL_TZ]);

  const gate = predictionData?.gatekeeper || {};
  const pred = predictionData?.prediction || {};
  const prov = predictionData?.provenance || {};
  const todayResult = predictionData?.today_result || null;
  const hourlyPoints = intradaySeries?.next_day_hourly_predictions || [];
  const isLockedSat = gate.ui_visibility === 'LOCKED_SATURDAY';
  const isProbOnly = gate.ui_visibility === 'PROBABILITY_ONLY';
  const isTodayPublishedOnly =
    gate.mode_phase === 'TODAY_ALREADY_PUBLISHED' ||
    (mode === 'today' && todayResult !== null);
  const effectiveTomorrowActive =
    mode === 'tomorrow' || (mode === 'auto' && Boolean(gate.date2_allowed));

  const statusDotColor = isLockedSat
    ? 'bg-rose-500'
    : gate.is_global_gold_closed
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  const statusLabel = isLockedSat
    ? 'Saturday Lockout'
    : gate.is_global_gold_closed
      ? 'Global Gold Paused'
      : 'Market Active';

  const dir = pred.ratio_direction || 'UNCHANGED';
  const dirStyle =
    dir === 'INCREASE'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : dir === 'DECREASE'
        ? 'bg-rose-50 text-rose-700 border-rose-200'
        : 'bg-slate-100 text-slate-700 border-slate-200';

  const DirIcon = dir === 'INCREASE' ? TrendingUp : dir === 'DECREASE' ? TrendingDown : Minus;

  const horizonOptions = [4, 8, 12, 18, config.FORECAST_HORIZON_HOURS].filter(
    (v, i, a) => v <= config.FORECAST_HORIZON_HOURS && a.indexOf(v) === i
  );

  return (
    <div className="space-y-6">
      <LoadingIndicator visible={loading && Boolean(predictionData)} />
      {/* Minimal Top Status Strip */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${statusDotColor}`} />
            <span className="text-sm font-semibold text-slate-800">{statusLabel}</span>
          </div>
          <span className="text-slate-300">|</span>
          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            <span>{nptClock}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onModeChange('today', null)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              !effectiveTomorrowActive
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Predict Today
          </button>
          <button
            onClick={() => onModeChange('tomorrow', null)}
            title={!gate.date2_allowed ? `Locks until ${config.DATE2_BARRIER_HOUR}:00 PM NPT` : ''}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              effectiveTomorrowActive
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Predict Tomorrow
          </button>
          <select
            value={inspectedHour}
            onChange={(e) => setInspectedHour(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            <option value="">Inspect Observation Hour (Latest Live)</option>
            {hourlyPoints.map((pt) => (
              <option key={pt.time_label_npt} value={pt.time_label_npt}>
                {pt.time_label_npt} NPT ({pt.ratio_direction})
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Today's Actual vs. Predicted Rate Card */}
      {todayResult && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Today&apos;s Official Scorecard · {todayResult.date}
              </p>
              <p className="text-[11px] text-slate-400">
                Locked pre-fix prediction captured at {todayResult.predicted_at_npt}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                todayResult.direction_correct ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}
            >
              {todayResult.direction_correct ? 'Direction Correct' : 'Direction Missed'}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <div className="text-xs text-slate-400">Previous Official Rate</div>
              <div className="mt-1 text-xl font-bold text-slate-700">
                {formatNpr(todayResult.prev_nepal_tola)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Today&apos;s Actual Rate</div>
              <div className="mt-1 text-xl font-bold text-slate-900">
                {formatNpr(todayResult.actual_nepal_tola)}
              </div>
              <div className="text-[11px] font-mono text-emerald-700">
                {todayResult.actual_delta_npr >= 0 ? '+' : ''}Rs {todayResult.actual_delta_npr} vs prev
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Today&apos;s Predicted Rate</div>
              <div className="mt-1 text-xl font-bold text-slate-800">
                {formatNpr(todayResult.predicted_nepal_tola)}
              </div>
              <div className="text-[11px] font-mono text-slate-500">
                {(todayResult.predicted_nepal_tola - todayResult.prev_nepal_tola) >= 0 ? '+' : ''}
                Rs {todayResult.predicted_nepal_tola - todayResult.prev_nepal_tola} vs prev
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Difference (Pred − Actual)</div>
              <div className="mt-1 text-xl font-mono font-semibold text-slate-700">
                {todayResult.error_npr >= 0 ? '+' : ''}Rs {todayResult.error_npr}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Clean Primary Forecast Card (hidden when Today is already published & selected) */}
      {!isTodayPublishedOnly && (
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        {loading && !predictionData ? (
          <div className="py-12 text-center text-sm text-slate-400">Loading live forecast...</div>
        ) : isLockedSat ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Lock className="mb-3 h-8 w-8 text-rose-500" />
            <h2 className="text-lg font-semibold text-slate-900">Saturday Market Lockout</h2>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              {gate.lock_reason || 'Nepal bullion market is closed on Saturdays.'} Next trading fix:{' '}
              <span className="font-medium text-slate-700">{gate.target_fix_date}</span>.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {gate.requested_horizon_label || 'Upcoming Forecast'} · Target {gate.target_fix_date}
                </p>
                {isProbOnly ? (
                  <div className="mt-2">
                    <p className="text-xl font-semibold text-slate-800">
                      Probability-Only Window ({config.PROB_ONLY_START_HOUR}:00–{config.PROB_ONLY_END_HOUR}:00 NPT)
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Exact rupee target is hidden during mid-day barrier; full internal logging remains active.
                    </p>
                  </div>
                ) : (
                  <div className="mt-1 flex flex-wrap items-baseline gap-4">
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                      {formatNpr(pred.predicted_nepal_tola)}
                    </h1>
                    <span className="text-sm text-slate-500">
                      Without Customs: <span className="font-mono font-medium text-slate-700">{formatNpr(pred.pred_without_customs)}</span>
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <MathTooltip
                  title="Direction & ±Rs 300 Deadband"
                  formulaLines={[
                    'INCREASE: Δ >= +Rs 300',
                    'DECREASE: Δ <= -Rs 300',
                    'UNCHANGED: |Δ| < Rs 300',
                    `Current Δ = ${pred.delta_npr >= 0 ? '+' : ''}Rs ${pred.delta_npr ?? 0}`,
                  ]}
                  note="FENEGOSIDA fixes prices in rounded multiples of Rs 100, and daily committee discretion absorbs moves within ±Rs 300."
                >
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${dirStyle}`}>
                    <DirIcon className="h-3.5 w-3.5" />
                    {dir} ({pred.rate_pct >= 0 ? '+' : ''}{pred.rate_pct ?? 0}%)
                  </span>
                </MathTooltip>

                <MathTooltip
                  title="Favoring Odds Conversion"
                  formulaLines={[
                    'Favoring Odds = P_win / (1 - P_win) : 1',
                    `Confidence = ${pred.confidence_score ?? 0}%`,
                    `Odds = ${pred.favoring_odds || '—'}`,
                  ]}
                >
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-right">
                    <div className="text-[11px] text-slate-400">Confidence · Odds</div>
                    <div className="text-xs font-semibold text-slate-800">
                      {pred.confidence_score ?? 0}% · {pred.favoring_odds || '—'}
                    </div>
                  </div>
                </MathTooltip>
              </div>
            </div>

            {/* Probability Bar */}
            <MathTooltip
              title="Normal CDF Probability Derivation"
              formulaLines={[
                'P(Increase) = 1 - Φ((300 - Δ) / σ_res)',
                'P(Flat)     = Φ((300 - Δ) / σ_res) - Φ((-300 - Δ) / σ_res)',
                'P(Decrease) = Φ((-300 - Δ) / σ_res)',
                `Δ = Rs ${pred.delta_npr ?? 0}`,
              ]}
              note="Probabilities are calibrated from the historical residual standard deviation σ_res around the ±Rs 300 deadband."
            >
              <div className="w-full space-y-1.5">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Increase {pred.prob_increase_pct ?? 0}%</span>
                  <span>Flat {pred.prob_flat_pct ?? 0}%</span>
                  <span>Decrease {pred.prob_decrease_pct ?? 0}%</span>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="bg-emerald-500" style={{ width: `${pred.prob_increase_pct || 0}%` }} />
                  <div className="bg-slate-300" style={{ width: `${pred.prob_flat_pct || 0}%` }} />
                  <div className="bg-rose-500" style={{ width: `${pred.prob_decrease_pct || 0}%` }} />
                </div>
              </div>
            </MathTooltip>

            {/* Unmistakable Data Provenance Line */}
            <p className="border-t border-slate-100 pt-3 text-xs text-slate-500">
              Derived from live market snapshot captured at{' '}
              <span className="font-mono font-medium text-slate-700">{prov.derived_from_timestamp_npt || '—'}</span>, anchored to{' '}
              <span className="font-mono font-medium text-slate-700">{prov.anchor_timestamp_npt || '—'}</span>.
            </p>
          </div>
        )}
      </section>
      )}

      {/* Dual Synchronized Unobstructed Charts */}
      <DualForecastCharts
        intradaySeries={intradaySeries}
        uiVisibility={gate.ui_visibility}
        selectedReport={selectedReport}
      />

      {/* Interactive Predicted Report List */}
      <PredictedReportList
        reports={reports}
        selectedReport={selectedReport}
        onSelectReport={onSelectReport}
      />

      {/* Single Progressive Disclosure Trigger */}
      <div className="flex justify-center pt-2">
        <button
          onClick={onToggleLayer1}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          {showLayer1 ? 'Hide Depth Detail' : 'Depth Detail'}
          {showLayer1 ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
