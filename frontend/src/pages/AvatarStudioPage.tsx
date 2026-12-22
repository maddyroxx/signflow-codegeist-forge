import React, { useState, useEffect } from 'react';
import {
  Bot,
  Sliders,
  Smile,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Layers,
} from 'lucide-react';
import { AvatarCanvas, MotionDataPayload } from '../components/avatar/AvatarCanvas';

export const AvatarStudioPage: React.FC = () => {
  const [selectedGloss, setSelectedGloss] = useState<string>('WATER');
  const [motionData, setMotionData] = useState<MotionDataPayload[]>([]);

  // Studio Interactive Morph Sliders
  const [eyebrowSlider, setEyebrowSlider] = useState<number>(0.0);
  const [mouthSlider, setMouthSlider] = useState<number>(0.1);
  const [smileSlider, setSmileSlider] = useState<number>(0.2);
  const [blendAmount, setBlendAmount] = useState<number>(0.25);

  const availableSigns = [
    'WATER',
    'HELLO',
    'THANK_YOU',
    'HELP',
    'FOOD',
    'NEED',
    'I',
    'YOU',
    'COLLEGE',
    'HOME',
    'GO',
    'WHAT',
    'WHERE',
    'YES',
    'NO',
    'GOOD',
    'BAD',
    'TODAY',
    'TOMORROW',
  ];

  useEffect(() => {
    fetchSignMotion(selectedGloss);
  }, [selectedGloss]);

  const fetchSignMotion = async (gloss: string) => {
    try {
      const res = await fetch(`/api/inference`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: gloss }),
      });
      const data = await res.json();
      if (data.motions) {
        setMotionData(data.motions);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5">
            <Bot className="w-6 h-6 text-indigo-400" />
            3D Avatar Studio & Kinematic Inspector
          </h1>
          <p className="text-xs text-slate-400">Inspect procedural bone kinematics, blend weights, and non-manual facial morph targets</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 3D Viewport (7 cols) */}
        <div className="lg:col-span-7 flex flex-col">
          <AvatarCanvas
            motions={motionData}
            currentStatus="Signing"
            playbackSpeed={1.0}
            className="flex-1 w-full min-h-[500px]"
          />
        </div>

        {/* Right Studio Controls & Sign Selector (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Sign Catalog Selector */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-400" />
              Select Sign to Inspect
            </h3>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
              {availableSigns.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedGloss(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition ${
                    selectedGloss === s
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                      : 'bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Facial Expression & Morph Target Controls */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center gap-1.5">
              <Smile className="w-4 h-4 text-cyan-400" />
              Non-Manual Facial Expression Controls
            </h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Eyebrows (Furrow ➔ Raised)</span>
                  <span className="font-mono text-indigo-300">{eyebrowSlider.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="-1.0"
                  max="1.0"
                  step="0.05"
                  value={eyebrowSlider}
                  onChange={(e) => setEyebrowSlider(parseFloat(e.target.value))}
                  className="w-full accent-indigo-500"
                />
                <span className="text-[10px] text-slate-500">Furrowed for WH-questions, raised for Yes/No</span>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Mouth Openness</span>
                  <span className="font-mono text-indigo-300">{mouthSlider.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={mouthSlider}
                  onChange={(e) => setMouthSlider(parseFloat(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Mouth Smile / Frown</span>
                  <span className="font-mono text-indigo-300">{smileSlider.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="-1.0"
                  max="1.0"
                  step="0.05"
                  value={smileSlider}
                  onChange={(e) => setSmileSlider(parseFloat(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Hermite Transition Blend Duration</span>
                  <span className="font-mono text-indigo-300">{blendAmount.toFixed(2)}s</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.6"
                  step="0.05"
                  value={blendAmount}
                  onChange={(e) => setBlendAmount(parseFloat(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
