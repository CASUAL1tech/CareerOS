import 'dotenv/config';
import express, { type Express } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  discoverCareers,
  generateLearningPlan,
  generateProfessionalFeedback,
  generateProfileSummary,
  generateProjectBlueprint,
  generateProjects,
  generateRoadmap,
  runCareerAgent,
} from './server/gemini.ts';
import {
  apiFallbackErrorHandler,
  createAuthGuardMiddleware,
  createRateLimiter,
  formatSafeApiError,
  malformedJsonErrorHandler,
  sanitizePayloadStrings,
  sanitizeTextInput,
  securityHeadersMiddleware,
  type TokenVerifier,
} from './server/security.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

export interface AiRouteHandlers {
  generateProfileSummary: typeof generateProfileSummary;
  discoverCareers: typeof discoverCareers;
  generateRoadmap: typeof generateRoadmap;
  generateLearningPlan: typeof generateLearningPlan;
  generateProjects: typeof generateProjects;
  generateProjectBlueprint: typeof generateProjectBlueprint;
  generateProfessionalFeedback: typeof generateProfessionalFeedback;
  runCareerAgent: typeof runCareerAgent;
}

export interface CreateAppOptions {
  aiHandlers?: Partial<AiRouteHandlers>;
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
  verifyToken?: TokenVerifier;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Builds the configured CareerOS Express application with security headers, rate limiting,
 * input sanitization, strict payload validation, and injectable AI handlers for testing.
 */
export function createApp(options: CreateAppOptions = {}): Express {
  const handlers: AiRouteHandlers = {
    generateProfileSummary: options.aiHandlers?.generateProfileSummary ?? generateProfileSummary,
    discoverCareers: options.aiHandlers?.discoverCareers ?? discoverCareers,
    generateRoadmap: options.aiHandlers?.generateRoadmap ?? generateRoadmap,
    generateLearningPlan: options.aiHandlers?.generateLearningPlan ?? generateLearningPlan,
    generateProjects: options.aiHandlers?.generateProjects ?? generateProjects,
    generateProjectBlueprint: options.aiHandlers?.generateProjectBlueprint ?? generateProjectBlueprint,
    generateProfessionalFeedback:
      options.aiHandlers?.generateProfessionalFeedback ?? generateProfessionalFeedback,
    runCareerAgent: options.aiHandlers?.runCareerAgent ?? runCareerAgent,
  };

  const app = express();
  app.disable('x-powered-by');
  app.use(securityHeadersMiddleware);
  app.use(express.json({ limit: '1mb' }));
  app.use(malformedJsonErrorHandler);

  const aiRateLimiter = createRateLimiter({
    windowMs: options.rateLimitWindowMs ?? 60_000,
    maxRequests: options.rateLimitMax ?? 45,
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'CareerOS' });
  });

  // Protected session verification route using pluggable auth guard middleware
  const sessionGuard = createAuthGuardMiddleware(
    options.verifyToken ??
      (async () => null)
  );
  app.get('/api/session/verify', sessionGuard, (_req, res) => {
    res.json({ authenticated: true, user: res.locals.sessionUser });
  });

  app.use('/api/ai', aiRateLimiter);

  app.post('/api/ai/profile-summary', async (req, res) => {
    try {
      const { profile } = req.body ?? {};
      if (!isPlainObject(profile)) {
        res.status(400).json({
          error: 'A valid student profile object is required.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }
      const cleanProfile = sanitizePayloadStrings(profile) as Parameters<typeof generateProfileSummary>[0];
      if (typeof cleanProfile.name !== 'string' || !cleanProfile.name.trim()) {
        res.status(422).json({
          error: 'Student profile name must be a non-empty string.',
          code: 'UNPROCESSABLE_ENTITY',
        });
        return;
      }
      const data = await handlers.generateProfileSummary(cleanProfile);
      res.json(data);
    } catch (err) {
      const formatted = formatSafeApiError(err);
      res.status(formatted.status).json({ error: formatted.error, code: formatted.code });
    }
  });

  app.post('/api/ai/discover-careers', async (req, res) => {
    try {
      const { profile } = req.body ?? {};
      if (!isPlainObject(profile)) {
        res.status(400).json({
          error: 'A valid student profile object is required.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }
      const cleanProfile = sanitizePayloadStrings(profile) as Parameters<typeof discoverCareers>[0];
      const data = await handlers.discoverCareers(cleanProfile);
      res.json(data);
    } catch (err) {
      const formatted = formatSafeApiError(err);
      res.status(formatted.status).json({ error: formatted.error, code: formatted.code });
    }
  });

  app.post('/api/ai/generate-roadmap', async (req, res) => {
    try {
      const { profile, targetCareer } = req.body ?? {};
      const cleanCareer = sanitizeTextInput(targetCareer, 120);
      if (!isPlainObject(profile) || !cleanCareer) {
        res.status(400).json({
          error: 'Both profile and targetCareer are required.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }
      const cleanProfile = sanitizePayloadStrings(profile) as Parameters<typeof generateRoadmap>[0];
      const data = await handlers.generateRoadmap(cleanProfile, cleanCareer);
      res.json(data);
    } catch (err) {
      const formatted = formatSafeApiError(err);
      res.status(formatted.status).json({ error: formatted.error, code: formatted.code });
    }
  });

  app.post('/api/ai/learning-plan', async (req, res) => {
    try {
      const { profile, targetCareer } = req.body ?? {};
      const cleanCareer = sanitizeTextInput(targetCareer, 120);
      if (!isPlainObject(profile) || !cleanCareer) {
        res.status(400).json({
          error: 'Both profile and targetCareer are required.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }
      const cleanProfile = sanitizePayloadStrings(profile) as Parameters<typeof generateLearningPlan>[0];
      const data = await handlers.generateLearningPlan(cleanProfile, cleanCareer);
      res.json(data);
    } catch (err) {
      const formatted = formatSafeApiError(err);
      res.status(formatted.status).json({ error: formatted.error, code: formatted.code });
    }
  });

  app.post('/api/ai/generate-projects', async (req, res) => {
    try {
      const { profile, targetCareer } = req.body ?? {};
      const cleanCareer = sanitizeTextInput(targetCareer, 120);
      if (!isPlainObject(profile) || !cleanCareer) {
        res.status(400).json({
          error: 'Both profile and targetCareer are required.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }
      const cleanProfile = sanitizePayloadStrings(profile) as Parameters<typeof generateProjects>[0];
      const data = await handlers.generateProjects(cleanProfile, cleanCareer);
      res.json(data);
    } catch (err) {
      const formatted = formatSafeApiError(err);
      res.status(formatted.status).json({ error: formatted.error, code: formatted.code });
    }
  });

  app.post('/api/ai/project-blueprint', async (req, res) => {
    try {
      const { project, mode, targetCareer } = req.body ?? {};
      if (!isPlainObject(project) || (mode !== 'plan' && mode !== 'readme')) {
        res.status(400).json({
          error: 'Valid project and mode ("plan" | "readme") are required.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }
      const cleanProject = sanitizePayloadStrings(project) as Parameters<typeof generateProjectBlueprint>[0];
      const cleanCareer = sanitizeTextInput(targetCareer || 'Software Engineering', 120) || 'Software Engineering';
      const data = await handlers.generateProjectBlueprint(cleanProject, mode, cleanCareer);
      res.json(data);
    } catch (err) {
      const formatted = formatSafeApiError(err);
      res.status(formatted.status).json({ error: formatted.error, code: formatted.code });
    }
  });

  app.post('/api/ai/professional-feedback', async (req, res) => {
    try {
      const { mode, targetCareer, profile, inputText, question, answer } = req.body ?? {};
      const cleanCareer = sanitizeTextInput(targetCareer, 120);
      if (
        !isPlainObject(profile) ||
        !cleanCareer ||
        !['resume', 'linkedin', 'interview-questions', 'interview-evaluate'].includes(mode)
      ) {
        res.status(400).json({
          error: 'Valid mode, targetCareer, and profile are required.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }
      const cleanQuestion = typeof question === 'string' ? sanitizeTextInput(question, 1000) : undefined;
      const cleanAnswer = typeof answer === 'string' ? sanitizeTextInput(answer, 4000) : undefined;
      if (mode === 'interview-evaluate' && (!cleanQuestion || !cleanAnswer)) {
        res.status(422).json({
          error: 'Both question and answer are required to evaluate an interview response.',
          code: 'UNPROCESSABLE_ENTITY',
        });
        return;
      }
      const data = await handlers.generateProfessionalFeedback({
        mode,
        targetCareer: cleanCareer,
        profile: sanitizePayloadStrings(profile) as Parameters<typeof generateProfessionalFeedback>[0]['profile'],
        inputText: typeof inputText === 'string' ? sanitizeTextInput(inputText, 6000) : undefined,
        question: cleanQuestion,
        answer: cleanAnswer,
      });
      res.json(data);
    } catch (err) {
      const formatted = formatSafeApiError(err);
      res.status(formatted.status).json({ error: formatted.error, code: formatted.code });
    }
  });

  app.post('/api/ai/agent', async (req, res) => {
    try {
      const { message, history, context } = req.body ?? {};
      const cleanMessage = sanitizeTextInput(message, 4000);
      if (!cleanMessage) {
        res.status(400).json({
          error: 'Message text is required.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }
      const cleanHistory = Array.isArray(history)
        ? history.slice(-16).map((item) => ({
            role: item?.role === 'assistant' ? ('assistant' as const) : ('user' as const),
            content: sanitizeTextInput(item?.content, 3000),
          }))
        : [];
      const data = await handlers.runCareerAgent({
        message: cleanMessage,
        history: cleanHistory,
        context: isPlainObject(context) ? sanitizePayloadStrings(context) : {},
      });
      res.json(data);
    } catch (err) {
      const formatted = formatSafeApiError(err);
      res.status(formatted.status).json({ error: formatted.error, code: formatted.code });
    }
  });

  // Explicit 404 JSON for unknown /api routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.', code: 'NOT_FOUND' });
  });

  app.use(apiFallbackErrorHandler);

  return app;
}

/**
 * Starts the CareerOS HTTP server on PORT (default 3000) with Vite middleware in dev
 * or static dist serving in production.
 */
async function startServer(): Promise<void> {
  const app = createApp();

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    process.stdout.write(`CareerOS server listening on http://0.0.0.0:${PORT}\n`);
  });
}

if (process.env.VITEST !== 'true' && process.env.NODE_ENV !== 'test') {
  startServer().catch((err) => {
    console.error('Failed to start CareerOS server:', err);
    process.exit(1);
  });
}
