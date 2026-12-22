import React, { useState } from 'react';
import { X, AlertOctagon, RotateCcw, Zap, CheckCircle2 } from 'lucide-react';
import { injectFault, resetAllFaults } from '../../services/api';

interface FaultSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFaultUpdated: () => void;
}

export const FaultSimulatorModal: React.FC<FaultSimulatorModalProps> = ({
  isOpen,
  onClose,
  onFaultUpdated,
}) => {
  const [loadingService, setLoadingService] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTripBreaker = async (serviceName: string, state: string) => {
    setLoadingService(serviceName);
    try {
      const res = await injectFault(serviceName, state);
      setFeedback(`Forced ${serviceName} to ${state}: ${res.message}`);
      onFaultUpdated();
    } catch (e: any) {
      setFeedback(`Error: ${e.message}`);
    } finally {
      setLoadingService(null);
    }
  };

  const handleResetAll = async () => {
    setLoadingService('all');
    try {
      await resetAllFaults();
      setFeedback('All circuit breakers restored to CLOSED (normal operation).');
      onFaultUpdated();
    } catch (e: any) {
      setFeedback(`Error: ${e.message}`);
    } finally {
      setLoadingService(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-6 text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Developer Fault Injection Simulator</h3>
              <p className="text-xs text-slate-400">Test Circuit Breakers and Graceful Fallback Hierarchy</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {feedback && (
          <div className="my-4 p-3 bg-indigo-950/60 border border-indigo-700/50 rounded-xl text-xs text-indigo-200 font-mono">
            {feedback}
          </div>
        )}

        <div className="space-y-4 my-5">
          {/* ASR Fault Simulation */}
          <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-200">Speech Recognition (ASR)</div>
              <p className="text-[11px] text-slate-400">Simulate Whisper model crash; triggers demo ASR fallback</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleTripBreaker('asr_service', 'OPEN')}
                className="px-2.5 py-1 text-xs font-semibold bg-rose-900/60 hover:bg-rose-800 text-rose-200 rounded-lg border border-rose-700/60 transition"
              >
                Trip OPEN
              </button>
              <button
                onClick={() => handleTripBreaker('asr_service', 'CLOSED')}
                className="px-2.5 py-1 text-xs font-semibold bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 rounded-lg border border-emerald-700/60 transition"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Translation Fault Simulation */}
          <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-200">ISL Translation Service</div>
              <p className="text-[11px] text-slate-400">Simulate LLM/Seq2Seq timeout; triggers rule-based / verbatim fallback</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleTripBreaker('translation_service', 'OPEN')}
                className="px-2.5 py-1 text-xs font-semibold bg-rose-900/60 hover:bg-rose-800 text-rose-200 rounded-lg border border-rose-700/60 transition"
              >
                Trip OPEN
              </button>
              <button
                onClick={() => handleTripBreaker('translation_service', 'CLOSED')}
                className="px-2.5 py-1 text-xs font-semibold bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 rounded-lg border border-emerald-700/60 transition"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Motion Fault Simulation */}
          <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-200">Motion Generator</div>
              <p className="text-[11px] text-slate-400">Simulate 3D motion generator outage; avatar gracefully falls back to text</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleTripBreaker('motion_service', 'OPEN')}
                className="px-2.5 py-1 text-xs font-semibold bg-rose-900/60 hover:bg-rose-800 text-rose-200 rounded-lg border border-rose-700/60 transition"
              >
                Trip OPEN
              </button>
              <button
                onClick={() => handleTripBreaker('motion_service', 'CLOSED')}
                className="px-2.5 py-1 text-xs font-semibold bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 rounded-lg border border-emerald-700/60 transition"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            onClick={handleResetAll}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-600 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Services
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition shadow"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
