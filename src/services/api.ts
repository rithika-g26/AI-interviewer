import { CandidateProfile, CurriculumDay, InterviewSession, QuestionEvaluation, FinalFeedbackReport } from '../types.js';

const API_BASE = '/api';

export async function fetchCandidates(): Promise<CandidateProfile[]> {
  try {
    const res = await fetch(`${API_BASE}/candidates`);
    const json = await res.json();
    if (json.success) return json.data;
    throw new Error(json.error || 'Failed to fetch candidates');
  } catch (err) {
    console.error('API Error in fetchCandidates:', err);
    throw err;
  }
}

export async function fetchCandidateById(id: string): Promise<CandidateProfile> {
  try {
    const res = await fetch(`${API_BASE}/candidates/${id}`);
    const json = await res.json();
    if (json.success) return json.data;
    throw new Error(json.error || 'Failed to fetch candidate');
  } catch (err) {
    console.error('API Error in fetchCandidateById:', err);
    throw err;
  }
}

export async function fetchCurriculum(): Promise<CurriculumDay[]> {
  try {
    const res = await fetch(`${API_BASE}/curriculum`);
    const json = await res.json();
    if (json.success) return json.data;
    throw new Error(json.error || 'Failed to fetch curriculum');
  } catch (err) {
    console.error('API Error in fetchCurriculum:', err);
    throw err;
  }
}

export async function startInterview(candidateId: string, minQuestions = 8): Promise<{
  sessionId: string;
  session: InterviewSession;
}> {
  try {
    const res = await fetch(`${API_BASE}/interview/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidate_id: candidateId, min_questions: minQuestions }),
    });
    const json = await res.json();
    if (json.success) {
      return { sessionId: json.session_id, session: json.session };
    }
    throw new Error(json.error || 'Failed to start interview');
  } catch (err) {
    console.error('API Error in startInterview:', err);
    throw err;
  }
}

export async function submitAnswer(sessionId: string, answer: string): Promise<{
  evaluation: QuestionEvaluation;
  session: InterviewSession;
  isCompleted: boolean;
}> {
  try {
    const res = await fetch(`${API_BASE}/interview/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, answer }),
    });
    const json = await res.json();
    if (json.success) {
      return {
        evaluation: json.evaluation,
        session: json.session,
        isCompleted: json.is_completed,
      };
    }
    throw new Error(json.error || 'Failed to submit answer');
  } catch (err) {
    console.error('API Error in submitAnswer:', err);
    throw err;
  }
}

export async function finalizeInterview(sessionId: string): Promise<InterviewSession> {
  try {
    const res = await fetch(`${API_BASE}/interview/finalize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId }),
    });
    const json = await res.json();
    if (json.success) return json.session;
    throw new Error(json.error || 'Failed to finalize interview');
  } catch (err) {
    console.error('API Error in finalizeInterview:', err);
    throw err;
  }
}

export async function fetchInterviewSession(sessionId: string): Promise<InterviewSession> {
  try {
    const res = await fetch(`${API_BASE}/interview/session/${sessionId}`);
    const json = await res.json();
    if (json.success) return json.session;
    throw new Error(json.error || 'Failed to fetch interview session');
  } catch (err) {
    console.error('API Error in fetchInterviewSession:', err);
    throw err;
  }
}
