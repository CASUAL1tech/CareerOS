import { afterEach, describe, expect, it, vi } from 'vitest';
import { SAMPLE_OPPORTUNITIES, computeOpportunityFit } from '../src/data/opportunities';
import { getDefaultWorkspace } from '../src/data/presets';
import {
  fetchCareerDiscovery,
  fetchCareerRoadmap,
  fetchInterviewEvaluation,
  fetchInterviewQuestions,
  fetchLearningPlan,
  fetchLinkedInFeedback,
  fetchProjectBlueprint,
  fetchProjectIdeas,
  fetchResumeFeedback,
} from '../src/services/aiClient';

describe('CareerOS aiClient normalization & opportunity matching contracts', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('normalizes generated roadmaps, learning plans, project ideas, and discovery responses cleanly', async () => {
    const ws = getDefaultWorkspace();

    const fetchMock = vi
      .fn()
      // 1. fetchCareerDiscovery
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          disclaimer: 'AI-generated estimate',
          recommendations: [{ id: 'rec-1', title: 'Cloud Engineering', matchPercent: 84 }],
        }),
      })
      // 2. fetchCareerRoadmap (missing IDs should be normalized)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          careerTitle: '',
          overview: 'Cloud path',
          phases: [
            {
              id: '',
              phaseName: 'Immediate Priorities',
              timeframe: 'Week 1-2',
              focusSummary: 'Containers',
              milestones: [
                {
                  id: '',
                  title: 'Containerize API',
                  objective: 'Build multi-stage Dockerfile',
                  requiredSkills: ['Docker'],
                  recommendedResources: ['Docker docs'],
                  practicalTasks: ['Write Dockerfile'],
                  expectedOutcome: 'Running container',
                },
              ],
            },
          ],
        }),
      })
      // 3. fetchLearningPlan
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          skillGaps: [
            {
              id: '',
              skill: 'Docker',
              tier: 'Beginner',
              currentLevel: 20,
              targetLevel: 75,
              priority: 'High',
              studyTopic: 'Multi-stage builds',
              resourceNote: 'Official Docker reference',
            },
          ],
          weeklySchedule: [{ day: 'Mon', hours: 2, focus: 'Docker', deliverable: 'Image built' }],
          codingExercises: [
            {
              id: '',
              title: 'Healthcheck container',
              difficulty: 'Beginner',
              estimatedMinutes: 45,
              prompt: 'Add healthcheck',
              concepts: ['Docker'],
            },
          ],
          assessmentQuestions: [
            {
              id: '',
              skillArea: 'Docker',
              question: 'Why use multi-stage builds?',
              options: ['Smaller images', 'Slower builds'],
              correctIndex: 0,
              explanation: 'Drops build-time dependencies.',
            },
          ],
        }),
      })
      // 4. fetchProjectIdeas
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          projects: [
            {
              id: '',
              title: 'API Latency Profiler',
              description: 'CLI latency inspector',
              difficulty: 'Intermediate',
              technologies: ['TypeScript'],
              skillsGained: ['Observability'],
              estimatedEffort: '2 weeks',
              portfolioValue: 'High signal',
              milestones: ['Build CLI', 'Add histogram'],
            },
          ],
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    const discovery = await fetchCareerDiscovery(ws.profile);
    expect(discovery.disclaimer).toBe('AI-generated estimate');
    expect(discovery.generatedAt).toBeTruthy();

    const roadmap = await fetchCareerRoadmap(ws.profile, 'Cloud Engineering');
    expect(roadmap.careerTitle).toBe('Cloud Engineering');
    expect(roadmap.phases[0].id).toBe('phase-1');
    expect(roadmap.phases[0].milestones[0].id).toBe('ms-1-1');
    expect(roadmap.phases[0].milestones[0].completed).toBe(false);
    expect(roadmap.phases[0].milestones[0].completedTaskIndexes).toEqual([]);

    const plan = await fetchLearningPlan(ws.profile, 'Cloud Engineering');
    expect(plan.skillGaps[0].id).toBe('sg-1');
    expect(plan.skillGaps[0].completed).toBe(false);
    expect(plan.weeklySchedule[0].completed).toBe(false);
    expect(plan.codingExercises[0].id).toBe('ex-1');
    expect(plan.assessmentQuestions[0].id).toBe('aq-1');

    const projects = await fetchProjectIdeas(ws.profile, 'Cloud Engineering');
    expect(projects).toHaveLength(1);
    expect(projects[0].status).toBe('idea');
    expect(projects[0].saved).toBe(false);
    expect(projects[0].completedMilestones).toEqual([]);
  });

  it('sends correct payloads for project blueprints and all professional profile feedback endpoints', async () => {
    const ws = getDefaultWorkspace();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await fetchProjectBlueprint(ws.projects[0], 'readme', 'AI and Machine Learning');
    await fetchResumeFeedback(ws.profile, 'AI and Machine Learning', 'My resume draft');
    await fetchLinkedInFeedback(ws.profile, 'AI and Machine Learning', 'My bio');
    await fetchInterviewQuestions(ws.profile, 'AI and Machine Learning');
    await fetchInterviewEvaluation(ws.profile, 'AI and Machine Learning', 'Explain RAG?', 'Retrieve then generate.');

    expect(fetchMock).toHaveBeenCalledTimes(5);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/ai/project-blueprint');
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toMatchObject({ mode: 'resume' });
    expect(JSON.parse(fetchMock.mock.calls[2][1].body)).toMatchObject({ mode: 'linkedin' });
    expect(JSON.parse(fetchMock.mock.calls[3][1].body)).toMatchObject({ mode: 'interview-questions' });
    expect(JSON.parse(fetchMock.mock.calls[4][1].body)).toMatchObject({
      mode: 'interview-evaluate',
      question: 'Explain RAG?',
    });
  });

  it('computes Strong Fit, Growing Fit, and Stretch Goal bands accurately across sample opportunities', () => {
    const mlOpp = SAMPLE_OPPORTUNITIES.find((o) => o.id === 'opp-ai-systems-hack')!;
    expect(mlOpp).toBeDefined();

    const strong = computeOpportunityFit(
      ['python', 'TypeScript', 'REST APIs', 'Machine Learning', 'Git'],
      'AI and Machine Learning',
      mlOpp
    );
    expect(strong.label).toBe('Strong Fit');
    expect(strong.score).toBeGreaterThanOrEqual(72);
    expect(strong.missingSkills).toEqual([]);

    const growing = computeOpportunityFit(['Python', 'Git'], 'AI and Machine Learning', mlOpp);
    expect(growing.label).toBe('Growing Fit');
    expect(growing.score).toBeGreaterThanOrEqual(48);
    expect(growing.score).toBeLessThan(72);

    const stretch = computeOpportunityFit(['C'], 'Cybersecurity', mlOpp);
    expect(stretch.label).toBe('Stretch Goal');
    expect(stretch.score).toBeLessThan(48);
  });
});
