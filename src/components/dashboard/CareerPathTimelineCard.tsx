import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Code2,
  GraduationCap,
} from 'lucide-react';
import { computeCareerStageIndex } from '../../utils/metrics';

interface CareerPathTimelineCardProps {
  selectedCareer: string;
  readinessScore: number;
  roadmapPercent: number;
  progressionStages?: string[];
  onOpenRoadmap: () => void;
}

interface TimelineStage {
  label: string;
  roleTitle: string;
  milestoneHint: string;
  icon: typeof GraduationCap;
}

/**
 * Interactive 4-stage horizontal Career Path Timeline connecting undergraduate milestones
 * to senior leadership with a glowing coral active stage ring.
 */
export function CareerPathTimelineCard({
  selectedCareer,
  readinessScore,
  roadmapPercent,
  progressionStages,
  onOpenRoadmap,
}: CareerPathTimelineCardProps) {
  const activeStageIndex = computeCareerStageIndex(readinessScore, roadmapPercent);
  const [focusedStage, setFocusedStage] = useState<number>(activeStageIndex);

  const stages: TimelineStage[] = [
    {
      label: 'Stage 1',
      roleTitle: progressionStages?.[0] || 'Student / Intern',
      milestoneHint: 'Master core fundamentals, ship 2 portfolio builds, and complete 30-day sprint.',
      icon: GraduationCap,
    },
    {
      label: 'Stage 2',
      roleTitle: progressionStages?.[1] || `Junior ${selectedCareer.split(' ')[0]} Engineer`,
      milestoneHint: 'Close high-priority skill gaps, pass mock technical interviews, and land internship.',
      icon: Code2,
    },
    {
      label: 'Stage 3',
      roleTitle: progressionStages?.[2] || 'Mid-Level Engineer',
      milestoneHint: 'Own end-to-end production services, lead architectural reviews, and mentor peers.',
      icon: Briefcase,
    },
    {
      label: 'Stage 4',
      roleTitle: progressionStages?.[3] || 'Senior / Staff Lead',
      milestoneHint: 'Drive cross-team system strategy, technical reliability, and high-impact launches.',
      icon: Award,
    },
  ];

  const currentStageInfo = stages[focusedStage] ?? stages[0];

  return (
    <article
      aria-label="Career path timeline"
      className="bg-[#101726] border border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between gap-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400">Trajectory Blueprint</p>
          <h2 className="text-xl font-editorial font-semibold text-white mt-0.5">
            Career Path Timeline
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenRoadmap}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F59B85] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Open 90-Day Roadmap
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Horizontal Stepper */}
      <div
        role="list"
        aria-label="Career progression stages"
        className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-start"
      >
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const isCurrent = idx === activeStageIndex;
          const isSelected = idx === focusedStage;
          const isCompleted = idx < activeStageIndex;

          return (
            <div key={stage.label} role="listitem" className="relative flex flex-col items-center text-center">
              <div className="w-full flex items-center justify-center relative">
                {idx > 0 && (
                  <div
                    aria-hidden="true"
                    className={`hidden sm:block absolute left-0 right-1/2 top-1/2 -translate-y-1/2 h-px ${
                      idx <= activeStageIndex ? 'bg-[#F27D63]/60' : 'bg-white/10'
                    }`}
                  />
                )}
                {idx < stages.length - 1 && (
                  <div
                    aria-hidden="true"
                    className={`hidden sm:flex items-center justify-end absolute left-1/2 right-0 top-1/2 -translate-y-1/2 h-px ${
                      idx < activeStageIndex ? 'bg-[#F27D63]/60' : 'bg-white/10'
                    }`}
                  >
                    <ArrowRight className="w-3 h-3 text-slate-500 -mr-1.5 bg-[#101726]" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setFocusedStage(idx)}
                  aria-label={`Inspect ${stage.label}: ${stage.roleTitle}${isCurrent ? ' (Current Stage)' : ''}`}
                  aria-pressed={isSelected}
                  className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center border transition-all ${
                    isCurrent
                      ? 'bg-[#F27D63]/20 border-[#F27D63] text-[#F27D63] ring-4 ring-[#F27D63]/20 shadow-[0_0_24px_rgba(242,125,99,0.28)]'
                      : isCompleted
                      ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-300'
                      : isSelected
                      ? 'bg-white/10 border-white/35 text-white'
                      : 'bg-[#0B111E] border-white/12 text-slate-400 hover:border-white/25 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-3 space-y-0.5 px-1">
                <p className="text-[11px] font-mono text-slate-400">
                  {stage.label}
                  {isCurrent ? ' · Active' : ''}
                </p>
                <p
                  className={`text-xs font-semibold leading-snug ${
                    isCurrent || isSelected ? 'text-white' : 'text-slate-300'
                  }`}
                >
                  {stage.roleTitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Stage Guidance Strip */}
      <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="text-xs text-slate-300 leading-relaxed">
          <span className="font-semibold text-white">{currentStageInfo.roleTitle}:</span>{' '}
          {currentStageInfo.milestoneHint}
        </p>
        <span className="text-[11px] font-mono text-[#F59B85] whitespace-nowrap shrink-0 tabular-nums">
          Roadmap {roadmapPercent}% complete
        </span>
      </div>
    </article>
  );
}
