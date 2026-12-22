import React from 'react';
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Globe2,
  Mic,
  Radio,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (tab: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col items-center w-full max-w-7xl mx-auto px-4 py-8 text-slate-100">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mt-6 mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          AI Accessibility Research Prototype
        </div>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight mb-6 bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Real-Time Speech to Indian Sign Language Avatar
        </h1>
        <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed font-light">
          SIGNPAL translates spoken English into authentic Indian Sign Language (ISL) and animates a digital 3D avatar with kinematic precision in near real time.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 transition transform hover:-translate-y-0.5"
          >
            <Radio className="w-4 h-4" />
            Launch Live Dashboard
          </button>
          <button
            onClick={() => onNavigate('evaluation')}
            className="flex items-center gap-2 px-6 py-3.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-semibold rounded-xl transition"
          >
            <BrainCircuit className="w-4 h-4" />
            Explore Research & Metrics
          </button>
        </div>
      </div>

      {/* ISL Linguistic Distinction Alert */}
      <div className="w-full bg-gradient-to-r from-indigo-950/40 via-slate-900 to-indigo-950/40 border border-indigo-800/40 rounded-2xl p-6 mb-12 shadow-xl">
        <div className="flex items-start gap-4">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-400">
            <Globe2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white mb-1">
              Engineered Specifically for Indian Sign Language (ISL)
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed font-light">
              Indian Sign Language is a complete, independent natural language with its own grammar—distinct from ASL or spoken English. SIGNPAL does not translate word-for-word. Instead, it utilizes an intermediate representation:
              <span className="text-indigo-300 font-mono text-xs block mt-2 bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                English (SVO): "I am going to college tomorrow." ➔ ISL (TSOV): "TOMORROW I COLLEGE GO" (Time-Subject-Object-Verb + Non-manual head/eyebrow markers)
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Visual Pipeline Section */}
      <div className="w-full mb-16">
        <h2 className="text-2xl font-bold text-center mb-8 text-slate-100">
          How SIGNPAL Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { step: '01', title: 'Microphone', desc: 'Real-time audio streaming at 16 kHz PCM', icon: Mic },
            { step: '02', title: 'Speech Recognition', desc: 'Faster-Whisper neural acoustic transcription', icon: Radio },
            { step: '03', title: 'ISL Translation', desc: 'TSOV linguistic grammar transformation', icon: Globe2 },
            { step: '04', title: 'ISL Gloss Bridge', desc: 'Normalized sign tokens & non-manual markers', icon: BrainCircuit },
            { step: '05', title: 'Motion Blending', desc: 'Hermite interpolation & transition smoothing', icon: Zap },
            { step: '06', title: '3D Avatar Engine', desc: 'Real-time procedural skeletal kinematics', icon: Bot },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-indigo-400">{item.step}</span>
                  <Icon className="w-4 h-4 text-slate-400" />
                </div>
                <h4 className="text-sm font-bold text-slate-200 mb-1">{item.title}</h4>
                <p className="text-xs text-slate-400 leading-normal">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Key Architectural Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-12">
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 w-fit mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white mb-2">Fault Tolerance & Reliability</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Built-in 3-state circuit breakers (CLOSED, OPEN, HALF_OPEN), exponential backoff retries, and multi-tier graceful fallbacks ensure the system never crashes if a model or hardware component goes down.
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-400 w-fit mb-4">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white mb-2">Zero Fake AI Metrics</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            SignPal strictly reports actual measured latency (<code className="text-indigo-300">time.perf_counter</code>) and BLEU/WER/chrF benchmarks. The 90%+ accuracy goal is an active project target, honestly tracked against benchmark data.
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
          <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400 w-fit mb-4">
            <Bot className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white mb-2">Modular 3D Avatar Studio</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Procedural humanoid bone kinematics render arms, elbows, wrists, and individual finger flexions with synchronized eyebrow and mouth expressions directly in the browser via WebGL.
          </p>
        </div>
      </div>
    </div>
  );
};
