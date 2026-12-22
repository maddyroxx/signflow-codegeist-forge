import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Radio,
  Volume2,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Play,
  Pause,
} from 'lucide-react';
import { AvatarCanvas, MotionDataPayload } from '../components/avatar/AvatarCanvas';
import { AudioWaveform } from '../components/common/AudioWaveform';

export const LivePage: React.FC = () => {
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [continuousMode, setContinuousMode] = useState<boolean>(true);
  const [pushToTalkActive, setPushToTalkActive] = useState<boolean>(false);

  const [socketStatus, setSocketStatus] = useState<'connected' | 'disconnected' | 'connecting'>('disconnected');
  const [partialTranscript, setPartialTranscript] = useState<string>('Listening for continuous speech...');
  const [finalTranscript, setFinalTranscript] = useState<string>('I need some water');
  const [islGloss, setIslGloss] = useState<string[]>(['I', 'WATER', 'NEED']);
  const [motions, setMotions] = useState<MotionDataPayload[]>([]);
  const [measuredLatency, setMeasuredLatency] = useState<number>(372);
  const [confidence, setConfidence] = useState<number>(0.96);

  const socketRef = useRef<WebSocket | null>(null);

  // Connect to backend WebSocket /ws/live
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/live`;

    setSocketStatus('connecting');
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setSocketStatus('connected');
      // Trigger initial demo test
      ws.send(JSON.stringify({ event: 'process_text', text: 'I need some water' }));
    };

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.event === 'partial_transcript') {
          setPartialTranscript(msg.text);
        } else if (msg.event === 'final_transcript') {
          setFinalTranscript(msg.transcript);
          setConfidence(msg.confidence || 0.95);
        } else if (msg.event === 'translation_complete') {
          setIslGloss(msg.gloss || []);
        } else if (msg.event === 'avatar_update') {
          setMotions(msg.motions || []);
          if (msg.measured_latency_ms) setMeasuredLatency(msg.measured_latency_ms);
        }
      } catch (err) {
        console.error('WS parse error:', err);
      }
    };

    ws.onclose = () => setSocketStatus('disconnected');
    ws.onerror = () => setSocketStatus('disconnected');

    socketRef.current = ws;

    return () => {
      ws.close();
    };
  }, []);

  const handleStartListening = () => {
    setIsStreaming(true);
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ event: 'audio_start' }));
      // Simulate progressive stream chunks
      setTimeout(() => {
        socketRef.current?.send(JSON.stringify({ event: 'audio_chunk', chunk_index: 1 }));
      }, 500);
      setTimeout(() => {
        socketRef.current?.send(JSON.stringify({ event: 'audio_end', text: 'I am going to college tomorrow' }));
        setIsStreaming(false);
      }, 2000);
    }
  };

  const handleStopListening = () => {
    setIsStreaming(false);
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ event: 'audio_end', text: 'Where are you going?' }));
    }
  };

  const handlePushToTalkDown = () => {
    setPushToTalkActive(true);
    setIsStreaming(true);
    socketRef.current?.send(JSON.stringify({ event: 'audio_start' }));
  };

  const handlePushToTalkUp = () => {
    setPushToTalkActive(false);
    setIsStreaming(false);
    socketRef.current?.send(JSON.stringify({ event: 'audio_end', text: 'Hello, how are you?' }));
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 text-slate-100">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5">
            <Radio className="w-6 h-6 text-indigo-400 animate-pulse" />
            Live Real-Time ISL Translation Studio
          </h1>
          <p className="text-xs text-slate-400">Low-latency streaming chunks via persistent WebSocket channel</p>
        </div>

        {/* WebSocket connectivity badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 text-xs font-mono">
            <span className={`h-2 w-2 rounded-full ${
              socketStatus === 'connected' ? 'bg-emerald-400' : 'bg-rose-500'
            }`} />
            <span className="text-slate-300">WS /ws/live:</span>
            <span className={socketStatus === 'connected' ? 'text-emerald-400 font-bold uppercase' : 'text-rose-400 font-bold uppercase'}>
              {socketStatus}
            </span>
          </div>

          <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 text-xs font-mono">
            <span className="text-slate-400 mr-1.5">LATENCY:</span>
            <span className="text-emerald-400 font-bold">{measuredLatency} ms</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Live Audio Control Panel */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Audio Controls Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Audio Stream Control
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Continuous:</span>
                <input
                  type="checkbox"
                  checked={continuousMode}
                  onChange={(e) => setContinuousMode(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Continuous vs Push-to-Talk Buttons */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <button
                onClick={isStreaming ? handleStopListening : handleStartListening}
                className={`py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition ${
                  isStreaming
                    ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {isStreaming ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {isStreaming ? 'Stop Streaming' : 'Start Continuous'}
              </button>

              <button
                onMouseDown={handlePushToTalkDown}
                onMouseUp={handlePushToTalkUp}
                onTouchStart={handlePushToTalkDown}
                onTouchEnd={handlePushToTalkUp}
                className={`py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition select-none ${
                  pushToTalkActive
                    ? 'bg-amber-600 text-white border-amber-500 shadow-lg shadow-amber-500/20'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
              >
                <Radio className="w-4 h-4" />
                Hold Push-to-Talk
              </button>
            </div>

            <AudioWaveform isRecording={isStreaming || pushToTalkActive} className="mb-4" />

            {/* Partial & Final Transcripts */}
            <div className="space-y-3">
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">
                  Live Streaming Transcript
                </span>
                <p className="text-sm font-semibold text-white">"{finalTranscript}"</p>
              </div>

              <div className="p-3 bg-indigo-950/40 border border-indigo-900/60 rounded-xl">
                <span className="text-[10px] font-mono text-indigo-400 uppercase block mb-1.5">
                  Generated Indian Sign Language Gloss
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {islGloss.map((token, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-indigo-900 text-indigo-100 font-mono text-xs font-bold rounded-lg border border-indigo-700"
                    >
                      {token}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 3D Avatar Stream */}
        <div className="lg:col-span-7 flex flex-col">
          <AvatarCanvas
            motions={motions}
            currentStatus={isStreaming ? 'Listening' : 'Signing'}
            className="flex-1 w-full min-h-[480px]"
          />
        </div>
      </div>
    </div>
  );
};
