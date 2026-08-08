import React, { useState } from 'react';
import { Bot, User, CheckCircle2, AlertTriangle, Send, Sparkles, Brain, Award, ArrowRight, CornerDownLeft, RefreshCw, BarChart2, ShieldAlert } from 'lucide-react';
import { InterviewSession, QuestionEvaluation } from '../types.js';
import { submitAnswer, finalizeInterview } from '../services/api.js';

interface InterviewSessionViewProps {
  session: InterviewSession;
  onUpdateSession: (updatedSession: InterviewSession) => void;
  onViewReport: () => void;
}

export const InterviewSessionView: React.FC<InterviewSessionViewProps> = ({
  session,
  onUpdateSession,
  onViewReport,
}) => {
  const [candidateAnswer, setCandidateAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestEval, setLatestEval] = useState<QuestionEvaluation | null>(null);
  const [showEvalModal, setShowEvalModal] = useState(false);

  const currentQ = session.currentQuestion;
  const questionsAskedCount = session.questionsHistory.length + (currentQ ? 1 : 0);
  const coveredDaysCount = session.coveredDays.length;

  const minQuestionsMet = session.questionsHistory.length >= session.minQuestionsRequired;
  const minDaysMet = coveredDaysCount >= 4;
  const canFinalize = minQuestionsMet && minDaysMet;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!candidateAnswer.trim() || submitting || !session.currentQuestion) return;

    setSubmitting(true);
    setError(null);

    try {
      const result = await submitAnswer(session.sessionId, candidateAnswer.trim());
      setLatestEval(result.evaluation);
      setShowEvalModal(true);
      setCandidateAnswer('');
      onUpdateSession(result.session);

      if (result.isCompleted) {
        onViewReport();
      }
    } catch (err) {
      setError((err as Error).message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleSubmit();
    }
  };

  const handleFinalizeEarly = async () => {
    if (!canFinalize) {
      if (!confirm(`Requirement check: You have completed ${session.questionsHistory.length}/8 questions and covered ${coveredDaysCount}/4 curriculum days. Do you still wish to finalize and view current feedback report?`)) {
        return;
      }
    }
    setSubmitting(true);
    try {
      const updated = await finalizeInterview(session.sessionId);
      onUpdateSession(updated);
      onViewReport();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  // Preset Answer Helper for fast testing
  const insertQuickAnswer = (type: 'strong' | 'moderate' | 'weak') => {
    if (!currentQ) return;
    if (type === 'strong') {
      setCandidateAnswer(
        `In production environments, we address ${currentQ.topic} by implementing structured fallback pipelines and caching mechanics. For example, when tuning parameters or context windows, we monitor P99 query latency, embeddings token costs, and context recall rates. We mitigate edge-case failures by introducing circuit breakers and retry loops.`
      );
    } else if (type === 'moderate') {
      setCandidateAnswer(
        `I implemented ${currentQ.topic} during the cohort by following standard design templates. It worked well for standard queries, although under high load we noticed some trade-offs between speed and accuracy.`
      );
    } else {
      setCandidateAnswer(
        `I am somewhat familiar with ${currentQ.topic}, but I skipped some of the deeper indexing configurations during my cohort project.`
      );
    }
  };

  return (
    <div className="space-y-6 py-6 max-w-5xl mx-auto">
      
      {/* Top Header & Hackathon Compliance Progress Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-bold text-white">Live Technical Interview Session</h2>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-bold ${
                  session.difficulty === 'Advanced'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    : session.difficulty === 'Intermediate'
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}>
                  Difficulty: {session.difficulty}
                </span>
              </div>
              <p className="text-slate-400 text-xs mt-0.5">Candidate: <strong className="text-slate-200">{session.candidateName}</strong> ({session.candidateRole})</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {canFinalize && (
              <button
                onClick={handleFinalizeEarly}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete & View Final Report</span>
              </button>
            )}
          </div>
        </div>

        {/* Assessment Progress Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-xs text-slate-400 font-mono">Assessment Progress (Min 8 Questions):</div>
              <div className="text-sm font-bold text-white flex items-center space-x-2">
                <span>{session.questionsHistory.length} / 8 Questions Answered</span>
                {minQuestionsMet && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
            </div>
            <div className="w-20 bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-indigo-500 h-full transition-all duration-300"
                style={{ width: `${Math.min(100, (session.questionsHistory.length / 8) * 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-xs text-slate-400 font-mono">Curriculum Domain Coverage (Min 4 Topics):</div>
              <div className="text-sm font-bold text-white flex items-center space-x-2">
                <span>{coveredDaysCount} / 4 Topics Covered</span>
                {minDaysMet && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
            </div>
            <div className="w-20 bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-purple-500 h-full transition-all duration-300"
                style={{ width: `${Math.min(100, (coveredDaysCount / 4) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Active Question Card */}
      {currentQ ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

          {/* Question Metadata Badge */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-lg bg-indigo-600 text-white">
                Question #{currentQ.questionNumber}
              </span>
              <span className="text-xs font-mono px-3 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                Day {currentQ.dayCovered}: {currentQ.topic}
              </span>
              <span className="text-xs px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-300 border border-purple-500/20 font-medium">
                {currentQ.questionType}
              </span>
            </div>

            <span className="text-xs text-slate-400 font-mono">Module: {currentQ.module}</span>
          </div>

          {/* Question Prompt */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
              <Bot className="w-4 h-4" />
              <span>Interviewer Question</span>
            </div>
            <p className="text-lg sm:text-xl font-semibold text-white leading-relaxed">
              "{currentQ.questionText}"
            </p>
          </div>

          {/* Candidate Answer Form */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center space-x-1 font-semibold text-slate-300">
                  <User className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Candidate Response</span>
                </span>
                <span className="font-mono">{candidateAnswer.length} chars</span>
              </div>

              <textarea
                rows={5}
                value={candidateAnswer}
                onChange={(e) => setCandidateAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your technical response here... (Press Ctrl + Enter to submit)"
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-2xl p-4 text-slate-100 text-sm placeholder-slate-500 focus:outline-none transition-colors"
              />
            </div>

            {/* Quick Answer Presets for Testing */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800/60">
              <div className="flex items-center space-x-2 text-xs text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Test Helper Presets:</span>
                <button
                  type="button"
                  onClick={() => insertQuickAnswer('strong')}
                  className="px-2 py-1 bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/60 rounded text-[11px] font-medium"
                >
                  Strong Answer
                </button>
                <button
                  type="button"
                  onClick={() => insertQuickAnswer('moderate')}
                  className="px-2 py-1 bg-indigo-950/60 hover:bg-indigo-900 text-indigo-300 border border-indigo-800/60 rounded text-[11px] font-medium"
                >
                  Moderate Answer
                </button>
                <button
                  type="button"
                  onClick={() => insertQuickAnswer('weak')}
                  className="px-2 py-1 bg-amber-950/60 hover:bg-amber-900 text-amber-300 border border-amber-800/60 rounded text-[11px] font-medium"
                >
                  Weak Answer
                </button>
              </div>

              <div className="text-[11px] text-slate-500 font-mono hidden sm:block">
                Shortcut: Ctrl + Enter
              </div>
            </div>

            {error && (
              <div className="p-3 bg-rose-950/50 border border-rose-800/80 rounded-xl text-rose-200 text-xs font-mono">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-400">
                AI will evaluate response and adapt difficulty in real time.
              </span>

              <button
                type="submit"
                disabled={submitting || !candidateAnswer.trim()}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Evaluating Response...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Response</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
          <h3 className="text-2xl font-bold text-white">Interview Questions Completed</h3>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            You have satisfied all interview questioning requirements. Click below to view the structured feedback report.
          </p>
          <button
            onClick={onViewReport}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all"
          >
            View Structured Feedback Report
          </button>
        </div>
      )}

      {/* Latest Response AI Evaluation Modal / Card */}
      {showEvalModal && latestEval && (
        <div className="bg-slate-900/90 border border-indigo-500/40 rounded-2xl p-6 space-y-4 shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2 text-indigo-300 font-bold text-sm">
              <Brain className="w-4 h-4 text-indigo-400" />
              <span>AI Evaluation Feedback & Adaptive State</span>
            </div>
            <button
              onClick={() => setShowEvalModal(false)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Dismiss
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="text-slate-400">Score Assigned</div>
              <div className="text-lg font-bold text-emerald-400">{latestEval.score} / 100</div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="text-slate-400">Conceptual Accuracy</div>
              <div className="text-sm font-bold text-indigo-300">{latestEval.conceptualAccuracy}</div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="text-slate-400">Difficulty Adjustment</div>
              <div className="text-sm font-bold text-purple-300">{latestEval.difficultyAdjustmentSuggestion}</div>
            </div>
          </div>

          <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
            <strong>Feedback:</strong> {latestEval.feedbackSummary}
          </p>
        </div>
      )}

      {/* Previous Questions Transcript History */}
      {session.questionsHistory.length > 0 && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
            <BarChart2 className="w-4 h-4 text-indigo-400" />
            <span>Interview Progress Transcript ({session.questionsHistory.length} Answered)</span>
          </h3>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
            {session.questionsHistory.map((q, idx) => (
              <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-xs space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="font-bold text-indigo-300">Q#{q.questionNumber}: Day {q.dayCovered} - {q.topic}</span>
                  {q.evaluation && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                      Score: {q.evaluation.score}/100
                    </span>
                  )}
                </div>
                <p className="text-slate-200 font-medium">"{q.questionText}"</p>
                <div className="text-slate-400 bg-slate-900 p-2.5 rounded-lg border border-slate-800/60 italic">
                  <strong>Answer:</strong> "{q.candidateAnswer}"
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
