import 'dotenv/config';
import express from 'express';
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function formatApiError(err: unknown): { status: number; error: string } {
  const message = err instanceof Error ? err.message : String(err);
  if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('GEMINI_API_KEY')) {
    return {
      status: 503,
      error: 'Gemini API authentication failed. Please verify your API key in Settings > Secrets.',
    };
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return {
      status: 429,
      error: 'Gemini rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    error: message || 'An unexpected server error occurred while calling Gemini.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'CareerOS' });
  });

  app.post('/api/ai/profile-summary', async (req, res) => {
    try {
      const { profile } = req.body ?? {};
      if (!profile || typeof profile !== 'object') {
        res.status(400).json({ error: 'A valid student profile object is required.' });
        return;
      }
      const data = await generateProfileSummary(profile);
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.error });
    }
  });

  app.post('/api/ai/discover-careers', async (req, res) => {
    try {
      const { profile } = req.body ?? {};
      if (!profile || typeof profile !== 'object') {
        res.status(400).json({ error: 'A valid student profile object is required.' });
        return;
      }
      const data = await discoverCareers(profile);
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.error });
    }
  });

  app.post('/api/ai/generate-roadmap', async (req, res) => {
    try {
      const { profile, targetCareer } = req.body ?? {};
      if (!profile || typeof targetCareer !== 'string' || !targetCareer.trim()) {
        res.status(400).json({ error: 'Both profile and targetCareer are required.' });
        return;
      }
      const data = await generateRoadmap(profile, targetCareer.trim());
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.error });
    }
  });

  app.post('/api/ai/learning-plan', async (req, res) => {
    try {
      const { profile, targetCareer } = req.body ?? {};
      if (!profile || typeof targetCareer !== 'string' || !targetCareer.trim()) {
        res.status(400).json({ error: 'Both profile and targetCareer are required.' });
        return;
      }
      const data = await generateLearningPlan(profile, targetCareer.trim());
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.error });
    }
  });

  app.post('/api/ai/generate-projects', async (req, res) => {
    try {
      const { profile, targetCareer } = req.body ?? {};
      if (!profile || typeof targetCareer !== 'string' || !targetCareer.trim()) {
        res.status(400).json({ error: 'Both profile and targetCareer are required.' });
        return;
      }
      const data = await generateProjects(profile, targetCareer.trim());
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.error });
    }
  });

  app.post('/api/ai/project-blueprint', async (req, res) => {
    try {
      const { project, mode, targetCareer } = req.body ?? {};
      if (!project || (mode !== 'plan' && mode !== 'readme')) {
        res.status(400).json({ error: 'Valid project and mode ("plan" | "readme") are required.' });
        return;
      }
      const data = await generateProjectBlueprint(project, mode, String(targetCareer || 'Software Engineering'));
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.error });
    }
  });

  app.post('/api/ai/professional-feedback', async (req, res) => {
    try {
      const { mode, targetCareer, profile, inputText, question, answer } = req.body ?? {};
      if (
        !profile ||
        typeof targetCareer !== 'string' ||
        !['resume', 'linkedin', 'interview-questions', 'interview-evaluate'].includes(mode)
      ) {
        res.status(400).json({ error: 'Valid mode, targetCareer, and profile are required.' });
        return;
      }
      const data = await generateProfessionalFeedback({
        mode,
        targetCareer,
        profile,
        inputText,
        question,
        answer,
      });
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.error });
    }
  });

  app.post('/api/ai/agent', async (req, res) => {
    try {
      const { message, history, context } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Message text is required.' });
        return;
      }
      const data = await runCareerAgent({
        message: message.trim().slice(0, 4000),
        history: Array.isArray(history) ? history : [],
        context: context && typeof context === 'object' ? context : {},
      });
      res.json(data);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.error });
    }
  });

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
    console.log(`CareerOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
