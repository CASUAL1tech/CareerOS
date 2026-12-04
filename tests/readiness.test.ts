import { describe, expect, it } from 'vitest';
import { SAMPLE_OPPORTUNITIES, computeOpportunityFit } from '../src/data/opportunities';
import { getDefaultWorkspace } from '../src/data/presets';
import type { CareerWorkspaceState, SkillGapItem } from '../src/types/career';
import {
  buildAgentContextPayload,
  classifySkillStrength,
  computeCareerStageIndex,
  computeDerivedMetrics,
  filterSkillGapsByTier,
  getReadinessStatusLabel,
  sortSkillGapsByPriority,
} from '../src/utils/metrics';

function createEmptyWorkspace(): CareerWorkspaceState {
  return {
    profile: {
      id: 'empty',
      name: '',
      avatarUrl: '',
      educationLevel: '',
      academicYear: '',
      college: '',
      branch: '',
      favoriteSubjects: [],
      technicalInterests: [],
      nonTechnicalInterests: [],
      currentSkills: [],
      strengths: [],
      improvementAreas: [],
      targetCareerPaths: [],
      selectedCareer: '',
      weeklyHours: 0,
      learningStyle: '',
    },
    profileSummary: {
      headline: '',
      summary: '',
      readinessEstimate: 0,
      readinessExplanation: '',
      nextBestMove: {
        title: 'Start here',
        rationale: 'Add your first skill',
        estimatedTime: '30m',
        targetSection: 'roadmap',
      },
      keyInsights: [],
    },
    careerDiscovery: {
      disclaimer: '',
      recommendations: [],
      generatedAt: '',
    },
    roadmap: {
      id: 'empty-rm',
      careerTitle: '',
      overview: '',
      phases: [],
      generatedAt: '',
    },
    learningPlan: {
      skillGaps: [],
      weeklySchedule: [],
      codingExercises: [],
      assessmentQuestions: [],
      generatedAt: '',
    },
    projects: [],
    savedOpportunities: {},
    agentMessages: [],
    resumeData: {
      headline: '',
      educationSummary: '',
      experienceBullets: '',
      projectsSummary: '',
      skillsLine: '',
      linkedinAbout: '',
    },
    weeklyActivity: [],
    lastUpdated: '',
  };
}

describe('CareerOS readiness & metrics calculations', () => {
  it('handles an completely empty profile and zero milestones safely without NaN', () => {
    const metrics = computeDerivedMetrics(createEmptyWorkspace());

    expect(metrics.roadmapPercent).toBe(0);
    expect(metrics.completedMilestones).toBe(0);
    expect(metrics.totalMilestones).toBe(0);
    expect(metrics.readinessScore).toBe(0);
    expect(metrics.readinessLabel).toBe('Early Foundation');
    expect(metrics.weeklyHoursTarget).toBe(12);
    expect(metrics.weeklyHoursLogged).toBe(0);
    expect(metrics.weeklyCompletionPercent).toBe(0);
    expect(metrics.dynamicNextBestMove.targetSection).toBe('roadmap');
  });

  it('sanitizes invalid, negative, NaN, and out-of-bounds task indexes', () => {
    const workspace = createEmptyWorkspace();
    workspace.profile.weeklyHours = -10;
    workspace.profile.currentSkills = ['Python'];
    workspace.profileSummary.readinessEstimate = Number.NaN;
    workspace.weeklyActivity = [
      { day: 'Mon', hoursLogged: Number.NaN, targetHours: 2 },
      { day: 'Tue', hoursLogged: -3, targetHours: 2 },
      { day: 'Wed', hoursLogged: 6, targetHours: 2 },
    ];
    workspace.roadmap.phases = [
      {
        id: 'p1',
        phaseName: 'Immediate',
        timeframe: 'Week 1',
        focusSummary: 'Foundations',
        milestones: [
          {
            id: 'm1',
            title: 'Build CLI',
            objective: 'Ship CLI',
            requiredSkills: ['Python'],
            recommendedResources: [],
            practicalTasks: ['Task A', 'Task B'],
            expectedOutcome: 'CLI shipped',
            completedTaskIndexes: [-1, 0, 0, 99],
            completed: false,
          },
        ],
      },
    ];

    const metrics = computeDerivedMetrics(workspace);
    expect(metrics.weeklyHoursTarget).toBe(12);
    expect(metrics.weeklyHoursLogged).toBe(6);
    expect(metrics.weeklyCompletionPercent).toBe(50);
    expect(metrics.completedTasks).toBe(1);
    expect(metrics.totalTasks).toBe(2);
    expect(metrics.roadmapPercent).toBe(50);
    expect(Number.isFinite(metrics.readinessScore)).toBe(true);
    expect(metrics.readinessScore).toBeGreaterThanOrEqual(15);
    expect(metrics.readinessScore).toBeLessThanOrEqual(98);
  });

  it('reaches 100% roadmap completion and caps readiness cleanly at maximum', () => {
    const workspace = getDefaultWorkspace();
    workspace.profileSummary.readinessEstimate = 98;
    workspace.roadmap.phases = workspace.roadmap.phases.map((phase) => ({
      ...phase,
      milestones: phase.milestones.map((m) => ({
        ...m,
        completed: true,
        completedTaskIndexes: m.practicalTasks.map((_, idx) => idx),
      })),
    }));
    workspace.projects = workspace.projects.map((p) => ({
      ...p,
      status: 'completed',
      completedMilestones: p.milestones.map((_, idx) => idx),
    }));
    workspace.learningPlan.skillGaps = workspace.learningPlan.skillGaps.map((g) => ({
      ...g,
      completed: true,
    }));

    const metrics = computeDerivedMetrics(workspace);
    expect(metrics.roadmapPercent).toBe(100);
    expect(metrics.completedMilestones).toBe(metrics.totalMilestones);
    expect(metrics.readinessScore).toBeLessThanOrEqual(98);
    expect(metrics.readinessLabel).toBe('Interview Ready');
    expect(computeCareerStageIndex(metrics.readinessScore, metrics.roadmapPercent)).toBe(2);
  });

  it('sorts skill gaps by completion, priority, and largest gap delta, and filters by tier', () => {
    const sampleGaps: SkillGapItem[] = [
      {
        id: 'g1',
        skill: 'Completed High',
        tier: 'Advanced',
        currentLevel: 40,
        targetLevel: 90,
        priority: 'High',
        studyTopic: 'Done',
        resourceNote: '',
        completed: true,
      },
      {
        id: 'g2',
        skill: 'Foundational Gap',
        tier: 'Beginner',
        currentLevel: 30,
        targetLevel: 80,
        priority: 'Foundational',
        studyTopic: 'Basics',
        resourceNote: '',
        completed: false,
      },
      {
        id: 'g3',
        skill: 'High Small Delta',
        tier: 'Intermediate',
        currentLevel: 65,
        targetLevel: 80,
        priority: 'High',
        studyTopic: 'Tuning',
        resourceNote: '',
        completed: false,
      },
      {
        id: 'g4',
        skill: 'High Large Delta',
        tier: 'Advanced',
        currentLevel: 20,
        targetLevel: 85,
        priority: 'High',
        studyTopic: 'Architecture',
        resourceNote: '',
        completed: false,
      },
      {
        id: 'g5',
        skill: 'Medium Gap',
        tier: 'Intermediate',
        currentLevel: 40,
        targetLevel: 80,
        priority: 'Medium',
        studyTopic: 'Testing',
        resourceNote: '',
        completed: false,
      },
    ];

    const sorted = sortSkillGapsByPriority(sampleGaps);
    expect(sorted.map((g) => g.id)).toEqual(['g4', 'g3', 'g5', 'g2', 'g1']);

    const intermediateOnly = filterSkillGapsByTier(sorted, 'Intermediate');
    expect(intermediateOnly.map((g) => g.id)).toEqual(['g3', 'g5']);
    expect(filterSkillGapsByTier(sorted, 'All')).toHaveLength(5);
  });

  it('classifies skill strength bands, readiness labels, and opportunity fit accurately', () => {
    expect(classifySkillStrength(80, 85)).toBe('Strong');
    expect(classifySkillStrength(55, 85)).toBe('Moderate');
    expect(classifySkillStrength(25, 85)).toBe('Needs Focus');
    expect(classifySkillStrength(10, 90, true)).toBe('Strong');

    expect(getReadinessStatusLabel(86)).toBe('Interview Ready');
    expect(getReadinessStatusLabel(72)).toBe('Strong Trajectory');
    expect(getReadinessStatusLabel(56)).toBe('Building Momentum');
    expect(getReadinessStatusLabel(30)).toBe('Early Foundation');

    const opp = SAMPLE_OPPORTUNITIES[0];
    const fullFit = computeOpportunityFit(opp.requiredSkills, opp.careerRelevance[0], opp);
    const zeroFit = computeOpportunityFit([], 'Unrelated Domain', opp);
    expect(fullFit.score).toBeGreaterThan(zeroFit.score);
    expect(fullFit.missingSkills).toHaveLength(0);

    const context = buildAgentContextPayload(getDefaultWorkspace());
    expect(context.studentProfile.name).toBeTruthy();
    expect(context.liveProgressMetrics.estimatedReadiness).toBeGreaterThan(0);
  });

  it('transitions dynamicNextBestMove from roadmap -> active project -> high-priority skill gap', () => {
    const ws = getDefaultWorkspace();
    // 1. Default has unfinished roadmap milestone -> targets roadmap
    expect(computeDerivedMetrics(ws).dynamicNextBestMove.targetSection).toBe('roadmap');

    // 2. Complete all roadmap milestones -> falls through to active incomplete project
    ws.roadmap.phases = ws.roadmap.phases.map((p) => ({
      ...p,
      milestones: p.milestones.map((m) => ({
        ...m,
        completed: true,
        completedTaskIndexes: m.practicalTasks.map((_, i) => i),
      })),
    }));
    const afterRoadmap = computeDerivedMetrics(ws);
    expect(afterRoadmap.dynamicNextBestMove.targetSection).toBe('projects');

    // 3. Complete all projects -> falls through to highest-priority open skill gap
    ws.projects = ws.projects.map((proj) => ({
      ...proj,
      status: 'completed',
      selected: false,
      completedMilestones: proj.milestones.map((_, i) => i),
    }));
    const afterProjects = computeDerivedMetrics(ws);
    expect(afterProjects.dynamicNextBestMove.targetSection).toBe('learn');
    expect(afterProjects.dynamicNextBestMove.title).toContain('Close High-Priority Skill Gap');
  });

  it('maps career stage index monotonically across readiness/roadmap thresholds', () => {
    expect(computeCareerStageIndex(30, 10)).toBe(0);
    expect(computeCareerStageIndex(75, 65)).toBe(1);
    expect(computeCareerStageIndex(95, 95)).toBe(2);
    expect(computeCareerStageIndex(Number.NaN, -50)).toBe(0);
  });
});
