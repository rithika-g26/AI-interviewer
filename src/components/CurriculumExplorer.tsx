import React, { useEffect, useState } from 'react';
import { BookOpen, Search, Filter, Code2, Wrench, CheckCircle } from 'lucide-react';
import { CurriculumDay } from '../types.js';
import { fetchCurriculum } from '../services/api.js';

export const CurriculumExplorer: React.FC = () => {
  const [curriculum, setCurriculum] = useState<CurriculumDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('All');

  useEffect(() => {
    fetchCurriculum()
      .then((data) => {
        setCurriculum(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load curriculum:', err);
        setLoading(false);
      });
  }, []);

  const modules = ['All', ...Array.from(new Set(curriculum.map((c) => c.module)))];

  const filtered = curriculum.filter((day) => {
    const matchesModule = selectedModule === 'All' || day.module === selectedModule;
    const matchesSearch =
      day.topic.toLowerCase().includes(search.toLowerCase()) ||
      day.module.toLowerCase().includes(search.toLowerCase()) ||
      day.learning_objectives.some((o) => o.toLowerCase().includes(search.toLowerCase())) ||
      day.tools_used.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchesModule && matchesSearch;
  });

  if (loading) {
    return (
      <div className="py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin mx-auto" />
        <p className="text-slate-400 font-mono text-sm">Loading AI Engineering Curriculum...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
        <div className="flex items-center space-x-2 text-indigo-400 text-xs font-mono font-bold uppercase tracking-wider">
          <BookOpen className="w-4 h-4" />
          <span>Curriculum Knowledge Base</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">AI Engineering Curriculum</h2>
            <p className="text-slate-400 text-sm">
              Comprehensive technical learning roadmap and topic modules evaluated during candidate interviews.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topics, tools, RAG..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Module Filter Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 pt-2 scrollbar-none">
          <Filter className="w-4 h-4 text-slate-500 shrink-0" />
          {modules.map((mod) => (
            <button
              key={mod}
              onClick={() => setSelectedModule(mod)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 transition-all cursor-pointer ${
                selectedModule === mod
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800/80'
              }`}
            >
              {mod}
            </button>
          ))}
        </div>
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((day) => (
          <div
            key={day.day}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-6 rounded-2xl flex flex-col justify-between space-y-4 shadow-lg transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-extrabold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  DAY {day.day}
                </span>
                <span className="text-xs text-slate-400 font-medium">{day.module}</span>
              </div>

              <h3 className="text-base font-bold text-white leading-snug">{day.topic}</h3>

              <div className="space-y-1.5 pt-2">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Learning Objectives:</div>
                <ul className="space-y-1 text-xs text-slate-300">
                  {day.learning_objectives.map((obj, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <CheckCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center space-x-1.5 text-xs text-slate-400">
                <Wrench className="w-3.5 h-3.5 text-indigo-400" />
                <span className="font-mono">{day.tools_used.join(', ')}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
