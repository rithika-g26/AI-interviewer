export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface SkippedTopic {
  day: number;
  topic: string;
  reason: string;
}

export interface MissionAttempt {
  mission: string;
  status: string;
  notes: string;
}

export interface LearningSignals {
  strong_domains: string[];
  weak_domains: string[];
  learning_velocity: string;
  code_preference: string;
}

export interface CandidateProfile {
  id: string;
  name: string;
  avatar: string;
  target_role: string;
  experience_level: DifficultyLevel;
  cohort_progress: string;
  completed_missions: number[];
  skipped_topics: SkippedTopic[];
  attempts: MissionAttempt[];
  learning_signals: LearningSignals;
  bio: string;
}

export interface CurriculumDay {
  day: number;
  module: string;
  topic: string;
  learning_objectives: string[];
  tools_used: string[];
}

export interface QuestionEvaluation {
  score: number;
  conceptualAccuracy: string;
  strengths: string[];
  weaknesses: string[];
  evaluationMethod: string;
  difficultyAdjustmentSuggestion: 'Increase' | 'Maintain' | 'Decrease';
  feedbackSummary: string;
}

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
  minQuestionsRequired: number;
  coveredDays: number[];
  difficulty: DifficultyLevel;
  questionsHistory: QuestionRecord[];
  currentQuestion?: QuestionRecord;
  finalFeedbackReport?: FinalFeedbackReport;
}
