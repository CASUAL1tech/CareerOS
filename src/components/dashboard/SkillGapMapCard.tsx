import { ArrowUpRight } from 'lucide-react';
import type { SkillGapItem } from '../../types/career';
import {
  classifySkillStrength,
  sortSkillGapsByPriority,
  type SkillStrengthBand,
} from '../../utils/metrics';

interface SkillGapMapCardProps {
  skillGaps: SkillGapItem[];
  onOpenLearn: () => void;
}

const BAND_STYLES: Record<
  SkillStrengthBand,
  { dotClass: string; barClass: string; textClass: string }
> = {
  Strong: {
    dotClass: 'bg-emerald-400',
    barClass: 'bg-gradient-to-r from-[#F27D63] to-emerald-400',
    textClass: 'text-emerald-300',
  },
  Moderate: {
    dotClass: 'bg-amber-400',
    barClass: 'bg-gradient-to-r from-[#E86A50] to-[#F59E0B]',
    textClass: 'text-amber-300',
  },
  'Needs Focus': {
    dotClass: 'bg-[#F27D63]',
    barClass: 'bg-[#F27D63]',
    textClass: 'text-[#F8B4A3]',
  },
};

/**
 * Renders the prioritized Skill Gap Map card with horizontal coral progress bars,
 * right-aligned percentages, accessible band labels, and a bottom legend.
 */
export function SkillGapMapCard({ skillGaps, onOpenLearn }: SkillGapMapCardProps) {
  const orderedSkills = sortSkillGapsByPriority(skillGaps).slice(0, 4);

  return (
    <article
      aria-label="Skill gap map"
      className="bg-[#101726] border border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between gap-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400">Capability Profile</p>
          <h2 className="text-base font-display font-semibold text-white mt-0.5">
            Skill Gap Map
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenLearn}
          aria-label="Open Learn and Upskill plan"
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {orderedSkills.length === 0 ? (
        <div className="py-6 text-center space-y-2">
          <p className="text-sm text-slate-300">No open skill gaps tracked yet.</p>
          <button
            type="button"
            onClick={onOpenLearn}
            className="text-xs font-medium text-[#F59B85] hover:text-white transition-colors"
          >
            Generate personalized skill plan
          </button>
        </div>
      ) : (
        <ul className="space-y-4">
          {orderedSkills.map((gap) => {
            const pct = Math.max(
              0,
              Math.min(100, Math.round(gap.completed ? gap.targetLevel : gap.currentLevel))
            );
            const band = classifySkillStrength(gap.currentLevel, gap.targetLevel, gap.completed);
            const styles = BAND_STYLES[band];

            return (
              <li key={gap.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${styles.dotClass}`}
                      aria-hidden="true"
                    />
                    <span className="font-medium text-slate-100 truncate">{gap.skill}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[11px] font-medium ${styles.textClass}`}>{band}</span>
                    <span className="font-mono text-slate-200 tabular-nums w-9 text-right">
                      {pct}%
                    </span>
                  </div>
                </div>
                <div
                  className="h-2 rounded-full bg-white/[0.06] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${gap.skill} readiness ${pct} percent`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${styles.barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
          Strong
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400" aria-hidden="true" />
          Moderate
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#F27D63]" aria-hidden="true" />
          Needs Focus
        </span>
      </div>
    </article>
  );
}
