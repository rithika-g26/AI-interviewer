import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  getCandidates,
  getCandidateById,
  getCurriculumDays,
  getCurriculumDay,
  retrieveCandidateContext,
} from './server/rag.js';
import {
  startInterviewSession,
  submitCandidateAnswer,
  finalizeInterviewSession,
  getSession,
  getAllSessions,
} from './server/interviewEngine.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // CORS middleware for standard cross-origin compatibility
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // ==========================================
  // OFFICIAL & INTERNAL API ENDPOINTS (/api/*)
  // ==========================================

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'AI Interviewer - Autonomous Assessment Engine',
      timestamp: new Date().toISOString(),
    });
  });

  // Get all candidate profiles
  app.get('/api/candidates', (req, res) => {
    try {
      const candidates = getCandidates();
      res.json({ success: true, count: candidates.length, data: candidates });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  });

  // Get single candidate details
  app.get('/api/candidates/:id', (req, res) => {
    try {
      const candidate = getCandidateById(req.params.id);
      if (!candidate) {
        return res.status(404).json({ success: false, error: 'Candidate not found' });
      }
      const context = retrieveCandidateContext(candidate.id);
      res.json({ success: true, data: candidate, context });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  });

  // Get complete 31-day AI Cohort curriculum
  app.get('/api/curriculum', (req, res) => {
    try {
      const curriculum = getCurriculumDays();
      res.json({ success: true, total_days: curriculum.length, data: curriculum });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  });

  // Get specific curriculum day
  app.get('/api/curriculum/day/:day', (req, res) => {
    try {
      const dayNum = parseInt(req.params.day, 10);
      const day = getCurriculumDay(dayNum);
      if (!day) {
        return res.status(404).json({ success: false, error: `Curriculum day ${dayNum} not found` });
      }
      res.json({ success: true, data: day });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  });

  // Start a new interview session
  // Accepts candidate_id or candidateId
  app.post('/api/interview/start', async (req, res) => {
    try {
      const candidateId = req.body.candidate_id || req.body.candidateId;
      if (!candidateId) {
        return res.status(400).json({
          success: false,
          error: 'Missing required field "candidate_id" or "candidateId"',
        });
      }

      const minQuestions = req.body.min_questions || req.body.minQuestions || 8;
      const session = await startInterviewSession(candidateId, minQuestions);

      res.status(201).json({
        success: true,
        session_id: session.sessionId,
        session,
        question: session.currentQuestion,
        message: 'Interview session created successfully',
      });
    } catch (error) {
      console.error('Error starting interview session:', error);
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  });

  // Alias endpoint for POST /api/interview/sessions
  app.post('/api/interview/sessions', async (req, res) => {
    try {
      const candidateId = req.body.candidate_id || req.body.candidateId;
      if (!candidateId) {
        return res.status(400).json({ success: false, error: 'Missing candidate_id' });
      }
      const session = await startInterviewSession(candidateId);
      res.status(201).json({ success: true, session_id: session.sessionId, session });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  });

  // Submit candidate answer & evaluate
  // Supports endpoint paths: POST /api/interview/answer, POST /api/interview/submit-answer
  const handleAnswerSubmission = async (req: express.Request, res: express.Response) => {
    try {
      const sessionId = req.body.session_id || req.body.sessionId;
      const answer = req.body.answer || req.body.candidate_answer;

      if (!sessionId) {
        return res.status(400).json({ success: false, error: 'Missing required field "session_id"' });
      }
      if (!answer || typeof answer !== 'string' || !answer.trim()) {
        return res.status(400).json({ success: false, error: 'Answer string must be provided' });
      }

      const result = await submitCandidateAnswer(sessionId, answer);

      res.json({
        success: true,
        session_id: sessionId,
        evaluation: result.evaluation,
        next_question: result.nextQuestion,
        is_completed: result.isCompleted,
        covered_days: result.session.coveredDays,
        question_count: result.session.questionsHistory.length,
        session: result.session,
      });
    } catch (error) {
      console.error('Error processing candidate answer:', error);
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  };

  app.post('/api/interview/answer', handleAnswerSubmission);
  app.post('/api/interview/submit-answer', handleAnswerSubmission);

  // Finalize / End session early (when minimum requirements met)
  app.post('/api/interview/finalize', async (req, res) => {
    try {
      const sessionId = req.body.session_id || req.body.sessionId;
      if (!sessionId) {
        return res.status(400).json({ success: false, error: 'Missing session_id' });
      }

      const session = await finalizeInterviewSession(sessionId);
      res.json({
        success: true,
        session_id: sessionId,
        status: 'completed',
        report: session.finalFeedbackReport,
        session,
      });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  });

  // Get session status / history / feedback
  app.get('/api/interview/session/:sessionId', (req, res) => {
    try {
      const session = getSession(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ success: false, error: 'Session not found' });
      }
      res.json({ success: true, session_id: session.sessionId, session, report: session.finalFeedbackReport });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  });

  // Alias feedback endpoint: GET /api/interview/feedback/:sessionId
  app.get('/api/interview/feedback/:sessionId', (req, res) => {
    try {
      const session = getSession(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ success: false, error: 'Session not found' });
      }
      if (!session.finalFeedbackReport) {
        return res.status(400).json({
          success: false,
          error: 'Session is not yet completed. Complete at least 8 questions across 4 curriculum days first.',
          session,
        });
      }
      res.json({
        success: true,
        session_id: session.sessionId,
        candidate_name: session.candidateName,
        report: session.finalFeedbackReport,
      });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  });

  // List all active or past sessions
  app.get('/api/interview/sessions', (req, res) => {
    try {
      const sessions = getAllSessions();
      res.json({ success: true, count: sessions.length, data: sessions });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  });

  // ==========================================
  // VITE MIDDLEWARE FOR DEV & STATIC PRODUCTION
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
