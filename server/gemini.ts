import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const MODEL_NAME = 'gemini-4-hydrogen';

function getAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable =
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('DEADLINE_EXCEEDED');
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      const backoffMs = process.env.VITEST === 'true' ? 0 : 600 * (attempt + 1);
      if (backoffMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
      }
    }
  }
  throw lastError;
}

/**
 * Safely parses JSON returned by Gemini, stripping optional Markdown code fences or
 * surrounding prose and throwing a descriptive error if the payload cannot be decoded.
 */
export function parseJsonSafe<T>(rawText: string | undefined, fallbackLabel: string): T {
  if (!rawText || !rawText.trim()) {
    throw new Error(`Gemini returned an empty response while generating ${fallbackLabel}.`);
  }
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        // fall through to structured error
      }
    }
    throw new Error(`Invalid JSON returned while generating ${fallbackLabel}.`);
  }
}

export async function generateProfileSummary(profile: Record<string, unknown>) {
  const ai = getAIClient();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Analyze this undergraduate engineering student profile and produce a concise, grounded profile assessment, realistic readiness note, and a single concrete Next Best Move.\n\nStudent Profile:\n${JSON.stringify(profile, null, 2)}`,
      config: {
        systemInstruction:
          'You are CareerOS AI, an honest, practical engineering career advisor. Give specific, achievable guidance without hype, guaranteed job claims, or fabricated metrics. Keep tone crisp, encouraging, and concrete.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING, description: 'One concise professional positioning headline.' },
            summary: { type: Type.STRING, description: '2-3 sentence tailored assessment of the student strengths and direction.' },
            readinessEstimate: { type: Type.INTEGER, description: 'Estimated internship/placement readiness from 20 to 95 based on current skills and year.' },
            readinessExplanation: { type: Type.STRING, description: 'Clear 1-sentence explanation stating this is an AI estimate based on self-reported profile inputs.' },
            nextBestMove: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                rationale: { type: Type.STRING },
                estimatedTime: { type: Type.STRING },
                targetSection: {
                  type: Type.STRING,
                  description: 'One of: roadmap, learn, projects, opportunities, profile, discover',
                },
              },
              required: ['title', 'rationale', 'estimatedTime', 'targetSection'],
            },
            keyInsights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 sharp, profile-specific career insights.',
            },
          },
          required: [
            'headline',
            'summary',
            'readinessEstimate',
            'readinessExplanation',
            'nextBestMove',
            'keyInsights',
          ],
        },
      },
    })
  );
  return parseJsonSafe(response.text, 'profile summary');
}

export async function discoverCareers(profile: Record<string, unknown>) {
  const ai = getAIClient();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Recommend 4 distinct, realistic engineering career paths tailored to this student's background, subjects, skills, interests, and ambitions.\n\nStudent Profile:\n${JSON.stringify(profile, null, 2)}`,
      config: {
        systemInstruction:
          'You are CareerOS AI. Recommend 4 well-differentiated career tracks suited for undergraduate engineering students. Never guarantee employment or fabricate exact salaries. Explicitly note that match percentages are AI-generated estimates based on profile alignment, not validated psychometric scores.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            disclaimer: {
              type: Type.STRING,
              description: 'Brief note clarifying match percentages are AI-generated estimates based on self-reported profile details.',
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  matchPercent: { type: Type.INTEGER },
                  matchBasis: { type: Type.STRING, description: 'Clear 1-sentence explanation of why this AI estimate was assigned.' },
                  whyItMatches: { type: Type.STRING },
                  requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  recommendedQualifications: { type: Type.ARRAY, items: { type: Type.STRING } },
                  potentialRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
                  careerProgression: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: [
                  'id',
                  'title',
                  'matchPercent',
                  'matchBasis',
                  'whyItMatches',
                  'requiredSkills',
                  'missingSkills',
                  'recommendedQualifications',
                  'potentialRoles',
                  'careerProgression',
                ],
              },
            },
          },
          required: ['disclaimer', 'recommendations'],
        },
      },
    })
  );
  return parseJsonSafe(response.text, 'career discovery recommendations');
}

export async function generateRoadmap(profile: Record<string, unknown>, targetCareer: string) {
  const ai = getAIClient();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Build a practical, realistic 5-phase engineering career roadmap for the target career "${targetCareer}", calibrated to the student's current skills and ${String(profile.weeklyHours ?? 12)} weekly available hours.\n\nStudent Profile:\n${JSON.stringify(profile, null, 2)}`,
      config: {
        systemInstruction:
          'You are CareerOS AI. Generate a structured career roadmap divided into exactly 5 phases: "Immediate Priorities", "First 30 Days", "First 60 Days", "First 90 Days", and "Long-Term Milestones". Each phase should have 2-3 actionable milestones. NEVER invent or fabricate specific URLs. Recommend well-known documentation topics, books, official docs names, or study themes honestly without fake links.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            careerTitle: { type: Type.STRING },
            overview: { type: Type.STRING },
            phases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  phaseName: { type: Type.STRING },
                  timeframe: { type: Type.STRING },
                  focusSummary: { type: Type.STRING },
                  milestones: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        objective: { type: Type.STRING },
                        requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                        recommendedResources: { type: Type.ARRAY, items: { type: Type.STRING } },
                        practicalTasks: { type: Type.ARRAY, items: { type: Type.STRING } },
                        expectedOutcome: { type: Type.STRING },
                      },
                      required: [
                        'id',
                        'title',
                        'objective',
                        'requiredSkills',
                        'recommendedResources',
                        'practicalTasks',
                        'expectedOutcome',
                      ],
                    },
                  },
                },
                required: ['id', 'phaseName', 'timeframe', 'focusSummary', 'milestones'],
              },
            },
          },
          required: ['careerTitle', 'overview', 'phases'],
        },
      },
    })
  );
  return parseJsonSafe(response.text, 'career roadmap');
}

export async function generateLearningPlan(profile: Record<string, unknown>, targetCareer: string) {
  const ai = getAIClient();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Generate a personalized Learn & Upskill plan for "${targetCareer}" matched to ${String(profile.weeklyHours ?? 12)} hours/week and preferred learning style "${String(profile.learningStyle ?? 'Hands-on projects')}".\n\nStudent Profile:\n${JSON.stringify(profile, null, 2)}`,
      config: {
        systemInstruction:
          'You are CareerOS AI. Produce a personalized skill-gap analysis organized into Beginner, Intermediate, and Advanced skills, a realistic weekly study schedule matching the student weekly hours, 3 practical coding exercises, and 4 diagnostic skill assessment questions. CRITICAL: NEVER invent course URLs or claim resources are verified external links. Name real, widely known documentation topics, textbooks, or study keywords plainly.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            skillGaps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  skill: { type: Type.STRING },
                  tier: { type: Type.STRING, description: 'Beginner, Intermediate, or Advanced' },
                  currentLevel: { type: Type.INTEGER, description: '0 to 100' },
                  targetLevel: { type: Type.INTEGER, description: '0 to 100' },
                  priority: { type: Type.STRING, description: 'High, Medium, or Foundational' },
                  studyTopic: { type: Type.STRING },
                  resourceNote: { type: Type.STRING, description: 'Recommended docs or study topic without invented URLs' },
                },
                required: ['id', 'skill', 'tier', 'currentLevel', 'targetLevel', 'priority', 'studyTopic', 'resourceNote'],
              },
            },
            weeklySchedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  hours: { type: Type.NUMBER },
                  focus: { type: Type.STRING },
                  deliverable: { type: Type.STRING },
                },
                required: ['day', 'hours', 'focus', 'deliverable'],
              },
            },
            codingExercises: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  difficulty: { type: Type.STRING },
                  estimatedMinutes: { type: Type.INTEGER },
                  prompt: { type: Type.STRING },
                  concepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['id', 'title', 'difficulty', 'estimatedMinutes', 'prompt', 'concepts'],
              },
            },
            assessmentQuestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  skillArea: { type: Type.STRING },
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['id', 'skillArea', 'question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['skillGaps', 'weeklySchedule', 'codingExercises', 'assessmentQuestions'],
        },
      },
    })
  );
  return parseJsonSafe(response.text, 'learning plan');
}

export async function generateProjects(profile: Record<string, unknown>, targetCareer: string) {
  const ai = getAIClient();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Generate 6 distinct, high-signal portfolio project ideas for an undergraduate engineering student aiming for "${targetCareer}" — specifically 2 Beginner, 2 Intermediate, and 2 Advanced projects.\n\nStudent Profile:\n${JSON.stringify(profile, null, 2)}`,
      config: {
        systemInstruction:
          'You are CareerOS AI. Design realistic, original engineering projects that stand out on GitHub portfolios (not generic to-do apps). Include concrete technical milestones and explain why recruiters/engineers value each project.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  difficulty: { type: Type.STRING, description: 'Beginner, Intermediate, or Advanced' },
                  technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                  skillsGained: { type: Type.ARRAY, items: { type: Type.STRING } },
                  estimatedEffort: { type: Type.STRING },
                  portfolioValue: { type: Type.STRING },
                  milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: [
                  'id',
                  'title',
                  'description',
                  'difficulty',
                  'technologies',
                  'skillsGained',
                  'estimatedEffort',
                  'portfolioValue',
                  'milestones',
                ],
              },
            },
          },
          required: ['projects'],
        },
      },
    })
  );
  return parseJsonSafe(response.text, 'project recommendations');
}

export async function generateProjectBlueprint(
  project: Record<string, unknown>,
  mode: 'plan' | 'readme',
  targetCareer: string
) {
  const ai = getAIClient();
  const prompt =
    mode === 'readme'
      ? `Write a clean, production-grade GitHub README.md draft in Markdown for this engineering portfolio project aimed at "${targetCareer}". Include overview, architecture, tech stack, local setup instructions, key engineering tradeoffs, and roadmap.\n\nProject:\n${JSON.stringify(project, null, 2)}`
      : `Create a concrete week-by-week implementation and architecture development plan in Markdown for this engineering project aimed at "${targetCareer}". Include system modules, data flow, testing strategy, and deployment checklist.\n\nProject:\n${JSON.stringify(project, null, 2)}`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          'You are a senior staff engineer mentoring an undergraduate student. Output clean, structured Markdown with practical engineering depth and zero fluff.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    })
  );
  return { content: response.text ?? '' };
}

export async function generateProfessionalFeedback(payload: {
  mode: 'resume' | 'linkedin' | 'interview-questions' | 'interview-evaluate';
  targetCareer: string;
  profile: Record<string, unknown>;
  inputText?: string;
  question?: string;
  answer?: string;
}) {
  const ai = getAIClient();

  if (payload.mode === 'resume') {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Review this engineering student's resume content for the target career "${payload.targetCareer}". Provide concrete improvements, rewritten high-impact bullet examples, and missing ATS/technical signals.\n\nStudent Profile:\n${JSON.stringify(payload.profile, null, 2)}\n\nResume Draft:\n${payload.inputText || 'No resume draft provided yet; generate starter guidance from the profile.'}`,
        config: {
          systemInstruction:
            'You are a senior technical recruiter and engineering hiring manager. Give honest, actionable resume feedback without inventing fake achievements or metrics the student has not done. Where quantification is needed, show placeholders like [X%] so the student fills real numbers.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summaryVerdict: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
              rewrittenBullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['summaryVerdict', 'strengths', 'improvements', 'rewrittenBullets', 'missingKeywords'],
          },
        },
      })
    );
    return parseJsonSafe(response.text, 'resume review');
  }

  if (payload.mode === 'linkedin') {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate LinkedIn profile optimization and engineering portfolio structure feedback for "${payload.targetCareer}".\n\nStudent Profile:\n${JSON.stringify(payload.profile, null, 2)}\n\nCurrent LinkedIn Bio / Notes:\n${payload.inputText || 'Not provided yet.'}`,
        config: {
          systemInstruction:
            'You are a pragmatic technical career coach. Provide clear, non-cliché LinkedIn headline options, About section guidance, and concrete portfolio layout recommendations tailored to engineering students.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headlineOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
              aboutSectionFeedback: { type: Type.STRING },
              suggestedAboutDraft: { type: Type.STRING },
              portfolioChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
              networkingActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'headlineOptions',
              'aboutSectionFeedback',
              'suggestedAboutDraft',
              'portfolioChecklist',
              'networkingActions',
            ],
          },
        },
      })
    );
    return parseJsonSafe(response.text, 'LinkedIn and portfolio feedback');
  }

  if (payload.mode === 'interview-questions') {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate 6 realistic mock interview questions (3 Technical, 3 Behavioral) for an undergraduate engineering student interviewing for "${payload.targetCareer}".\n\nStudent Profile:\n${JSON.stringify(payload.profile, null, 2)}`,
        config: {
          systemInstruction:
            'You are a senior engineering interviewer. Produce realistic, role-relevant interview questions with concise notes on what strong candidates emphasize.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    category: { type: Type.STRING, description: 'Technical or Behavioral' },
                    difficulty: { type: Type.STRING },
                    question: { type: Type.STRING },
                    interviewerFocus: { type: Type.STRING },
                  },
                  required: ['id', 'category', 'difficulty', 'question', 'interviewerFocus'],
                },
              },
            },
            required: ['questions'],
          },
        },
      })
    );
    return parseJsonSafe(response.text, 'interview questions');
  }

  // interview-evaluate
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Evaluate this undergraduate engineering student's mock interview answer for "${payload.targetCareer}".\n\nQuestion: ${payload.question ?? ''}\n\nStudent Answer: ${payload.answer ?? ''}`,
      config: {
        systemInstruction:
          'You are an experienced engineering interviewer. Provide direct, constructive feedback: what landed well, what is missing technically or structurally (e.g. STAR clarity or complexity analysis), and a stronger refined outline.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            followUpQuestion: { type: Type.STRING },
            refinedOutline: { type: Type.STRING },
          },
          required: ['verdict', 'strengths', 'gaps', 'followUpQuestion', 'refinedOutline'],
        },
      },
    })
  );
  return parseJsonSafe(response.text, 'interview answer feedback');
}

export async function runCareerAgent(payload: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  context: Record<string, unknown>;
}) {
  const ai = getAIClient();

  const recentHistory = (payload.history || []).slice(-10);
  const formattedHistory = recentHistory
    .map((m) => `${m.role === 'user' ? 'Student' : 'CareerOS AI'}: ${m.content}`)
    .join('\n\n');

  const prompt = `CURRENT APPLICATION CONTEXT (Ground truth data from CareerOS):
${JSON.stringify(payload.context, null, 2)}

RECENT CONVERSATION HISTORY:
${formattedHistory || '(First message in this session)'}

STUDENT MESSAGE:
${payload.message}`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: `You are CareerOS AI, the persistent personal AI career operating system advisor for an undergraduate engineering student.

STRICT GROUNDING RULES:
1. Base every answer ONLY on the actual student data in CURRENT APPLICATION CONTEXT (profile, target career, current skills, skill gaps, roadmap progress, unfinished milestones, saved projects, saved opportunities, weekly hours, and recent check-ins).
2. Never pretend to remember facts not present in context or history. If something is missing (e.g. no GitHub link recorded yet), point it out constructively.
3. Give concrete, achievable actions calibrated to the student's actual weekly hours rather than generic motivational clichés.
4. Reference specific unfinished milestones, neglected skills, active projects, or saved opportunities by name when relevant.
5. Never guarantee employment, fabricate salary numbers, or invent fake external URLs.
6. Format responses clearly using clean Markdown (short sections, numbered concrete steps, bold key actions). Keep answers crisp and immediately executable.`,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
      },
    })
  );

  return {
    reply: response.text ?? 'I could not generate a response right now. Please try again.',
  };
}
