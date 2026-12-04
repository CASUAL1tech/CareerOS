import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Loader2,
  Map,
  RefreshCw,
} from 'lucide-react';
import { CAREER_PATH_OPTIONS } from '../data/presets';
import type { CareerRoadmap, StudentProfile } from '../types/career';

interface RoadmapViewProps {
  profile: StudentProfile;
  roadmap: CareerRoadmap;
  isGenerating: boolean;
  error: string | null;
  onToggleTask: (phaseId: string, milestoneId: string, taskIndex: number) => void;
  onToggleMilestone: (phaseId: string, milestoneId: string) => void;
  onRegenerateRoadmap: (targetCareer: string) => Promise<void>;
}

export function RoadmapView({
  profile,
  roadmap,
  isGenerating,
  error,
  onToggleTask,
  onToggleMilestone,
  onRegenerateRoadmap,
}: RoadmapViewProps) {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>('all');
  const [careerChoice, setCareerChoice] = useState<string>(profile.selectedCareer);

  const allMilestones = roadmap.phases.flatMap((p) => p.milestones);
  const completedMilestones = allMilestones.filter((m) => m.completed).length;
  const totalTasks = allMilestones.reduce((acc, m) => acc + m.practicalTasks.length, 0);
  const completedTasks = allMilestones.reduce(
    (acc, m) => acc + (m.completed ? m.practicalTasks.length : m.completedTaskIndexes.length),
    0
  );
  const progressPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const visiblePhases =
    selectedPhaseId === 'all'
      ? roadmap.phases
      : roadmap.phases.filter((p) => p.id === selectedPhaseId);

  const careerChoices = Array.from(
    new Set([profile.selectedCareer, ...profile.targetCareerPaths, ...CAREER_PATH_OPTIONS])
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#F59B85] tabular-nums">
            {roadmap.careerTitle} · {profile.weeklyHours} hrs/week pace · {progressPct}% complete
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
            Personalized Career Roadmap
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            {roadmap.overview}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <select
            aria-label="Select target career for roadmap regeneration"
            value={careerChoice}
            onChange={(e) => setCareerChoice(e.target.value)}
            className="px-3 py-2 text-xs bg-[#101726] border border-white/[0.14] rounded-lg text-slate-200 outline-none focus:border-[#F27D63]"
          >
            {careerChoices.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onRegenerateRoadmap(careerChoice)}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {isGenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            {isGenerating ? 'Building Roadmap...' : 'Regenerate with Gemini'}
          </button>
        </div>
      </div>

      {/* Overall Progress Strip */}
      <div className="bg-[#101726] border border-white/[0.08] rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3 text-slate-300">
            <span className="font-semibold text-white">Overall Roadmap Completion</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {completedMilestones}/{allMilestones.length} milestones
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {completedTasks}/{totalTasks} practical tasks
            </span>
          </div>
          <span className="font-mono font-semibold text-[#F59B85] tabular-nums">
            {progressPct}%
          </span>
        </div>
        <div className="h-2 bg-[#162033] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#F27D63] to-[#F59E0B] rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Phase Segmented Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedPhaseId('all')}
          className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            selectedPhaseId === 'all'
              ? 'bg-[#162033] text-white border border-white/[0.14]'
              : 'text-slate-400 hover:text-white border border-transparent'
          }`}
        >
          All Phases ({roadmap.phases.length})
        </button>
        {roadmap.phases.map((phase) => (
          <button
            key={phase.id}
            type="button"
            onClick={() => setSelectedPhaseId(phase.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              selectedPhaseId === phase.id
                ? 'bg-[#162033] text-white border border-white/[0.14]'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            {phase.phaseName}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-rose-200">{error}</p>
          <button
            type="button"
            onClick={() => onRegenerateRoadmap(careerChoice)}
            className="px-3.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-500 rounded-lg whitespace-nowrap shrink-0"
          >
            Retry Roadmap
          </button>
        </div>
      )}

      {isGenerating && (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-[#101726] border border-white/[0.08] rounded-xl p-6 space-y-3 animate-pulse"
            >
              <div className="h-5 w-52 bg-[#162033] rounded" />
              <div className="h-3 w-full bg-[#162033] rounded" />
              <div className="h-24 w-full bg-[#162033] rounded" />
            </div>
          ))}
        </div>
      )}

      {!isGenerating && visiblePhases.length === 0 && (
        <div className="bg-[#101726] border border-white/[0.08] rounded-xl p-10 text-center space-y-4">
          <Map className="w-8 h-8 text-[#F27D63] mx-auto" />
          <p className="text-base font-display font-semibold text-white">
            No roadmap milestones available yet
          </p>
          <button
            type="button"
            onClick={() => onRegenerateRoadmap(careerChoice)}
            className="px-4 py-2 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] rounded-lg"
          >
            Generate Roadmap
          </button>
        </div>
      )}

      {/* Phase List */}
      {!isGenerating && (
        <div className="space-y-8">
          {visiblePhases.map((phase, pIndex) => {
            const phaseDoneCount = phase.milestones.filter((m) => m.completed).length;

            return (
              <section key={phase.id} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-white/[0.08]">
                  <div>
                    <h2 className="text-lg font-display font-semibold text-white">
                      0{pIndex + 1}. {phase.phaseName}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">{phase.focusSummary}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400 tabular-nums shrink-0">
                    <span>{phase.timeframe}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {phaseDoneCount}/{phase.milestones.length} complete
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {phase.milestones.map((milestone) => (
                    <article
                      key={milestone.id}
                      className={`bg-[#101726] border rounded-xl p-6 space-y-5 transition-colors ${
                        milestone.completed ? 'border-emerald-500/35' : 'border-white/[0.08]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span
                              className={
                                milestone.completed ? 'text-emerald-400 font-medium' : 'text-[#F59B85] font-medium'
                              }
                            >
                              {milestone.completed ? 'Completed' : 'In Progress'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>Skills: {milestone.requiredSkills.join(', ')}</span>
                          </div>
                          <h3 className="text-base font-display font-semibold text-white">
                            {milestone.title}
                          </h3>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {milestone.objective}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleMilestone(phase.id, milestone.id)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                            milestone.completed
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/15'
                              : 'bg-[#162033] border-white/[0.14] text-slate-200 hover:text-white'
                          }`}
                        >
                          {milestone.completed ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <Circle className="w-3.5 h-3.5" />
                          )}
                          {milestone.completed ? 'Completed' : 'Mark Complete'}
                        </button>
                      </div>

                      {/* Practical Task Checkboxes */}
                      <div className="space-y-2.5 pt-2 border-t border-white/[0.08]">
                        <p className="text-xs font-medium text-slate-400">
                          Practical Tasks ({milestone.completedTaskIndexes.length}/{milestone.practicalTasks.length})
                        </p>
                        <div className="space-y-2">
                          {milestone.practicalTasks.map((task, idx) => {
                            const checked =
                              milestone.completed || milestone.completedTaskIndexes.includes(idx);
                            return (
                              <label
                                key={idx}
                                className="flex items-start gap-3 py-1.5 cursor-pointer group"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => onToggleTask(phase.id, milestone.id, idx)}
                                  className="mt-1 accent-[#F27D63] w-4 h-4 rounded shrink-0 cursor-pointer"
                                />
                                <span
                                  className={`text-sm leading-relaxed transition-colors ${
                                    checked
                                      ? 'line-through text-slate-500'
                                      : 'text-slate-200 group-hover:text-white'
                                  }`}
                                >
                                  {task}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      {/* Resources & Expected Outcome */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/[0.08] text-xs">
                        <div className="space-y-1.5">
                          <p className="font-medium text-slate-400">
                            Recommended Study Topics &amp; Documentation
                          </p>
                          <ul className="list-disc pl-4 space-y-1 text-slate-300">
                            {milestone.recommendedResources.map((res, rIdx) => (
                              <li key={rIdx}>{res}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-1.5">
                          <p className="font-medium text-slate-400">Expected Outcome</p>
                          <p className="text-slate-300 leading-relaxed">
                            {milestone.expectedOutcome}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
