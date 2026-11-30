import React, { useState } from 'react';
import { Info } from 'lucide-react';

export default function MathTooltip({ title, formulaLines = [], note, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <div className="inline-flex items-center gap-1 cursor-help">
        {children}
        <Info className="h-3 w-3 text-slate-400" />
      </div>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3.5 text-left text-xs shadow-lg">
          <div className="font-semibold text-slate-900">{title}</div>
          {formulaLines.length > 0 && (
            <div className="mt-2 space-y-1 rounded-lg bg-slate-50 p-2 font-mono text-[11px] text-slate-700">
              {formulaLines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          )}
          {note && <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{note}</p>}
        </div>
      )}
    </div>
  );
}
