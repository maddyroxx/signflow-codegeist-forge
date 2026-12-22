import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { AvatarRig, SignKeyframeData } from './AvatarRig';
import { Play, Pause, RotateCcw, Maximize2, AlertTriangle } from 'lucide-react';

export interface MotionDataPayload {
  sign_id: string;
  gloss: string;
  duration: number;
  is_available: boolean;
  keyframes: SignKeyframeData[];
  facial_expression?: Record<string, any>;
  fallback_message?: string;
}

interface AvatarCanvasProps {
  motions?: MotionDataPayload[];
  currentStatus?: string; // Listening | Thinking | Signing | Completed | Error
  playbackSpeed?: number;
  onProgress?: (progress: number, currentGloss: string) => void;
  className?: string;
}

export const AvatarCanvas: React.FC<AvatarCanvasProps> = ({
  motions = [],
  currentStatus = 'Listening',
  playbackSpeed = 1.0,
  onProgress,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rigRef = useRef<AvatarRig | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(playbackSpeed);
  const [currentSignIndex, setCurrentSignIndex] = useState<number>(0);
  const [signProgress, setSignProgress] = useState<number>(0);
  const [webglError, setWebglError] = useState<string | null>(null);

  const animTimeRef = useRef<number>(0);
  const animFrameIdRef = useRef<number | null>(null);

  // Initialize Three.js scene and AvatarRig
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    try {
      const scene = new THREE.Scene();
      sceneRef.current = scene;

      // Camera positioned for waist-up sign language view
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight || 450;
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      camera.position.set(0, 1.25, 2.3);
      camera.lookAt(0, 1.2, 0);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
        alpha: true,
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      rendererRef.current = renderer;

      // Studio 3-point lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
      keyLight.position.set(1.5, 3, 2.5);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0x818cf8, 0.6);
      fillLight.position.set(-2, 1.5, 2);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.8);
      rimLight.position.set(0, 2, -2);
      scene.add(rimLight);

      // Create procedural humanoid Avatar
      const rig = new AvatarRig();
      scene.add(rig.root);
      rigRef.current = rig;

      // Resize listener
      const handleResize = () => {
        if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
        const newW = containerRef.current.clientWidth;
        const newH = containerRef.current.clientHeight || 450;
        cameraRef.current.aspect = newW / newH;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(newW, newH);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
        renderer.dispose();
      };
    } catch (err: any) {
      console.error('WebGL initialization error:', err);
      setWebglError('WebGL 3D Context not available on this device.');
    }
  }, []);

  // Animation Loop with Keyframe Interpolation
  useEffect(() => {
    let lastTime = performance.now();

    const animate = (now: number) => {
      animFrameIdRef.current = requestAnimationFrame(animate);

      const delta = (now - lastTime) / 1000;
      lastTime = now;

      if (!rigRef.current || !rendererRef.current || !sceneRef.current || !cameraRef.current) return;

      // Idle breathing and head sway when listening / thinking
      if (!motions || motions.length === 0 || !isPlaying) {
        const t = now * 0.0015;
        rigRef.current.headGroup.position.y = 1.55 + Math.sin(t) * 0.005;
        rigRef.current.headGroup.rotation.y = Math.sin(t * 0.5) * 0.03;
        rendererRef.current.render(sceneRef.current, cameraRef.current);
        return;
      }

      // Progress through motions array
      animTimeRef.current += delta * speed;

      let accumulatedDuration = 0;
      let targetSignIdx = 0;
      let timeWithinSign = 0;

      for (let i = 0; i < motions.length; i++) {
        const signDuration = motions[i].duration || 1.0;
        if (animTimeRef.current <= accumulatedDuration + signDuration) {
          targetSignIdx = i;
          timeWithinSign = animTimeRef.current - accumulatedDuration;
          break;
        }
        accumulatedDuration += signDuration;
        if (i === motions.length - 1) {
          // Loop or complete
          targetSignIdx = motions.length - 1;
          timeWithinSign = signDuration;
          animTimeRef.current = 0; // Loop playback
        }
      }

      setCurrentSignIndex(targetSignIdx);
      const activeMotion = motions[targetSignIdx];
      const signPct = Math.min(100, Math.round((timeWithinSign / (activeMotion.duration || 1.0)) * 100));
      setSignProgress(signPct);

      if (onProgress) {
        onProgress(signPct, activeMotion.gloss);
      }

      // Interpolate keyframes for current sign
      if (activeMotion.keyframes && activeMotion.keyframes.length > 0) {
        const kfs = activeMotion.keyframes;
        // Find nearest surrounding keyframes
        let prevKf = kfs[0];
        let nextKf = kfs[kfs.length - 1];

        for (let j = 0; j < kfs.length - 1; j++) {
          if (timeWithinSign >= kfs[j].time && timeWithinSign <= kfs[j + 1].time) {
            prevKf = kfs[j];
            nextKf = kfs[j + 1];
            break;
          }
        }

        const span = Math.max(0.001, nextKf.time - prevKf.time);
        const factor = Math.min(1.0, Math.max(0.0, (timeWithinSign - prevKf.time) / span));

        // Smooth step hermite interpolation factor
        const smoothFactor = factor * factor * (3 - 2 * factor);

        // Apply blended frame
        const blended: SignKeyframeData = {
          time: timeWithinSign,
          left_arm: {
            shoulder: lerpVec(prevKf.left_arm?.shoulder, nextKf.left_arm?.shoulder, smoothFactor),
            elbow: lerpVec(prevKf.left_arm?.elbow, nextKf.left_arm?.elbow, smoothFactor),
            wrist: lerpVec(prevKf.left_arm?.wrist, nextKf.left_arm?.wrist, smoothFactor),
          },
          right_arm: {
            shoulder: lerpVec(prevKf.right_arm?.shoulder, nextKf.right_arm?.shoulder, smoothFactor),
            elbow: lerpVec(prevKf.right_arm?.elbow, nextKf.right_arm?.elbow, smoothFactor),
            wrist: lerpVec(prevKf.right_arm?.wrist, nextKf.right_arm?.wrist, smoothFactor),
          },
          left_hand: {
            flexion: lerpVec(prevKf.left_hand?.flexion, nextKf.left_hand?.flexion, smoothFactor),
          },
          right_hand: {
            flexion: lerpVec(prevKf.right_hand?.flexion, nextKf.right_hand?.flexion, smoothFactor),
          },
          face: {
            eyebrow: (prevKf.face?.eyebrow ?? 0) + ((nextKf.face?.eyebrow ?? 0) - (prevKf.face?.eyebrow ?? 0)) * smoothFactor,
            mouth_open: (prevKf.face?.mouth_open ?? 0) + ((nextKf.face?.mouth_open ?? 0) - (prevKf.face?.mouth_open ?? 0)) * smoothFactor,
            smile: (prevKf.face?.smile ?? 0) + ((nextKf.face?.smile ?? 0) - (prevKf.face?.smile ?? 0)) * smoothFactor,
            head_rotation: lerpVec(prevKf.face?.head_rotation, nextKf.face?.head_rotation, smoothFactor),
          },
        };

        rigRef.current.applyKeyframe(blended);
      }

      rendererRef.current.render(sceneRef.current, cameraRef.current);
    };

    animFrameIdRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [motions, isPlaying, speed, onProgress]);

  const handleReplay = useCallback(() => {
    animTimeRef.current = 0;
    setIsPlaying(true);
  }, []);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const currentGloss = motions[currentSignIndex]?.gloss || 'READY';
  const isAvailable = motions[currentSignIndex]?.is_available ?? true;

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border border-slate-800/80 rounded-2xl shadow-2xl overflow-hidden ${className}`}
      style={{ minHeight: '420px' }}
    >
      {/* Top Avatar Overlay Status */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
        <div className="flex items-center gap-2 bg-slate-900/85 backdrop-blur-md border border-slate-700/60 px-3 py-1.5 rounded-full shadow-lg pointer-events-auto">
          <span className="relative flex h-2.5 w-2.5">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              currentStatus === 'Signing' ? 'bg-indigo-400' :
              currentStatus === 'Listening' ? 'bg-emerald-400' : 'bg-amber-400'
            }`}></span>
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
              currentStatus === 'Signing' ? 'bg-indigo-500' :
              currentStatus === 'Listening' ? 'bg-emerald-500' : 'bg-amber-500'
            }`}></span>
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            {currentStatus}
          </span>
        </div>

        {/* Current Active Sign Badge */}
        <div className="flex items-center gap-2 bg-indigo-950/80 backdrop-blur-md border border-indigo-700/50 px-3 py-1.5 rounded-full shadow-lg pointer-events-auto">
          <span className="text-xs text-indigo-300 font-medium">SIGN:</span>
          <span className="text-xs font-bold text-indigo-100 tracking-wide">
            {currentGloss}
          </span>
          {isAvailable ? (
            <span className="text-[10px] bg-indigo-800/70 text-indigo-200 px-1.5 py-0.5 rounded">
              {signProgress}%
            </span>
          ) : (
            <span className="text-[10px] bg-amber-900/80 text-amber-200 px-1.5 py-0.5 rounded flex items-center gap-1">
              <AlertTriangle className="w-2.5 h-2.5" /> MISSING
            </span>
          )}
        </div>
      </div>

      {/* WebGL 3D Canvas */}
      {webglError ? (
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <AlertTriangle className="w-12 h-12 text-amber-400 mb-3" />
          <p className="text-sm font-semibold text-slate-200 mb-1">3D Avatar Display Fallback</p>
          <p className="text-xs text-slate-400 mb-3">{webglError}</p>
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-indigo-400 font-mono text-sm">
            Current Gloss: {currentGloss}
          </div>
        </div>
      ) : (
        <canvas ref={canvasRef} className="w-full h-full object-contain cursor-grab active:cursor-grabbing" />
      )}

      {/* Sign Progress Bar */}
      {motions && motions.length > 0 && (
        <div className="absolute bottom-16 left-4 right-4 z-10 pointer-events-none">
          <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
            <span>{currentGloss}</span>
            <span>{signProgress}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/50">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-75"
              style={{ width: `${signProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Bottom Playback Controls Bar */}
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between bg-slate-900/90 backdrop-blur-md border border-slate-700/70 px-4 py-2 rounded-xl shadow-xl z-20">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1.5 text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            onClick={handleReplay}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
            title="Replay from start"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1">
          <span className="text-xs text-slate-400 mr-1">Speed:</span>
          {[0.5, 1.0, 1.5, 2.0].map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2 py-0.5 text-xs rounded transition ${
                speed === s
                  ? 'bg-indigo-600 text-white font-semibold shadow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Fullscreen */}
        <button
          onClick={toggleFullscreen}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
          title="Fullscreen avatar"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

function lerpVec(a?: number[], b?: number[], t: number = 0.5): number[] {
  if (!a && !b) return [0, 0, 0];
  if (!a) return b || [0, 0, 0];
  if (!b) return a || [0, 0, 0];
  return a.map((val, idx) => val + ((b[idx] ?? val) - val) * t);
}
