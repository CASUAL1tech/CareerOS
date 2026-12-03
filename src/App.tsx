import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  Bell,
  BookOpen,
  Bot,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Compass,
  FolderGit2,
  HardDrive,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map,
  Menu,
  Pencil,
  Radar,
  RotateCcw,
  UserCircle2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { CareerAgentView } from './components/CareerAgentView';
import { CareerDiscoveryView } from './components/CareerDiscoveryView';
import { LandingPage } from './components/LandingPage';
import { LearnUpskillView } from './components/LearnUpskillView';
import { OnboardingModal } from './components/OnboardingModal';
import { OpportunityRadarView } from './components/OpportunityRadarView';
import { OverviewDashboard } from './components/OverviewDashboard';
import { ProfessionalProfileView } from './components/ProfessionalProfileView';
import { ProjectStudioView } from './components/ProjectStudioView';
import { RoadmapView } from './components/RoadmapView';
import { getDefaultWorkspace, getPresetPersonas } from './data/presets';
import {
  fetchCareerDiscovery,
  fetchCareerRoadmap,
  fetchLearningPlan,
  fetchProfileSummary,
  fetchProjectBlueprint,
  fetchProjectIdeas,
  sendAgentMessage,
} from './services/aiClient';
import {
  auth,
  isFirebaseConfigured,
  signInWithGoogle,
  signOutUser,
} from './services/firebase';
import {
  clearLocalWorkspace,
  loadLocalWorkspace,
  loadWorkspaceFromFirestore,
  saveLocalWorkspace,
  saveWorkspaceToFirestore,
} from './services/persistence';
import type {
  ApplicationStatus,
  CareerWorkspaceState,
  NavSection,
  ProjectItem,
  ResumeData,
  StudentProfile,
} from './types/career';
import { buildAgentContextPayload, computeDerivedMetrics } from './utils/metrics';

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover Careers', icon: Compass },
  { id: 'roadmap', label: 'My Roadmap', icon: Map },
  { id: 'learn', label: 'Learn & Upskill', icon: BookOpen },
  { id: 'projects', label: 'Project Studio', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunity Radar', icon: Radar },
  { id: 'profile', label: 'Professional Profile', icon: UserCircle2 },
  { id: 'agent', label: 'AI Career Agent', icon: Bot },
];

export default function App() {
  const [viewMode, setViewMode] = useState<'landing' | 'app'>('landing');
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [workspace, setWorkspace] = useState<CareerWorkspaceState>(() => {
    return loadLocalWorkspace() || getDefaultWorkspace();
  });

  // Firebase Auth & Sync state
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'sync_error'>('local');
  const syncTimerRef = useRef<number | null>(null);

  // Header dropdowns
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  // Onboarding / Edit Profile modal
  const [onboardingModal, setOnboardingModal] = useState<'create' | 'edit' | null>(null);
  const [onboardingSubmitting, setOnboardingSubmitting] = useState(false);
  const [onboardingError, setOnboardingError] = useState<string | null>(null);

  // Module AI loading & error states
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

  // Subtle toast feedback
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'success' | 'error' } | null>(
    null
  );

  const showToast = (text: string, tone: 'info' | 'success' | 'error' = 'success') => {
    setToast({ text, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist locally immediately whenever workspace changes
  useEffect(() => {
    saveLocalWorkspace(workspace);
  }, [workspace]);

  // Listen for Firebase auth changes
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

  // Debounced Firestore sync when signed in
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

  const notifications = useMemo(() => {
    const list: Array<{ id: string; title: string; detail: string; section: NavSection }> = [];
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

  // Handlers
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
    setAccountMenuOpen(false);
    showToast(`Switched demo profile to ${target.label}.`);
  };

  const handleResetDemo = () => {
    clearLocalWorkspace();
    setWorkspace(getDefaultWorkspace());
    setAccountMenuOpen(false);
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
      setAccountMenuOpen(false);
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
      setAccountMenuOpen(false);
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
    const todayIndex = (new Date().getDay() + 6) % 7; // Mon=0..Sun=6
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

  const handleToggleRoadmapTask = (
    phaseId: string,
    milestoneId: string,
    taskIndex: number
  ) => {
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
                ms.practicalTasks.length > 0 &&
                nextIndexes.length >= ms.practicalTasks.length;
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

  const handleSaveOpportunity = (
    oppId: string,
    status: ApplicationStatus,
    notes?: string
  ) => {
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

  const currentNavMeta = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];

  if (viewMode === 'landing') {
    return (
      <>
        <LandingPage
          onLaunchDemo={handleLaunchDemo}
          onStartOnboarding={() => {
            setOnboardingError(null);
            setOnboardingModal('create');
          }}
        />
        {onboardingModal && (
          <OnboardingModal
            mode={onboardingModal}
            initialProfile={workspace.profile}
            isSubmitting={onboardingSubmitting}
            error={onboardingError}
            onClose={() => setOnboardingModal(null)}
            onSubmit={handleOnboardingSubmit}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#070910] text-slate-100 flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-[#1D2538] bg-[#0A0D16] shrink-0 transition-all duration-200 sticky top-0 h-screen ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div className="h-16 px-4 border-b border-[#1D2538] flex items-center justify-between gap-2">
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setActiveSection('overview')}
              className="text-base font-display font-bold tracking-tight text-white whitespace-nowrap truncate"
            >
              CareerOS
            </button>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-2 text-slate-400 hover:text-white hover:bg-[#131929] rounded-lg transition-colors mx-auto lg:mx-0"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#7C5CFF]/15 text-white font-medium border border-[#7C5CFF]/35'
                    : 'text-slate-400 hover:text-white hover:bg-[#131929]/80 border border-transparent'
                } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-[#A78BFA]' : 'text-slate-400'}`}
                />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: Storage Indicator + Landing Return */}
        <div className="p-3 border-t border-[#1D2538] space-y-2">
          {!sidebarCollapsed && (
            <div className="px-3 py-2 text-[11px] text-slate-400 flex items-center gap-2">
              {firebaseUser ? (
                <Cloud className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <HardDrive className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
              <span className="truncate">
                {firebaseUser
                  ? syncStatus === 'syncing'
                    ? 'Syncing Firestore...'
                    : syncStatus === 'sync_error'
                    ? 'Firestore Sync Issue'
                    : 'Cloud Firestore Synced'
                  : 'Guest · Stored Locally'}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => setViewMode('landing')}
            title="View Landing Page"
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-400 hover:text-white hover:bg-[#131929] rounded-lg transition-colors whitespace-nowrap ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            }`}
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            {!sidebarCollapsed && <span>Landing Page</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-[#0A0D16] border-r border-[#1D2538] flex flex-col h-full z-10">
            <div className="h-16 px-5 border-b border-[#1D2538] flex items-center justify-between">
              <span className="text-base font-display font-bold text-white">CareerOS</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="p-2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm rounded-lg transition-colors ${
                      active
                        ? 'bg-[#7C5CFF]/15 text-white font-medium border border-[#7C5CFF]/35'
                        : 'text-slate-400 hover:text-white hover:bg-[#131929]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-[#A78BFA]' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[#1D2538]">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setViewMode('landing');
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs text-slate-400 hover:text-white rounded-lg hover:bg-[#131929]"
              >
                <Home className="w-3.5 h-3.5" />
                Back to Landing Page
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Workspace Top Header */}
        <header className="sticky top-0 z-30 h-16 border-b border-[#1D2538] bg-[#070910]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 text-slate-300 hover:text-white hover:bg-[#131929] rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline">CareerOS</span>
              <span className="text-slate-600 hidden sm:inline">/</span>
              <span className="font-display font-semibold text-white truncate">
                {currentNavMeta.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 relative">
            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((v) => !v);
                  setAccountMenuOpen(false);
                }}
                aria-label="View career alerts"
                className="relative p-2 text-slate-300 hover:text-white bg-[#0D111C] border border-[#1D2538] hover:border-[#2B3652] rounded-lg transition-colors"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="sr-only">{notifications.length} action alerts</span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-[#0D111C] border border-[#2B3652] rounded-xl shadow-2xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-[#1D2538] flex items-center justify-between">
                    <span className="text-xs font-display font-semibold text-white">
                      Action Reminders ({notifications.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="divide-y divide-[#1D2538] max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-slate-400">
                        You are all caught up on your current career milestones.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setActiveSection(n.section);
                            setNotificationsOpen(false);
                          }}
                          className="w-full text-left p-4 hover:bg-[#131929] transition-colors space-y-1"
                        >
                          <p className="text-xs font-medium text-white">{n.title}</p>
                          <p className="text-[11px] text-slate-400">{n.detail}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile & Account Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen((v) => !v);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 bg-[#0D111C] border border-[#1D2538] hover:border-[#2B3652] rounded-lg transition-colors"
              >
                <img
                  src={workspace.profile.avatarUrl}
                  alt={workspace.profile.name}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-md object-cover border border-[#1D2538]"
                />
                <span className="hidden sm:inline text-xs font-medium text-slate-200 max-w-[120px] truncate">
                  {workspace.profile.name}
                </span>
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-[#0D111C] border border-[#2B3652] rounded-xl shadow-2xl overflow-hidden z-40">
                  <div className="p-4 border-b border-[#1D2538] space-y-1">
                    <p className="text-sm font-display font-semibold text-white truncate">
                      {workspace.profile.name}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {workspace.profile.selectedCareer} · {workspace.profile.academicYear}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 pt-1">
                      {firebaseUser
                        ? `Cloud Firestore · ${firebaseUser.email}`
                        : 'Guest Mode · Saved in Browser'}
                    </p>
                  </div>

                  {/* Profile Management */}
                  <div className="p-2 border-b border-[#1D2538] space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setOnboardingError(null);
                        setOnboardingModal('edit');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-200 hover:text-white hover:bg-[#131929] rounded-lg transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 text-slate-400" />
                      Edit Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setOnboardingError(null);
                        setOnboardingModal('create');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-200 hover:text-white hover:bg-[#131929] rounded-lg transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-slate-400" />
                      New Student Onboarding
                    </button>
                  </div>

                  {/* Try Another Student */}
                  <div className="p-2 border-b border-[#1D2538] space-y-0.5">
                    <p className="px-3 py-1 text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                      <Users className="w-3 h-3" />
                      Try Another Student
                    </p>
                    {personas.map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => handleSwitchPersona(p.key)}
                        className="w-full flex items-center justify-between px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-[#131929] rounded-lg transition-colors"
                      >
                        <span className="truncate">{p.label}</span>
                        <span className="text-[11px] text-slate-500 shrink-0 ml-2">
                          {p.subtitle.split('·')[1]?.trim()}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Cloud Auth & Reset */}
                  <div className="p-2 space-y-0.5">
                    {firebaseUser ? (
                      <button
                        type="button"
                        onClick={handleGoogleSignOut}
                        disabled={authBusy}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-[#131929] rounded-lg transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5 text-slate-400" />
                        Sign Out (Switch to Guest)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        disabled={authBusy}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#A78BFA] hover:text-white hover:bg-[#131929] rounded-lg transition-colors font-medium"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        Sign in with Google (Cloud Sync)
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleResetDemo}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 rounded-lg transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Demo
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeSection === 'overview' && (
            <OverviewDashboard
              workspace={workspace}
              isRefreshingInsights={insightsLoading}
              insightsError={insightsError}
              onNavigate={setActiveSection}
              onRefreshInsights={handleRefreshInsights}
              onLogStudyTime={handleLogStudyTime}
            />
          )}

          {activeSection === 'discover' && (
            <CareerDiscoveryView
              profile={workspace.profile}
              discovery={workspace.careerDiscovery}
              isLoading={discoveryLoading}
              error={discoveryError}
              onRegenerate={handleRegenerateDiscovery}
              onSelectGoal={handleSelectCareerGoal}
            />
          )}

          {activeSection === 'roadmap' && (
            <RoadmapView
              profile={workspace.profile}
              roadmap={workspace.roadmap}
              isGenerating={roadmapLoading}
              error={roadmapError}
              onToggleTask={handleToggleRoadmapTask}
              onToggleMilestone={handleToggleRoadmapMilestone}
              onRegenerateRoadmap={(target) => handleRegenerateRoadmap(target)}
            />
          )}

          {activeSection === 'learn' && (
            <LearnUpskillView
              profile={workspace.profile}
              learningPlan={workspace.learningPlan}
              isLoading={learnLoading}
              error={learnError}
              onRefreshPlan={handleRefreshLearningPlan}
              onToggleSkillGap={handleToggleSkillGap}
              onToggleScheduleDay={handleToggleScheduleDay}
              onToggleExercise={handleToggleExercise}
            />
          )}

          {activeSection === 'projects' && (
            <ProjectStudioView
              profile={workspace.profile}
              projects={workspace.projects}
              isGeneratingIdeas={projectsLoading}
              error={projectsError}
              onGenerateProjects={handleGenerateProjects}
              onUpdateProject={handleUpdateProject}
              onGenerateBlueprint={handleGenerateProjectBlueprint}
            />
          )}

          {activeSection === 'opportunities' && (
            <OpportunityRadarView
              profile={workspace.profile}
              savedOpportunities={workspace.savedOpportunities}
              onSaveOpportunity={handleSaveOpportunity}
              onRemoveSavedOpportunity={handleRemoveSavedOpportunity}
            />
          )}

          {activeSection === 'profile' && (
            <ProfessionalProfileView
              profile={workspace.profile}
              resumeData={workspace.resumeData}
              onUpdateResume={handleUpdateResume}
            />
          )}

          {activeSection === 'agent' && (
            <CareerAgentView
              workspace={workspace}
              isSending={agentSending}
              error={agentError}
              onSendMessage={handleSendAgentMessage}
              onResetConversation={handleResetConversation}
            />
          )}
        </main>
      </div>

      {/* Onboarding / Profile Edit Modal */}
      {onboardingModal && (
        <OnboardingModal
          mode={onboardingModal}
          initialProfile={workspace.profile}
          isSubmitting={onboardingSubmitting}
          error={onboardingError}
          onClose={() => setOnboardingModal(null)}
          onSubmit={handleOnboardingSubmit}
        />
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-lg border text-xs font-medium shadow-xl ${
            toast.tone === 'error'
              ? 'bg-rose-950/95 border-rose-500/40 text-rose-100'
              : toast.tone === 'info'
              ? 'bg-[#131929]/95 border-[#2B3652] text-slate-100'
              : 'bg-[#0D111C]/95 border-[#7C5CFF]/60 text-white'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
