import React, { useState } from 'react';
import { Header } from './components/common/Header';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { LivePage } from './pages/LivePage';
import { DatasetPage } from './pages/DatasetPage';
import { TrainingPage } from './pages/TrainingPage';
import { ModelsPage } from './pages/ModelsPage';
import { EvaluationPage } from './pages/EvaluationPage';
import { AvatarStudioPage } from './pages/AvatarStudioPage';
import { SignLibraryPage } from './pages/SignLibraryPage';
import { HealthPage } from './pages/HealthPage';
import { ValidationPage } from './pages/ValidationPage';
import { LogsPage } from './pages/LogsPage';
import { FaultSimulatorModal } from './components/fault/FaultSimulatorModal';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [systemMode, setSystemMode] = useState<string>('demo');
  const [isFaultModalOpen, setIsFaultModalOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        systemMode={systemMode}
        setSystemMode={setSystemMode}
        onOpenFaultModal={() => setIsFaultModalOpen(true)}
      />

      <main className="flex-1 pb-16">
        {currentTab === 'landing' && <LandingPage onNavigate={setCurrentTab} />}
        {currentTab === 'dashboard' && <DashboardPage systemMode={systemMode} />}
        {currentTab === 'live' && <LivePage />}
        {currentTab === 'dataset' && <DatasetPage />}
        {currentTab === 'training' && <TrainingPage />}
        {currentTab === 'models' && <ModelsPage />}
        {currentTab === 'evaluation' && <EvaluationPage />}
        {currentTab === 'avatar' && <AvatarStudioPage />}
        {currentTab === 'sign-library' && <SignLibraryPage />}
        {currentTab === 'system-health' && (
          <HealthPage onOpenFaultModal={() => setIsFaultModalOpen(true)} />
        )}
        {currentTab === 'validation' && <ValidationPage />}
        {currentTab === 'logs' && <LogsPage />}
      </main>

      <footer className="w-full bg-slate-900 border-t border-slate-800/80 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-bold text-slate-400">SIGNPAL v1.0.0-research-preview</span> — AI Accessibility Platform for Indian Sign Language
          </div>
          <div className="flex items-center gap-4">
            <span className="text-indigo-400 font-mono">Target: &ge;90% Measured ISL Accuracy</span>
            <span className="text-slate-400">Powered by PyTorch, Faster-Whisper, and Three.js</span>
          </div>
        </div>
      </footer>

      {/* Developer Fault Simulation Modal */}
      <FaultSimulatorModal
        isOpen={isFaultModalOpen}
        onClose={() => setIsFaultModalOpen(false)}
        onFaultUpdated={() => {}}
      />
    </div>
  );
};

export default App;
