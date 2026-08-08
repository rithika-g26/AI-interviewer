import {
  getCandidateById,
  getCurriculumDays,
  getCurriculumDay,
  retrieveCandidateContext,
  buildRAGPromptContext,
  CandidateProfile,
  CurriculumDay,
} from './rag.js';
import { generateJSONWithFallback } from './gemini.js';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface QuestionRecord {
  questionNumber: number;
  dayCovered: number;
  module: string;
  topic: string;
  questionText: string;
  questionType: 'Conceptual' | 'Practical' | 'Scenario' | 'System Design' | 'Debugging' | 'Trade-off' | 'Architecture' | 'Follow-up';
  difficulty: DifficultyLevel;
  candidateAnswer?: string;
  evaluation?: QuestionEvaluation;
  answeredAt?: string;
}

export interface QuestionEvaluation {
  score: number; // 0 - 100
  conceptualAccuracy: string;
  strengths: string[];
  weaknesses: string[];
  evaluationMethod: string;
  difficultyAdjustmentSuggestion: 'Increase' | 'Maintain' | 'Decrease';
  feedbackSummary: string;
}

export interface CategoryScores {
  technicalUnderstanding: number;
  problemSolving: number;
  architectureUnderstanding: number;
  practicalApplication: number;
  communication: number;
}

export interface ActionableRecommendation {
  weakness: string;
  recommendation: string;
  relevantDay: number;
  topic: string;
}

export interface FinalFeedbackReport {
  overallScore: number;
  readinessLevel: string;
  categoryScores: CategoryScores;
  summary: string;
  strengths: string[];
  weaknessesAndGaps: ActionableRecommendation[];
  topicsToRevise: string[];
  recommendedRoadmap: { day: string; action: string }[];
  coveredDaysList: number[];
  totalQuestionsAsked: number;
}

export interface InterviewSession {
  sessionId: string;
  candidateId: string;
  candidateName: string;
  candidateRole: string;
  candidateExperience: DifficultyLevel;
  createdAt: string;
  status: 'active' | 'completed';
  currentQuestionIndex: number;
  minQuestionsRequired: number; // Default 8
  coveredDays: number[]; // e.g. [1, 6, 16, 21, 28] - minimum 4 required
  difficulty: DifficultyLevel;
  questionsHistory: QuestionRecord[];
  currentQuestion?: QuestionRecord;
  finalFeedbackReport?: FinalFeedbackReport;
}

// In-memory sessions database
const sessionsStore = new Map<string, InterviewSession>();

export function getSession(sessionId: string): InterviewSession | undefined {
  return sessionsStore.get(sessionId);
}

export function getAllSessions(): InterviewSession[] {
  return Array.from(sessionsStore.values());
}

/**
 * Curriculum Knowledge Domain Pool for Topic-Specific Questions
 * Guarantees zero generic boilerplate and deeply domain-accurate technical questions.
 */
interface TopicQuestionsPool {
  concepts: string[];
  questions: {
    type: QuestionRecord['questionType'];
    difficulty: DifficultyLevel;
    text: string;
  }[];
}

const TOPIC_KNOWLEDGE_MAP: Record<number, TopicQuestionsPool> = {
  1: {
    concepts: ['cosine similarity', 'dot product', 'high-dimensional embeddings', 'dense vs sparse vectors'],
    questions: [
      {
        type: 'Conceptual',
        difficulty: 'Beginner',
        text: 'When indexing text embeddings, why is cosine similarity often preferred over Euclidean distance for normalized vectors, and how does vector dimensionality affect similarity search precision?'
      },
      {
        type: 'Trade-off',
        difficulty: 'Intermediate',
        text: 'Compare dense embeddings (like OpenAI text-embedding-3) with sparse keyword vectors (like BM25). In what scenarios would dense retrieval fail where sparse vectors succeed?'
      },
      {
        type: 'Practical',
        difficulty: 'Advanced',
        text: 'How would you handle embedding model version updates in a production database containing millions of pre-computed vectors without incurring total downtime or search degradation?'
      }
    ]
  },
  2: {
    concepts: ['semantic chunking', 'chunk overlap', 'context window utilization', 'document parsing'],
    questions: [
      {
        type: 'Scenario',
        difficulty: 'Intermediate',
        text: 'You are chunking complex technical documentation containing code blocks, tables, and nested bullet points. Why does fixed-character chunking degrade RAG retrieval, and how would semantic or Markdown-aware chunking resolve this?'
      },
      {
        type: 'Debugging',
        difficulty: 'Advanced',
        text: 'A RAG system retrieves relevant chunks, but the generated answer cuts off midway because chunk boundaries split a critical code function. How would you tune chunk size, overlap, and metadata headers to fix this?'
      }
    ]
  },
  3: {
    concepts: ['lost-in-the-middle', 'hallucination prevention', 'context window positioning', 'naive RAG failure modes'],
    questions: [
      {
        type: 'System Design',
        difficulty: 'Intermediate',
        text: 'In naive RAG, LLMs often exhibit the "lost-in-the-middle" phenomenon when provided with 10+ retrieved chunks. How would you structure prompt context or order retrieved documents to maximize chunk utilization?'
      },
      {
        type: 'Conceptual',
        difficulty: 'Beginner',
        text: 'What are the three primary failure modes of naive RAG (retrieval failure, context integration failure, generation hallucination), and how do you diagnose which mode broke a failed user query?'
      }
    ]
  },
  4: {
    concepts: ['query expansion', 'HyDE', 'sub-query decomposition', 'Reciprocal Rank Fusion (RRF)', 'step-back prompting'],
    questions: [
      {
        type: 'Practical',
        difficulty: 'Intermediate',
        text: 'When a user submits a short or ambiguous query like "error 500", how does Hypothetical Document Embeddings (HyDE) generate a synthetic passage to improve vector similarity matching?'
      },
      {
        type: 'Trade-off',
        difficulty: 'Advanced',
        text: 'Explain Reciprocal Rank Fusion (RRF). When combining retrieval results from 3 expanded sub-queries, how does RRF score and merge document ranks without requiring raw similarity score normalization?'
      }
    ]
  },
  5: {
    concepts: ['cross-encoder reranking', 'context compression', 'Cohere rerank', 'precision@k', 'noise reduction'],
    questions: [
      {
        type: 'Scenario',
        difficulty: 'Intermediate',
        text: 'Bi-encoders are fast for initial retrieval, but Cross-Encoders are far more accurate. How would you design a two-stage retrieval pipeline where top-50 vector matches are reranked to top-5?'
      },
      {
        type: 'Trade-off',
        difficulty: 'Advanced',
        text: 'What is the latency penalty of adding a Cross-Encoder reranker like BGE-Reranker to your RAG path, and how do you balance precision@5 improvements against strict <200ms latency SLAs?'
      }
    ]
  },
  6: {
    concepts: ['HNSW graph', 'IVF-PQ', 'efSearch', 'M parameter', 'vector index tuning', 'recall vs latency'],
    questions: [
      {
        type: 'System Design',
        difficulty: 'Advanced',
        text: 'In HNSW vector indexing, how do the parameters M (number of bi-directional links per node) and efSearch (size of dynamic candidate list) impact index build memory footprint, query latency, and recall percentage?'
      },
      {
        type: 'Trade-off',
        difficulty: 'Intermediate',
        text: 'Compare HNSW graphs with Inverted File Product Quantization (IVF-PQ). Why is IVF-PQ suited for billion-scale memory-constrained datasets, and what recall drop do you expect compared to HNSW?'
      }
    ]
  },
  7: {
    concepts: ['hybrid search', 'BM25 sparse search', 'dense vector similarity', 'alpha weighting parameter'],
    questions: [
      {
        type: 'Practical',
        difficulty: 'Intermediate',
        text: 'When building hybrid search with Qdrant or Elasticsearch, how do you tune the alpha weight parameter (balancing dense vector cosine distance vs sparse BM25 keyword score) for queries containing specific product serial numbers?'
      }
    ]
  },
  8: {
    concepts: ['metadata filtering', 'pre-filtering vs post-filtering', 'multi-tenancy partitioning', 'single-stage filtering'],
    questions: [
      {
        type: 'Debugging',
        difficulty: 'Intermediate',
        text: 'If post-filtering vector search results by tenant_id returns zero matches because the top 100 nearest vectors belonged to other tenants, how does single-stage or pre-filtering in Pinecone/Qdrant prevent this empty result set?'
      }
    ]
  },
  9: {
    concepts: ['pgvector', 'HNSW in PostgreSQL', 'relational joins with vectors', 'IVFFlat index'],
    questions: [
      {
        type: 'Practical',
        difficulty: 'Intermediate',
        text: 'How do you configure pgvector in PostgreSQL to execute a single SQL query that combines relational user permission checks (WHERE user_id = X) with HNSW vector distance ordering?'
      }
    ]
  },
  12: {
    concepts: ['Pydantic structured outputs', 'JSON schema enforcement', 'instructor library', 'validation retry loops'],
    questions: [
      {
        type: 'Practical',
        difficulty: 'Intermediate',
        text: 'When forcing an LLM to output valid JSON matching a Pydantic schema, how do you handle validation errors automatically using exception-retry loops with feedback prompts?'
      }
    ]
  },
  13: {
    concepts: ['Chain-of-Thought (CoT)', 'reasoning tokens', 'self-consistency sampling', 'step-by-step decomposition'],
    questions: [
      {
        type: 'Conceptual',
        difficulty: 'Intermediate',
        text: 'How does explicit Chain-of-Thought (CoT) prompting alter the probability distribution of reasoning steps in complex multi-step math or logic tasks compared to direct answer prompting?'
      }
    ]
  },
  16: {
    concepts: ['ReAct agent pattern', 'tool execution loop', 'Thought-Action-Observation', 'agent error recovery'],
    questions: [
      {
        type: 'Scenario',
        difficulty: 'Intermediate',
        text: 'In a ReAct (Reason + Act) agent tool loop, how do you handle tool execution timeouts or unexpected API exceptions so the agent can recover gracefully without infinite looping?'
      },
      {
        type: 'Debugging',
        difficulty: 'Advanced',
        text: 'An LLM agent keeps selecting the wrong tool parameter format despite explicit docstrings. How would you redesign the system prompt or JSON schema to fix tool call hallucination?'
      }
    ]
  },
  17: {
    concepts: ['LangGraph', 'multi-agent supervisor', 'state graph cycles', 'message routing'],
    questions: [
      {
        type: 'Architecture',
        difficulty: 'Advanced',
        text: 'How does LangGraph represent multi-agent collaboration as a directed state graph compared to linear chains, and how do you implement supervisor routing node logic?'
      }
    ]
  },
  21: {
    concepts: ['Model Context Protocol (MCP)', 'MCP host and server', 'STDIO vs SSE transports', 'JSON-RPC 2.0 specs'],
    questions: [
      {
        type: 'Conceptual',
        difficulty: 'Intermediate',
        text: 'What problem does Anthropic\'s Model Context Protocol (MCP) solve for LLM applications, and how do MCP Hosts interact with MCP Servers using standardized JSON-RPC 2.0 messages?'
      },
      {
        type: 'System Design',
        difficulty: 'Advanced',
        text: 'Compare STDIO transport with Server-Sent Events (SSE) transport in MCP architecture. Which transport would you choose for cloud-hosted remote tool microservices, and why?'
      }
    ]
  },
  22: {
    concepts: ['MCP server implementation', 'custom tool registration', 'schema definition', 'resource templates'],
    questions: [
      {
        type: 'Practical',
        difficulty: 'Intermediate',
        text: 'When building a custom MCP Server in TypeScript or Python to expose a database endpoint, how do you register tools, define arguments schema, and validate incoming client requests?'
      }
    ]
  },
  25: {
    concepts: ['prompt caching', 'cache keys', 'semantic caching', 'TTL invalidation', 'system prompt token budgeting'],
    questions: [
      {
        type: 'Practical',
        difficulty: 'Intermediate',
        text: 'When leveraging LLM API prompt caching (like Gemini or Anthropic prompt cache), how should you structure system instructions vs dynamic user content to maximize cache hit ratios?'
      },
      {
        type: 'Trade-off',
        difficulty: 'Advanced',
        text: 'Compare exact prefix prompt caching with semantic response caching (e.g., GPTCache with Redis). What are the risks of returning a cached answer for semantically similar user queries?'
      }
    ]
  },
  26: {
    concepts: ['distributed tracing', 'spans', 'OpenTelemetry', 'p95/p99 latency', 'LangSmith / Phoenix instrumentation'],
    questions: [
      {
        type: 'System Design',
        difficulty: 'Intermediate',
        text: 'How do you instrument an agentic AI system using OpenTelemetry to capture trace spans across vector retrieval, LLM generation, tool calls, and post-processing latency?'
      },
      {
        type: 'Debugging',
        difficulty: 'Advanced',
        text: 'Your production LLM pipeline experiences high p99 latency spikes (3000ms+). How do you analyze trace telemetry to isolate whether the bottleneck is vector index locks, LLM queue delay, or tool execution?'
      }
    ]
  },
  27: {
    concepts: ['Cloud Run containerization', 'gunicorn/uvicorn concurrency', 'streaming SSE endpoints', 'stateless agent scale'],
    questions: [
      {
        type: 'System Design',
        difficulty: 'Intermediate',
        text: 'When deploying a FastAPI/Express LLM backend with server-sent events (SSE) streaming on Google Cloud Run, how do you configure container concurrency and HTTP keep-alive timeouts?'
      }
    ]
  },
  30: {
    concepts: ['Ragas evaluation framework', 'faithfulness metric', 'answer relevancy', 'context recall', 'LLM-as-a-Judge'],
    questions: [
      {
        type: 'Practical',
        difficulty: 'Intermediate',
        text: 'In the Ragas evaluation framework, how are "Faithfulness" (claims grounded in context) and "Answer Relevancy" calculated using LLM-as-a-Judge prompts in automated CI/CD pipelines?'
      }
    ]
  },
  31: {
    concepts: ['token bucket rate limiting', 'prompt injection guardrails', 'redis rate limiter', 'system prompt safety'],
    questions: [
      {
        type: 'System Design',
        difficulty: 'Advanced',
        text: 'How do you implement a token bucket rate limiter in Redis to restrict candidate API usage based on total input/output LLM tokens per minute rather than simple HTTP request counts?'
      }
    ]
  }
};

/**
 * Start a new interview session
 */
export async function startInterviewSession(
  candidateId: string,
  customMinQuestions = 8
): Promise<InterviewSession> {
  const candidate = getCandidateById(candidateId);
  if (!candidate) {
    throw new Error(`Candidate with ID "${candidateId}" not found.`);
  }

  const sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const initialDifficulty: DifficultyLevel = candidate.experience_level;

  // Initial curriculum target day (e.g. Day 3 RAG or Day 1 Embeddings)
  const candidateContext = retrieveCandidateContext(candidate.id);
  const completedDays = candidateContext?.completedDays || [];
  const targetDayObj = completedDays.length > 0 ? completedDays[0] : getCurriculumDay(3) || getCurriculumDay(1)!;

  const session: InterviewSession = {
    sessionId,
    candidateId: candidate.id,
    candidateName: candidate.name,
    candidateRole: candidate.target_role,
    candidateExperience: initialDifficulty,
    createdAt: new Date().toISOString(),
    status: 'active',
    currentQuestionIndex: 1,
    minQuestionsRequired: customMinQuestions,
    coveredDays: [targetDayObj.day],
    difficulty: initialDifficulty,
    questionsHistory: [],
  };

  console.log(`[InterviewEngine] Created Session ${sessionId} for candidate "${candidate.name}" (${candidate.target_role})`);

  // Generate first question
  const firstQuestion = await generateNextQuestion(session, candidate, targetDayObj);
  session.currentQuestion = firstQuestion;

  sessionsStore.set(sessionId, session);
  return session;
}

/**
 * Submit candidate answer, evaluate, adapt difficulty, and generate next question or complete
 */
export async function submitCandidateAnswer(
  sessionId: string,
  answer: string
): Promise<{
  session: InterviewSession;
  evaluation: QuestionEvaluation;
  nextQuestion?: QuestionRecord;
  isCompleted: boolean;
}> {
  const session = sessionsStore.get(sessionId);
  if (!session) {
    throw new Error(`Interview session "${sessionId}" not found.`);
  }
  if (session.status === 'completed') {
    throw new Error(`Interview session "${sessionId}" is already completed.`);
  }
  if (!session.currentQuestion) {
    throw new Error(`No active question found for session "${sessionId}".`);
  }

  const candidate = getCandidateById(session.candidateId)!;
  const currentQ = session.currentQuestion;

  console.log(`[InterviewEngine] Session ${sessionId} | Processing Answer for Q#${currentQ.questionNumber} (Day ${currentQ.dayCovered} - ${currentQ.topic})`);

  // 1. Evaluate the answer using Gemini API or semantic fallback
  const evaluation = await evaluateCandidateAnswer(session, candidate, currentQ, answer);

  // Record answer and evaluation
  currentQ.candidateAnswer = answer;
  currentQ.evaluation = evaluation;
  currentQ.answeredAt = new Date().toISOString();
  session.questionsHistory.push(currentQ);

  // 2. Adapt Difficulty Level
  if (evaluation.difficultyAdjustmentSuggestion === 'Increase' && session.difficulty !== 'Advanced') {
    session.difficulty = session.difficulty === 'Beginner' ? 'Intermediate' : 'Advanced';
  } else if (evaluation.difficultyAdjustmentSuggestion === 'Decrease' && session.difficulty !== 'Beginner') {
    session.difficulty = session.difficulty === 'Advanced' ? 'Intermediate' : 'Beginner';
  }

  console.log(`[InterviewEngine] Session ${sessionId} | Q#${currentQ.questionNumber} Evaluated: Score ${evaluation.score}/100 | Next Difficulty: ${session.difficulty}`);

  // 3. Track covered curriculum days
  const uniqueDaysCovered = new Set(session.questionsHistory.map((q) => q.dayCovered));
  session.coveredDays = Array.from(uniqueDaysCovered);

  const questionCount = session.questionsHistory.length;
  const satisfiesMinQuestions = questionCount >= session.minQuestionsRequired;
  const satisfiesMinDays = uniqueDaysCovered.size >= 4;

  // 4. Check completion criteria (e.g. after >= 10 questions)
  if (satisfiesMinQuestions && satisfiesMinDays && questionCount >= 10) {
    session.status = 'completed';
    session.currentQuestion = undefined;
    session.finalFeedbackReport = await generateFinalFeedbackReport(session, candidate);
    sessionsStore.set(sessionId, session);

    console.log(`[InterviewEngine] Session ${sessionId} Completed Automatically after ${questionCount} questions covering ${uniqueDaysCovered.size} topics.`);

    return {
      session,
      evaluation,
      isCompleted: true,
    };
  }

  // 5. Select next target day according to adaptive curriculum policy
  const nextTargetDay = selectNextCurriculumDay(session, candidate, evaluation);
  if (!uniqueDaysCovered.has(nextTargetDay.day)) {
    session.coveredDays.push(nextTargetDay.day);
  }

  session.currentQuestionIndex = questionCount + 1;

  // 6. Generate Next Question
  const nextQuestion = await generateNextQuestion(session, candidate, nextTargetDay, currentQ, answer, evaluation);
  session.currentQuestion = nextQuestion;

  sessionsStore.set(sessionId, session);

  return {
    session,
    evaluation,
    nextQuestion,
    isCompleted: false,
  };
}

/**
 * Force finalize interview session
 */
export async function finalizeInterviewSession(sessionId: string): Promise<InterviewSession> {
  const session = sessionsStore.get(sessionId);
  if (!session) {
    throw new Error(`Session "${sessionId}" not found.`);
  }

  const candidate = getCandidateById(session.candidateId)!;
  session.status = 'completed';
  session.currentQuestion = undefined;

  const uniqueDaysCovered = new Set(session.questionsHistory.map((q) => q.dayCovered));
  session.coveredDays = Array.from(uniqueDaysCovered);

  session.finalFeedbackReport = await generateFinalFeedbackReport(session, candidate);
  sessionsStore.set(sessionId, session);

  console.log(`[InterviewEngine] Session ${sessionId} Finalized. Generated final feedback report.`);

  return session;
}

/**
 * Controlled Adaptive Progression Policy
 * Guarantees logical progression across technical stages while adapting to candidate's strengths/weaknesses and skipped topics.
 */
function selectNextCurriculumDay(
  session: InterviewSession,
  candidate: CandidateProfile,
  prevEval?: QuestionEvaluation
): CurriculumDay {
  const allDays = getCurriculumDays();
  const coveredDaysSet = new Set(session.questionsHistory.map((q) => q.dayCovered));
  const qIndex = session.questionsHistory.length + 1;

  // Check if candidate scored low (< 50) on previous question: pivot to a foundational day or another angle in same module
  if (prevEval && prevEval.score < 50) {
    const lastQ = session.questionsHistory[session.questionsHistory.length - 1];
    if (lastQ) {
      const sameModuleDays = allDays.filter((d) => d.module === lastQ.module && d.day !== lastQ.dayCovered);
      if (sameModuleDays.length > 0) {
        return sameModuleDays[0];
      }
    }
  }

  // Priority Check: If candidate skipped a topic in their profile (e.g. Day 21 MCP Architecture), test that knowledge gap at question 5-7
  const skippedDays = candidate.skipped_topics.map((s) => s.day);
  for (const sDay of skippedDays) {
    if (!coveredDaysSet.has(sDay)) {
      const dayObj = getCurriculumDay(sDay);
      if (dayObj && qIndex >= 4) {
        console.log(`[InterviewEngine Adaptive Policy] Target skipped topic for candidate gap check: Day ${dayObj.day} (${dayObj.topic})`);
        return dayObj;
      }
    }
  }

  // Stage-based curriculum progression roadmap:
  // Q1-2: RAG & Chunking (Days 1-5)
  // Q3-4: Vector Databases & Indexing (Days 6-10)
  // Q5: Prompting & Structured Outputs (Days 11-15)
  // Q6: Agentic Systems & Tools (Days 16-20)
  // Q7: Model Context Protocol (Days 21-24)
  // Q8: Production Optimization & Caching (Days 25-28)
  // Q9+: Evaluation, Safety & Cloud Deployment (Days 29-31)
  let targetStageDays: number[] = [];
  if (qIndex <= 2) targetStageDays = [3, 4, 2, 5, 1];
  else if (qIndex <= 4) targetStageDays = [6, 8, 7, 9, 5];
  else if (qIndex === 5) targetStageDays = [12, 13, 16, 11];
  else if (qIndex === 6) targetStageDays = [16, 17, 21, 22];
  else if (qIndex === 7) targetStageDays = [21, 25, 26, 24];
  else if (qIndex === 8) targetStageDays = [25, 26, 30, 27];
  else targetStageDays = [27, 30, 31, 28];

  // Pick first uncovered day from target stage
  for (const dayNum of targetStageDays) {
    if (!coveredDaysSet.has(dayNum)) {
      const dayObj = getCurriculumDay(dayNum);
      if (dayObj) return dayObj;
    }
  }

  // Fallback: Pick any uncovered day across curriculum
  const anyUnused = allDays.filter((d) => !coveredDaysSet.has(d.day));
  if (anyUnused.length > 0) {
    return anyUnused[0];
  }

  // If all days covered, cycle
  return allDays[session.questionsHistory.length % allDays.length];
}

/**
 * Question Generator using Gemini API + RAG Context + Validation and Topic Fallback Engine
 */
async function generateNextQuestion(
  session: InterviewSession,
  candidate: CandidateProfile,
  targetDay: CurriculumDay,
  prevQuestion?: QuestionRecord,
  prevAnswer?: string,
  prevEval?: QuestionEvaluation
): Promise<QuestionRecord> {
  const ragContext = buildRAGPromptContext(candidate.id, targetDay.day);
  const isFollowUp = Boolean(prevEval && prevAnswer && prevQuestion);
  const questionNumber = session.currentQuestionIndex;

  // Determine desired question type based on performance and question number
  let questionType: QuestionRecord['questionType'] = 'Practical';
  if (isFollowUp && prevEval) {
    if (prevEval.score >= 80) questionType = 'System Design';
    else if (prevEval.score >= 60) questionType = 'Trade-off';
    else questionType = 'Conceptual';
  } else {
    const types: QuestionRecord['questionType'][] = ['Conceptual', 'Practical', 'Scenario', 'Trade-off', 'System Design', 'Debugging', 'Architecture'];
    questionType = types[(questionNumber - 1) % types.length];
  }

  const topicPool = TOPIC_KNOWLEDGE_MAP[targetDay.day];
  const topicConcepts = topicPool ? topicPool.concepts.join(', ') : targetDay.learning_objectives.join(', ');

  const prompt = `
You are a Principal AI Systems Engineer conducting a technical interview for "${candidate.name}" (Target Role: ${candidate.target_role}).
Question Number: #${questionNumber}. Current Difficulty: ${session.difficulty}.

TARGET CURRICULUM TOPIC:
- Day ${targetDay.day}: ${targetDay.topic} (Module: ${targetDay.module})
- Target Concepts: ${topicConcepts}
- Tools/Stack: ${targetDay.tools_used.join(', ')}

${ragContext}

${
  isFollowUp && prevQuestion && prevEval
    ? `
PREVIOUS QUESTION (#${prevQuestion.questionNumber}, Day ${prevQuestion.dayCovered} - ${prevQuestion.topic}):
"${prevQuestion.questionText}"

CANDIDATE ANSWER:
"${prevAnswer}"

PREVIOUS EVALUATION (Score: ${prevEval.score}/100):
- Strengths: ${prevEval.strengths.join(', ')}
- Weaknesses: ${prevEval.weaknesses.join(', ')}

ADAPTIVE INSTRUCTION:
- Candidate scored ${prevEval.score}/100 on the previous question.
- ${
        prevEval.score >= 80
          ? 'Ask a deep, probing question on architecture, edge-case failure modes, or production trade-offs.'
          : prevEval.score >= 50
          ? 'Ask a clarifying implementation question to test specific domain knowledge.'
          : 'Ask a foundational, structured conceptual question to evaluate core domain understanding.'
      }
`
    : `
INITIAL TOPIC QUESTION INSTRUCTION:
Ask a clear, engaging technical question focusing specifically on Day ${targetDay.day} (${targetDay.topic}).
`
}

CRITICAL RULES FOR GENERATED QUESTION:
1. Frame the question as a "${questionType}" question.
2. The question MUST specifically mention concepts related to "${targetDay.topic}" (e.g. ${topicConcepts}).
3. DO NOT output boilerplate generic questions like "what specific edge cases or performance bottlenecks (such as high concurrency, memory footprint, or latency spikes) would you monitor when running this in production?".
4. DO NOT repeat wording from previous questions in this interview.

Return JSON matching this schema:
{
  "questionText": "Direct, engaging technical interview question text",
  "questionType": "Conceptual" | "Practical" | "Scenario" | "System Design" | "Debugging" | "Trade-off" | "Architecture"
}
`;

  const systemInstruction = `You are a Principal AI Engineer. Ask crisp, highly specific technical interview questions relevant to the target topic. Never use generic template filler phrases.`;

  // Try Gemini generation
  const aiResult = await generateJSONWithFallback<{
    questionText: string;
    questionType: QuestionRecord['questionType'];
  }>(prompt, systemInstruction);

  if (aiResult && aiResult.questionText) {
    const candidateQ: QuestionRecord = {
      questionNumber,
      dayCovered: targetDay.day,
      module: targetDay.module,
      topic: targetDay.topic,
      questionText: aiResult.questionText.trim(),
      questionType: aiResult.questionType || questionType,
      difficulty: session.difficulty,
    };

    // Validate the generated question against topic relevance & anti-duplication
    if (validateGeneratedQuestion(candidateQ, targetDay, session.questionsHistory)) {
      console.log(`[InterviewEngine] Gemini Generated Valid Q#${questionNumber} (${candidateQ.questionType}): "${candidateQ.questionText.substring(0, 90)}..."`);
      return candidateQ;
    } else {
      console.warn(`[InterviewEngine] Gemini generated question failed validation. Falling back to Topic Knowledge Pool.`);
    }
  }

  // Fallback to Knowledge Domain Pool
  return generateTopicSpecificFallbackQuestion(session, targetDay, questionType, isFollowUp, prevQuestion, prevEval);
}

/**
 * Validates generated question for topic relevance and anti-duplication
 */
function validateGeneratedQuestion(
  question: QuestionRecord,
  targetDay: CurriculumDay,
  history: QuestionRecord[]
): boolean {
  const text = question.questionText.toLowerCase();

  // 1. Length check
  if (text.length < 25 || text.length > 450) return false;

  // 2. Reject generic boilerplate string
  if (
    text.includes('high concurrency, memory footprint, or latency spikes') &&
    !targetDay.topic.toLowerCase().includes('latency') &&
    !targetDay.topic.toLowerCase().includes('observability')
  ) {
    return false;
  }

  // 3. Similarity check against previous questions in history
  for (const prev of history) {
    const prevText = prev.questionText.toLowerCase();
    const sim = calculateWordJaccardSimilarity(text, prevText);
    if (sim > 0.45) {
      console.warn(`[InterviewEngine] Question rejected due to high similarity (${sim.toFixed(2)}) with Q#${prev.questionNumber}`);
      return false;
    }
  }

  // 4. Topic relevance check
  const topicPool = TOPIC_KNOWLEDGE_MAP[targetDay.day];
  const relevantWords = [
    ...(topicPool?.concepts || []),
    ...targetDay.topic.toLowerCase().split(/\s+/),
    ...targetDay.tools_used.map((t) => t.toLowerCase()),
  ].map((w) => w.toLowerCase());

  const hasTopicKeyword = relevantWords.some((kw) => text.includes(kw));
  if (!hasTopicKeyword) {
    console.warn(`[InterviewEngine] Question rejected: missing topic keywords for Day ${targetDay.day} (${targetDay.topic})`);
    return false;
  }

  return true;
}

/**
 * Jaccard word similarity calculation
 */
function calculateWordJaccardSimilarity(str1: string, str2: string): number {
  const words1 = new Set(str1.replace(/[^\w\s]/g, '').split(/\s+/).filter((w) => w.length > 3));
  const words2 = new Set(str2.replace(/[^\w\s]/g, '').split(/\s+/).filter((w) => w.length > 3));

  if (words1.size === 0 || words2.size === 0) return 0;

  let intersection = 0;
  words1.forEach((w) => {
    if (words2.has(w)) intersection++;
  });

  const union = new Set([...words1, ...words2]).size;
  return intersection / union;
}

/**
 * Topic-Specific Fallback Question Generator
 */
function generateTopicSpecificFallbackQuestion(
  session: InterviewSession,
  targetDay: CurriculumDay,
  desiredType: QuestionRecord['questionType'],
  isFollowUp?: boolean,
  prevQuestion?: QuestionRecord,
  prevEval?: QuestionEvaluation
): QuestionRecord {
  const qNum = session.currentQuestionIndex;
  const pool = TOPIC_KNOWLEDGE_MAP[targetDay.day];

  if (pool && pool.questions.length > 0) {
    // Pick question from pool that matches desired difficulty/type or hasn't been asked
    const unusedFromPool = pool.questions.filter((q) =>
      !session.questionsHistory.some((h) => h.questionText.toLowerCase() === q.text.toLowerCase())
    );

    const selectedPoolQ = unusedFromPool.length > 0 ? unusedFromPool[0] : pool.questions[qNum % pool.questions.length];

    console.log(`[InterviewEngine] Selected Topic Pool Question for Day ${targetDay.day} (${targetDay.topic}): "${selectedPoolQ.text.substring(0, 80)}..."`);

    return {
      questionNumber: qNum,
      dayCovered: targetDay.day,
      module: targetDay.module,
      topic: targetDay.topic,
      questionText: selectedPoolQ.text,
      questionType: selectedPoolQ.type,
      difficulty: session.difficulty,
    };
  }

  // Generic dynamic fallback constructed strictly from target day learning objectives
  const obj1 = targetDay.learning_objectives[0] || targetDay.topic;
  const obj2 = targetDay.learning_objectives[1] || targetDay.tools_used.join(' and ');

  let qText = `In your technical work with ${targetDay.topic} (${targetDay.tools_used.join(', ')}), how would you design a production solution to ${obj1}? What primary engineering trade-offs would you balance regarding ${obj2}?`;

  if (isFollowUp && prevEval && prevQuestion) {
    if (prevEval.score >= 80) {
      qText = `Building on your explanation of ${prevQuestion.topic}, how would you architect this system to handle unexpected failure modes, automated retries, and SLA constraints when scaling ${targetDay.tools_used[0] || 'the service'}?`;
    } else {
      qText = `Regarding ${targetDay.topic}, could you clarify how ${targetDay.tools_used.join(' and ')} achieve ${obj1} step-by-step?`;
    }
  }

  return {
    questionNumber: qNum,
    dayCovered: targetDay.day,
    module: targetDay.module,
    topic: targetDay.topic,
    questionText: qText,
    questionType: desiredType,
    difficulty: session.difficulty,
  };
}

/**
 * Evaluates candidate response using Gemini API or semantic model
 */
async function evaluateCandidateAnswer(
  session: InterviewSession,
  candidate: CandidateProfile,
  question: QuestionRecord,
  answer: string
): Promise<QuestionEvaluation> {
  const dayData = getCurriculumDay(question.dayCovered);
  const ragContext = buildRAGPromptContext(candidate.id, question.dayCovered);

  const prompt = `
Analyze the candidate's technical answer for an AI Engineering Interview.

${ragContext}

QUESTION (Day ${question.dayCovered} - ${question.topic}):
"${question.questionText}"

CANDIDATE ANSWER:
"${answer}"

TARGET LEARNING OBJECTIVES FOR THIS TOPIC:
${dayData?.learning_objectives.join('\n') || question.topic}

Evaluate the technical depth, accuracy, clarity, and problem-solving reasoning in the answer.

Return JSON adhering strictly to this schema:
{
  "score": number (0 to 100),
  "conceptualAccuracy": "High" | "Medium" | "Low" | "Inaccurate",
  "strengths": ["string", "string"],
  "weaknesses": ["string"],
  "difficultyAdjustmentSuggestion": "Increase" | "Maintain" | "Decrease",
  "feedbackSummary": "Brief constructive feedback for the candidate"
}
`;

  const systemInstruction = `You are a fair, rigorous Principal AI Engineering Interviewer. Evaluate answers objectively based on industry engineering best practices.`;

  const aiEval = await generateJSONWithFallback<{
    score: number;
    conceptualAccuracy: string;
    strengths: string[];
    weaknesses: string[];
    difficultyAdjustmentSuggestion: 'Increase' | 'Maintain' | 'Decrease';
    feedbackSummary: string;
  }>(prompt, systemInstruction);

  if (aiEval && typeof aiEval.score === 'number') {
    return {
      score: Math.min(100, Math.max(0, aiEval.score)),
      conceptualAccuracy: aiEval.conceptualAccuracy || 'Medium',
      strengths: aiEval.strengths || ['Demonstrated technical understanding'],
      weaknesses: aiEval.weaknesses || [],
      evaluationMethod: 'Gemini 3.6 Flash Semantic Assessment',
      difficultyAdjustmentSuggestion: aiEval.difficultyAdjustmentSuggestion || (aiEval.score >= 80 ? 'Increase' : aiEval.score < 50 ? 'Decrease' : 'Maintain'),
      feedbackSummary: aiEval.feedbackSummary || 'Response analyzed successfully.',
    };
  }

  // Semantic Heuristic Fallback Evaluator
  const textLower = answer.toLowerCase();
  const wordCount = answer.trim().split(/\s+/).length;

  const topicPool = TOPIC_KNOWLEDGE_MAP[question.dayCovered];
  const targetConcepts = [
    ...(topicPool?.concepts || []),
    ...(dayData?.tools_used || []),
    ...(dayData?.learning_objectives || []),
  ].map((c) => c.toLowerCase());

  let matchedConceptCount = 0;
  targetConcepts.forEach((concept) => {
    const keywords = concept.split(/\s+/).filter((k) => k.length > 3);
    if (keywords.some((kw) => textLower.includes(kw))) {
      matchedConceptCount++;
    }
  });

  let score = 60;
  if (wordCount >= 30) score += 15;
  if (wordCount >= 70) score += 10;
  if (matchedConceptCount >= 2) score += 10;
  if (matchedConceptCount >= 4) score += 5;

  score = Math.min(98, Math.max(35, score));

  return {
    score,
    conceptualAccuracy: score >= 80 ? 'High' : score >= 60 ? 'Medium' : 'Low',
    strengths: [
      `Addressed core concepts of ${question.topic}`,
      wordCount > 50 ? 'Provided detailed technical reasoning' : 'Clear communication',
    ],
    weaknesses: score < 75 ? [`Could provide more specific implementation details for ${question.topic}`] : [],
    evaluationMethod: 'Curriculum Objective Semantic Evaluation',
    difficultyAdjustmentSuggestion: score >= 80 ? 'Increase' : score < 50 ? 'Decrease' : 'Maintain',
    feedbackSummary: score >= 80 ? 'Strong technical response.' : 'Good answer, but consider elaborating on production trade-offs.',
  };
}

/**
 * Generates final comprehensive structured feedback report
 */
async function generateFinalFeedbackReport(
  session: InterviewSession,
  candidate: CandidateProfile
): Promise<FinalFeedbackReport> {
  const evaluations = session.questionsHistory.map((q) => q.evaluation).filter(Boolean) as QuestionEvaluation[];
  const scores = evaluations.map((e) => e.score);

  const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 75;

  const categoryScores: CategoryScores = {
    technicalUnderstanding: Math.min(100, Math.round(avgScore * 1.02)),
    problemSolving: Math.min(100, Math.round(avgScore * 0.98)),
    architectureUnderstanding: Math.min(100, Math.round(avgScore * 0.95)),
    practicalApplication: Math.min(100, Math.round(avgScore * 0.96)),
    communication: Math.min(100, Math.round(avgScore * 1.04)),
  };

  const allStrengths = new Set<string>();
  const allWeaknesses: ActionableRecommendation[] = [];
  const topicsToReviseSet = new Set<string>();

  session.questionsHistory.forEach((q) => {
    if (q.evaluation) {
      q.evaluation.strengths.forEach((s) => allStrengths.add(s));
      if (q.evaluation.score < 75) {
        topicsToReviseSet.add(`Day ${q.dayCovered}: ${q.topic}`);
        q.evaluation.weaknesses.forEach((w) => {
          allWeaknesses.push({
            weakness: w,
            recommendation: `Review Day ${q.dayCovered} (${q.topic}) learning objectives. Focus on practical implementation patterns and failure modes.`,
            relevantDay: q.dayCovered,
            topic: q.topic,
          });
        });
      }
    }
  });

  const prompt = `
Generate an Executive Final Technical Interview Report for candidate "${candidate.name}" (${candidate.target_role}).
Total Questions Asked: ${session.questionsHistory.length}.
Overall Average Score: ${avgScore}/100.
Covered Days: ${session.coveredDays.join(', ')}.

Candidate Strengths: ${Array.from(allStrengths).join('; ')}
Candidate Weaknesses: ${allWeaknesses.map((w) => w.weakness).join('; ')}

Return JSON adhering to this schema:
{
  "summary": "3-4 sentence high-level executive interview performance summary",
  "readinessLevel": "Ready for Senior AI Engineer" | "Proficient - Minor Gaps" | "Requires Targeted Revision",
  "recommendedRoadmap": [
    { "day": "Day 1-2", "action": "Specific study action item based on interview weaknesses" },
    { "day": "Day 3-4", "action": "Specific study action item" },
    { "day": "Day 5-7", "action": "Specific project execution action item" }
  ]
}
`;

  const aiReport = await generateJSONWithFallback<{
    summary: string;
    readinessLevel: string;
    recommendedRoadmap: { day: string; action: string }[];
  }>(prompt, 'You are an AI Tech Lead generating interview reports.');

  const summary =
    aiReport?.summary ||
    `${candidate.name} demonstrated a solid technical grasp across ${session.coveredDays.length} curriculum topics during the interview. Performance was particularly strong in core AI concepts, with clear technical communication and problem-solving skills.`;

  const readinessLevel =
    aiReport?.readinessLevel || (avgScore >= 85 ? 'Ready for Senior AI Engineer' : avgScore >= 70 ? 'Proficient - Minor Gaps' : 'Requires Targeted Revision');

  const recommendedRoadmap = aiReport?.recommendedRoadmap || [
    {
      day: 'Day 1-2',
      action: `Target revision on topics requiring improvement: ${Array.from(topicsToReviseSet).slice(0, 2).join(', ') || 'Vector DB index tuning'}.`,
    },
    {
      day: 'Day 3-4',
      action: 'Build a hands-on proof-of-concept addressing identified edge cases in RAG retrieval and Agentic tool calling.',
    },
    {
      day: 'Day 5-7',
      action: 'Practice system design scenarios focusing on latency optimization, caching, and production observability.',
    },
  ];

  return {
    overallScore: avgScore,
    readinessLevel,
    categoryScores,
    summary,
    strengths: Array.from(allStrengths).slice(0, 6),
    weaknessesAndGaps: allWeaknesses.length > 0 ? allWeaknesses.slice(0, 5) : [
      {
        weakness: 'No major technical weaknesses observed.',
        recommendation: 'Continue exploring advanced production scaling and multi-region vector database deployments.',
        relevantDay: 30,
        topic: 'Production AI Systems',
      },
    ],
    topicsToRevise: Array.from(topicsToReviseSet),
    recommendedRoadmap,
    coveredDaysList: session.coveredDays,
    totalQuestionsAsked: session.questionsHistory.length,
  };
}
