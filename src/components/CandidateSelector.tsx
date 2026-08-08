import React, { useEffect, useState } from 'react';
import { UserCheck, Sparkles, CheckCircle2, AlertTriangle, Play, ChevronRight, Award, Zap, Brain, BookOpen } from 'lucide-react';
import { CandidateProfile } from '../types.js';
import { fetchCandidates } from '../services/api.js';

interface CandidateSelectorProps {
  onSelectCandidate: (candidateId: string) => void;
  isLoadingSession?: boolean;
}

export const CandidateSelector: React.FC<CandidateSelectorProps> = ({ onSelectCandidate, isLoadingSession }) => {
  const [candidates, setCandidates] = useState<CandidateProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCandidates()
      .then((data) => {
        setCandidates(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load candidates');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin mx-auto" />
        <p className="text-slate-400 font-mono text-sm">Loading synthetic candidate profiles from database...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-950/40 border border-rose-800/80 rounded-2xl text-rose-200 space-y-3">
        <p className="font-bold">Error Loading Candidates</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-mono font-bold uppercase tracking-wider mb-1">
            <UserCheck className="w-4 h-4" />
            <span>Select Candidate Profile</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Candidate Profiles</h2>
          <p className="text-slate-400 text-sm">
            Select a candidate profile with specific experience levels, target roles, technical skills, and learning domains to initiate an interview.
          </p>
        </div>
      </div>

      {/* Candidate Profile Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {candidates.map((cand) => (
          <div
            key={cand.id}
            className="group relative bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-6 transition-all duration-200 flex flex-col justify-between space-y-6 shadow-xl hover:shadow-indigo-500/10"
          >
            <div className="space-y-4">
              
              {/* Header Info */}
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-4">
                  <img
                    src={cand.avatar}
                    alt={cand.name}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/30 group-hover:ring-indigo-500 transition-all"
                  />
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors">
                      {cand.name}
                    </h3>
                    <p className="text-sm font-medium text-slate-300">{cand.target_role}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-mono font-medium ${
                        cand.experience_level === 'Advanced'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : cand.experience_level === 'Intermediate'
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {cand.experience_level}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">• {cand.cohort_progress}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/60">
                {cand.bio}
              </p>

              {/* Learning Signals */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
                  <Brain className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Strong Learning Domains</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cand.learning_signals.strong_domains.map((dom, i) => (
                    <span
                      key={i}
                      className="text-xs px-2.5 py-1 rounded-lg bg-emerald-950/50 text-emerald-300 border border-emerald-800/60 flex items-center space-x-1"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{dom}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Skipped Topics (Knowledge Gap Risks) */}
              {cand.skipped_topics.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center space-x-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Skipped Topics (Knowledge Gap Risks)</span>
                  </div>
                  <div className="space-y-1">
                    {cand.skipped_topics.map((s, i) => (
                      <div
                        key={i}
                        className="text-xs p-2 rounded-lg bg-amber-950/30 border border-amber-800/40 text-amber-200 flex items-center justify-between"
                      >
                        <span className="font-semibold">Day {s.day}: {s.topic}</span>
                        <span className="text-amber-400/80 italic text-[11px]">{s.reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* CTA Button */}
            <button
              onClick={() => onSelectCandidate(cand.id)}
              disabled={isLoadingSession}
              className="w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/20 group-hover:shadow-indigo-500/30 transition-all cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch Interview with {cand.name.split(' ')[0]}</span>
              <ChevronRight className="w-4 h-4" />
            </button>

          </div>
        ))}
      </div>

    </div>
  );
};
