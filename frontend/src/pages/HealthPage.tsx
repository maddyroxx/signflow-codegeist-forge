import React, { useState, useEffect } from 'react';
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Cpu,
  Database,
  Radio,
  SlidersHorizontal,
  Bot,
  HardDrive,
} from 'lucide-react';
import { getSystemHealth } from '../services/api';

interface HealthPageProps {
  onOpenFaultModal: () => void;
}

export const HealthPage: React.FC<HealthPageProps> = ({ onOpenFaultModal }) => {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    loadHealth();
    const interval = setInterval(loadHealth, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadHealth = async () => {
    try {
      const data = await getSystemHealth();
      setHealth(data);
    } catch (e) {
      console.error(e);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'healthy') {
      return (
        <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-700/50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
          <CheckCircle2 className="w-3.5 h-3.5" /> Healthy
        </span>
      );
    }
    if (status === 'degraded') {
      return (
        <span className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-950/60 border border-amber-700/50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
          <AlertTriangle className="w-3.5 h-3.5" /> Degraded
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 text-xs font-bold text-rose-400 bg-rose-950/60 border border-rose-700/50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
        <XCircle className="w-3.5 h-3.5" /> Unavailable
      </span>
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-emerald-400" />
            System Health & Circuit Breaker Telemetry
          </h1>
          <p className="text-xs text-slate-400">Green = Healthy, Yellow = Degraded Fallback, Red = Unavailable</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenFaultModal}
            className="flex items-center gap-2 px-3 py-1.5 bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 border border-rose-800/60 rounded-xl text-xs font-semibold transition"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Inject Fault / Simulate Outage
          </button>
          <button
            onClick={loadHealth}
            className="p-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-xl"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Overall Health Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">Overall Platform Status:</h2>
              {health && getStatusBadge(health.status)}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Environment: <span className="font-mono text-indigo-300">{health?.environment || 'development'}</span> | Mode: <span className="font-mono text-cyan-300 uppercase">{health?.system_mode || 'demo'}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Components Grid */}
      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-3">
        Pipeline Component Health Checks
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {health?.components &&
          Object.entries(health.components).map(([key, comp]: [string, any]) => (
            <div key={key} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs text-slate-500 uppercase">{key}</span>
                  {getStatusBadge(comp.status)}
                </div>
                <h4 className="text-base font-bold text-white mb-1">{comp.name}</h4>
                <p className="text-xs text-slate-400">{comp.message || 'Nominal operation'}</p>
              </div>

              {comp.latency_ms && (
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>Ping Latency:</span>
                  <span className="text-emerald-400 font-bold">{comp.latency_ms} ms</span>
                </div>
              )}
            </div>
          ))}
      </div>

      {/* Circuit Breakers Status Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
          Active Circuit Breakers (Fault Tolerance Registry)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Service Name</th>
                <th className="py-2.5 px-3">Current State</th>
                <th className="py-2.5 px-3">Failure Count</th>
                <th className="py-2.5 px-3">Threshold</th>
                <th className="py-2.5 px-3">Recovery Timeout</th>
                <th className="py-2.5 px-3">Total Calls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {health?.circuit_breakers &&
                Object.entries(health.circuit_breakers).map(([name, data]: [string, any]) => (
                  <tr key={name} className="hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-bold text-white">{name}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        data.state === 'CLOSED'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                          : data.state === 'HALF_OPEN'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800/60'
                          : 'bg-rose-950 text-rose-300 border border-rose-800/60'
                      }`}>
                        {data.state}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-300">{data.failure_count}</td>
                    <td className="py-3 px-3 text-slate-400">{data.failure_threshold}</td>
                    <td className="py-3 px-3 text-slate-400">{data.recovery_timeout_seconds}s</td>
                    <td className="py-3 px-3 text-indigo-300">{data.total_calls}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
