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
import { WorkspaceShell } from './components/WorkspaceShell';
import { useCareerWorkspace } from './hooks/useCareerWorkspace';

/**
 * Root CareerOS application router coordinating Landing Page entry, onboarding modal,
 * and the 8 integrated modules inside WorkspaceShell.
 */
export default function App() {
  const {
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
    loadingState,
    actions,
  } = useCareerWorkspace();

  const openOnboarding = (mode: 'create' | 'edit') => {
    setOnboardingError(null);
    setOnboardingModal(mode);
  };

  if (viewMode === 'landing') {
    return (
      <>
        <LandingPage
          onLaunchDemo={actions.handleLaunchDemo}
          onStartOnboarding={() => openOnboarding('create')}
        />
        {onboardingModal && (
          <OnboardingModal
            mode={onboardingModal}
            initialProfile={workspace.profile}
            isSubmitting={onboardingSubmitting}
            error={onboardingError}
            onClose={() => setOnboardingModal(null)}
            onSubmit={actions.handleOnboardingSubmit}
          />
        )}
      </>
    );
  }

  return (
    <>
      <WorkspaceShell
        activeSection={activeSection}
        profile={workspace.profile}
        personas={personas}
        notifications={notifications}
        firebaseUser={firebaseUser}
        authBusy={authBusy}
        syncStatus={syncStatus}
        toast={toast}
        onSelectSection={setActiveSection}
        onReturnToLanding={() => setViewMode('landing')}
        onOpenOnboarding={openOnboarding}
        onSwitchPersona={actions.handleSwitchPersona}
        onGoogleSignIn={actions.handleGoogleSignIn}
        onGoogleSignOut={actions.handleGoogleSignOut}
        onResetDemo={actions.handleResetDemo}
      >
        {activeSection === 'overview' && (
          <OverviewDashboard
            workspace={workspace}
            isRefreshingInsights={loadingState.insightsLoading}
            insightsError={loadingState.insightsError}
            onNavigate={setActiveSection}
            onRefreshInsights={actions.handleRefreshInsights}
            onLogStudyTime={actions.handleLogStudyTime}
          />
        )}

        {activeSection === 'discover' && (
          <CareerDiscoveryView
            profile={workspace.profile}
            discovery={workspace.careerDiscovery}
            isLoading={loadingState.discoveryLoading}
            error={loadingState.discoveryError}
            onRegenerate={actions.handleRegenerateDiscovery}
            onSelectGoal={actions.handleSelectCareerGoal}
          />
        )}

        {activeSection === 'roadmap' && (
          <RoadmapView
            profile={workspace.profile}
            roadmap={workspace.roadmap}
            isGenerating={loadingState.roadmapLoading}
            error={loadingState.roadmapError}
            onToggleTask={actions.handleToggleRoadmapTask}
            onToggleMilestone={actions.handleToggleRoadmapMilestone}
            onRegenerateRoadmap={(target) => actions.handleRegenerateRoadmap(target)}
          />
        )}

        {activeSection === 'learn' && (
          <LearnUpskillView
            profile={workspace.profile}
            learningPlan={workspace.learningPlan}
            isLoading={loadingState.learnLoading}
            error={loadingState.learnError}
            onRefreshPlan={actions.handleRefreshLearningPlan}
            onToggleSkillGap={actions.handleToggleSkillGap}
            onToggleScheduleDay={actions.handleToggleScheduleDay}
            onToggleExercise={actions.handleToggleExercise}
          />
        )}

        {activeSection === 'projects' && (
          <ProjectStudioView
            profile={workspace.profile}
            projects={workspace.projects}
            isGeneratingIdeas={loadingState.projectsLoading}
            error={loadingState.projectsError}
            onGenerateProjects={actions.handleGenerateProjects}
            onUpdateProject={actions.handleUpdateProject}
            onGenerateBlueprint={actions.handleGenerateProjectBlueprint}
          />
        )}

        {activeSection === 'opportunities' && (
          <OpportunityRadarView
            profile={workspace.profile}
            savedOpportunities={workspace.savedOpportunities}
            onSaveOpportunity={actions.handleSaveOpportunity}
            onRemoveSavedOpportunity={actions.handleRemoveSavedOpportunity}
          />
        )}

        {activeSection === 'profile' && (
          <ProfessionalProfileView
            profile={workspace.profile}
            resumeData={workspace.resumeData}
            onUpdateResume={actions.handleUpdateResume}
          />
        )}

        {activeSection === 'agent' && (
          <CareerAgentView
            workspace={workspace}
            isSending={loadingState.agentSending}
            error={loadingState.agentError}
            onSendMessage={actions.handleSendAgentMessage}
            onResetConversation={actions.handleResetConversation}
          />
        )}
      </WorkspaceShell>

      {onboardingModal && (
        <OnboardingModal
          mode={onboardingModal}
          initialProfile={workspace.profile}
          isSubmitting={onboardingSubmitting}
          error={onboardingError}
          onClose={() => setOnboardingModal(null)}
          onSubmit={actions.handleOnboardingSubmit}
        />
      )}
    </>
  );
}
