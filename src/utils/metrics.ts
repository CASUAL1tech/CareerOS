import { SAMPLE_OPPORTUNITIES, computeOpportunityFit } from '../data/opportunities';
import type { CareerWorkspaceState, NavSection, SkillGapItem } from '../types/career';

export type SkillStrengthBand = 'Strong' | 'Moderate' | 'Needs Focus';

export interface DerivedMetrics {
  roadmapPercent: number;
  completedMilestones: number;
  totalMilestones: number;
  completedTasks: number;
  totalTasks: number;
  weeklyHoursLogged: number;
  weeklyHoursTarget: number;
  weeklyCompletionPercent: number;
  activeSkillsCount: number;
  skillGapsRemaining: number;
  readinessScore: number;
  readinessLabel: string;
  activeProjectsCount: number;
  completedProjectsCount: number;
  savedOpportunitiesCount: number;
  dynamicNextBestMove: {
    title: string;
    rationale: string;
    estimatedTime: string;
    targetSection: NavSection;
    actionLabel: string;
  };
}

export interface AgentContextPayload {
  [key: string]: unknown;
  studentProfile: {
    name: string;
    educationLevel: string;
    academicYear: string;
    college: string;
    branch: string;
    selectedCareer: string;
    targetCareerPaths: string[];
    currentSkills: string[];
    strengths: string[];
    improvementAreas: string[];
    weeklyHoursAvailable: number;
    learningStyle: string;
  };
  liveProgressMetrics: {
    roadmapCompletionPercent: number;
    completedMilestonesCount: number;
    totalMilestonesCount: number;
    weeklyHoursLogged: number;
    weeklyHoursTarget: number;
    estimatedReadiness: number;
  };
  completedMilestones: string[];
  unfinishedMilestones: Array<{
    phase: string;
    title: string;
    remainingTasks: string[];
  }>;
  neglectedOrOpenSkillGaps: Array<{
    skill: string;
    tier: SkillGapItem['tier'];
    priority: SkillGapItem['priority'];
    currentLevel: number;
    targetLevel: number;
  }>;
  projects: Array<{
    title: string;
    difficulty: string;
    status: string;
    selected: boolean;
    completedMilestones: number;
    totalMilestones: number;
    hasGithubUrl: boolean;
  }>;
  savedOpportunities: Array<{
    name: string;
    category: string;
    status: string;
    fitScore: number | null;
    missingSkills: string[];
    notes: string;
  }>;
}

const PRIORITY_WEIGHT: Record<SkillGapItem['priority'], number> = {
  High: 3,
  Medium: 2,
  Foundational: 1,
};

function sanitizeFiniteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Classifies a student's current proficiency relative to a role target into a visual readiness band.
 */
export function classifySkillStrength(
  currentLevel: number,
  targetLevel: number,
  completed = false
): SkillStrengthBand {
  if (completed) return 'Strong';
  const safeCurrent = clamp(sanitizeFiniteNumber(currentLevel, 0), 0, 100);
  const safeTarget = clamp(sanitizeFiniteNumber(targetLevel, 80), 1, 100);
  const ratio = safeCurrent / safeTarget;
  if (ratio >= 0.8 || safeCurrent >= 75) return 'Strong';
  if (ratio >= 0.55 || safeCurrent >= 50) return 'Moderate';
  return 'Needs Focus';
}

/**
 * Returns a human-readable readiness status label for a computed career readiness percentage.
 */
export function getReadinessStatusLabel(readinessScore: number): string {
  const safe = clamp(sanitizeFiniteNumber(readinessScore, 0), 0, 100);
  if (safe >= 82) return 'Interview Ready';
  if (safe >= 68) return 'Strong Trajectory';
  if (safe >= 50) return 'Building Momentum';
  return 'Early Foundation';
}

/**
 * Sorts skill gaps by incomplete status first, then priority (High -> Medium -> Foundational),
 * then largest remaining gap delta.
 */
export function sortSkillGapsByPriority(gaps: SkillGapItem[]): SkillGapItem[] {
  return [...gaps].sort((a, b) => {
    const aDone = Boolean(a.completed) ? 1 : 0;
    const bDone = Boolean(b.completed) ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;

    const pDiff = (PRIORITY_WEIGHT[b.priority] ?? 0) - (PRIORITY_WEIGHT[a.priority] ?? 0);
    if (pDiff !== 0) return pDiff;

    const aDelta = sanitizeFiniteNumber(a.targetLevel, 80) - sanitizeFiniteNumber(a.currentLevel, 0);
    const bDelta = sanitizeFiniteNumber(b.targetLevel, 80) - sanitizeFiniteNumber(b.currentLevel, 0);
    return bDelta - aDelta;
  });
}

/**
 * Filters skill gaps by difficulty tier while preserving input order.
 */
export function filterSkillGapsByTier(
  gaps: SkillGapItem[],
  tier: 'All' | SkillGapItem['tier']
): SkillGapItem[] {
  if (tier === 'All') return [...gaps];
  return gaps.filter((gap) => gap.tier === tier);
}

/**
 * Determines the active stage index (0..3) on the 4-step Career Path Timeline.
 */
export function computeCareerStageIndex(readinessScore: number, roadmapPercent: number): number {
  const safeReadiness = clamp(sanitizeFiniteNumber(readinessScore, 0), 0, 100);
  const safeRoadmap = clamp(sanitizeFiniteNumber(roadmapPercent, 0), 0, 100);
  const blended = safeReadiness * 0.6 + safeRoadmap * 0.4;
  if (blended >= 90) return 2;
  if (blended >= 68) return 1;
  return 0;
}

/**
 * Computes live, deterministic workspace metrics, readiness estimate, and "Your Next Best Move"
 * from the active student workspace state, safely handling empty or malformed boundary inputs.
 */
export function computeDerivedMetrics(state: CareerWorkspaceState): DerivedMetrics {
  const phases = Array.isArray(state.roadmap?.phases) ? state.roadmap.phases : [];
  const allMilestones = phases.flatMap((p) => (Array.isArray(p.milestones) ? p.milestones : []));
  const totalMilestones = allMilestones.length;
  const completedMilestones = allMilestones.filter((m) => Boolean(m.completed)).length;

  let totalTasks = 0;
  let completedTasks = 0;
  for (const m of allMilestones) {
    const tasks = Array.isArray(m.practicalTasks) ? m.practicalTasks : [];
    const completedIdx = Array.isArray(m.completedTaskIndexes) ? m.completedTaskIndexes : [];
    const validUniqueCompleted = new Set(
      completedIdx.filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < tasks.length)
    ).size;

    totalTasks += tasks.length;
    completedTasks += m.completed ? tasks.length : Math.min(validUniqueCompleted, tasks.length);
  }

  const roadmapPercent =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : totalMilestones > 0
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0;

  const weeklyActivity = Array.isArray(state.weeklyActivity) ? state.weeklyActivity : [];
  const weeklyHoursLogged = Number(
    weeklyActivity
      .reduce((sum, pt) => sum + Math.max(0, sanitizeFiniteNumber(pt?.hoursLogged, 0)), 0)
      .toFixed(1)
  );
  const rawWeeklyHours = sanitizeFiniteNumber(state.profile?.weeklyHours, 12);
  const weeklyHoursTarget = Math.max(1, Math.min(80, Math.round(rawWeeklyHours > 0 ? rawWeeklyHours : 12)));
  const weeklyCompletionPercent = clamp(Math.round((weeklyHoursLogged / weeklyHoursTarget) * 100), 0, 100);

  const skillGaps = Array.isArray(state.learningPlan?.skillGaps) ? state.learningPlan.skillGaps : [];
  const skillGapsRemaining = skillGaps.filter((s) => !s.completed).length;
  const completedSkillGaps = skillGaps.filter((s) => Boolean(s.completed)).length;

  const projects = Array.isArray(state.projects) ? state.projects : [];
  const activeProjectsCount = projects.filter((p) => p.status === 'in_progress' || p.selected).length;
  const completedProjectsCount = projects.filter((p) => p.status === 'completed').length;
  const savedOpportunitiesCount = Object.keys(state.savedOpportunities ?? {}).length;

  const currentSkills = Array.isArray(state.profile?.currentSkills) ? state.profile.currentSkills : [];
  const rawBase = sanitizeFiniteNumber(state.profileSummary?.readinessEstimate, 0);
  const hasAnySignal =
    rawBase > 0 || currentSkills.length > 0 || completedTasks > 0 || completedProjectsCount > 0;

  let readinessScore = 0;
  if (hasAnySignal) {
    const baseReadiness = clamp(rawBase > 0 ? rawBase : Math.min(55, currentSkills.length * 8), 0, 100);
    const progressBonus = Math.min(
      24,
      Math.round(roadmapPercent * 0.16 + completedProjectsCount * 3 + completedSkillGaps * 2)
    );
    readinessScore = clamp(Math.round(baseReadiness * 0.78 + progressBonus + 8), 15, 98);
  }

  const readinessLabel = getReadinessStatusLabel(readinessScore);

  const firstUnfinishedMilestone = allMilestones.find((m) => !m.completed);
  const activeProject = projects.find((p) => p.selected || p.status === 'in_progress');
  const sortedGaps = sortSkillGapsByPriority(skillGaps);
  const topHighPriorityGap = sortedGaps.find((g) => !g.completed && g.priority === 'High');

  const fallbackNextMove = state.profileSummary?.nextBestMove ?? {
    title: 'Define Your First Career Milestone',
    rationale: 'Generate a personalized 90-day roadmap to unlock weekly tasks and skill checkpoints.',
    estimatedTime: '15 mins setup',
    targetSection: 'roadmap' as NavSection,
  };

  let dynamicNextBestMove = {
    ...fallbackNextMove,
    actionLabel: 'Open Roadmap',
  };

  if (firstUnfinishedMilestone) {
    const tasks = Array.isArray(firstUnfinishedMilestone.practicalTasks)
      ? firstUnfinishedMilestone.practicalTasks
      : [];
    const doneIdx = Array.isArray(firstUnfinishedMilestone.completedTaskIndexes)
      ? firstUnfinishedMilestone.completedTaskIndexes
      : [];
    const nextTaskIndex = tasks.findIndex((_, idx) => !doneIdx.includes(idx));
    const taskText =
      nextTaskIndex >= 0 ? tasks[nextTaskIndex] : firstUnfinishedMilestone.objective;
    dynamicNextBestMove = {
      title: `Complete: ${firstUnfinishedMilestone.title}`,
      rationale: `Next concrete task — ${taskText}`,
      estimatedTime: `${Math.max(1, Math.round(weeklyHoursTarget / 4))} hrs this week`,
      targetSection: 'roadmap',
      actionLabel: 'Continue Roadmap',
    };
  } else if (
    activeProject &&
    (activeProject.completedMilestones?.length ?? 0) < (activeProject.milestones?.length ?? 0)
  ) {
    const nextStep = activeProject.milestones.find(
      (_, idx) => !activeProject.completedMilestones.includes(idx)
    );
    dynamicNextBestMove = {
      title: `Advance ${activeProject.title}`,
      rationale: nextStep
        ? `Next project milestone — ${nextStep}`
        : 'Record your GitHub repository link and generate a recruiter-ready README.',
      estimatedTime: '2–3 hrs session',
      targetSection: 'projects',
      actionLabel: 'Open Project Studio',
    };
  } else if (topHighPriorityGap) {
    dynamicNextBestMove = {
      title: `Close High-Priority Skill Gap: ${topHighPriorityGap.skill}`,
      rationale: `Focus topic — ${topHighPriorityGap.studyTopic}`,
      estimatedTime: '2 hrs focused study',
      targetSection: 'learn',
      actionLabel: 'Start Learning Block',
    };
  }

  return {
    roadmapPercent,
    completedMilestones,
    totalMilestones,
    completedTasks,
    totalTasks,
    weeklyHoursLogged,
    weeklyHoursTarget,
    weeklyCompletionPercent,
    activeSkillsCount: currentSkills.length,
    skillGapsRemaining,
    readinessScore,
    readinessLabel,
    activeProjectsCount,
    completedProjectsCount,
    savedOpportunitiesCount,
    dynamicNextBestMove,
  };
}

/**
 * Serializes live student progress, roadmap state, open skill gaps, projects, and tracked
 * opportunities into a structured context payload for the CareerOS AI agent.
 */
export function buildAgentContextPayload(state: CareerWorkspaceState): AgentContextPayload {
  const metrics = computeDerivedMetrics(state);
  const phases = Array.isArray(state.roadmap?.phases) ? state.roadmap.phases : [];

  const unfinishedMilestones = phases.flatMap((phase) =>
    phase.milestones
      .filter((m) => !m.completed)
      .map((m) => ({
        phase: phase.phaseName,
        title: m.title,
        remainingTasks: m.practicalTasks.filter((_, i) => !m.completedTaskIndexes.includes(i)),
      }))
  );

  const completedMilestoneTitles = phases.flatMap((phase) =>
    phase.milestones.filter((m) => m.completed).map((m) => m.title)
  );

  const savedOppSummaries = Object.values(state.savedOpportunities ?? {}).map((saved) => {
    const opp = SAMPLE_OPPORTUNITIES.find((o) => o.id === saved.opportunityId);
    const fit = opp
      ? computeOpportunityFit(state.profile.currentSkills, state.profile.selectedCareer, opp)
      : null;
    return {
      name: opp?.name ?? saved.opportunityId,
      category: opp?.category ?? 'Opportunity',
      status: saved.status,
      fitScore: fit?.score ?? null,
      missingSkills: fit?.missingSkills ?? [],
      notes: saved.notes,
    };
  });

  return {
    studentProfile: {
      name: state.profile.name,
      educationLevel: state.profile.educationLevel,
      academicYear: state.profile.academicYear,
      college: state.profile.college,
      branch: state.profile.branch,
      selectedCareer: state.profile.selectedCareer,
      targetCareerPaths: state.profile.targetCareerPaths,
      currentSkills: state.profile.currentSkills,
      strengths: state.profile.strengths,
      improvementAreas: state.profile.improvementAreas,
      weeklyHoursAvailable: state.profile.weeklyHours,
      learningStyle: state.profile.learningStyle,
    },
    liveProgressMetrics: {
      roadmapCompletionPercent: metrics.roadmapPercent,
      completedMilestonesCount: metrics.completedMilestones,
      totalMilestonesCount: metrics.totalMilestones,
      weeklyHoursLogged: metrics.weeklyHoursLogged,
      weeklyHoursTarget: metrics.weeklyHoursTarget,
      estimatedReadiness: metrics.readinessScore,
    },
    completedMilestones: completedMilestoneTitles,
    unfinishedMilestones: unfinishedMilestones.slice(0, 6),
    neglectedOrOpenSkillGaps: sortSkillGapsByPriority(state.learningPlan.skillGaps)
      .filter((g) => !g.completed)
      .map((g) => ({
        skill: g.skill,
        tier: g.tier,
        priority: g.priority,
        currentLevel: g.currentLevel,
        targetLevel: g.targetLevel,
      })),
    projects: state.projects.map((p) => ({
      title: p.title,
      difficulty: p.difficulty,
      status: p.status,
      selected: p.selected,
      completedMilestones: p.completedMilestones.length,
      totalMilestones: p.milestones.length,
      hasGithubUrl: Boolean(p.githubUrl),
    })),
    savedOpportunities: savedOppSummaries,
  };
}
