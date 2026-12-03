import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  FolderGit2,
  Loader2,
  Plus,
  Radar,
  RefreshCw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SAMPLE_OPPORTUNITIES, computeOpportunityFit } from '../data/opportunities';
import type { CareerWorkspaceState, NavSection } from '../types/career';
import { computeDerivedMetrics } from '../utils/metrics';

interface OverviewDashboardProps {
  workspace: CareerWorkspaceState;
  isRefreshingInsights: boolean;
  insightsError: string | null;
  onNavigate: (section: NavSection) => void;
  onRefreshInsights: () => Promise<void>;
  onLogStudyTime: (hours: number) => void;
}

export function OverviewDashboard({
  workspace,
  isRefreshingInsights,
  insightsError,
  onNavigate,
  onRefreshInsights,
  onLogStudyTime,
}: OverviewDashboardProps) {
  const metrics = computeDerivedMetrics(workspace);
  const { profile, profileSummary, roadmap, learningPlan, projects, savedOpportunities } = workspace;

  const skillChartData = learningPlan.skillGaps.slice(0, 6).map((gap) => ({
    name: gap.skill.length > 18 ? `${gap.skill.slice(0, 18)}…` : gap.skill,
    fullName: gap.skill,
    Current: gap.completed ? gap.targetLevel : gap.currentLevel,
    Target: gap.targetLevel,
  }));

  const completedMilestoneList = roadmap.phases
    .flatMap((phase) =>
      phase.milestones
        .filter((m) => m.completed)
        .map((m) => ({ id: m.id, title: m.title, phase: phase.phaseName }))
    )
    .slice(0, 4);

  const upcomingActions = roadmap.phases
    .flatMap((phase) =>
      phase.milestones
        .filter((m) => !m.completed)
        .map((m) => ({
          id: m.id,
          title: m.title,
          phase: phase.phaseName,
          remainingCount: m.practicalTasks.length - m.completedTaskIndexes.length,
        }))
    )
    .slice(0, 3);

  const topOpportunities = SAMPLE_OPPORTUNITIES.map((opp) => ({
    opp,
    fit: computeOpportunityFit(profile.currentSkills, profile.selectedCareer, opp),
    saved: savedOpportunities[opp.id],
  }))
    .sort((a, b) => (b.saved ? 1 : 0) - (a.saved ? 1 : 0) || b.fit.score - a.fit.score)
    .slice(0, 3);

  const developingSkills = learningPlan.skillGaps
    .filter((g) => !g.completed)
    .slice(0, 4)
    .map((g) => g.skill);

  return (
    <div className="space-y-8">
      {/* Welcome & Top KPI Strip */}
      <section className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-slate-400">
              {profile.academicYear} · {profile.branch} · {profile.college}
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
              Welcome back, {profile.name.split(' ')[0]}!
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              {profileSummary.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onLogStudyTime(0.5)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#131929] hover:bg-[#1B2338] border border-[#2B3652] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#A78BFA]" />
              Log 30m Study
            </button>
            <button
              type="button"
              onClick={() => onNavigate('agent')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#7C5CFF] hover:bg-[#6D4AF4] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Bot className="w-3.5 h-3.5" />
              Ask CareerOS AI
            </button>
          </div>
        </div>

        {/* 4-Column Metric Row (Single-elevation, hairline dividers, tabular-nums) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-5 flex flex-col justify-between gap-3">
            <p className="text-xs font-medium text-slate-400">Current Career Goal</p>
            <div>
              <p className="text-lg font-display font-semibold text-white truncate">
                {profile.selectedCareer}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="text-xs text-[#A78BFA] hover:text-white mt-1 inline-flex items-center gap-1 transition-colors"
              >
                Compare career paths
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-400">Readiness Estimate</p>
              <span className="text-xs font-mono text-slate-500">AI estimate</span>
            </div>
            <div>
              <p className="text-2xl font-mono font-semibold text-white tabular-nums">
                {metrics.readinessScore}%
              </p>
              <div className="h-1.5 bg-[#131929] rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-[#7C5CFF] rounded-full transition-all duration-300"
                  style={{ width: `${metrics.readinessScore}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-400">Roadmap Progress</p>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {metrics.completedTasks}/{metrics.totalTasks} tasks
              </span>
            </div>
            <div>
              <p className="text-2xl font-mono font-semibold text-white tabular-nums">
                {metrics.roadmapPercent}%
              </p>
              <div className="h-1.5 bg-[#131929] rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-[#3B82F6] rounded-full transition-all duration-300"
                  style={{ width: `${metrics.roadmapPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-400">Weekly Learning</p>
              <span className="text-xs font-mono text-emerald-400 tabular-nums">
                {metrics.weeklyCompletionPercent}%
              </span>
            </div>
            <div>
              <p className="text-2xl font-mono font-semibold text-white tabular-nums">
                {metrics.weeklyHoursLogged}h{' '}
                <span className="text-sm font-normal text-slate-400">
                  / {metrics.weeklyHoursTarget}h
                </span>
              </p>
              <p className="text-xs text-slate-400 mt-1 truncate">
                Focus: {developingSkills.slice(0, 2).join(' · ') || 'Core foundations'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Focal Anchor: Your Next Best Move */}
      <section className="bg-[#0D111C] border border-[#2B3652] rounded-xl p-6 lg:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-mono text-[#A78BFA] font-medium">Your Next Best Move</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{metrics.dynamicNextBestMove.estimatedTime}</span>
            <span aria-hidden="true">·</span>
            <span>Based on live roadmap &amp; project progress</span>
          </div>
          <h2 className="text-xl font-display font-semibold text-white">
            {metrics.dynamicNextBestMove.title}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            {metrics.dynamicNextBestMove.rationale}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(metrics.dynamicNextBestMove.targetSection)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C5CFF] hover:bg-[#6D4AF4] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {metrics.dynamicNextBestMove.actionLabel}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Analytics Row: Skills Development Chart & Weekly Activity Tracker */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-[#0D111C] border border-[#1D2538] rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-display font-semibold text-white">
                Skills Development Tracker
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Current baseline vs. target readiness across priority {profile.selectedCareer} skills
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="text-xs font-medium text-[#A78BFA] hover:text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Open Learn &amp; Upskill
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={skillChartData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
              >
                <CartesianGrid stroke="#1D2538" strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#1D2538' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={132}
                  tick={{ fill: '#CBD5E1', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(124,92,255,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#0D111C',
                    borderColor: '#2B3652',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Bar dataKey="Current" fill="#7C5CFF" radius={[0, 4, 4, 0]} barSize={10} />
                <Bar dataKey="Target" fill="#2B3652" radius={[0, 4, 4, 0]} barSize={10} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-5 text-xs text-slate-400 pt-1">
            <span>Purple bar: Current proficiency</span>
            <span aria-hidden="true">·</span>
            <span>Slate bar: Role target proficiency</span>
          </div>
        </div>

        <div className="xl:col-span-5 bg-[#0D111C] border border-[#1D2538] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-display font-semibold text-white">
                Weekly Activity Tracker
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                {metrics.weeklyHoursLogged}h logged of {metrics.weeklyHoursTarget}h weekly target
              </p>
            </div>
            <button
              type="button"
              onClick={() => onLogStudyTime(1)}
              className="text-xs font-medium text-slate-300 hover:text-white px-2.5 py-1.5 rounded-md border border-[#1D2538] hover:border-[#2B3652] transition-colors whitespace-nowrap shrink-0"
            >
              +1h Today
            </button>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={workspace.weeklyActivity}
                margin={{ top: 4, right: 8, left: -18, bottom: 4 }}
              >
                <CartesianGrid stroke="#1D2538" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={{ stroke: '#1D2538' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(59,130,246,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#0D111C',
                    borderColor: '#2B3652',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Bar dataKey="hoursLogged" name="Logged hrs" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={18} />
                <Bar dataKey="targetHours" name="Target hrs" fill="#1E293B" radius={[4, 4, 0, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-400">
            Learning cadence: {profile.learningStyle}
          </p>
        </div>
      </section>

      {/* Actionable Progress Row: Roadmap Actions + Completed Milestones + AI Insights */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recommended Next Actions */}
        <div className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-white">
                Recommended Next Actions
              </h2>
              <BookOpen className="w-4 h-4 text-slate-400" />
            </div>

            {upcomingActions.length === 0 ? (
              <p className="text-sm text-slate-400">
                All current roadmap milestones are completed. Generate a new advanced roadmap when ready.
              </p>
            ) : (
              <div className="divide-y divide-[#1D2538]">
                {upcomingActions.map((act) => (
                  <div key={act.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-xs font-mono text-slate-400">
                      {act.phase} · {act.remainingCount} tasks left
                    </p>
                    <p className="text-sm font-medium text-slate-100 mt-1">{act.title}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="text-xs font-medium text-[#A78BFA] hover:text-white inline-flex items-center gap-1.5 transition-colors self-start"
          >
            Open interactive roadmap
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Completed Milestones */}
        <div className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-white">
                Completed Milestones
              </h2>
              <span className="font-mono text-xs text-emerald-400 tabular-nums">
                {metrics.completedMilestones}/{metrics.totalMilestones}
              </span>
            </div>

            {completedMilestoneList.length === 0 ? (
              <p className="text-sm text-slate-400">
                No milestones completed yet. Check off your first task in My Roadmap to track momentum.
              </p>
            ) : (
              <div className="divide-y divide-[#1D2538]">
                {completedMilestoneList.map((ms) => (
                  <div key={ms.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-slate-100">{ms.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{ms.phase}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="text-xs text-slate-500">
            {profileSummary.readinessExplanation}
          </p>
        </div>

        {/* AI-Generated Personalized Insights */}
        <div className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-display font-semibold text-white">
                AI Career Insights
              </h2>
              <button
                type="button"
                onClick={onRefreshInsights}
                disabled={isRefreshingInsights}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors disabled:opacity-50"
              >
                {isRefreshingInsights ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                Refresh
              </button>
            </div>

            {insightsError && (
              <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-2.5">
                {insightsError}
              </p>
            )}

            <ul className="space-y-3 text-sm text-slate-300">
              {profileSummary.keyInsights.map((insight, idx) => (
                <li key={idx} className="leading-relaxed flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#A78BFA] mt-1 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('agent')}
            className="text-xs font-medium text-[#A78BFA] hover:text-white inline-flex items-center gap-1.5 transition-colors self-start"
          >
            Deep-dive with CareerOS AI
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Bottom Row: Recent Projects & Upcoming Opportunities */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-[#A78BFA]" />
              <h2 className="text-base font-display font-semibold text-white">
                Active &amp; Recent Projects
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-medium text-[#A78BFA] hover:text-white inline-flex items-center gap-1"
            >
              Project Studio
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#1D2538]">
            {projects.slice(0, 3).map((proj) => {
              const pct =
                proj.milestones.length > 0
                  ? Math.round((proj.completedMilestones.length / proj.milestones.length) * 100)
                  : 0;
              return (
                <div key={proj.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-white truncate">{proj.title}</p>
                    <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                      {pct}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {proj.difficulty} · {proj.technologies.slice(0, 3).join(' · ')}
                  </p>
                  <div className="h-1 bg-[#131929] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#7C5CFF] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radar className="w-4 h-4 text-[#3B82F6]" />
              <h2 className="text-base font-display font-semibold text-white">
                Matched Opportunities (Sample Demo)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="text-xs font-medium text-[#A78BFA] hover:text-white inline-flex items-center gap-1"
            >
              Opportunity Radar
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#1D2538]">
            {topOpportunities.map(({ opp, fit, saved }) => (
              <div key={opp.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{opp.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {opp.category} · {opp.mode}
                    {saved ? ` · Status: ${saved.status}` : ''}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-xs font-semibold text-white tabular-nums">
                    {fit.score}% fit
                  </p>
                  <p className="text-[11px] text-slate-400">{fit.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
