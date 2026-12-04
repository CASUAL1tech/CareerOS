import type {
  CareerDiscoveryData,
  CareerRoadmap,
  LearningPlanData,
  ProfileSummary,
  ProjectItem,
  StudentProfile,
} from '../types/career';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof payload?.error === 'string'
        ? payload.error
        : `Request failed with status ${response.status}`
    );
  }
  return payload as T;
}

/** Requests a Gemini-generated student profile assessment and readiness summary. */
export async function fetchProfileSummary(profile: StudentProfile): Promise<ProfileSummary> {
  return postJson<ProfileSummary>('/api/ai/profile-summary', { profile });
}

/** Requests 4 AI-matched engineering career path recommendations for the student profile. */
export async function fetchCareerDiscovery(profile: StudentProfile): Promise<CareerDiscoveryData> {
  const data = await postJson<{ disclaimer: string; recommendations: CareerDiscoveryData['recommendations'] }>(
    '/api/ai/discover-careers',
    { profile }
  );
  return {
    disclaimer: data.disclaimer,
    recommendations: data.recommendations,
    generatedAt: new Date().toISOString(),
  };
}

/** Generates a sequenced 5-phase engineering career roadmap for the target role. */
export async function fetchCareerRoadmap(
  profile: StudentProfile,
  targetCareer: string
): Promise<CareerRoadmap> {
  const raw = await postJson<{
    careerTitle: string;
    overview: string;
    phases: Array<{
      id: string;
      phaseName: string;
      timeframe: string;
      focusSummary: string;
      milestones: Array<{
        id: string;
        title: string;
        objective: string;
        requiredSkills: string[];
        recommendedResources: string[];
        practicalTasks: string[];
        expectedOutcome: string;
      }>;
    }>;
  }>('/api/ai/generate-roadmap', { profile, targetCareer });

  return {
    id: `roadmap-${Date.now()}`,
    careerTitle: raw.careerTitle || targetCareer,
    overview: raw.overview,
    phases: (raw.phases || []).map((phase, pIdx) => ({
      ...phase,
      id: phase.id || `phase-${pIdx + 1}`,
      milestones: (phase.milestones || []).map((m, mIdx) => ({
        ...m,
        id: m.id || `ms-${pIdx + 1}-${mIdx + 1}`,
        completedTaskIndexes: [],
        completed: false,
      })),
    })),
    generatedAt: new Date().toISOString(),
  };
}

/** Generates tiered skill gaps, weekly study schedule, coding exercises, and diagnostic questions. */
export async function fetchLearningPlan(
  profile: StudentProfile,
  targetCareer: string
): Promise<LearningPlanData> {
  const raw = await postJson<Omit<LearningPlanData, 'generatedAt'>>('/api/ai/learning-plan', {
    profile,
    targetCareer,
  });
  return {
    skillGaps: (raw.skillGaps || []).map((item, idx) => ({
      ...item,
      id: item.id || `sg-${idx + 1}`,
      completed: false,
    })),
    weeklySchedule: (raw.weeklySchedule || []).map((item) => ({
      ...item,
      completed: false,
    })),
    codingExercises: (raw.codingExercises || []).map((item, idx) => ({
      ...item,
      id: item.id || `ex-${idx + 1}`,
      completed: false,
    })),
    assessmentQuestions: (raw.assessmentQuestions || []).map((item, idx) => ({
      ...item,
      id: item.id || `aq-${idx + 1}`,
    })),
    generatedAt: new Date().toISOString(),
  };
}

/** Generates Beginner, Intermediate, and Advanced engineering portfolio project ideas. */
export async function fetchProjectIdeas(
  profile: StudentProfile,
  targetCareer: string
): Promise<ProjectItem[]> {
  const raw = await postJson<{
    projects: Array<{
      id: string;
      title: string;
      description: string;
      difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
      technologies: string[];
      skillsGained: string[];
      estimatedEffort: string;
      portfolioValue: string;
      milestones: string[];
    }>;
  }>('/api/ai/generate-projects', { profile, targetCareer });

  return (raw.projects || []).map((proj, idx) => ({
    ...proj,
    id: proj.id || `proj-${Date.now()}-${idx}`,
    completedMilestones: [],
    saved: false,
    selected: false,
    status: 'idea',
    githubUrl: '',
  }));
}

/** Generates a Markdown development plan or recruiter-ready README for a studio project. */
export async function fetchProjectBlueprint(
  project: ProjectItem,
  mode: 'plan' | 'readme',
  targetCareer: string
): Promise<{ content: string }> {
  return postJson<{ content: string }>('/api/ai/project-blueprint', {
    project,
    mode,
    targetCareer,
  });
}

export interface ResumeFeedbackResult {
  summaryVerdict: string;
  strengths: string[];
  improvements: string[];
  rewrittenBullets: string[];
  missingKeywords: string[];
}

export interface LinkedInFeedbackResult {
  headlineOptions: string[];
  aboutSectionFeedback: string;
  suggestedAboutDraft: string;
  portfolioChecklist: string[];
  networkingActions: string[];
}

export interface InterviewQuestionItem {
  id: string;
  category: 'Technical' | 'Behavioral';
  difficulty: string;
  question: string;
  interviewerFocus: string;
}

export interface InterviewEvaluationResult {
  verdict: string;
  strengths: string[];
  gaps: string[];
  followUpQuestion: string;
  refinedOutline: string;
}

/** Runs a structured Gemini resume critique tailored to the student's target career. */
export async function fetchResumeFeedback(
  profile: StudentProfile,
  targetCareer: string,
  inputText: string
): Promise<ResumeFeedbackResult> {
  return postJson<ResumeFeedbackResult>('/api/ai/professional-feedback', {
    mode: 'resume',
    profile,
    targetCareer,
    inputText,
  });
}

/** Generates LinkedIn headline options, about-section feedback, and portfolio checklists. */
export async function fetchLinkedInFeedback(
  profile: StudentProfile,
  targetCareer: string,
  inputText: string
): Promise<LinkedInFeedbackResult> {
  return postJson<LinkedInFeedbackResult>('/api/ai/professional-feedback', {
    mode: 'linkedin',
    profile,
    targetCareer,
    inputText,
  });
}

/** Generates technical and behavioral mock interview questions for the target engineering role. */
export async function fetchInterviewQuestions(
  profile: StudentProfile,
  targetCareer: string
): Promise<{ questions: InterviewQuestionItem[] }> {
  return postJson<{ questions: InterviewQuestionItem[] }>('/api/ai/professional-feedback', {
    mode: 'interview-questions',
    profile,
    targetCareer,
  });
}

/** Evaluates a student's mock interview response with strengths, gaps, and a follow-up question. */
export async function fetchInterviewEvaluation(
  profile: StudentProfile,
  targetCareer: string,
  question: string,
  answer: string
): Promise<InterviewEvaluationResult> {
  return postJson<InterviewEvaluationResult>('/api/ai/professional-feedback', {
    mode: 'interview-evaluate',
    profile,
    targetCareer,
    question,
    answer,
  });
}

/** Sends a contextualized prompt and live workspace snapshot to the CareerOS AI agent. */
export async function sendAgentMessage(payload: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  context: Record<string, unknown>;
}): Promise<{ reply: string }> {
  return postJson<{ reply: string }>('/api/ai/agent', payload);
}
