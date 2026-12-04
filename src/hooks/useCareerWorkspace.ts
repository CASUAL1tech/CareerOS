import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { getDefaultWorkspace, getPresetPersonas } from '../data/presets';
import {
  fetchCareerDiscovery,
  fetchCareerRoadmap,
  fetchLearningPlan,
  fetchProfileSummary,
  fetchProjectBlueprint,
  fetchProjectIdeas,
  sendAgentMessage,
} from '../services/aiClient';
import {
  auth,
  isFirebaseConfigured,
  signInWithGoogle,
  signOutUser,
} from '../services/firebase';
import {
  clearLocalWorkspace,
  loadLocalWorkspace,
  loadWorkspaceFromFirestore,
  saveLocalWorkspace,
  saveWorkspaceToFirestore,
} from '../services/persistence';
import type {
  ApplicationStatus,
  CareerWorkspaceState,
  NavSection,
  ProjectItem,
  ResumeData,
  StudentProfile,
} from '../types/career';
import { buildAgentContextPayload, computeDerivedMetrics } from '../utils/metrics';

export interface WorkspaceNotification {
  id: string;
  title: string;
  detail: string;
  section: NavSection;
}

export interface WorkspaceToast {
  text: string;
  tone: 'info' | 'success' | 'error';
}

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'sync_error';

/**
 * Central state and action orchestration hook for CareerOS, managing local guest persistence,
 * optional Cloud Firestore sync, persona switching, onboarding, and all Gemini module handlers.
 */
export function useCareerWorkspace() {
  const [viewMode, setViewMode] = useState<'landing' | 'app'>('landing');
  const [activeSection, setActiveSection] = useState<NavSection>('overview');

  const [workspace, setWorkspace] = useState<CareerWorkspaceState>(() => {
    return loadLocalWorkspace() || getDefaultWorkspace();
  });

  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const syncTimerRef = useRef<number | null>(null);

  const [onboardingModal, setOnboardingModal] = useState<'create' | 'edit' | null>(null);
  const [onboardingSubmitting, setOnboardingSubmitting] = useState(false);
  const [onboardingError, setOnboardingError] = useState<string | null>(null);

  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);
  const [discoveryLoading, setDiscoveryLoading] = useState(false);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);
  const [learnLoading, setLearnLoading] = useState(false);
  const [learnError, setLearnError] = useState<string | null>(null);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [agentSending, setAgentSending] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);

  const [toast, setToast] = useState<WorkspaceToast | null>(null);

  const showToast = (text: string, tone: WorkspaceToast['tone'] = 'success') => {
    setToast({ text, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    saveLocalWorkspace(workspace);
  }, [workspace]);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setSyncStatus('syncing');
        try {
          const remote = await loadWorkspaceFromFirestore(user.uid, workspace);
          if (remote) {
            setWorkspace(remote);
          } else {
            await saveWorkspaceToFirestore(user.uid, workspace);
          }
          setSyncStatus('synced');
        } catch (err) {
          console.error('Firestore load/sync error:', err);
          setSyncStatus('sync_error');
        }
      } else {
        setSyncStatus('local');
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!firebaseUser || !isFirebaseConfigured) return;
    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
    }
    setSyncStatus('syncing');
    syncTimerRef.current = window.setTimeout(async () => {
      try {
        await saveWorkspaceToFirestore(firebaseUser.uid, workspace);
        setSyncStatus('synced');
      } catch (err) {
        console.error('Firestore background sync failed:', err);
        setSyncStatus('sync_error');
      }
    }, 1200);

    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [workspace, firebaseUser]);

  const personas = useMemo(() => getPresetPersonas(), []);
  const derivedMetrics = useMemo(() => computeDerivedMetrics(workspace), [workspace]);

  const notifications = useMemo<WorkspaceNotification[]>(() => {
    const list: WorkspaceNotification[] = [];
    if (derivedMetrics.roadmapPercent < 100) {
      list.push({
        id: 'notif-roadmap',
        title: derivedMetrics.dynamicNextBestMove.title,
        detail: `${derivedMetrics.completedTasks}/${derivedMetrics.totalTasks} roadmap tasks completed`,
        section: derivedMetrics.dynamicNextBestMove.targetSection,
      });
    }
    const unlinkedActive = workspace.projects.find((p) => p.selected && !p.githubUrl);
    if (unlinkedActive) {
      list.push({
        id: 'notif-github',
        title: `Attach GitHub link to ${unlinkedActive.title}`,
        detail: 'Recording your repo link strengthens your CareerOS AI & portfolio context.',
        section: 'projects',
      });
    }
    if (derivedMetrics.skillGapsRemaining > 0) {
      list.push({
        id: 'notif-skills',
        title: `${derivedMetrics.skillGapsRemaining} open skill gaps in ${workspace.profile.selectedCareer}`,
        detail: 'Complete a weekly study block or diagnostic quiz in Learn & Upskill.',
        section: 'learn',
      });
    }
    return list;
  }, [derivedMetrics, workspace.projects, workspace.profile.selectedCareer]);

  const handleLaunchDemo = (personaKey?: 'aarav' | 'maya' | 'marcus') => {
    if (personaKey) {
      const target = personas.find((p) => p.key === personaKey);
      if (target) {
        setWorkspace(target.build());
      }
    }
    setActiveSection('overview');
    setViewMode('app');
  };

  const handleSwitchPersona = (personaKey: 'aarav' | 'maya' | 'marcus') => {
    const target = personas.find((p) => p.key === personaKey);
    if (!target) return;
    setWorkspace(target.build());
    showToast(`Switched demo profile to ${target.label}.`);
  };

  const handleResetDemo = () => {
    clearLocalWorkspace();
    setWorkspace(getDefaultWorkspace());
    setActiveSection('overview');
    showToast('Demo workspace reset to default sample student (Aarav Sharma).', 'info');
  };

  const handleGoogleSignIn = async () => {
    if (!isFirebaseConfigured) {
      showToast('Firebase is not configured; using local guest persistence.', 'info');
      return;
    }
    setAuthBusy(true);
    try {
      const user = await signInWithGoogle();
      showToast(`Signed in as ${user.displayName || user.email}. Cloud Firestore sync active.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.',
        'error'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutUser();
      showToast('Signed out. Workspace continues in local Guest Mode.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to sign out.', 'error');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleOnboardingSubmit = async (
    updatedProfile: StudentProfile,
    regenerateWithAI: boolean
  ) => {
    setOnboardingSubmitting(true);
    setOnboardingError(null);
    try {
      let nextSummary = workspace.profileSummary;
      let nextDiscovery = workspace.careerDiscovery;

      if (regenerateWithAI) {
        const [summaryRes, discoveryRes] = await Promise.all([
          fetchProfileSummary(updatedProfile),
          fetchCareerDiscovery(updatedProfile),
        ]);
        nextSummary = summaryRes;
        nextDiscovery = discoveryRes;
      }

      setWorkspace((prev) => ({
        ...prev,
        profile: updatedProfile,
        profileSummary: nextSummary,
        careerDiscovery: nextDiscovery,
        lastUpdated: new Date().toISOString(),
      }));

      setOnboardingModal(null);
      setViewMode('app');
      setActiveSection('overview');
      showToast(
        regenerateWithAI
          ? `Profile updated and analyzed with Gemini for ${updatedProfile.name}.`
          : 'Student profile saved.'
      );
    } catch (err) {
      setOnboardingError(
        err instanceof Error
          ? err.message
          : 'Could not generate profile summary. Uncheck Gemini regeneration or retry.'
      );
    } finally {
      setOnboardingSubmitting(false);
    }
  };

  const handleRefreshInsights = async () => {
    setInsightsLoading(true);
    setInsightsError(null);
    try {
      const summary = await fetchProfileSummary(workspace.profile);
      setWorkspace((prev) => ({
        ...prev,
        profileSummary: summary,
        lastUpdated: new Date().toISOString(),
      }));
      showToast('Career insights refreshed with Gemini.');
    } catch (err) {
      setInsightsError(err instanceof Error ? err.message : 'Unable to refresh insights.');
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleLogStudyTime = (hours: number) => {
    const todayIndex = (new Date().getDay() + 6) % 7;
    setWorkspace((prev) => ({
      ...prev,
      weeklyActivity: prev.weeklyActivity.map((pt, idx) =>
        idx === todayIndex
          ? { ...pt, hoursLogged: Number((pt.hoursLogged + hours).toFixed(1)) }
          : pt
      ),
      lastUpdated: new Date().toISOString(),
    }));
    showToast(`Logged +${hours}h study session to your weekly tracker.`);
  };

  const handleRegenerateDiscovery = async () => {
    setDiscoveryLoading(true);
    setDiscoveryError(null);
    try {
      const data = await fetchCareerDiscovery(workspace.profile);
      setWorkspace((prev) => ({
        ...prev,
        careerDiscovery: data,
        lastUpdated: new Date().toISOString(),
      }));
      showToast('Generated fresh career path recommendations with Gemini.');
    } catch (err) {
      setDiscoveryError(err instanceof Error ? err.message : 'Failed to analyze career paths.');
    } finally {
      setDiscoveryLoading(false);
    }
  };

  const handleRegenerateRoadmap = async (
    targetCareer: string,
    profileOverride?: StudentProfile
  ) => {
    setRoadmapLoading(true);
    setRoadmapError(null);
    try {
      const activeProfile = profileOverride || {
        ...workspace.profile,
        selectedCareer: targetCareer,
      };
      const newRoadmap = await fetchCareerRoadmap(activeProfile, targetCareer);
      setWorkspace((prev) => ({
        ...prev,
        profile: activeProfile,
        roadmap: newRoadmap,
        lastUpdated: new Date().toISOString(),
      }));
      showToast(`Generated 5-phase ${targetCareer} roadmap with Gemini.`);
    } catch (err) {
      setRoadmapError(err instanceof Error ? err.message : 'Unable to generate roadmap.');
    } finally {
      setRoadmapLoading(false);
    }
  };

  const handleSelectCareerGoal = async (careerTitle: string, buildRoadmap: boolean) => {
    const updatedProfile: StudentProfile = {
      ...workspace.profile,
      selectedCareer: careerTitle,
      targetCareerPaths: workspace.profile.targetCareerPaths.includes(careerTitle)
        ? workspace.profile.targetCareerPaths
        : [careerTitle, ...workspace.profile.targetCareerPaths],
    };

    setWorkspace((prev) => ({
      ...prev,
      profile: updatedProfile,
      lastUpdated: new Date().toISOString(),
    }));

    if (buildRoadmap) {
      setActiveSection('roadmap');
      await handleRegenerateRoadmap(careerTitle, updatedProfile);
    } else {
      showToast(`Career goal updated to ${careerTitle}.`);
    }
  };

  const handleToggleRoadmapTask = (phaseId: string, milestoneId: string, taskIndex: number) => {
    setWorkspace((prev) => ({
      ...prev,
      roadmap: {
        ...prev.roadmap,
        phases: prev.roadmap.phases.map((phase) => {
          if (phase.id !== phaseId) return phase;
          return {
            ...phase,
            milestones: phase.milestones.map((ms) => {
              if (ms.id !== milestoneId) return ms;
              const current = ms.completed
                ? ms.practicalTasks.map((_, i) => i)
                : ms.completedTaskIndexes;
              const exists = current.includes(taskIndex);
              const nextIndexes = exists
                ? current.filter((i) => i !== taskIndex)
                : [...current, taskIndex];
              const allDone =
                ms.practicalTasks.length > 0 && nextIndexes.length >= ms.practicalTasks.length;
              return {
                ...ms,
                completedTaskIndexes: nextIndexes,
                completed: allDone,
              };
            }),
          };
        }),
      },
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleToggleRoadmapMilestone = (phaseId: string, milestoneId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      roadmap: {
        ...prev.roadmap,
        phases: prev.roadmap.phases.map((phase) => {
          if (phase.id !== phaseId) return phase;
          return {
            ...phase,
            milestones: phase.milestones.map((ms) => {
              if (ms.id !== milestoneId) return ms;
              const nextCompleted = !ms.completed;
              return {
                ...ms,
                completed: nextCompleted,
                completedTaskIndexes: nextCompleted
                  ? ms.practicalTasks.map((_, i) => i)
                  : [],
              };
            }),
          };
        }),
      },
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleRefreshLearningPlan = async () => {
    setLearnLoading(true);
    setLearnError(null);
    try {
      const plan = await fetchLearningPlan(workspace.profile, workspace.profile.selectedCareer);
      setWorkspace((prev) => ({
        ...prev,
        learningPlan: plan,
        lastUpdated: new Date().toISOString(),
      }));
      showToast('Learning schedule and skill gaps refreshed with Gemini.');
    } catch (err) {
      setLearnError(err instanceof Error ? err.message : 'Unable to generate learning plan.');
    } finally {
      setLearnLoading(false);
    }
  };

  const handleToggleSkillGap = (skillId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      learningPlan: {
        ...prev.learningPlan,
        skillGaps: prev.learningPlan.skillGaps.map((g) =>
          g.id === skillId ? { ...g, completed: !g.completed } : g
        ),
      },
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleToggleScheduleDay = (dayIndex: number) => {
    setWorkspace((prev) => ({
      ...prev,
      learningPlan: {
        ...prev.learningPlan,
        weeklySchedule: prev.learningPlan.weeklySchedule.map((item, idx) =>
          idx === dayIndex ? { ...item, completed: !item.completed } : item
        ),
      },
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleToggleExercise = (exerciseId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      learningPlan: {
        ...prev.learningPlan,
        codingExercises: prev.learningPlan.codingExercises.map((ex) =>
          ex.id === exerciseId ? { ...ex, completed: !ex.completed } : ex
        ),
      },
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleGenerateProjects = async () => {
    setProjectsLoading(true);
    setProjectsError(null);
    try {
      const newIdeas = await fetchProjectIdeas(workspace.profile, workspace.profile.selectedCareer);
      setWorkspace((prev) => {
        const preserved = prev.projects.filter((p) => p.saved || p.selected);
        const existingTitles = new Set(preserved.map((p) => p.title.toLowerCase()));
        const uniqueNew = newIdeas.filter((p) => !existingTitles.has(p.title.toLowerCase()));
        return {
          ...prev,
          projects: [...preserved, ...uniqueNew],
          lastUpdated: new Date().toISOString(),
        };
      });
      showToast('Generated new Beginner, Intermediate & Advanced project ideas.');
    } catch (err) {
      setProjectsError(err instanceof Error ? err.message : 'Unable to generate project ideas.');
    } finally {
      setProjectsLoading(false);
    }
  };

  const handleUpdateProject = (
    projectId: string,
    updater: (project: ProjectItem) => ProjectItem
  ) => {
    setWorkspace((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? updater(p) : p)),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleGenerateProjectBlueprint = async (
    project: ProjectItem,
    mode: 'plan' | 'readme'
  ): Promise<string> => {
    const res = await fetchProjectBlueprint(project, mode, workspace.profile.selectedCareer);
    handleUpdateProject(project.id, (p) => ({
      ...p,
      ...(mode === 'plan'
        ? { devPlanMarkdown: res.content }
        : { readmeMarkdown: res.content }),
    }));
    return res.content;
  };

  const handleSaveOpportunity = (oppId: string, status: ApplicationStatus, notes?: string) => {
    setWorkspace((prev) => ({
      ...prev,
      savedOpportunities: {
        ...prev.savedOpportunities,
        [oppId]: {
          opportunityId: oppId,
          status,
          notes: notes ?? prev.savedOpportunities[oppId]?.notes ?? '',
          savedAt: prev.savedOpportunities[oppId]?.savedAt || new Date().toISOString(),
        },
      },
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleRemoveSavedOpportunity = (oppId: string) => {
    setWorkspace((prev) => {
      const next = { ...prev.savedOpportunities };
      delete next[oppId];
      return {
        ...prev,
        savedOpportunities: next,
        lastUpdated: new Date().toISOString(),
      };
    });
  };

  const handleUpdateResume = (updater: (prev: ResumeData) => ResumeData) => {
    setWorkspace((prev) => ({
      ...prev,
      resumeData: updater(prev.resumeData),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleSendAgentMessage = async (text: string) => {
    const userMsg = {
      id: `msg-u-${Date.now()}`,
      role: 'user' as const,
      content: text,
      timestamp: new Date().toISOString(),
    };

    const priorHistory = workspace.agentMessages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setWorkspace((prev) => ({
      ...prev,
      agentMessages: [...prev.agentMessages, userMsg],
      lastUpdated: new Date().toISOString(),
    }));

    setAgentSending(true);
    setAgentError(null);
    try {
      const context = buildAgentContextPayload(workspace);
      const res = await sendAgentMessage({
        message: text,
        history: priorHistory,
        context,
      });

      const assistantMsg = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant' as const,
        content: res.reply,
        timestamp: new Date().toISOString(),
      };

      setWorkspace((prev) => ({
        ...prev,
        agentMessages: [...prev.agentMessages, assistantMsg],
        lastUpdated: new Date().toISOString(),
      }));
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : 'CareerOS AI could not reply right now.');
    } finally {
      setAgentSending(false);
    }
  };

  const handleResetConversation = () => {
    setWorkspace((prev) => ({
      ...prev,
      agentMessages: [
        {
          id: `msg-reset-${Date.now()}`,
          role: 'assistant',
          content: `Started a fresh CareerOS AI check-in for **${prev.profile.name}**. Your live **${prev.profile.selectedCareer}** roadmap, open skill gaps, projects, and saved opportunities are loaded and ready. What would you like to focus on?`,
          timestamp: new Date().toISOString(),
        },
      ],
      lastUpdated: new Date().toISOString(),
    }));
  };

  return {
    viewMode,
    setViewMode,
    activeSection,
    setActiveSection,
    workspace,
    personas,
    notifications,
    firebaseUser,
    authBusy,
    syncStatus,
    onboardingModal,
    setOnboardingModal,
    onboardingSubmitting,
    onboardingError,
    setOnboardingError,
    toast,
    loadingState: {
      insightsLoading,
      insightsError,
      discoveryLoading,
      discoveryError,
      roadmapLoading,
      roadmapError,
      learnLoading,
      learnError,
      projectsLoading,
      projectsError,
      agentSending,
      agentError,
    },
    actions: {
      handleLaunchDemo,
      handleSwitchPersona,
      handleResetDemo,
      handleGoogleSignIn,
      handleGoogleSignOut,
      handleOnboardingSubmit,
      handleRefreshInsights,
      handleLogStudyTime,
      handleRegenerateDiscovery,
      handleSelectCareerGoal,
      handleRegenerateRoadmap,
      handleToggleRoadmapTask,
      handleToggleRoadmapMilestone,
      handleRefreshLearningPlan,
      handleToggleSkillGap,
      handleToggleScheduleDay,
      handleToggleExercise,
      handleGenerateProjects,
      handleUpdateProject,
      handleGenerateProjectBlueprint,
      handleSaveOpportunity,
      handleRemoveSavedOpportunity,
      handleUpdateResume,
      handleSendAgentMessage,
      handleResetConversation,
    },
  };
}
