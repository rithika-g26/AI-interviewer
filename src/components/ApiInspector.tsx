import React, { useState } from 'react';
import { Terminal, Play, CheckCircle2, Copy, Check, Code, Server } from 'lucide-react';

export const ApiInspector: React.FC = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState<'candidates' | 'curriculum' | 'health' | 'start' | 'answer'>('health');
  const [method, setMethod] = useState<'GET' | 'POST'>('GET');
  const [url, setUrl] = useState('/api/health');
  const [requestBody, setRequestBody] = useState('{}');
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseData, setResponseData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSelectEndpoint = (type: 'candidates' | 'curriculum' | 'health' | 'start' | 'answer') => {
    setSelectedEndpoint(type);
    if (type === 'health') {
      setMethod('GET');
      setUrl('/api/health');
      setRequestBody('{}');
    } else if (type === 'candidates') {
      setMethod('GET');
      setUrl('/api/candidates');
      setRequestBody('{}');
    } else if (type === 'curriculum') {
      setMethod('GET');
      setUrl('/api/curriculum');
      setRequestBody('{}');
    } else if (type === 'start') {
      setMethod('POST');
      setUrl('/api/interview/start');
      setRequestBody(JSON.stringify({ candidate_id: 'cand_001', min_questions: 8 }, null, 2));
    } else if (type === 'answer') {
      setMethod('POST');
      setUrl('/api/interview/answer');
      setRequestBody(JSON.stringify({ session_id: 'sess_123', answer: 'In RAG systems, we optimize vector retrieval latency using HNSW graphs...' }, null, 2));
    }
  };

  const handleExecute = async () => {
    setLoading(true);
    setResponseData(null);
    setResponseStatus(null);

    try {
      const options: RequestInit = {
        method,
        headers: { 'Content-Type': 'application/json' },
      };
      if (method === 'POST') {
        options.body = requestBody;
      }

      const res = await fetch(url, options);
      setResponseStatus(res.status);

      const json = await res.json();
      setResponseData(JSON.stringify(json, null, 2));
    } catch (err) {
      setResponseStatus(500);
      setResponseData(JSON.stringify({ error: (err as Error).message }, null, 2));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (responseData) {
      navigator.clipboard.writeText(responseData);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6 py-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
        <div className="flex items-center space-x-2 text-indigo-400 text-xs font-mono font-bold uppercase tracking-wider">
          <Terminal className="w-4 h-4" />
          <span>Interactive REST API Test Suite</span>
        </div>
        <h2 className="text-2xl font-bold text-white">Platform API & Developer Tester</h2>
        <p className="text-slate-400 text-sm">
          Directly execute backend REST endpoints and inspect real-time JSON payloads, headers, and status codes.
        </p>
      </div>

      {/* Preset Endpoints Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => handleSelectEndpoint('health')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
            selectedEndpoint === 'health'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          GET /api/health
        </button>

        <button
          onClick={() => handleSelectEndpoint('candidates')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
            selectedEndpoint === 'candidates'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          GET /api/candidates
        </button>

        <button
          onClick={() => handleSelectEndpoint('curriculum')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
            selectedEndpoint === 'curriculum'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          GET /api/curriculum
        </button>

        <button
          onClick={() => handleSelectEndpoint('start')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
            selectedEndpoint === 'start'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          POST /api/interview/start
        </button>

        <button
          onClick={() => handleSelectEndpoint('answer')}
          className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
            selectedEndpoint === 'answer'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          POST /api/interview/answer
        </button>
      </div>

      {/* Request Console Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <span className={`px-3 py-1.5 rounded-lg text-xs font-mono font-black ${
            method === 'GET' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
          }`}>
            {method}
          </span>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 font-mono text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={handleExecute}
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{loading ? 'Executing...' : 'Send Request'}</span>
          </button>
        </div>

        {method === 'POST' && (
          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-400">Request Body (JSON):</div>
            <textarea
              rows={4}
              value={requestBody}
              onChange={(e) => setRequestBody(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs text-indigo-300 focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}
      </div>

      {/* Response Display Box */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-3">
            <span className="text-xs font-mono text-slate-400">Response Payload:</span>
            {responseStatus && (
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                responseStatus >= 200 && responseStatus < 300
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-rose-500/20 text-rose-300'
              }`}>
                HTTP {responseStatus}
              </span>
            )}
          </div>

          {responseData && (
            <button
              onClick={handleCopy}
              className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>
          )}
        </div>

        <pre className="p-4 rounded-xl bg-slate-900 border border-slate-800/80 font-mono text-xs text-emerald-400 overflow-x-auto max-h-96">
          {responseData || '// Click "Send Request" to invoke API endpoint'}
        </pre>
      </div>

    </div>
  );
};
