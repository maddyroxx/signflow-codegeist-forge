import React, { useState, useEffect } from 'react';
import { Terminal, Filter, RefreshCw, Clock } from 'lucide-react';

export const LogsPage: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    loadLogs();
  }, [serviceFilter, statusFilter]);

  const loadLogs = async () => {
    try {
      const params = new URLSearchParams();
      if (serviceFilter !== 'all') params.append('service', serviceFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      const res = await fetch(`/api/logs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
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
            <Terminal className="w-6 h-6 text-indigo-400" />
            Structured Platform Logs & Telemetry
          </h1>
          <p className="text-xs text-slate-400">Request-level tracking with unique request_id. Privacy-safe: zero raw audio logging.</p>
        </div>
        <button
          onClick={loadLogs}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl text-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Service:</span>
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
          >
            <option value="all">All Services</option>
            <option value="api_gateway">API Gateway</option>
            <option value="asr_service">Speech Recognition (ASR)</option>
            <option value="translation_service">ISL Translation</option>
            <option value="motion_service">Motion Generator</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
          >
            <option value="all">All Statuses</option>
            <option value="success">Success</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="w-full overflow-x-auto bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl font-mono text-xs">
        <table className="w-full text-left text-slate-300">
          <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800 uppercase text-[10px]">
            <tr>
              <th className="py-3 px-4">Request ID</th>
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Service</th>
              <th className="py-3 px-4">Event</th>
              <th className="py-3 px-4">Duration</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {logs.map((log, idx) => (
              <tr key={idx} className="hover:bg-slate-800/40 transition">
                <td className="py-2.5 px-4 font-bold text-slate-400">{log.request_id}</td>
                <td className="py-2.5 px-4 text-slate-500 text-[11px]">{log.created_at || 'Just now'}</td>
                <td className="py-2.5 px-4 text-indigo-300">{log.service}</td>
                <td className="py-2.5 px-4 text-white font-sans text-xs">{log.event}</td>
                <td className="py-2.5 px-4 text-slate-400">{log.duration_ms} ms</td>
                <td className="py-2.5 px-4">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    log.status === 'success' ? 'bg-emerald-950 text-emerald-300' :
                    log.status === 'warning' ? 'bg-amber-950 text-amber-300' : 'bg-rose-950 text-rose-300'
                  }`}>
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
