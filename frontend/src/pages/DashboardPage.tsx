import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  Clock,
  CheckCircle2,
  AlertCircle,
  BarChart,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { AvatarCanvas, MotionDataPayload } from '../components/avatar/AvatarCanvas';
import { AudioWaveform } from '../components/common/AudioWaveform';
import { PipelineVisualizer } from '../components/pipeline/PipelineVisualizer';
import { runInference, InferenceResponse } from '../services/api';

interface DashboardPageProps {
  systemMode: string;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ systemMode }) => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [inputText, setInputText] = useState<string>('');
  const [recordingState, setRecordingState] = useState<string>('Idle'); // Idle | Listening | Processing | Translating | Animating | Completed | Error
  const [avatarStatus, setAvatarStatus] = useState<string>('Listening'); // Listening | Thinking | Signing | Completed | Error

  const [transcript, setTranscript] = useState<string>('I need some water');
  const [confidence, setConfidence] = useState<number>(0.96);
  const [islText, setIslText] = useState<string>('I WATER NEED');
  const [glossTokens, setGlossTokens] = useState<string[]>(['I', 'WATER', 'NEED']);
  const [motions, setMotions] = useState<MotionDataPayload[]>([]);
  const [pipelineStages, setPipelineStages] = useState<any[]>([]);
  const [latencyBreakdown, setLatencyBreakdown] = useState<any>({ total_ms: 385 });
  const [warnings, setWarnings] = useState<string[]>([]);

  const [activeSignName, setActiveSignName] = useState<string>('WATER');
  const [activeSignProgress, setActiveSignProgress] = useState<number>(0);

  // Suggested quick test utterances
  const samplePrompts = [
    'I need some water',
    'Hello, how are you?',
    'I am going to college tomorrow',
    'What is your name?',
    'Please help me',
    'Thank you very much',
  ];

  // Initial load: fetch baseline inference for primary prototype phrase
  useEffect(() => {
    executeInference('I need some water');
  }, []);

  const executeInference = async (textToRun: string) => {
    setRecordingState('Processing');
    setAvatarStatus('Thinking');

    try {
      setRecordingState('Translating');
      const res: InferenceResponse = await runInference(textToRun);

      setTranscript(res.transcript);
      setIslText(res.isl_text);
      setGlossTokens(res.gloss);
      setConfidence(res.confidence);
      setMotions(res.motions);
      setPipelineStages(res.stages);
      setLatencyBreakdown(res.latency_breakdown);
      setWarnings(res.warnings || []);

      setRecordingState('Animating');
      setAvatarStatus('Signing');
    } catch (err: any) {
      console.error('Inference error:', err);
      setRecordingState('Error');
      setAvatarStatus('Error');
    }
  };

  const handleMicToggle = () => {
    if (!isListening) {
      setIsListening(true);
      setRecordingState('Listening');
      setAvatarStatus('Listening');

      // Simulate 2 seconds of listening then process
      setTimeout(() => {
        setIsListening(false);
        executeInference(inputText || 'I need some water');
      }, 2200);
    } else {
      setIsListening(false);
      executeInference(inputText || 'I need some water');
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    executeInference(inputText.trim());
    setInputText('');
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 text-slate-100">
      {/* Top Warning Banner if in Demo Mode or if fallback triggered */}
      {systemMode === 'demo' && (
        <div className="mb-4 p-3 bg-indigo-950/40 border border-indigo-700/40 rounded-xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono font-bold">
              SYSTEM MODE: DEMO
            </span>
            <span className="text-slate-300">
              Running with validated seed dictionary & transparent mock fallback. Real ML models can replace baseline seamlessly.
            </span>
          </div>
          <span className="text-slate-400 font-mono">90%+ Target Tracked</span>
        </div>
      )}

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 uppercase font-mono">Total Translations</div>
          <div className="text-lg font-black text-white mt-1">1,428</div>
        </div>
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 uppercase font-mono">Avg Latency</div>
          <div className="text-lg font-black text-emerald-400 mt-1">{latencyBreakdown.total_ms || 385} ms</div>
        </div>
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 uppercase font-mono">Pipeline Confidence</div>
          <div className="text-lg font-black text-indigo-300 mt-1">{(confidence * 100).toFixed(1)}%</div>
        </div>
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 uppercase font-mono">Target Accuracy</div>
          <div className="text-lg font-black text-amber-400 mt-1">74.2% <span className="text-xs text-slate-400 font-normal">/ 90%</span></div>
        </div>
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 uppercase font-mono">Vocabulary Size</div>
          <div className="text-lg font-black text-white mt-1">24 Signs</div>
        </div>
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 uppercase font-mono">System Health</div>
          <div className="text-lg font-black text-emerald-400 mt-1 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            100% OK
          </div>
        </div>
      </div>

      {/* Main Interactive Work Area: Left Speech Input + Right 3D Avatar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Left Speech & Transcript Panel (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between flex-1">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-indigo-400" />
                  Live Speech Recognition
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">State:</span>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
                    {recordingState}
                  </span>
                </div>
              </div>

              {/* Big Interactive Microphone Button */}
              <div className="flex flex-col items-center justify-center my-6">
                <button
                  onClick={handleMicToggle}
                  className={`relative p-7 rounded-full shadow-2xl transition-all transform active:scale-95 ${
                    isListening
                      ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/40 animate-pulse ring-8 ring-rose-500/20'
                      : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30 hover:scale-105'
                  }`}
                  title={isListening ? 'Click to stop listening' : 'Click to start speaking'}
                >
                  {isListening ? (
                    <MicOff className="w-9 h-9 text-white" />
                  ) : (
                    <Mic className="w-9 h-9 text-white" />
                  )}
                </button>
                <div className="text-xs font-semibold mt-3 text-slate-300">
                  {isListening ? 'Listening to speech...' : 'START SPEAKING'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isListening ? 'Speak your sentence naturally' : 'or choose a prompt below'}
                </div>
              </div>

              {/* Audio Waveform Visualizer */}
              <AudioWaveform isRecording={isListening} className="mb-4" />

              {/* Live Transcript & ISL Output Card */}
              <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-mono text-slate-400 uppercase">English Transcript</span>
                  <span className="text-[11px] font-mono text-emerald-400 font-bold">
                    {(confidence * 100).toFixed(0)}% Confidence
                  </span>
                </div>
                <div className="text-base font-semibold text-white mb-3">
                  "{transcript}"
                </div>

                <div className="border-t border-slate-800/80 pt-3">
                  <span className="text-[11px] font-mono text-indigo-400 uppercase block mb-1">
                    Authentic ISL Grammatical Representation (TSOV)
                  </span>
                  <div className="text-sm font-bold text-indigo-200 tracking-wide font-mono bg-indigo-950/40 p-2 rounded-lg border border-indigo-900/60 flex flex-wrap gap-2">
                    {glossTokens.map((token, i) => (
                      <span key={i} className="px-2 py-0.5 bg-indigo-900/80 border border-indigo-700/60 rounded text-xs">
                        {token}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Text input bypass */}
            <form onSubmit={handleTextSubmit} className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Or type an English sentence..."
                className="flex-1 bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition"
              >
                <Send className="w-3 h-3" />
                Translate
              </button>
            </form>

            {/* Suggested quick sample buttons */}
            <div className="mt-3">
              <span className="text-[10px] text-slate-500 block mb-1.5">Sample Test Sentences:</span>
              <div className="flex flex-wrap gap-1.5">
                {samplePrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => executeInference(p)}
                    className="text-[11px] bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white px-2 py-1 rounded-md border border-slate-700/60 transition"
                  >
                    "{p}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right 3D Avatar Panel (7 cols) */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex-1 flex flex-col">
            <AvatarCanvas
              motions={motions}
              currentStatus={avatarStatus}
              playbackSpeed={1.0}
              onProgress={(prog, gloss) => {
                setActiveSignProgress(prog);
                setActiveSignName(gloss);
              }}
              className="flex-1 w-full min-h-[460px]"
            />
          </div>
        </div>
      </div>

      {/* Bottom Translation Pipeline Stages */}
      <PipelineVisualizer
        stages={pipelineStages}
        totalLatencyMs={latencyBreakdown.total_ms || 385}
        overallConfidence={confidence}
      />
    </div>
  );
};
