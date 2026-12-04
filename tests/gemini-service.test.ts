import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const generateContentMock = vi.fn();
const constructorSpy = vi.fn();

vi.mock('@google/genai', () => {
  class MockGoogleGenAI {
    public models = {
      generateContent: generateContentMock,
    };
    constructor(config: unknown) {
      constructorSpy(config);
    }
  }

  return {
    GoogleGenAI: MockGoogleGenAI,
    ThinkingLevel: {
      LOW: 'LOW',
      MEDIUM: 'MEDIUM',
      HIGH: 'HIGH',
    },
    Type: {
      OBJECT: 'OBJECT',
      STRING: 'STRING',
      INTEGER: 'INTEGER',
      NUMBER: 'NUMBER',
      ARRAY: 'ARRAY',
      BOOLEAN: 'BOOLEAN',
    },
  };
});

import {
  discoverCareers,
  generateLearningPlan,
  generateProfessionalFeedback,
  generateProfileSummary,
  generateProjectBlueprint,
  generateProjects,
  generateRoadmap,
  parseJsonSafe,
  runCareerAgent,
} from '../server/gemini.ts';

describe('CareerOS Gemini server service (100% offline mocked SDK)', () => {
  const originalKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    process.env.GEMINI_API_KEY = 'test_offline_gemini_key';
    generateContentMock.mockReset();
    constructorSpy.mockReset();
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalKey;
    }
  });

  it('parses clean JSON, fenced JSON, and prose-wrapped JSON while rejecting invalid/empty text', () => {
    expect(parseJsonSafe<{ ok: boolean }>('{"ok":true}', 'test')).toEqual({ ok: true });
    expect(parseJsonSafe<{ count: number }>('```json\n{"count": 3}\n```', 'test')).toEqual({
      count: 3,
    });
    expect(
      parseJsonSafe<{ title: string }>('Here is the JSON:\n{"title":"Roadmap"}\nDone.', 'test')
    ).toEqual({ title: 'Roadmap' });

    expect(() => parseJsonSafe('', 'roadmap')).toThrow(
      'Gemini returned an empty response while generating roadmap.'
    );
    expect(() => parseJsonSafe('not json at all', 'roadmap')).toThrow(
      'Invalid JSON returned while generating roadmap.'
    );
  });

  it('throws a clear server error when GEMINI_API_KEY is missing', async () => {
    delete process.env.GEMINI_API_KEY;
    await expect(generateProfileSummary({ name: 'Aarav' })).rejects.toThrow(
      'GEMINI_API_KEY is not configured on the server'
    );
  });

  it('passes User-Agent aistudio-build header and parses structured responses across core AI generators', async () => {
    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        headline: 'Applied ML Systems Builder',
        summary: 'Strong Python and algorithms base.',
        readinessEstimate: 72,
        readinessExplanation: 'Estimated from profile skills.',
        nextBestMove: {
          title: 'Ship PyTorch evaluator',
          rationale: 'Builds portfolio evidence.',
          estimatedTime: '3 hrs',
          targetSection: 'roadmap',
        },
        keyInsights: ['Strong Python'],
      }),
    });

    const summary = await generateProfileSummary({ name: 'Aarav', currentSkills: ['Python'] });
    expect(summary).toMatchObject({ headline: 'Applied ML Systems Builder', readinessEstimate: 72 });
    expect(constructorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        apiKey: 'test_offline_gemini_key',
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      })
    );

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        disclaimer: 'AI estimate',
        recommendations: [{ id: 'rec-1', title: 'AI and Machine Learning', matchPercent: 90 }],
      }),
    });
    const careers = await discoverCareers({ name: 'Aarav' });
    expect(careers).toMatchObject({ disclaimer: 'AI estimate' });

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        careerTitle: 'AI and Machine Learning',
        overview: '5-phase roadmap',
        phases: [{ id: 'p1', phaseName: 'Immediate Priorities', milestones: [] }],
      }),
    });
    const roadmap = await generateRoadmap({ name: 'Aarav', weeklyHours: 14 }, 'AI and Machine Learning');
    expect(roadmap).toMatchObject({ careerTitle: 'AI and Machine Learning' });

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        skillGaps: [],
        weeklySchedule: [],
        codingExercises: [],
        assessmentQuestions: [],
      }),
    });
    const plan = await generateLearningPlan({ name: 'Aarav' }, 'AI and Machine Learning');
    expect(plan).toHaveProperty('skillGaps');

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({ projects: [{ id: 'proj-1', title: 'RAG Benchmark' }] }),
    });
    const projects = await generateProjects({ name: 'Aarav' }, 'AI and Machine Learning');
    expect(projects).toMatchObject({ projects: [{ id: 'proj-1', title: 'RAG Benchmark' }] });
  });

  it('generates project blueprints and all 4 professional feedback modes cleanly', async () => {
    generateContentMock.mockResolvedValueOnce({ text: '# Architecture Plan' });
    expect(await generateProjectBlueprint({ title: 'RAG' }, 'plan', 'AI')).toEqual({
      content: '# Architecture Plan',
    });

    generateContentMock.mockResolvedValueOnce({ text: '# Project README' });
    expect(await generateProjectBlueprint({ title: 'RAG' }, 'readme', 'AI')).toEqual({
      content: '# Project README',
    });

    const profile = { name: 'Aarav' };

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        summaryVerdict: 'Strong',
        strengths: ['Clear stack'],
        improvements: ['Quantify latency'],
        rewrittenBullets: ['Reduced p95 latency by [X%]'],
        missingKeywords: ['PyTorch'],
      }),
    });
    expect(
      await generateProfessionalFeedback({ mode: 'resume', targetCareer: 'AI', profile, inputText: 'Draft' })
    ).toHaveProperty('summaryVerdict', 'Strong');

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        headlineOptions: ['CS Student | Applied ML'],
        aboutSectionFeedback: 'Focused',
        suggestedAboutDraft: 'Draft bio',
        portfolioChecklist: ['Pin 3 repos'],
        networkingActions: ['Share project writeup'],
      }),
    });
    expect(
      await generateProfessionalFeedback({ mode: 'linkedin', targetCareer: 'AI', profile })
    ).toHaveProperty('headlineOptions');

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        questions: [{ id: 'q1', category: 'Technical', difficulty: 'Medium', question: 'Explain attention?', interviewerFocus: 'Math' }],
      }),
    });
    expect(
      await generateProfessionalFeedback({ mode: 'interview-questions', targetCareer: 'AI', profile })
    ).toHaveProperty('questions');

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        verdict: 'Good foundation',
        strengths: ['Clear tradeoffs'],
        gaps: ['Add time complexity'],
        followUpQuestion: 'How does KV caching help?',
        refinedOutline: '1. Context 2. Complexity',
      }),
    });
    expect(
      await generateProfessionalFeedback({
        mode: 'interview-evaluate',
        targetCareer: 'AI',
        profile,
        question: 'Explain attention?',
        answer: 'Scaled dot product over Q, K, V.',
      })
    ).toHaveProperty('verdict', 'Good foundation');
  });

  it('retries transient 503 errors, stops immediately on non-retryable 400 errors, and bounds agent history', async () => {
    // Transient 503 followed by success
    generateContentMock
      .mockRejectedValueOnce(new Error('503 UNAVAILABLE'))
      .mockResolvedValueOnce({ text: 'Recovered grounded reply' });

    const history = Array.from({ length: 14 }, (_, idx) => ({
      role: idx % 2 === 0 ? ('user' as const) : ('assistant' as const),
      content: `Turn ${idx}`,
    }));

    const agentRes = await runCareerAgent({
      message: 'What next?',
      history,
      context: { selectedCareer: 'AI and Machine Learning' },
    });

    expect(agentRes).toEqual({ reply: 'Recovered grounded reply' });
    expect(generateContentMock).toHaveBeenCalledTimes(2);
    const promptPassed = String(generateContentMock.mock.calls[0][0].contents);
    expect(promptPassed).not.toContain('Turn 3');
    expect(promptPassed).toContain('Turn 4');
    expect(promptPassed).toContain('Turn 13');

    // Non-retryable error should NOT retry
    generateContentMock.mockReset();
    generateContentMock.mockRejectedValueOnce(new Error('400 INVALID_ARGUMENT'));
    await expect(
      runCareerAgent({ message: 'Test', history: [], context: {} })
    ).rejects.toThrow('400 INVALID_ARGUMENT');
    expect(generateContentMock).toHaveBeenCalledTimes(1);
  });
});
