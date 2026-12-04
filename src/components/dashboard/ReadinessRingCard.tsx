import { ArrowUpRight } from 'lucide-react';

interface ReadinessRingCardProps {
  readinessScore: number;
  statusLabel: string;
  roadmapPercent: number;
  completedMilestones: number;
  totalMilestones: number;
  onInspectRoadmap: () => void;
}

/**
 * Displays the student's live Career Readiness & Match Score using a warm coral-to-amber
 * SVG circular progress gauge and clear semantic status indicators.
 */
export function ReadinessRingCard({
  readinessScore,
  statusLabel,
  roadmapPercent,
  completedMilestones,
  totalMilestones,
  onInspectRoadmap,
}: ReadinessRingCardProps) {
  const clampedScore = Math.max(0, Math.min(100, Math.round(readinessScore)));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  return (
    <article
      aria-label="Career readiness score"
      className="bg-[#101726] border border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between gap-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400">Career Readiness</p>
          <h2 className="text-base font-display font-semibold text-white mt-0.5">
            Match &amp; Readiness Score
          </h2>
        </div>
        <button
          type="button"
          onClick={onInspectRoadmap}
          aria-label="Inspect roadmap progress details"
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col items-center justify-center py-1">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg
            viewBox="0 0 140 140"
            className="w-full h-full -rotate-90"
            role="img"
            aria-label={`Career readiness gauge at ${clampedScore} percent`}
          >
            <defs>
              <linearGradient id="careerosCoralRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F27D63" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="10"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="url(#careerosCoralRing)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-editorial text-4xl font-semibold text-white tabular-nums leading-none">
              {clampedScore}%
            </span>
            <span className="text-xs font-medium text-[#F59B85] mt-1.5">
              {statusLabel}
            </span>
          </div>
        </div>

        <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F27D63]/12 border border-[#F27D63]/25 text-xs font-medium text-[#F8B4A3] tabular-nums">
          <span>AI Estimate</span>
          <span aria-hidden="true">·</span>
          <span>
            {completedMilestones}/{totalMilestones} milestones ({roadmapPercent}%)
          </span>
        </div>
      </div>
    </article>
  );
}
