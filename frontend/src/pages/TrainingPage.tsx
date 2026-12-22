import React, { useState, useEffect } from 'react';
import {
  Flame,
  Play,
  Pause,
  Square,
  RefreshCw,
  Terminal,
  Activity,
  Layers,
  Cpu,
} from 'lucide-react';
import { getTrainingJobs, startTrainingJob } from '../services/api';

export const TrainingPage: React.FC = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  // Form state
  const [modelType, setModelType] = useState<string>('translation_seq2seq');
  const [epochs, setEpochs] = useState<number>(20);
  const [batchSize, setBatchSize] = useState<number>(16);
  const [lr, setLr] = useState<number>(0.001);
  const [hiddenSize, setHiddenSize] = useState<number>(128);
  const [dropout, setDropout] = useState<number>(0.1);

  useEffect(() => {
    loadJobs();
    const interval = setInterval(loadJobs, 2000);
    return () => clearInterval(interval);
  }, []);

  const loadJobs = async () => {
    try {
      const data = await getTrainingJobs();
      setJobs(data);
      if (data.length > 0 && !activeJobId) {
        setActiveJobId(data[0].job_id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartJob = async () => {
    try {
      const res = await startTrainingJob({
        model_type: modelType,
        epochs,
        batch_size: batchSize,
        learning_rate: lr,
        hidden_size: hiddenSize,
        dropout,
      });
      setActiveJobId(res.job_id);
      loadJobs();
    } catch (e: any) {
      alert(`Error starting job: ${e.message}`);
    }
  };

  const handleJobAction = async (action: string) => {
    if (!activeJobId) return;
    try {
      await fetch(`/api/training/job/${activeJobId}/${action}`, { method: 'POST' });
      loadJobs();
    } catch (e) {
      console.error(e);
    }
  };

  const selectedJob = jobs.find((j) => j.job_id === activeJobId) || jobs[0];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5">
            <Flame className="w-6 h-6 text-amber-400" />
            Neural Training Pipeline & Background Job Worker
          </h1>
          <p className="text-xs text-slate-400">Non-blocking background training jobs with automated checkpointing and metric telemetry</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-mono">
          <Cpu className="w-4 h-4 text-emerald-400" />
          <span>PyTorch 2.14 CPU/CUDA: ACTIVE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Hyperparameters & Launch Form (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              Configure Training Job
            </h3>

            <div className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Model Architecture</label>
                <select
                  value={modelType}
                  onChange={(e) => setModelType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="translation_seq2seq">English ➔ ISL Transformer (Seq2Seq)</option>
                  <option value="sign_classifier">ISL Landmark Sign Classifier (BiLSTM)</option>
                  <option value="motion_generator">Gloss ➔ 3D Pose Temporal Generator</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Epochs</label>
                  <input
                    type="number"
                    value={epochs}
                    onChange={(e) => setEpochs(Number(e.target.value))}
                    min={1}
                    max={100}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Batch Size</label>
                  <input
                    type="number"
                    value={batchSize}
                    onChange={(e) => setBatchSize(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Learning Rate</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={lr}
                    onChange={(e) => setLr(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Hidden Units</label>
                  <input
                    type="number"
                    value={hiddenSize}
                    onChange={(e) => setHiddenSize(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <button
                onClick={handleStartJob}
                className="w-full mt-2 py-2.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold rounded-xl text-xs shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-1.5"
              >
                <Flame className="w-4 h-4" />
                Dispatch Training Job
              </button>
            </div>
          </div>

          {/* Job History List */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Recent Jobs</h4>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {jobs.map((j) => (
                <div
                  key={j.job_id}
                  onClick={() => setActiveJobId(j.job_id)}
                  className={`p-2.5 rounded-xl border cursor-pointer transition ${
                    activeJobId === j.job_id
                      ? 'bg-slate-800 border-indigo-500 text-white'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono mb-1">
                    <span className="font-bold">{j.job_id}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-semibold ${
                      j.status === 'running' ? 'bg-amber-950 text-amber-300 animate-pulse' :
                      j.status === 'completed' ? 'bg-emerald-950 text-emerald-300' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {j.status}
                    </span>
                  </div>
                  <div className="text-[11px] truncate">{j.model_type}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Active Job Telemetry & Logs (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {selectedJob ? (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl flex-1 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800 mb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white font-mono">{selectedJob.job_id}</h3>
                    <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-xs">
                      {selectedJob.model_type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Epoch {selectedJob.current_epoch} / {selectedJob.total_epochs}
                  </p>
                </div>

                {/* Job Control Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleJobAction('resume')}
                    className="px-3 py-1.5 bg-emerald-900/50 hover:bg-emerald-800 border border-emerald-700/60 text-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-1"
                  >
                    <Play className="w-3.5 h-3.5" /> Resume
                  </button>
                  <button
                    onClick={() => handleJobAction('pause')}
                    className="px-3 py-1.5 bg-amber-900/50 hover:bg-amber-800 border border-amber-700/60 text-amber-200 rounded-lg text-xs font-semibold flex items-center gap-1"
                  >
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </button>
                  <button
                    onClick={() => handleJobAction('stop')}
                    className="px-3 py-1.5 bg-rose-900/50 hover:bg-rose-800 border border-rose-700/60 text-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1"
                  >
                    <Square className="w-3.5 h-3.5" /> Stop
                  </button>
                </div>
              </div>

              {/* Training Metrics Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Training Loss</span>
                  <div className="text-lg font-black text-rose-400 font-mono mt-0.5">{selectedJob.loss.toFixed(4)}</div>
                </div>
                <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Validation Loss</span>
                  <div className="text-lg font-black text-amber-400 font-mono mt-0.5">{selectedJob.val_loss.toFixed(4)}</div>
                </div>
                <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Accuracy</span>
                  <div className="text-lg font-black text-emerald-400 font-mono mt-0.5">{(selectedJob.accuracy * 100).toFixed(1)}%</div>
                </div>
                <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">F1 Score</span>
                  <div className="text-lg font-black text-indigo-300 font-mono mt-0.5">{selectedJob.f1_score.toFixed(3)}</div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-6">
                <div className="flex justify-between text-xs font-mono text-slate-400 mb-1.5">
                  <span>Epoch Progress</span>
                  <span>{Math.round((selectedJob.current_epoch / selectedJob.total_epochs) * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-indigo-500 transition-all duration-300"
                    style={{ width: `${(selectedJob.current_epoch / selectedJob.total_epochs) * 100}%` }}
                  />
                </div>
              </div>

              {/* Live Training Logs */}
              <div className="flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5" />
                    Live Training Stream & Checkpoints
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    Saves best.pt, latest.pt, config.json
                  </span>
                </div>
                <div className="flex-1 bg-slate-950 border border-slate-800/90 rounded-xl p-3 font-mono text-xs text-slate-300 overflow-y-auto max-h-56 space-y-1">
                  {selectedJob.logs && selectedJob.logs.map((log: string, idx: number) => (
                    <div key={idx} className="leading-relaxed">
                      <span className="text-slate-600 mr-2">&gt;</span>
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
              Select or launch a training job to view live telemetry.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
