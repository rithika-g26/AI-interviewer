import React from 'react';
import { Award, CheckCircle2, AlertTriangle, BookOpen, BarChart3, ShieldAlert, Calendar, Printer, RefreshCw, FileText, ArrowRight, UserCheck } from 'lucide-react';
import { InterviewSession } from '../types.js';

interface FinalReportViewProps {
  session: InterviewSession;
  onRestartInterview: () => void;
}

export const FinalReportView: React.FC<FinalReportViewProps> = ({ session, onRestartInterview }) => {
  const report = session.finalFeedbackReport;

  if (!report) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-slate-400">Final report is being generated...</p>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 py-6 max-w-5xl mx-auto print:text-black print:bg-white">
      
      {/* Printable Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-mono font-bold uppercase tracking-wider mb-1">
            <Award className="w-4 h-4" />
            <span>Official Technical Evaluation Report</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white">
            Interview Report: {session.candidateName}
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Role: {session.candidateRole} • Date: {new Date(session.createdAt).toLocaleDateString()}
          </p>
        </div>

        <div className="flex items-center space-x-3 print:hidden">
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Export / Print Report</span>
          </button>

          <button
            onClick={onRestartInterview}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-2 shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>New Interview</span>
          </button>
        </div>
      </div>

      {/* Top Score Banner & Executive Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Overall Score Badge */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 p-6 rounded-3xl flex flex-col items-center justify-center text-center space-y-3 shadow-xl">
          <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Overall Performance Score</span>
          <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-400">
            {report.overallScore} <span className="text-xl text-slate-500 font-normal">/ 100</span>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold font-mono border ${
            report.overallScore >= 85
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
              : report.overallScore >= 70
              ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
              : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
          }`}>
            {report.readinessLevel}
          </div>
        </div>

        {/* Executive Summary */}
        <div className="md:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-3 shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            <span>Executive Performance Summary</span>
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-2xl border border-slate-800/80">
            {report.summary}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1 font-mono">
            <span>• Questions Asked: <strong>{report.totalQuestionsAsked}</strong></span>
            <span>• Days Covered: <strong>{report.coveredDaysList.length} Days</strong> ({report.coveredDaysList.join(', ')})</span>
          </div>
        </div>
      </div>

      {/* 5-Category Technical Competency Scores */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
          <BarChart3 className="w-4 h-4 text-indigo-400" />
          <span>Technical Competency Breakdown</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400">Technical Understanding</div>
            <div className="text-2xl font-bold text-indigo-400">{report.categoryScores.technicalUnderstanding}%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-full" style={{ width: `${report.categoryScores.technicalUnderstanding}%` }} />
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400">Problem Solving</div>
            <div className="text-2xl font-bold text-purple-400">{report.categoryScores.problemSolving}%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-purple-500 h-full" style={{ width: `${report.categoryScores.problemSolving}%` }} />
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400">Architecture Design</div>
            <div className="text-2xl font-bold text-cyan-400">{report.categoryScores.architectureUnderstanding}%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-cyan-500 h-full" style={{ width: `${report.categoryScores.architectureUnderstanding}%` }} />
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400">Practical Application</div>
            <div className="text-2xl font-bold text-emerald-400">{report.categoryScores.practicalApplication}%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full" style={{ width: `${report.categoryScores.practicalApplication}%` }} />
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400">Communication</div>
            <div className="text-2xl font-bold text-amber-400">{report.categoryScores.communication}%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-amber-500 h-full" style={{ width: `${report.categoryScores.communication}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Strengths & Actionable Recommendations Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Identified Strengths */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Key Demonstrated Strengths</span>
          </h3>
          <ul className="space-y-2.5">
            {report.strengths.map((str, idx) => (
              <li key={idx} className="flex items-start space-x-2.5 text-xs text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses & Actionable Recommendations */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Weaknesses & Actionable Recommendations</span>
          </h3>
          <div className="space-y-3">
            {report.weaknessesAndGaps.map((item, idx) => (
              <div key={idx} className="bg-slate-950 p-3.5 rounded-xl border border-amber-800/40 space-y-1.5 text-xs">
                <div className="font-bold text-amber-200 flex items-center justify-between">
                  <span>Knowledge Gap: {item.weakness}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">Day {item.relevantDay}</span>
                </div>
                <p className="text-slate-300 italic">
                  <strong className="text-slate-400 font-semibold uppercase text-[10px]">Actionable Suggestion:</strong> {item.recommendation}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 7-Day Personalized Revision Roadmap */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span>Recommended 7-Day Targeted Revision Roadmap</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {report.recommendedRoadmap.map((step, idx) => (
            <div key={idx} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
              <div className="text-xs font-mono font-bold text-indigo-400">{step.day}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{step.action}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Question-by-Question Transcript Review */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
          <BookOpen className="w-4 h-4 text-indigo-400" />
          <span>Question-by-Question Interview Evaluation Breakdown</span>
        </h3>

        <div className="space-y-4">
          {session.questionsHistory.map((q, idx) => (
            <div key={idx} className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono font-bold text-indigo-400">Q#{q.questionNumber}</span>
                  <span className="text-xs text-slate-200 font-semibold">Day {q.dayCovered}: {q.topic}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">{q.questionType}</span>
                </div>
                {q.evaluation && (
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Score: {q.evaluation.score} / 100
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-200 font-medium">"{q.questionText}"</p>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800/60 text-xs text-slate-300 space-y-1">
                <div className="font-semibold text-slate-400 uppercase text-[10px]">Candidate Answer:</div>
                <p className="italic">"{q.candidateAnswer}"</p>
              </div>

              {q.evaluation && (
                <div className="text-xs text-slate-400 bg-indigo-950/20 p-3 rounded-xl border border-indigo-900/40 space-y-1">
                  <div><strong>Evaluation Method:</strong> {q.evaluation.evaluationMethod}</div>
                  <div><strong>Feedback:</strong> {q.evaluation.feedbackSummary}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
