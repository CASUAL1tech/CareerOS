import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  FileText,
  MessageSquare,
  Plus,
  Radar,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { SAMPLE_OPPORTUNITIES, computeOpportunityFit } from '../data/opportunities';
import type { CareerWorkspaceState, NavSection } from '../types/career';
import { computeDerivedMetrics } from '../utils/metrics';
import { CareerPathTimelineCard } from './dashboard/CareerPathTimelineCard';
import { ReadinessRingCard } from './dashboard/ReadinessRingCard';
import { SkillGapMapCard } from './dashboard/SkillGapMapCard';
import { WeeklyActivityAndInsights } from './dashboard/WeeklyActivityAndInsights';

interface OverviewDashboardProps {
  workspace: CareerWorkspaceState;
  isRefreshingInsights: boolean;
  insightsError: string | null;
  onNavigate: (section: NavSection) => void;
  onRefreshInsights: () => Promise<void>;
  onLogStudyTime: (hours: number) => void;
}

/**
 * Primary Career Intelligence Command Center Bento Dashboard uniting the ivory Career Goal
 * spotlight, coral Readiness Ring, Skill Gap Map, Career Path Timeline, and action cards.
 */
export function OverviewDashboard({
  workspace,
  isRefreshingInsights,
  insightsError,
  onNavigate,
  onRefreshInsights,
  onLogStudyTime,
}: OverviewDashboardProps) {
  const metrics = computeDerivedMetrics(workspace);
  const {
    profile,
    profileSummary,
    careerDiscovery,
    learningPlan,
    projects,
    savedOpportunities,
  } = workspace;

  const matchedRecommendation = careerDiscovery.recommendations.find(
    (rec) => rec.title.toLowerCase() === profile.selectedCareer.toLowerCase()
  );

  const rankedOpportunities = SAMPLE_OPPORTUNITIES.map((opp) => ({
    opp,
    fit: computeOpportunityFit(profile.currentSkills, profile.selectedCareer, opp),
    saved: savedOpportunities[opp.id],
  })).sort((a, b) => (b.saved ? 1 : 0) - (a.saved ? 1 : 0) || b.fit.score - a.fit.score);

  const topOpportunity = rankedOpportunities[0];
  const strongFitCount = rankedOpportunities.filter((item) => item.fit.score >= 65).length;

  return (
    <div className="space-y-6">
      {/* Executive Command Center Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#F59B85]">
            Welcome back, {profile.name.split(' ')[0]} · {profile.academicYear} · {profile.branch}
          </p>
          <h1 className="text-3xl sm:text-4xl font-editorial font-semibold tracking-tight text-white">
            Career Intelligence Command Center
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            {profileSummary.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onLogStudyTime(0.5)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-100 bg-[#101726] hover:bg-[#162033] border border-white/[0.1] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-[#F27D63]" />
            Log 30m Study
          </button>
          <button
            type="button"
            onClick={() => onNavigate('agent')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Bot className="w-3.5 h-3.5" />
            Ask CareerOS AI
          </button>
        </div>
      </section>

      {/* TOP ROW: 3-Column Bento Grid (Ivory Career Goal + Coral Readiness Ring + Skill Gap Map) */}
      <section
        aria-label="Core career metrics"
        className="grid grid-cols-1 lg:grid-cols-3 gap-5"
      >
        {/* Left: High-Contrast Warm Ivory Spotlight Card */}
        <article
          aria-label="Primary career goal"
          className="bg-[#EDE8DF] text-[#141821] border border-black/10 rounded-2xl p-6 flex flex-col justify-between gap-6 shadow-[0_12px_40px_rgba(0,0,0,0.28)]"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F27D63]/18 text-[#9E351D] text-xs font-semibold">
                <Target className="w-3.5 h-3.5" />
                Target Role
              </span>
              <span className="text-xs font-mono font-medium text-[#474B57] tabular-nums">
                {profile.weeklyHours}h/wk plan
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#474B57]">
                Primary Career Goal
              </p>
              <h2 className="font-editorial text-3xl sm:text-[2rem] font-semibold leading-[1.12] text-[#141821]">
                {profile.selectedCareer}
              </h2>
              <p className="text-xs text-[#3C414E] leading-relaxed">
                {profile.college} · {metrics.activeSkillsCount} verified skills mapped to your
                90-day roadmap.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#141821]/12 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#3C414E] tabular-nums">
              {metrics.completedTasks}/{metrics.totalTasks} tasks complete
            </span>
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#141821] hover:bg-[#232938] text-[#EDE8DF] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Switch Goal
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </article>

        {/* Center: Coral Circular Progress Readiness Ring */}
        <ReadinessRingCard
          readinessScore={metrics.readinessScore}
          statusLabel={metrics.readinessLabel}
          roadmapPercent={metrics.roadmapPercent}
          completedMilestones={metrics.completedMilestones}
          totalMilestones={metrics.totalMilestones}
          onInspectRoadmap={() => onNavigate('roadmap')}
        />

        {/* Right: Skill Gap Map */}
        <SkillGapMapCard
          skillGaps={learningPlan.skillGaps}
          onOpenLearn={() => onNavigate('learn')}
        />
      </section>

      {/* MIDDLE ROW: 2-Column Bento Grid (Career Path Timeline + Job Match & Interview Prep) */}
      <section
        aria-label="Trajectory and immediate preparation"
        className="grid grid-cols-1 xl:grid-cols-12 gap-5"
      >
        <div className="xl:col-span-7 flex flex-col">
          <CareerPathTimelineCard
            selectedCareer={profile.selectedCareer}
            readinessScore={metrics.readinessScore}
            roadmapPercent={metrics.roadmapPercent}
            progressionStages={matchedRecommendation?.careerProgression}
            onOpenRoadmap={() => onNavigate('roadmap')}
          />
        </div>

        <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Job Match Action Card */}
          <article className="bg-[#101726] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#F27D63]/15 text-[#F27D63] flex items-center justify-center">
                <Briefcase className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Opportunity Fit</p>
                <h2 className="text-base font-display font-semibold text-white mt-0.5">
                  Job Match
                </h2>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {topOpportunity ? (
                  <>
                    Top match:{' '}
                    <span className="font-medium text-white">{topOpportunity.opp.name}</span> (
                    <span className="font-mono text-[#F59B85] tabular-nums">
                      {topOpportunity.fit.score}% fit
                    </span>
                    ).
                  </>
                ) : (
                  'Explore curated engineering internships, hackathons, and fellowships.'
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#0B111E] hover:bg-[#162033] border border-white/[0.1] text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              View Opportunities
              <ArrowRight className="w-3.5 h-3.5 text-[#F27D63]" />
            </button>
          </article>

          {/* Interview Prep Action Card */}
          <article className="bg-[#101726] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#F27D63]/15 text-[#F27D63] flex items-center justify-center">
                <MessageSquare className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Placement Drill</p>
                <h2 className="text-base font-display font-semibold text-white mt-0.5">
                  Interview Prep
                </h2>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Practice role-specific technical questions and get structured Gemini answer
                critiques for {profile.selectedCareer}.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#0B111E] hover:bg-[#162033] border border-white/[0.1] text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              Continue Prep
              <ArrowRight className="w-3.5 h-3.5 text-[#F27D63]" />
            </button>
          </article>
        </div>
      </section>

      {/* BOTTOM ROW: 3-Column Bento Grid (Resume Optimization, Learning Path, Opportunities / Market Fit) */}
      <section
        aria-label="Workspace modules quick access"
        className="grid grid-cols-1 md:grid-cols-3 gap-5"
      >
        <article className="bg-[#101726] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#F27D63]/15 text-[#F27D63] flex items-center justify-center">
                <FileText className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-mono text-slate-400">ATS &amp; Impact</span>
            </div>
            <h2 className="text-base font-display font-semibold text-white">
              Resume Optimization
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Quantify project bullets, refine your LinkedIn summary, and run an AI recruiter
              critique before applying.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-100 transition-colors"
          >
            <span>Optimize Resume</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F27D63]" />
          </button>
        </article>

        <article className="bg-[#101726] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#F27D63]/15 text-[#F27D63] flex items-center justify-center">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-mono text-emerald-300 tabular-nums">
                {metrics.weeklyHoursLogged}h / {metrics.weeklyHoursTarget}h
              </span>
            </div>
            <h2 className="text-base font-display font-semibold text-white">Learning Path</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {metrics.skillGapsRemaining} open skill gaps sequenced across Beginner, Intermediate,
              and Advanced coding drills.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-100 transition-colors"
          >
            <span>Open Learning Path</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F27D63]" />
          </button>
        </article>

        <article className="bg-[#101726] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#F27D63]/15 text-[#F27D63] flex items-center justify-center">
                <Radar className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-mono text-[#F59B85] tabular-nums">
                {strongFitCount} strong fits · {metrics.savedOpportunitiesCount} saved
              </span>
            </div>
            <h2 className="text-base font-display font-semibold text-white">
              Opportunities &amp; Market Fit
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Compare sample hackathons, internships, fellowships, and open-source cycles matched
              against your current skills.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('opportunities')}
            className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-100 transition-colors"
          >
            <span>Explore Market Fit</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F27D63]" />
          </button>
        </article>
      </section>

      {/* Focal Execution Strip: Your Next Best Move */}
      <section className="bg-[#101726] border border-[#F27D63]/25 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-mono text-[#F59B85] font-semibold">Your Next Best Move</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {metrics.dynamicNextBestMove.estimatedTime}
            </span>
            <span aria-hidden="true">·</span>
            <span>Synced with live roadmap &amp; projects</span>
          </div>
          <h2 className="text-lg sm:text-xl font-editorial font-semibold text-white">
            {metrics.dynamicNextBestMove.title}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            {metrics.dynamicNextBestMove.rationale}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate(metrics.dynamicNextBestMove.targetSection)}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] rounded-xl transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          {metrics.dynamicNextBestMove.actionLabel}
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Live Analytics, Active Projects & AI Insights */}
      <WeeklyActivityAndInsights
        weeklyActivity={workspace.weeklyActivity}
        weeklyHoursLogged={metrics.weeklyHoursLogged}
        weeklyHoursTarget={metrics.weeklyHoursTarget}
        weeklyCompletionPercent={metrics.weeklyCompletionPercent}
        projects={projects}
        profileSummary={profileSummary}
        isRefreshingInsights={isRefreshingInsights}
        insightsError={insightsError}
        onLogStudyTime={onLogStudyTime}
        onNavigate={onNavigate}
        onRefreshInsights={onRefreshInsights}
      />

      {/* Clean Bottom Trust Bar */}
      <footer
        aria-label="Privacy and platform assurances"
        className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400"
      >
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <ShieldCheck className="w-4 h-4 text-[#F27D63] shrink-0" aria-hidden="true" />
          <span className="font-medium text-slate-200">
            Secure. Private. Built for Your Success.
          </span>
          <span aria-hidden="true">·</span>
          <span>AI-Powered Insights</span>
          <span aria-hidden="true">·</span>
          <span>Personalized for You</span>
        </div>
        <p className="text-[11px] text-slate-500">{profileSummary.readinessExplanation}</p>
      </footer>
    </div>
  );
}
