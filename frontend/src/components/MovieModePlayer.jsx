import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

export default function MovieModePlayer({ config, movieData }) {
  const steps = movieData?.steps || [];
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!playing || steps.length === 0) return;
    const intervalMs = Math.max(80, Math.round(600 / speed));
    const timer = setInterval(() => {
      setIdx((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [playing, speed, steps.length]);

  if (steps.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-400">
        Movie Mode timeline will appear after running the daily pipeline.
      </div>
    );
  }

  const current = steps[Math.min(idx, steps.length - 1)];

  return (
    <div className="space-y-4">
      {/* Top Countdown & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setPlaying(false);
              setIdx(0);
            }}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100"
            title="Restart"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            onClick={() => setIdx((p) => Math.max(0, p - 1))}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100"
            title="Step Back"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            onClick={() => setPlaying((p) => !p)}
            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 inline-flex items-center gap-1.5"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={() => setIdx((p) => Math.min(steps.length - 1, p + 1))}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100"
            title="Step Forward"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="ml-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-mono"
          >
            {[0.5, 1, 2, 5, 10].map((s) => (
              <option key={s} value={s}>
                {s}x
              </option>
            ))}
          </select>
        </div>

        <div className="text-right font-mono text-xs">
          <div className="font-semibold text-slate-900">
            Remaining Days: {current.remaining_days} / {current.total_days}
          </div>
          <div className="text-slate-500">Window: {current.train_window_span}</div>
        </div>
      </div>

      {/* Scrubber */}
      <input
        type="range"
        min={0}
        max={steps.length - 1}
        value={idx}
        onChange={(e) => {
          setPlaying(false);
          setIdx(Number(e.target.value));
        }}
        className="w-full accent-slate-900"
      />

      {/* Step Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="text-slate-400">Target Date</div>
          <div className="mt-1 font-mono font-semibold text-slate-900">{current.date}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="text-slate-400">Predicted vs Actual</div>
          <div className="mt-1 font-mono font-semibold text-slate-900">
            Rs {Number(current.predicted_price).toLocaleString('en-IN')} / Rs {Number(current.actual_price).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="text-slate-400">Cumulative Accuracy</div>
          <div className="mt-1 font-mono font-semibold text-emerald-700">{current.cumulative_accuracy_pct}%</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="text-slate-400">Rolling MAE</div>
          <div className="mt-1 font-mono font-semibold text-slate-900">Rs {current.rolling_mae_npr}</div>
        </div>
      </div>

      {/* Animated Reverse Rewind Correction Cards */}
      {current.rewind_triggered && current.rewinds?.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-800">
            <span>Reverse Rewind Triggered</span>
            <span className="font-mono">
              Attempts: {current.rewinds.length} / {config.MAX_RETRIES_PER_STEP}
            </span>
          </div>
          {current.rewinds.map((rw) => (
            <div key={rw.attempt_number} className="rounded-lg border border-amber-200 bg-white p-3 text-xs space-y-1">
              <div className="flex justify-between font-mono">
                <span className="font-semibold text-slate-800">
                  Attempt {rw.attempt_number} · Rewound to {rw.rewound_to_date}
                </span>
                <span className={rw.solved ? 'text-emerald-700 font-semibold' : 'text-rose-600'}>
                  {rw.solved ? 'SOLVED' : 'UNSOLVED'}
                </span>
              </div>
              <p className="font-mono text-slate-600">
                Error: Rs {rw.error_before} → Rs {rw.error_after}
              </p>
              {rw.corrected_rows?.map((cr, i) => (
                <p key={i} className="font-mono text-[11px] text-slate-500">
                  Row {cr.row_date}: weight {cr.weight_before} → {cr.weight_after} ({cr.anomaly_reason})
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
