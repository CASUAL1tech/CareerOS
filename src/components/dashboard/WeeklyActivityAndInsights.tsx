import { ArrowRight, FolderGit2, Loader2, RefreshCw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  NavSection,
  ProfileSummary,
  ProjectItem,
  WeeklyActivityPoint,
} from '../../types/career';

interface WeeklyActivityAndInsightsProps {
  weeklyActivity: WeeklyActivityPoint[];
  weeklyHoursLogged: number;
  weeklyHoursTarget: number;
  weeklyCompletionPercent: number;
  projects: ProjectItem[];
  profileSummary: ProfileSummary;
  isRefreshingInsights: boolean;
  insightsError: string | null;
  onLogStudyTime: (hours: number) => void;
  onNavigate: (section: NavSection) => void;
  onRefreshInsights: () => Promise<void>;
}

/**
 * Renders the secondary analytics and execution row combining the Weekly Activity bar chart,
 * Active Projects tracker, and live AI Career Insights.
 */
export function WeeklyActivityAndInsights({
  weeklyActivity,
  weeklyHoursLogged,
  weeklyHoursTarget,
  weeklyCompletionPercent,
  projects,
  profileSummary,
  isRefreshingInsights,
  insightsError,
  onLogStudyTime,
  onNavigate,
  onRefreshInsights,
}: WeeklyActivityAndInsightsProps) {
  return (
    <section
      aria-label="Weekly activity, active projects, and AI insights"
      className="grid grid-cols-1 xl:grid-cols-12 gap-5"
    >
      {/* Weekly Activity Tracker */}
      <article className="xl:col-span-5 bg-[#101726] border border-white/[0.08] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-display font-semibold text-white">
              Weekly Activity Tracker
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
              {weeklyHoursLogged}h logged of {weeklyHoursTarget}h target (
              {weeklyCompletionPercent}%)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onLogStudyTime(1)}
            className="text-xs font-medium text-slate-200 hover:text-white px-3 py-1.5 rounded-lg border border-white/[0.1] hover:border-white/25 transition-colors whitespace-nowrap shrink-0"
          >
            +1h Today
          </button>
        </div>

        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyActivity} margin={{ top: 4, right: 8, left: -18, bottom: 4 }}>
              <CartesianGrid
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(242,125,99,0.08)' }}
                contentStyle={{
                  backgroundColor: '#0B111E',
                  borderColor: 'rgba(255,255,255,0.14)',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: '#F8FAFC',
                }}
              />
              <Bar
                dataKey="hoursLogged"
                name="Logged hrs"
                fill="#F27D63"
                radius={[4, 4, 0, 0]}
                barSize={16}
              />
              <Bar
                dataKey="targetHours"
                name="Target hrs"
                fill="#23304A"
                radius={[4, 4, 0, 0]}
                barSize={16}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>

      {/* Active Projects */}
      <article className="xl:col-span-3 bg-[#101726] border border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-[#F27D63]" aria-hidden="true" />
              <h2 className="text-base font-display font-semibold text-white">Active Projects</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-medium text-[#F59B85] hover:text-white transition-colors"
            >
              Studio
            </button>
          </div>

          <div className="divide-y divide-white/[0.07]">
            {projects.slice(0, 3).map((proj) => {
              const pct =
                proj.milestones.length > 0
                  ? Math.round((proj.completedMilestones.length / proj.milestones.length) * 100)
                  : 0;
              return (
                <div key={proj.id} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-white truncate">{proj.title}</p>
                    <span className="font-mono text-[11px] text-slate-300 tabular-nums shrink-0">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#F27D63] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="text-xs font-medium text-[#F59B85] hover:text-white inline-flex items-center gap-1.5 transition-colors self-start"
        >
          Open Project Studio
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </article>

      {/* AI-Generated Personalized Insights */}
      <article className="xl:col-span-4 bg-[#101726] border border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-display font-semibold text-white">
              AI Career Insights
            </h2>
            <button
              type="button"
              onClick={onRefreshInsights}
              disabled={isRefreshingInsights}
              aria-label="Refresh AI career insights"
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
            <p
              role="alert"
              className="text-xs text-rose-200 bg-rose-500/12 border border-rose-500/30 rounded-xl p-2.5"
            >
              {insightsError}
            </p>
          )}

          <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
            {profileSummary.keyInsights.map((insight, idx) => (
              <li key={idx} className="leading-relaxed flex items-start gap-2.5">
                <span className="font-mono text-xs text-[#F59B85] mt-0.5 tabular-nums">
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
          className="text-xs font-medium text-[#F59B85] hover:text-white inline-flex items-center gap-1.5 transition-colors self-start"
        >
          Deep-dive with CareerOS AI
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </article>
    </section>
  );
}
