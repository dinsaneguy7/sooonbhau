import React, { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';

const STEPS = [
  'Querying COMEX GC=F & NRB Forex live feeds...',
  'Computing landed sequential formula & statutory caps...',
  'Running Stage-1 & Stage-2 LightGBM residual inference...',
  'Calibrating normal CDF odds & deadband probabilities...',
];

export default function LoadingIndicator({ visible }) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!visible) {
      setActiveStep(0);
      return;
    }
    const id = setInterval(() => {
      setActiveStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 350);
    return () => clearInterval(id);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Live Quantitative Inference
        </div>
        <div className="space-y-2">
          {STEPS.map((label, idx) => {
            const done = idx < activeStep;
            const current = idx === activeStep;
            return (
              <div key={idx} className="flex items-center gap-2.5 text-xs">
                {done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : current ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-amber-600" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                )}
                <span className={done ? 'text-slate-700 font-medium' : current ? 'text-slate-900 font-semibold' : 'text-slate-400'}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
