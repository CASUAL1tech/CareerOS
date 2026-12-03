import { SAMPLE_OPPORTUNITIES, computeOpportunityFit } from '../data/opportunities';
import type { CareerWorkspaceState, NavSection } from '../types/career';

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

export function computeDerivedMetrics(state: CareerWorkspaceState): DerivedMetrics {
  const allMilestones = state.roadmap.phases.flatMap((p) => p.milestones);
  const totalMilestones = allMilestones.length;
  const completedMilestones = allMilestones.filter((m) => m.completed).length;

  let totalTasks = 0;
  let completedTasks = 0;
  for (const m of allMilestones) {
    totalTasks += m.practicalTasks.length;
    completedTasks += m.completed
      ? m.practicalTasks.length
      : Math.min(m.completedTaskIndexes.length, m.practicalTasks.length);
  }

  const roadmapPercent =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : totalMilestones > 0
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0;

  const weeklyHoursLogged = Number(
    state.weeklyActivity.reduce((sum, pt) => sum + pt.hoursLogged, 0).toFixed(1)
  );
  const weeklyHoursTarget = Math.max(1, state.profile.weeklyHours || 12);
  const weeklyCompletionPercent = Math.min(
    100,
    Math.round((weeklyHoursLogged / weeklyHoursTarget) * 100)
  );

  const skillGapsRemaining = state.learningPlan.skillGaps.filter((s) => !s.completed).length;
  const completedSkillGaps = state.learningPlan.skillGaps.filter((s) => s.completed).length;

  const activeProjectsCount = state.projects.filter(
    (p) => p.status === 'in_progress' || p.selected
  ).length;
  const completedProjectsCount = state.projects.filter((p) => p.status === 'completed').length;
  const savedOpportunitiesCount = Object.keys(state.savedOpportunities).length;

  // Transparent dynamic readiness blending AI baseline + live task/project progress
  const baseReadiness = state.profileSummary.readinessEstimate || 55;
  const progressBonus = Math.min(
    20,
    Math.round(roadmapPercent * 0.14 + completedProjectsCount * 3 + completedSkillGaps * 2)
  );
  const readinessScore = Math.min(96, Math.max(20, Math.round(baseReadiness * 0.8 + progressBonus + 10)));

  // Dynamically determine "Your Next Best Move" based on actual live progress
  const firstUnfinishedMilestone = allMilestones.find((m) => !m.completed);
  const activeProject = state.projects.find((p) => p.selected || p.status === 'in_progress');
  const topHighPriorityGap = state.learningPlan.skillGaps.find(
    (g) => !g.completed && g.priority === 'High'
  );

  let dynamicNextBestMove = {
    ...state.profileSummary.nextBestMove,
    actionLabel: 'Open Roadmap',
  };

  if (firstUnfinishedMilestone) {
    const nextTaskIndex = firstUnfinishedMilestone.practicalTasks.findIndex(
      (_, idx) => !firstUnfinishedMilestone.completedTaskIndexes.includes(idx)
    );
    const taskText =
      nextTaskIndex >= 0
        ? firstUnfinishedMilestone.practicalTasks[nextTaskIndex]
        : firstUnfinishedMilestone.objective;
    dynamicNextBestMove = {
      title: `Complete: ${firstUnfinishedMilestone.title}`,
      rationale: `Next concrete task — ${taskText}`,
      estimatedTime: `${Math.max(1, Math.round(weeklyHoursTarget / 4))} hrs this week`,
      targetSection: 'roadmap',
      actionLabel: 'Continue Roadmap',
    };
  } else if (activeProject && activeProject.completedMilestones.length < activeProject.milestones.length) {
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
    activeSkillsCount: state.profile.currentSkills.length,
    skillGapsRemaining,
    readinessScore,
    activeProjectsCount,
    completedProjectsCount,
    savedOpportunitiesCount,
    dynamicNextBestMove,
  };
}

export function buildAgentContextPayload(state: CareerWorkspaceState) {
  const metrics = computeDerivedMetrics(state);

  const unfinishedMilestones = state.roadmap.phases.flatMap((phase) =>
    phase.milestones
      .filter((m) => !m.completed)
      .map((m) => ({
        phase: phase.phaseName,
        title: m.title,
        remainingTasks: m.practicalTasks.filter((_, i) => !m.completedTaskIndexes.includes(i)),
      }))
  );

  const completedMilestoneTitles = state.roadmap.phases.flatMap((phase) =>
    phase.milestones.filter((m) => m.completed).map((m) => m.title)
  );

  const savedOppSummaries = Object.values(state.savedOpportunities).map((saved) => {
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
    neglectedOrOpenSkillGaps: state.learningPlan.skillGaps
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
