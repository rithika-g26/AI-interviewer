import fs from 'fs';
import path from 'path';

export interface CurriculumDay {
  day: number;
  module: string;
  topic: string;
  learning_objectives: string[];
  tools_used: string[];
}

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
  experience_level: 'Beginner' | 'Intermediate' | 'Advanced';
  cohort_progress: string;
  completed_missions: number[];
  skipped_topics: SkippedTopic[];
  attempts: MissionAttempt[];
  learning_signals: LearningSignals;
  bio: string;
}

let curriculumData: CurriculumDay[] = [];
let candidateData: CandidateProfile[] = [];

function loadData() {
  try {
    const currPath = path.join(process.cwd(), 'data', 'curriculum.json');
    if (fs.existsSync(currPath)) {
      curriculumData = JSON.parse(fs.readFileSync(currPath, 'utf-8'));
    }

    const candPath = path.join(process.cwd(), 'data', 'candidates.json');
    if (fs.existsSync(candPath)) {
      candidateData = JSON.parse(fs.readFileSync(candPath, 'utf-8'));
    }
  } catch (err) {
    console.error('Failed to load synthetic data in RAG service:', err);
  }
}

// Initial load
loadData();

export function getCurriculumDays(): CurriculumDay[] {
  if (curriculumData.length === 0) loadData();
  return curriculumData;
}

export function getCurriculumDay(dayNumber: number): CurriculumDay | undefined {
  if (curriculumData.length === 0) loadData();
  return curriculumData.find((d) => d.day === dayNumber);
}

export function getCandidates(): CandidateProfile[] {
  if (candidateData.length === 0) loadData();
  return candidateData;
}

export function getCandidateById(candidateId: string): CandidateProfile | undefined {
  if (candidateData.length === 0) loadData();
  return candidateData.find((c) => c.id === candidateId || c.name.toLowerCase() === candidateId.toLowerCase());
}

export function retrieveRelevantCurriculum(queryOrTopic: string, limit = 4): CurriculumDay[] {
  const days = getCurriculumDays();
  if (!queryOrTopic) return days.slice(0, limit);

  const queryLower = queryOrTopic.toLowerCase();
  
  // Score days based on topic match, module match, learning objectives, tools
  const scored = days.map((day) => {
    let score = 0;
    if (day.topic.toLowerCase().includes(queryLower)) score += 10;
    if (day.module.toLowerCase().includes(queryLower)) score += 5;
    day.learning_objectives.forEach((obj) => {
      if (obj.toLowerCase().includes(queryLower)) score += 3;
    });
    day.tools_used.forEach((tool) => {
      if (tool.toLowerCase().includes(queryLower)) score += 2;
    });
    return { day, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.day);
}

export function retrieveCandidateContext(candidateId: string) {
  const candidate = getCandidateById(candidateId);
  if (!candidate) return null;

  const curriculum = getCurriculumDays();
  const completedDays = curriculum.filter((d) => candidate.completed_missions.includes(d.day));

  return {
    profile: candidate,
    completedDays,
    totalCompleted: candidate.completed_missions.length,
    skippedTopics: candidate.skipped_topics,
    learningSignals: candidate.learning_signals,
    attempts: candidate.attempts,
  };
}

export function buildRAGPromptContext(candidateId: string, currentDay?: number): string {
  const candidateContext = retrieveCandidateContext(candidateId);
  if (!candidateContext) return 'No candidate profile found.';

  const { profile, completedDays, skippedTopics, learningSignals, attempts } = candidateContext;

  let dayContext = '';
  if (currentDay) {
    const dayData = getCurriculumDay(currentDay);
    if (dayData) {
      dayContext = `
[TARGET CURRICULUM DAY OBJECTIVE]:
- Day ${dayData.day}: ${dayData.topic} (${dayData.module})
- Objectives: ${dayData.learning_objectives.join('; ')}
- Stack/Tools: ${dayData.tools_used.join(', ')}
`;
    }
  }

  const completedSummary = completedDays.map((d) => `Day ${d.day}: ${d.topic}`).join('\n');
  const skippedSummary = skippedTopics.map((s) => `Day ${s.day} (${s.topic}): ${s.reason}`).join('\n');
  const attemptsSummary = attempts.map((a) => `${a.mission}: ${a.status} - ${a.notes}`).join('\n');

  return `
=== RETRIEVED CANDIDATE & CURRICULUM CONTEXT (RAG) ===
CANDIDATE NAME: ${profile.name}
TARGET ROLE: ${profile.target_role}
EXPERIENCE LEVEL: ${profile.experience_level}
COHORT PROGRESS: ${profile.cohort_progress}

STRONG DOMAINS: ${learningSignals.strong_domains.join(', ')}
WEAK/GAP DOMAINS: ${learningSignals.weak_domains.join(', ')}
PREFERRED STACK: ${learningSignals.code_preference}

COMPLETED CURRICULUM DAYS (${completedDays.length} total):
${completedSummary}

SKIPPED TOPICS (Knowledge Gap Risks):
${skippedSummary || 'None'}

HISTORICAL MISSION ATTEMPTS:
${attemptsSummary || 'None'}
${dayContext}
=========================================================
`;
}
