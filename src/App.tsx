import React, { useState } from 'react';
import { Navbar, TabType } from './components/Navbar.js';
import { LandingOverview } from './components/LandingOverview.js';
import { CandidateSelector } from './components/CandidateSelector.js';
import { CurriculumExplorer } from './components/CurriculumExplorer.js';
import { InterviewSessionView } from './components/InterviewSessionView.js';
import { FinalReportView } from './components/FinalReportView.js';
import { ApiInspector } from './components/ApiInspector.js';
import { ComplianceAuditView } from './components/ComplianceAuditView.js';
import { InterviewSession } from './types.js';
import { startInterview } from './services/api.js';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [currentSession, setCurrentSession] = useState<InterviewSession | null>(null);
  const [loadingSession, setLoadingSession] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const handleSelectCandidate = async (candidateId: string) => {
    setLoadingSession(true);
    setGlobalError(null);
    try {
      const res = await startInterview(candidateId);
      setCurrentSession(res.session);
      setActiveTab('interview');
    } catch (err) {
      console.error('Error launching interview:', err);
      setGlobalError((err as Error).message || 'Failed to start interview session');
    } finally {
      setLoadingSession(false);
    }
  };

  const handleUpdateSession = (updated: InterviewSession) => {
    setCurrentSession(updated);
  };

  const handleViewReport = () => {
    setActiveTab('report');
  };

  const handleRestartInterview = () => {
    setCurrentSession(null);
    setActiveTab('candidates');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white flex flex-col">
      
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hasActiveSession={Boolean(currentSession && currentSession.status === 'active')}
        hasCompletedSession={Boolean(currentSession && currentSession.finalFeedbackReport)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        
        {globalError && (
          <div className="mt-6 p-4 bg-rose-950/80 border border-rose-800 rounded-2xl text-rose-200 text-sm flex items-center justify-between">
            <span>{globalError}</span>
            <button onClick={() => setGlobalError(null)} className="text-xs text-rose-400 hover:underline">Dismiss</button>
          </div>
        )}

        {activeTab === 'overview' && (
          <LandingOverview
            setActiveTab={setActiveTab}
            onSelectCandidate={handleSelectCandidate}
          />
        )}

        {activeTab === 'candidates' && (
          <CandidateSelector
            onSelectCandidate={handleSelectCandidate}
            isLoadingSession={loadingSession}
          />
        )}

        {activeTab === 'curriculum' && <CurriculumExplorer />}

        {activeTab === 'interview' && (
          currentSession ? (
            <InterviewSessionView
              session={currentSession}
              onUpdateSession={handleUpdateSession}
              onViewReport={handleViewReport}
            />
          ) : (
            <div className="py-20 text-center space-y-4 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto">
                <span className="font-mono text-2xl font-bold">!</span>
              </div>
              <h3 className="text-xl font-bold text-white">No Active Session Selected</h3>
              <p className="text-slate-400 text-sm">
                Please select a candidate profile to launch a technical interview session.
              </p>
              <button
                onClick={() => setActiveTab('candidates')}
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                Choose Candidate
              </button>
            </div>
          )
        )}

        {activeTab === 'report' && (
          currentSession ? (
            <FinalReportView
              session={currentSession}
              onRestartInterview={handleRestartInterview}
            />
          ) : (
            <div className="py-20 text-center space-y-4 max-w-md mx-auto">
              <h3 className="text-xl font-bold text-white">No Final Report Available</h3>
              <p className="text-slate-400 text-sm">
                Complete an interview session to generate and view the structured feedback report.
              </p>
              <button
                onClick={() => setActiveTab('candidates')}
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                Start Candidate Interview
              </button>
            </div>
          )
        )}

        {activeTab === 'api' && <ApiInspector />}

        {activeTab === 'compliance' && <ComplianceAuditView />}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>AI Interviewer • Intelligent Technical Interview Platform</span>
          <span>Powered by Gemini 3.6 Flash & Express REST Backend</span>
        </div>
      </footer>

    </div>
  );
}
