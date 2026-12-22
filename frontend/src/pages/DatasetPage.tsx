import React, { useState, useEffect } from 'react';
import {
  Database,
  Upload,
  CheckCircle,
  XCircle,
  Trash2,
  Filter,
  Eye,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { getDatasetStats, getDatasetSamples } from '../services/api';

export const DatasetPage: React.FC = () => {
  const [stats, setStats] = useState<any>({
    total_videos: 10,
    total_signs: 30,
    total_sentences: 10,
    total_signers: 5,
    total_frames: 900,
    validated_samples: 10,
    unvalidated_samples: 0,
    training_samples: 5,
    validation_samples: 2,
    test_samples: 3,
  });

  const [samples, setSamples] = useState<any[]>([]);
  const [activeSplit, setActiveSplit] = useState<string>('all');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);

  useEffect(() => {
    loadData();
  }, [activeSplit]);

  const loadData = async () => {
    try {
      const s = await getDatasetStats();
      setStats(s);
      const params = activeSplit !== 'all' ? { split: activeSplit } : undefined;
      const data = await getDatasetSamples(params);
      setSamples(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleStatusChange = async (sampleId: string, newStatus: string) => {
    try {
      await fetch(`/api/datasets/samples/${sampleId}/status?status=${newStatus}`, { method: 'PATCH' });
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (sampleId: string) => {
    try {
      await fetch(`/api/datasets/samples/${sampleId}`, { method: 'DELETE' });
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5">
            <Database className="w-6 h-6 text-indigo-400" />
            ISL Dataset Management & Signer Registry
          </h1>
          <p className="text-xs text-slate-400">Manage validated corpus with strict signer-independent anti-leakage splits</p>
        </div>
        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/20 transition"
        >
          <Upload className="w-4 h-4" />
          Upload Dataset / Video
        </button>
      </div>

      {/* Dataset KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-6">
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Total Sentences</span>
          <div className="text-xl font-black text-white mt-1">{stats.total_sentences}</div>
        </div>
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Total Signs</span>
          <div className="text-xl font-black text-indigo-300 mt-1">{stats.total_signs}</div>
        </div>
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Total Signers</span>
          <div className="text-xl font-black text-cyan-300 mt-1">{stats.total_signers}</div>
        </div>
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Validated Corpus</span>
          <div className="text-xl font-black text-emerald-400 mt-1">{stats.validated_samples}</div>
        </div>
        <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Total Extracted Frames</span>
          <div className="text-xl font-black text-slate-200 mt-1">{stats.total_frames}</div>
        </div>
      </div>

      {/* Signer-Independent Split Tabs */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs text-slate-400">Filter Split:</span>
          {['all', 'train', 'val', 'test'].map((split) => (
            <button
              key={split}
              onClick={() => setActiveSplit(split)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                activeSplit === split
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white'
              }`}
            >
              {split}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-400 font-mono">
          Showing {samples.length} items
        </span>
      </div>

      {/* Dataset Table */}
      <div className="w-full overflow-x-auto bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
            <tr>
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">English Sentence</th>
              <th className="py-3 px-4">ISL Gloss</th>
              <th className="py-3 px-4">Signer</th>
              <th className="py-3 px-4">Split</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Quality</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {samples.map((s) => (
              <tr key={s.id} className="hover:bg-slate-800/40 transition">
                <td className="py-3 px-4 font-mono font-bold text-slate-300">{s.sample_id}</td>
                <td className="py-3 px-4 font-medium text-white">{s.english}</td>
                <td className="py-3 px-4">
                  <div className="flex flex-wrap gap-1">
                    {s.isl_gloss && s.isl_gloss.map((g: string, i: number) => (
                      <span key={i} className="px-1.5 py-0.5 bg-indigo-950 text-indigo-300 rounded text-[10px] font-mono border border-indigo-900">
                        {g}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3 px-4 font-mono text-slate-400">{s.signer_id}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold ${
                    s.split === 'train' ? 'bg-indigo-900/60 text-indigo-300' :
                    s.split === 'val' ? 'bg-cyan-900/60 text-cyan-300' : 'bg-emerald-900/60 text-emerald-300'
                  }`}>
                    {s.split}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                    s.status === 'validated' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60' : 'bg-amber-950 text-amber-400 border border-amber-800/60'
                  }`}>
                    {s.status}
                  </span>
                </td>
                <td className="py-3 px-4 font-mono text-slate-400">
                  {((s.quality_score || 0.95) * 100).toFixed(0)}%
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => handleStatusChange(s.sample_id, 'validated')}
                      className="p-1 text-emerald-400 hover:bg-emerald-950/60 rounded"
                      title="Validate"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleStatusChange(s.sample_id, 'rejected')}
                      className="p-1 text-amber-400 hover:bg-amber-950/60 rounded"
                      title="Reject"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(s.sample_id)}
                      className="p-1 text-rose-400 hover:bg-rose-950/60 rounded"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-400" />
              Upload ISL Dataset Sample
            </h3>
            <p className="text-xs text-slate-400 mb-4">Upload MP4 video, landmark JSON, or annotation CSV.</p>
            <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-xl p-8 text-center cursor-pointer mb-4 transition">
              <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <span className="text-xs text-slate-300 font-semibold block">Choose file or drag & drop</span>
              <span className="text-[10px] text-slate-500">Supports .mp4, .json, .csv (Max 100MB)</span>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold"
              >
                Process & Extract Landmarks
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
