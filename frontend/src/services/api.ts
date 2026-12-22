/**
 * SignPal Frontend API Client
 */

export interface InferenceResponse {
  transcript: string;
  isl_text: string;
  gloss: string[];
  structured_gloss: {
    english: string;
    isl_gloss: string[];
    word_order_rule: string;
    confidence: number;
  };
  motions: any[];
  confidence: number;
  latency_ms: number;
  latency_breakdown: {
    asr_ms: number;
    translation_ms: number;
    motion_ms: number;
    rendering_ms: number;
    total_ms: number;
  };
  model_version: string;
  system_mode: string;
  stages: {
    stage: string;
    status: string;
    latency_ms: number;
    confidence: number;
    details?: string;
  }[];
  warnings: string[];
}

export const API_BASE = '/api';

export async function runInference(text?: string, audioBase64?: string): Promise<InferenceResponse> {
  const res = await fetch(`${API_BASE}/inference`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, audio_base64: audioBase64 }),
  });
  if (!res.ok) {
    throw new Error(`Inference request failed: ${res.statusText}`);
  }
  return res.json();
}

export async function getSystemHealth(): Promise<any> {
  const res = await fetch(`${API_BASE}/system/health`);
  if (!res.ok) throw new Error('Health check failed');
  return res.json();
}

export async function getDatasetStats(): Promise<any> {
  const res = await fetch(`${API_BASE}/datasets/stats`);
  if (!res.ok) throw new Error('Stats request failed');
  return res.json();
}

export async function getDatasetSamples(params?: { split?: string; status?: string }): Promise<any[]> {
  const query = new URLSearchParams(params as any).toString();
  const res = await fetch(`${API_BASE}/datasets/samples?${query}`);
  if (!res.ok) throw new Error('Failed fetching samples');
  return res.json();
}

export async function getModels(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/models`);
  if (!res.ok) throw new Error('Failed fetching models');
  return res.json();
}

export async function getLatestEvaluation(): Promise<any> {
  const res = await fetch(`${API_BASE}/evaluation/latest`);
  if (!res.ok) throw new Error('Failed fetching evaluation');
  return res.json();
}

export async function runEvaluation(): Promise<any> {
  const res = await fetch(`${API_BASE}/evaluation/run`, { method: 'POST' });
  if (!res.ok) throw new Error('Evaluation run failed');
  return res.json();
}

export async function getTrainingJobs(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/training/jobs`);
  if (!res.ok) throw new Error('Failed fetching training jobs');
  return res.json();
}

export async function startTrainingJob(params: any): Promise<any> {
  const res = await fetch(`${API_BASE}/training/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error('Failed to dispatch training job');
  return res.json();
}

export async function injectFault(serviceName: string, targetState: string): Promise<any> {
  const res = await fetch(`${API_BASE}/debug/fault-inject`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service_name: serviceName, target_state: targetState }),
  });
  return res.json();
}

export async function resetAllFaults(): Promise<any> {
  const res = await fetch(`${API_BASE}/debug/reset-all-faults`, { method: 'POST' });
  return res.json();
}
