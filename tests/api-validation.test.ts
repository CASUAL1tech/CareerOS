import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp, type AiRouteHandlers } from '../server.ts';

function buildMockHandlers(): AiRouteHandlers {
  return {
    generateProfileSummary: vi.fn().mockResolvedValue({
      headline: 'Mocked Headline',
      summary: 'Mocked summary',
      readinessEstimate: 74,
      readinessExplanation: 'Estimated from skills',
      nextBestMove: {
        title: 'Complete milestone',
        rationale: 'Next priority',
        estimatedTime: '2 hrs',
        targetSection: 'roadmap',
      },
      keyInsights: ['Insight 1'],
    }),
    discoverCareers: vi.fn().mockResolvedValue({
      disclaimer: 'AI estimate',
      recommendations: [],
      generatedAt: '2026-01-01T00:00:00.000Z',
    }),
    generateRoadmap: vi.fn().mockResolvedValue({
      id: 'rm-1',
      careerTitle: 'AI and Machine Learning',
      overview: 'Overview',
      phases: [],
      generatedAt: '2026-01-01T00:00:00.000Z',
    }),
    generateLearningPlan: vi.fn().mockResolvedValue({
      skillGaps: [],
      weeklySchedule: [],
      codingExercises: [],
      assessmentQuestions: [],
      generatedAt: '2026-01-01T00:00:00.000Z',
    }),
    generateProjects: vi.fn().mockResolvedValue([]),
    generateProjectBlueprint: vi.fn().mockResolvedValue({ content: '# README' }),
    generateProfessionalFeedback: vi.fn().mockResolvedValue({ content: 'Feedback' }),
    runCareerAgent: vi.fn().mockResolvedValue({ reply: 'Grounded response' }),
  };
}

describe('CareerOS Express API validation & error handling', () => {
  it('serves /api/health with security headers and hides X-Powered-By', async () => {
    const app = createApp({ aiHandlers: buildMockHandlers() });
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, service: 'CareerOS' });
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  });

  it('rejects malformed JSON bodies with structured 400 JSON and no stack trace', async () => {
    const app = createApp({ aiHandlers: buildMockHandlers() });
    const res = await request(app)
      .post('/api/ai/agent')
      .set('Content-Type', 'application/json')
      .send('{"message": "unterminated');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: 'Malformed JSON request body.',
      code: 'INVALID_JSON',
    });
    expect(JSON.stringify(res.body)).not.toContain('SyntaxError');
    expect(JSON.stringify(res.body)).not.toContain('at ');
  });

  it('returns 400/422 validation errors for missing or invalid required fields', async () => {
    const app = createApp({ aiHandlers: buildMockHandlers() });

    const missingProfile = await request(app).post('/api/ai/profile-summary').send({});
    expect(missingProfile.status).toBe(400);
    expect(missingProfile.body.code).toBe('VALIDATION_ERROR');

    const emptyName = await request(app)
      .post('/api/ai/profile-summary')
      .send({ profile: { name: '   ' } });
    expect(emptyName.status).toBe(422);
    expect(emptyName.body.code).toBe('UNPROCESSABLE_ENTITY');

    const missingCareer = await request(app)
      .post('/api/ai/generate-roadmap')
      .send({ profile: { name: 'Aarav' }, targetCareer: '' });
    expect(missingCareer.status).toBe(400);

    const invalidBlueprintMode = await request(app)
      .post('/api/ai/project-blueprint')
      .send({ project: { title: 'Test' }, mode: 'invalid' });
    expect(invalidBlueprintMode.status).toBe(400);

    const invalidFeedbackMode = await request(app)
      .post('/api/ai/professional-feedback')
      .send({ profile: { name: 'Aarav' }, targetCareer: 'SWE', mode: 'unknown' });
    expect(invalidFeedbackMode.status).toBe(400);

    const emptyAgentMessage = await request(app).post('/api/ai/agent').send({ message: '   ' });
    expect(emptyAgentMessage.status).toBe(400);
  });

  it('returns 404 structured JSON for unknown /api routes', async () => {
    const app = createApp({ aiHandlers: buildMockHandlers() });
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'API route not found.', code: 'NOT_FOUND' });
  });

  it('prevents stack trace and API secret leaks on upstream failures', async () => {
    const handlers = buildMockHandlers();
    handlers.runCareerAgent = vi
      .fn()
      .mockRejectedValue(
        new Error('GEMINI_API_KEY failure with key AIzaSyFAKE_SECRET_12345 at /app/server/gemini.ts:99')
      );
    handlers.discoverCareers = vi
      .fn()
      .mockRejectedValue(new Error('Database connection string postgres://secret@internal:5432'));

    const app = createApp({ aiHandlers: handlers });

    const keyErr = await request(app).post('/api/ai/agent').send({ message: 'Hello' });
    expect(keyErr.status).toBe(503);
    expect(keyErr.body.code).toBe('AI_SERVICE_UNAVAILABLE');
    expect(JSON.stringify(keyErr.body)).not.toContain('AIzaSyFAKE_SECRET_12345');
    expect(JSON.stringify(keyErr.body)).not.toContain('/app/server/gemini.ts');

    const genericErr = await request(app)
      .post('/api/ai/discover-careers')
      .send({ profile: { name: 'Aarav' } });
    expect(genericErr.status).toBe(500);
    expect(genericErr.body.code).toBe('INTERNAL_SERVER_ERROR');
    expect(JSON.stringify(genericErr.body)).not.toContain('postgres://');
  });

  it('executes valid AI requests with mocked handlers offline', async () => {
    const handlers = buildMockHandlers();
    const app = createApp({ aiHandlers: handlers });

    const res = await request(app)
      .post('/api/ai/agent')
      .send({
        message: 'What should I study today?',
        history: [{ role: 'user', content: 'Hi' }],
        context: { target: 'AI and Machine Learning' },
      });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ reply: 'Grounded response' });
    expect(handlers.runCareerAgent).toHaveBeenCalledTimes(1);
  });

  it('routes every AI endpoint cleanly with valid payloads and maps upstream 429 quota errors', async () => {
    const handlers = buildMockHandlers();
    const app = createApp({ aiHandlers: handlers });
    const profile = { name: 'Aarav Sharma', selectedCareer: 'AI and Machine Learning' };

    expect((await request(app).post('/api/ai/profile-summary').send({ profile })).status).toBe(200);
    expect((await request(app).post('/api/ai/discover-careers').send({ profile })).status).toBe(200);
    expect(
      (await request(app).post('/api/ai/generate-roadmap').send({ profile, targetCareer: 'AI and Machine Learning' }))
        .status
    ).toBe(200);
    expect(
      (await request(app).post('/api/ai/learning-plan').send({ profile, targetCareer: 'AI and Machine Learning' }))
        .status
    ).toBe(200);
    expect(
      (await request(app).post('/api/ai/generate-projects').send({ profile, targetCareer: 'AI and Machine Learning' }))
        .status
    ).toBe(200);
    expect(
      (
        await request(app)
          .post('/api/ai/project-blueprint')
          .send({ project: { title: 'RAG Engine' }, mode: 'readme', targetCareer: 'AI' })
      ).status
    ).toBe(200);
    expect(
      (
        await request(app)
          .post('/api/ai/professional-feedback')
          .send({ profile, targetCareer: 'AI', mode: 'resume', inputText: 'Built distributed API' })
      ).status
    ).toBe(200);

    handlers.generateRoadmap = vi.fn().mockRejectedValue(new Error('429 RESOURCE_EXHAUSTED'));
    const throttledApp = createApp({ aiHandlers: handlers });
    const quotaRes = await request(throttledApp)
      .post('/api/ai/generate-roadmap')
      .send({ profile, targetCareer: 'AI' });
    expect(quotaRes.status).toBe(429);
    expect(quotaRes.body.code).toBe('AI_RATE_LIMITED');
  });

  it('validates interview-evaluate fields, maps 502/503 AI errors, and rejects oversized payloads with 413 JSON', async () => {
    const handlers = buildMockHandlers();
    const app = createApp({ aiHandlers: handlers });
    const profile = { name: 'Aarav Sharma', selectedCareer: 'AI and Machine Learning' };

    // Missing question/answer on interview-evaluate returns 422
    const incompleteEval = await request(app)
      .post('/api/ai/professional-feedback')
      .send({ profile, targetCareer: 'AI', mode: 'interview-evaluate', question: 'Explain RAG?' });
    expect(incompleteEval.status).toBe(422);
    expect(incompleteEval.body.code).toBe('UNPROCESSABLE_ENTITY');

    // Valid interview-evaluate succeeds
    const validEval = await request(app)
      .post('/api/ai/professional-feedback')
      .send({
        profile,
        targetCareer: 'AI',
        mode: 'interview-evaluate',
        question: 'Explain RAG?',
        answer: 'Retrieval augmented generation grounds responses in indexed chunks.',
      });
    expect(validEval.status).toBe(200);

    // Oversized body (> 1MB) returns structured 413 JSON instead of HTML stack trace
    const oversizedRes = await request(app)
      .post('/api/ai/agent')
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ message: 'x'.repeat(1_200_000) }));
    expect(oversizedRes.status).toBe(413);
    expect(oversizedRes.body).toEqual({
      error: 'Request payload exceeds the 1MB limit.',
      code: 'PAYLOAD_TOO_LARGE',
    });

    // Transient 503 UNAVAILABLE and malformed JSON 502 mappings
    handlers.generateLearningPlan = vi.fn().mockRejectedValue(new Error('503 UNAVAILABLE'));
    handlers.generateProjects = vi
      .fn()
      .mockRejectedValue(new Error('Invalid JSON returned while generating project recommendations.'));
    const errorApp = createApp({ aiHandlers: handlers });

    const unavailableRes = await request(errorApp)
      .post('/api/ai/learning-plan')
      .send({ profile, targetCareer: 'AI' });
    expect(unavailableRes.status).toBe(503);
    expect(unavailableRes.body.code).toBe('AI_UPSTREAM_UNAVAILABLE');

    const badJsonRes = await request(errorApp)
      .post('/api/ai/generate-projects')
      .send({ profile, targetCareer: 'AI' });
    expect(badJsonRes.status).toBe(502);
    expect(badJsonRes.body.code).toBe('AI_INVALID_RESPONSE');
  });
});
