import React from 'react';
import {
  Activity,
  BarChart3,
  Bot,
  BrainCircuit,
  Database,
  Flame,
  Globe2,
  Layers,
  Radio,
  SlidersHorizontal,
  Terminal,
  Volume2,
} from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  systemMode: string;
  setSystemMode: (mode: string) => void;
  onOpenFaultModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  systemMode,
  setSystemMode,
  onOpenFaultModal,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'live', label: 'Live Translation', icon: Radio },
    { id: 'dataset', label: 'Dataset', icon: Database },
    { id: 'training', label: 'Training', icon: Flame },
    { id: 'models', label: 'Models', icon: Layers },
    { id: 'evaluation', label: 'Evaluation', icon: BrainCircuit },
    { id: 'avatar', label: 'Avatar Studio', icon: Bot },
    { id: 'sign-library', label: 'Sign Library', icon: Globe2 },
    { id: 'system-health', label: 'System Health', icon: Activity },
    { id: 'logs', label: 'Logs', icon: Terminal },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentTab('landing')}>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Volume2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                  SIGNPAL
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                  ISL AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Real-Time Speech to Indian Sign Language</p>
            </div>
          </div>

          {/* Nav items */}
          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Mode selector & Fault simulator */}
          <div className="flex items-center gap-2">
            {/* Mode Switch */}
            <div className="flex items-center bg-slate-800/90 border border-slate-700/80 p-0.5 rounded-lg text-xs font-semibold">
              {(['demo', 'research', 'production'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setSystemMode(m)}
                  className={`px-2 py-1 rounded-md transition uppercase text-[10px] tracking-wider ${
                    systemMode === m
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Developer Fault Simulation trigger */}
            <button
              onClick={onOpenFaultModal}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/50 rounded-lg transition"
              title="Test Circuit Breaker & Fault Tolerant Fallbacks"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Fault Sim
            </button>
          </div>
        </div>

        {/* Mobile secondary navigation scroll row */}
        <div className="xl:hidden flex items-center gap-1 overflow-x-auto py-2 border-t border-slate-800/60">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs whitespace-nowrap rounded-md ${
                  isActive
                    ? 'bg-indigo-600 text-white font-medium'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3 h-3" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
