import React from 'react';
import { Bot, Brain, Database, Shield, Zap, CheckCircle, ArrowRight, BookOpen, UserCheck, Cpu, Code2, Server } from 'lucide-react';
import { TabType } from './Navbar.js';

interface LandingOverviewProps {
  setActiveTab: (tab: TabType) => void;
  onSelectCandidate: (candidateId: string) => void;
}

export const LandingOverview: React.FC<LandingOverviewProps> = ({ setActiveTab, onSelectCandidate }) => {
  return (
    <div className="space-y-12 py-6">
      
      {/* Hero / Dashboard Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-8 sm:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-medium">
            <Bot className="w-4 h-4 text-indigo-400" />
            <span>AI Interviewer • Intelligent Technical Platform</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Prepare. Practice. <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">Improve.</span>
          </h1>

          <p className="text-slate-300 text-lg leading-relaxed">
            Conduct adaptive, multi-turn technical interviews for AI & Software Engineers. Evaluates candidate knowledge against an <strong className="text-white">AI Engineering Curriculum</strong>, dynamically adjusts difficulty, identifies skill gaps, and generates structured performance reports.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => setActiveTab('candidates')}
              className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-indigo-600/30 hover:scale-105 transition-all cursor-pointer"
            >
              <UserCheck className="w-5 h-5" />
              <span>Start New Interview</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('curriculum')}
              className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold transition-all cursor-pointer"
            >
              <BookOpen className="w-5 h-5 text-indigo-400" />
              <span>Explore AI Curriculum</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-indigo-500/40 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
            <Brain className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Adaptive Evaluation</h3>
          <p className="text-sm text-slate-400">
            Enforces a complete, multi-turn interview asking at least 8 dynamic, non-scripted technical questions.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-indigo-500/40 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Domain Mastery</h3>
          <p className="text-sm text-slate-400">
            Covers RAG, Vector Databases, Prompt Engineering, Agentic Systems, MCP, and Cloud AI Deployment.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-indigo-500/40 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Dynamic Difficulty</h3>
          <p className="text-sm text-slate-400">
            Escalates depth for strong answers and provides clarifying questions or foundational checks for weak answers.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-indigo-500/40 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Actionable Reports</h3>
          <p className="text-sm text-slate-400">
            Generates scorecards, competency breakdowns, strengths/weaknesses, and a 7-day personalized revision roadmap.
          </p>
        </div>
      </div>

      {/* AI Engineering Curriculum Overview */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">AI Engineering Curriculum</h2>
            <p className="text-slate-400 text-sm">Comprehensive technical topics evaluated during candidate assessment</p>
          </div>
          <button
            onClick={() => setActiveTab('curriculum')}
            className="text-indigo-400 hover:text-indigo-300 text-sm font-medium flex items-center space-x-1 cursor-pointer"
          >
            <span>View All Topics</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                D1-5
              </div>
              <h4 className="font-bold text-slate-200">RAG & Embeddings</h4>
            </div>
            <p className="text-xs text-slate-400">Dense vs sparse embeddings, semantic chunking, naive vs advanced RAG, HyDE query expansion, Cohere reranking.</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs">
                D6-10
              </div>
              <h4 className="font-bold text-slate-200">Vector Databases</h4>
            </div>
            <p className="text-xs text-slate-400">HNSW vs IVF-PQ graphs, hybrid BM25 search, Pgvector extensions, metadata filtering, QPS & recall benchmarking.</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-xs">
                D11-15
              </div>
              <h4 className="font-bold text-slate-200">Prompt Engineering</h4>
            </div>
            <p className="text-xs text-slate-400">Few-Shot in-context learning, Pydantic structured outputs, Chain-of-Thought (CoT), Promptfoo evaluation.</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                D16-20
              </div>
              <h4 className="font-bold text-slate-200">Agentic AI Systems</h4>
            </div>
            <p className="text-xs text-slate-400">ReAct loop from scratch, LangGraph supervisor agents, episodic memory, execution sandboxes, guardrails.</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                D21-25
              </div>
              <h4 className="font-bold text-slate-200">Model Context Protocol</h4>
            </div>
            <p className="text-xs text-slate-400">MCP client-host-server specification, JSON-RPC 2.0 transports, custom database tools, security governance.</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-xs">
                D26-31
              </div>
              <h4 className="font-bold text-slate-200">Deployment & Production</h4>
            </div>
            <p className="text-xs text-slate-400">Docker containerization, GCP Cloud Run, SSE streaming APIs, OpenTelemetry tracing, Ragas evaluation triad.</p>
          </div>
        </div>
      </div>

      {/* System Architecture Visualization */}
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-6">
        <h3 className="text-xl font-bold text-white flex items-center space-x-2">
          <Cpu className="w-5 h-5 text-indigo-400" />
          <span>Interview Agent System Architecture</span>
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 text-center">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-xs font-mono text-indigo-400 font-bold">STEP 1</div>
            <div className="text-sm font-semibold text-white">RAG Context Retrieval</div>
            <div className="text-xs text-slate-400">Retrieves curriculum objectives & candidate historical profile data</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-xs font-mono text-purple-400 font-bold">STEP 2</div>
            <div className="text-sm font-semibold text-white">Dynamic Questioning</div>
            <div className="text-xs text-slate-400">Gemini 3.6 Flash generates context-aware, non-scripted questions</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-xs font-mono text-cyan-400 font-bold">STEP 3</div>
            <div className="text-sm font-semibold text-white">Real-Time Evaluation</div>
            <div className="text-xs text-slate-400">Scores responses, updates state machine, and adapts difficulty</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-xs font-mono text-emerald-400 font-bold">STEP 4</div>
            <div className="text-sm font-semibold text-white">Final Feedback Report</div>
            <div className="text-xs text-slate-400">Produces category radar scores & actionable revision roadmap</div>
          </div>
        </div>
      </div>

    </div>
  );
};
