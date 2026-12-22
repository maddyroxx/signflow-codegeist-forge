import React, { useState, useEffect } from 'react';
import {
  Layers,
  CheckCircle2,
  Rocket,
  Archive,
  ArrowUpDown,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { getModels } from '../services/api';

export const ModelsPage: React.FC = () => {
  const [models, setModels] = useState<any[]>([]);
  const [compareModelA, setCompareModelA] = useState<string>('');
  const [compareModelB, setCompareModelB] = useState<string>('');
  const [comparisonResult, setComparisonResult] = useState<any>(null);

  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      const data = await getModels();
      setModels(data);
      if (data.length >= 2) {
        setCompareModelA(data[0].model_id);
        setCompareModelB(data[1].model_id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeploy = async (modelId: string) => {
    try {
      await fetch(`/api/models/${modelId}/deploy`, { method: 'POST' });
      loadModels();
    } catch (e) {
      console.error(e);
    }
  };

  const handleArchive = async (modelId: string) => {
    try {
      await fetch(`/api/models/${modelId}/archive`, { method: 'POST' });
      loadModels();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCompare = async () => {
    if (!compareModelA || !compareModelB) return;
    try {
      const res = await fetch(`/api/models/compare?model_a_id=${compareModelA}&model_b_id=${compareModelB}`);
      const data = await res.json();
      setComparisonResult(data);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-indigo-400" />
            Model Registry & Checkpoint Governance
          </h1>
          <p className="text-xs text-slate-400">Strict versioning and deployment rules. Exactly one production model active per model type.</p>
        </div>
      </div>

      {/* Model Registry Table */}
      <div className="w-full overflow-x-auto bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl mb-8">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
            <tr>
              <th className="py-3 px-4">Model Name / ID</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Version</th>
              <th className="py-3 px-4">Accuracy</th>
              <th className="py-3 px-4">F1 Score</th>
              <th className="py-3 px-4">Latency</th>
              <th className="py-3 px-4">Memory</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Deployment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {models.map((m) => (
              <tr key={m.id} className="hover:bg-slate-800/40 transition">
                <td className="py-3 px-4">
                  <div className="font-bold text-white text-xs">{m.name}</div>
                  <span className="font-mono text-[10px] text-slate-500">{m.model_id}</span>
                </td>
                <td className="py-3 px-4 font-mono text-slate-400">{m.model_type}</td>
                <td className="py-3 px-4 font-mono text-slate-300">{m.version}</td>
                <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                  {(m.accuracy * 100).toFixed(1)}%
                </td>
                <td className="py-3 px-4 font-mono text-indigo-300">
                  {m.f1_score.toFixed(3)}
                </td>
                <td className="py-3 px-4 font-mono text-slate-400">
                  {m.latency_ms.toFixed(0)} ms
                </td>
                <td className="py-3 px-4 font-mono text-slate-400">
                  {m.memory_mb.toFixed(0)} MB
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    m.status === 'production'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                      : m.status === 'ready'
                      ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/60'
                      : 'bg-slate-800 text-slate-400'
                  }`}>
                    {m.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {m.status !== 'production' && (
                      <button
                        onClick={() => handleDeploy(m.model_id)}
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow transition"
                      >
                        <Rocket className="w-3 h-3" /> Deploy
                      </button>
                    )}
                    {m.status !== 'archived' && (
                      <button
                        onClick={() => handleArchive(m.model_id)}
                        className="p-1 text-slate-400 hover:text-rose-400"
                        title="Archive model"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* A/B Model Comparison Studio */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-indigo-400" />
              A/B Model Comparison Matrix
            </h3>
            <p className="text-xs text-slate-400">Side-by-side metric comparison to validate accuracy, latency, and memory footprint</p>
          </div>
          <button
            onClick={handleCompare}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow transition"
          >
            Run Comparison
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="text-xs text-slate-400 block mb-1 font-semibold">Model A</label>
            <select
              value={compareModelA}
              onChange={(e) => setCompareModelA(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
            >
              {models.map((m) => (
                <option key={m.model_id} value={m.model_id}>
                  {m.name} ({m.model_id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1 font-semibold">Model B</label>
            <select
              value={compareModelB}
              onChange={(e) => setCompareModelB(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
            >
              {models.map((m) => (
                <option key={m.model_id} value={m.model_id}>
                  {m.name} ({m.model_id})
                </option>
              ))}
            </select>
          </div>
        </div>

        {comparisonResult && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(comparisonResult.comparison).map(([metricKey, val]: [string, any]) => (
              <div key={metricKey} className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
                <div className="flex items-center justify-between text-xs font-mono uppercase text-slate-400 mb-2">
                  <span>{metricKey.replace('_', ' ')}</span>
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="text-sm font-semibold text-slate-200">
                  A: <span className="font-mono text-indigo-300">{val.model_a}</span>
                </div>
                <div className="text-sm font-semibold text-slate-200">
                  B: <span className="font-mono text-cyan-300">{val.model_b}</span>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] font-mono text-emerald-400 font-bold">
                  WINNER: {val.winner}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
