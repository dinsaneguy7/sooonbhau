import React, { useEffect, useState } from 'react';
import { fetchQA } from '../api';

export default function ExplainabilityQAPanel() {
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [qaData, setQaData] = useState({ total_questions: 0, categories: [], items: [] });
  const [loading, setLoading] = useState(false);

  const loadQA = async (d = date, cat = category) => {
    setLoading(true);
    try {
      const res = await fetchQA(d, cat);
      setQaData(res);
    } catch (_) {
      // Keep existing state on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQA();
  }, []);

  const filtered = (qaData.items || []).filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            loadQA(e.target.value, category);
          }}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono"
        />
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            loadQA(date, e.target.value);
          }}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
        >
          <option value="ALL">All Categories ({qaData.total_questions})</option>
          {(qaData.categories || []).map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Search questions or dates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[180px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
        />
        <span className="text-xs font-mono text-slate-500">
          {loading ? 'Loading...' : `${filtered.length} answers`}
        </span>
      </div>

      <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
        {filtered.map((item) => (
          <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-900">{item.question}</span>
              <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                {item.category}
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">{item.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
