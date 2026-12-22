import React, { useEffect, useRef } from 'react';

interface AudioWaveformProps {
  isRecording: boolean;
  className?: string;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({ isRecording, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animIdRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;

    const render = () => {
      animIdRef.current = requestAnimationFrame(render);
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      if (!isRecording) {
        // Idle flat calm line
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        return;
      }

      phase += 0.12;

      // Active animated multi-frequency waveform
      const barCount = 36;
      const barWidth = width / barCount;

      for (let i = 0; i < barCount; i++) {
        const x = i * barWidth;
        const normalized = Math.sin(phase + i * 0.35) * Math.cos(phase * 0.7 + i * 0.2);
        const amp = Math.abs(normalized) * (height * 0.42) + 4;
        const y = (height - amp) / 2;

        const grad = ctx.createLinearGradient(0, y, 0, y + amp);
        grad.addColorStop(0, '#6366f1');
        grad.addColorStop(0.5, '#38bdf8');
        grad.addColorStop(1, '#818cf8');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x + 2, y, barWidth - 4, amp, 2);
        ctx.fill();
      }
    };

    render();

    return () => {
      if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
    };
  }, [isRecording]);

  return (
    <div className={`w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 ${className}`}>
      <div className="flex items-center justify-between mb-1 text-[11px] font-mono text-slate-400">
        <span>AUDIO INPUT WAVEFORM</span>
        <span className={isRecording ? 'text-emerald-400 font-semibold' : 'text-slate-500'}>
          {isRecording ? 'LIVE (16 kHz PCM)' : 'STANDBY'}
        </span>
      </div>
      <canvas ref={canvasRef} width={400} height={48} className="w-full h-12 rounded-lg bg-slate-950/60" />
    </div>
  );
};
