import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Columns2,
  Compass,
  Info,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import type { CareerDiscoveryData, CareerRecommendation, StudentProfile } from '../types/career';

interface CareerDiscoveryViewProps {
  profile: StudentProfile;
  discovery: CareerDiscoveryData;
  isLoading: boolean;
  error: string | null;
  onRegenerate: () => Promise<void>;
  onSelectGoal: (careerTitle: string, generateNewRoadmap: boolean) => Promise<void>;
}

export function CareerDiscoveryView({
  profile,
  discovery,
  isLoading,
  error,
  onRegenerate,
  onSelectGoal,
}: CareerDiscoveryViewProps) {
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [selectingTitle, setSelectingTitle] = useState<string | null>(null);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : prev.length >= 3
        ? [...prev.slice(1), id]
        : [...prev, id]
    );
  };

  const comparedItems: CareerRecommendation[] = discovery.recommendations.filter((rec) =>
    compareIds.includes(rec.id)
  );

  const handleChooseCareer = async (title: string, generateRoadmap: boolean) => {
    setSelectingTitle(title);
    try {
      await onSelectGoal(title, generateRoadmap);
    } finally {
      setSelectingTitle(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#F59B85]">
            Gemini Career Matching · Active Goal: {profile.selectedCareer}
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
            Discover Engineering Career Paths
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            Analyzed from {profile.name}&apos;s coursework ({profile.favoriteSubjects.slice(0, 3).join(', ')}),
            technical skills, strengths, and {profile.weeklyHours} hrs/week availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowCompare((v) => !v)}
            disabled={compareIds.length < 2}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#162033] hover:bg-[#1D2940] disabled:opacity-45 border border-white/[0.14] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Columns2 className="w-3.5 h-3.5" />
            {showCompare ? 'Hide Comparison' : `Compare Selected (${compareIds.length})`}
          </button>

          <button
            type="button"
            onClick={onRegenerate}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            {isLoading ? 'Analyzing Profile...' : 'Run Gemini Analysis'}
          </button>
        </div>
      </div>

      {/* Transparency Notice */}
      <div className="bg-[#101726] border border-white/[0.08] rounded-xl p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#F59E0B] mt-0.5 shrink-0" />
        <p className="text-xs text-slate-300 leading-relaxed">
          <span className="font-semibold text-white">Methodology note: </span>
          {discovery.disclaimer ||
            'Match percentages are AI-generated estimates based on self-reported subjects, skills, and interests—not scientifically validated psychometric scores or employment guarantees.'}
        </p>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-rose-200">{error}</p>
          <button
            type="button"
            onClick={onRegenerate}
            className="px-3.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-500 rounded-lg whitespace-nowrap shrink-0"
          >
            Retry Analysis
          </button>
        </div>
      )}

      {/* Side-by-side Comparison Matrix */}
      {showCompare && comparedItems.length >= 2 && (
        <section className="bg-[#101726] border border-white/[0.14] rounded-xl p-6 space-y-4 overflow-x-auto">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-display font-semibold text-white">
              Side-by-Side Career Path Comparison
            </h2>
            <button
              type="button"
              onClick={() => {
                setCompareIds([]);
                setShowCompare(false);
              }}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              Clear selection
            </button>
          </div>

          <table className="w-full text-left border-collapse text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs text-slate-400">
                <th className="py-3 pr-4 font-medium w-44">Dimension</th>
                {comparedItems.map((item) => (
                  <th key={item.id} className="py-3 px-4 font-display font-semibold text-white">
                    {item.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.08] text-xs text-slate-300 align-top">
              <tr>
                <td className="py-3 pr-4 text-slate-400 font-medium">AI Match Estimate</td>
                {comparedItems.map((item) => (
                  <td key={item.id} className="py-3 px-4 font-mono font-semibold text-[#F59B85] tabular-nums">
                    {item.matchPercent}% (AI estimate)
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-slate-400 font-medium">Skills to Build</td>
                {comparedItems.map((item) => (
                  <td key={item.id} className="py-3 px-4 leading-relaxed">
                    {item.missingSkills.join(' · ') || 'Core baseline met'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-slate-400 font-medium">Required Core Skills</td>
                {comparedItems.map((item) => (
                  <td key={item.id} className="py-3 px-4 leading-relaxed">
                    {item.requiredSkills.join(' · ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-slate-400 font-medium">Potential Roles</td>
                {comparedItems.map((item) => (
                  <td key={item.id} className="py-3 px-4 leading-relaxed">
                    {item.potentialRoles.join(' · ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-slate-400 font-medium">Progression</td>
                {comparedItems.map((item) => (
                  <td key={item.id} className="py-3 px-4 leading-relaxed">
                    {item.careerProgression.join(' → ')}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="bg-[#101726] border border-white/[0.08] rounded-xl p-6 space-y-4 animate-pulse"
            >
              <div className="h-5 w-48 bg-[#162033] rounded" />
              <div className="h-3 w-full bg-[#162033] rounded" />
              <div className="h-3 w-5/6 bg-[#162033] rounded" />
              <div className="h-20 w-full bg-[#162033] rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Career Cards */}
      {!isLoading && discovery.recommendations.length === 0 && (
        <div className="bg-[#101726] border border-white/[0.08] rounded-xl p-10 text-center space-y-4">
          <Compass className="w-8 h-8 text-[#F27D63] mx-auto" />
          <h2 className="text-lg font-display font-semibold text-white">
            No career recommendations loaded yet
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Run Gemini AI analysis to evaluate your engineering profile and generate 4 tailored career paths.
          </p>
          <button
            type="button"
            onClick={onRegenerate}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] rounded-lg"
          >
            Generate Recommendations
          </button>
        </div>
      )}

      {!isLoading && discovery.recommendations.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {discovery.recommendations.map((rec) => {
            const isSelectedGoal =
              rec.title.toLowerCase() === profile.selectedCareer.toLowerCase();
            const isCompared = compareIds.includes(rec.id);
            const isBusy = selectingTitle === rec.title;

            return (
              <article
                key={rec.id}
                className={`bg-[#101726] border rounded-xl p-6 flex flex-col justify-between gap-6 transition-colors ${
                  isSelectedGoal ? 'border-[#F27D63]' : 'border-white/[0.08] hover:border-white/[0.14]'
                }`}
              >
                <div className="space-y-5">
                  {/* Top Title & Match Score */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                        <span>{isSelectedGoal ? 'Selected Career Goal' : 'Recommended Track'}</span>
                        <span aria-hidden="true">·</span>
                        <span>AI-estimated match</span>
                      </div>
                      <h2 className="text-xl font-display font-semibold text-white">
                        {rec.title}
                      </h2>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-2xl font-bold text-[#F59B85] tabular-nums">
                        {rec.matchPercent}%
                      </p>
                      <p className="text-[11px] text-slate-500">Estimate</p>
                    </div>
                  </div>

                  {/* Match explanation */}
                  <div className="space-y-2">
                    <p className="text-xs text-slate-400">{rec.matchBasis}</p>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {rec.whyItMatches}
                    </p>
                  </div>

                  {/* Clean hairline details */}
                  <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-xs">
                    <div className="py-3 space-y-1">
                      <p className="font-medium text-slate-400">Required Technical Skills</p>
                      <p className="text-slate-200 leading-relaxed">
                        {rec.requiredSkills.join(' · ')}
                      </p>
                    </div>

                    <div className="py-3 space-y-1">
                      <p className="font-medium text-amber-400">Skills Currently Lacking</p>
                      <p className="text-slate-200 leading-relaxed">
                        {rec.missingSkills.length > 0
                          ? rec.missingSkills.join(' · ')
                          : 'Strong baseline alignment across listed core skills.'}
                      </p>
                    </div>

                    <div className="py-3 space-y-1">
                      <p className="font-medium text-slate-400">Potential Job Roles</p>
                      <p className="text-slate-200 leading-relaxed">
                        {rec.potentialRoles.join(' · ')}
                      </p>
                    </div>

                    <div className="py-3 space-y-1">
                      <p className="font-medium text-slate-400">Career Progression</p>
                      <p className="text-slate-200 leading-relaxed">
                        {rec.careerProgression.join(' → ')}
                      </p>
                    </div>

                    <div className="py-3 space-y-1">
                      <p className="font-medium text-slate-400">Recommended Qualifications</p>
                      <ul className="list-disc pl-4 space-y-1 text-slate-300">
                        {rec.recommendedQualifications.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleCompare(rec.id)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      isCompared
                        ? 'bg-[#162033] border-[#F27D63] text-white'
                        : 'border-white/[0.08] text-slate-300 hover:text-white hover:border-white/[0.14]'
                    }`}
                  >
                    {isCompared ? 'Added to Compare' : 'Compare'}
                  </button>

                  {isSelectedGoal ? (
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
                      <Check className="w-4 h-4" />
                      Active Career Goal
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleChooseCareer(rec.title, false)}
                        disabled={Boolean(selectingTitle)}
                        className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#162033] hover:bg-[#1D2940] border border-white/[0.14] rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Set Goal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChooseCareer(rec.title, true)}
                        disabled={Boolean(selectingTitle)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <>
                            Set &amp; Build Roadmap
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
