import { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Info,
  Radar,
  Search,
  X,
} from 'lucide-react';
import { SAMPLE_OPPORTUNITIES, computeOpportunityFit } from '../data/opportunities';
import type {
  ApplicationStatus,
  OpportunityCategory,
  OpportunityItem,
  SavedOpportunityState,
  StudentProfile,
} from '../types/career';

interface OpportunityRadarViewProps {
  profile: StudentProfile;
  savedOpportunities: Record<string, SavedOpportunityState>;
  onSaveOpportunity: (oppId: string, status: ApplicationStatus, notes?: string) => void;
  onRemoveSavedOpportunity: (oppId: string) => void;
}

const CATEGORIES: Array<'All' | 'Saved' | OpportunityCategory> = [
  'All',
  'Saved',
  'Hackathon',
  'Buildathon',
  'Internship',
  'Open-Source',
  'Fellowship',
  'Scholarship',
  'Developer Event',
  'Coding Competition',
];

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Saved',
  'Preparing',
  'Applied',
  'Interviewing',
  'Completed',
];

export function OpportunityRadarView({
  profile,
  savedOpportunities,
  onSaveOpportunity,
  onRemoveSavedOpportunity,
}: OpportunityRadarViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Saved' | OpportunityCategory>('All');
  const [modeFilter, setModeFilter] = useState<'All' | 'Remote' | 'Hybrid' | 'On-site'>('All');
  const [sortBy, setSortBy] = useState<'fit' | 'name' | 'category'>('fit');
  const [selectedOpp, setSelectedOpp] = useState<OpportunityItem | null>(null);

  const enriched = useMemo(() => {
    return SAMPLE_OPPORTUNITIES.map((opp) => ({
      opp,
      fit: computeOpportunityFit(profile.currentSkills, profile.selectedCareer, opp),
      saved: savedOpportunities[opp.id],
    }));
  }, [profile.currentSkills, profile.selectedCareer, savedOpportunities]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enriched
      .filter(({ opp, saved }) => {
        if (categoryFilter === 'Saved' && !saved) return false;
        if (categoryFilter !== 'All' && categoryFilter !== 'Saved' && opp.category !== categoryFilter) {
          return false;
        }
        if (modeFilter !== 'All' && opp.mode !== modeFilter) return false;
        if (!q) return true;
        return (
          opp.name.toLowerCase().includes(q) ||
          opp.organization.toLowerCase().includes(q) ||
          opp.description.toLowerCase().includes(q) ||
          opp.requiredSkills.some((s) => s.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'fit') return b.fit.score - a.fit.score;
        if (sortBy === 'name') return a.opp.name.localeCompare(b.opp.name);
        return a.opp.category.localeCompare(b.opp.category);
      });
  }, [enriched, searchQuery, categoryFilter, modeFilter, sortBy]);

  const savedCount = Object.keys(savedOpportunities).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1.5">
        <p className="text-xs font-mono text-[#F59B85] tabular-nums">
          Readiness Fit Calibrated to {profile.selectedCareer} · {savedCount} Tracked Applications
        </p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
          Opportunity Radar
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
          Discover hackathons, buildathons, internships, fellowships, scholarships, and open-source
          programmes ranked transparently against your current skills.
        </p>
      </div>

      {/* Explicit Sample/Demo Honesty Notice */}
      <div className="bg-[#101726] border border-white/[0.08] rounded-xl p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
        <p className="text-xs text-slate-300 leading-relaxed">
          <span className="font-semibold text-white">Sample / Demo Opportunities: </span>
          Live third-party opportunity feeds are not connected in this preview. Every listing below
          is a realistic sample entry with illustrative cycle windows and an in-app preparation
          checklist—no fabricated external URLs or claimed live deadlines.
        </p>
      </div>

      {/* Search, Mode, Sort Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search opportunities by title, organization, or skill"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, organization, or skill (e.g. Docker, PyTorch, Security)..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#101726] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by mode"
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value as typeof modeFilter)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#101726] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-slate-200 outline-none"
          >
            <option value="All">All Modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Sort opportunities"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#101726] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-slate-200 outline-none"
          >
            <option value="fit">Sort by Readiness Fit</option>
            <option value="name">Sort Alphabetically</option>
            <option value="category">Sort by Category</option>
          </select>
        </div>
      </div>

      {/* Category Filter Row */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              categoryFilter === cat
                ? 'bg-[#162033] text-white border border-white/[0.14]'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            {cat === 'Saved' ? `Saved (${savedCount})` : cat}
          </button>
        ))}
      </div>

      {/* Opportunity Grid */}
      {filtered.length === 0 ? (
        <div className="bg-[#101726] border border-white/[0.08] rounded-xl p-10 text-center space-y-3">
          <Radar className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-base font-display font-semibold text-white">
            No matching opportunities found
          </p>
          <p className="text-xs text-slate-400">
            Try clearing your search query or switching back to All Categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map(({ opp, fit, saved }) => (
            <article
              key={opp.id}
              className={`bg-[#101726] border rounded-xl p-6 flex flex-col justify-between gap-5 transition-colors ${
                saved ? 'border-white/[0.14]' : 'border-white/[0.08] hover:border-white/[0.14]'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">
                      Sample Demo · {opp.category} · {opp.mode}
                    </p>
                    <h2 className="text-base sm:text-lg font-display font-semibold text-white">
                      {opp.name}
                    </h2>
                    <p className="text-xs text-slate-400">{opp.organization}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-mono text-lg font-bold text-[#F59B85] tabular-nums">
                      {fit.score}%
                    </p>
                    <p
                      className={`text-[11px] font-medium ${
                        fit.label === 'Strong Fit'
                          ? 'text-emerald-400'
                          : fit.label === 'Growing Fit'
                          ? 'text-amber-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {fit.label}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">{opp.description}</p>

                <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-xs">
                  <div className="py-2.5">
                    <span className="text-slate-400 font-medium">Eligibility: </span>
                    <span className="text-slate-200">{opp.eligibility}</span>
                  </div>
                  <div className="py-2.5">
                    <span className="text-slate-400 font-medium">Required Skills: </span>
                    <span className="text-slate-200">{opp.requiredSkills.join(' · ')}</span>
                  </div>
                  <div className="py-2.5">
                    <span className="text-slate-400 font-medium">Timeline: </span>
                    <span className="text-slate-300">{opp.sampleTimeline}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {saved ? (
                    <>
                      <select
                        aria-label={`Application status for ${opp.name}`}
                        value={saved.status}
                        onChange={(e) =>
                          onSaveOpportunity(
                            opp.id,
                            e.target.value as ApplicationStatus,
                            saved.notes
                          )
                        }
                        className="px-3 py-1.5 text-xs bg-[#162033] border border-[#F27D63]/60 rounded-lg text-white outline-none"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onRemoveSavedOpportunity(opp.id)}
                        className="text-xs text-slate-400 hover:text-rose-300 px-2 py-1.5 transition-colors"
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSaveOpportunity(opp.id, 'Saved', '')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#162033] hover:bg-[#1D2940] border border-white/[0.14] rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      Save &amp; Track
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedOpp(opp)}
                  className="text-xs font-medium text-[#F59B85] hover:text-white transition-colors whitespace-nowrap"
                >
                  Open Prep Checklist
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail & Application Preparation Modal */}
      {selectedOpp && (() => {
        const fit = computeOpportunityFit(
          profile.currentSkills,
          profile.selectedCareer,
          selectedOpp
        );
        const saved = savedOpportunities[selectedOpp.id];

        return (
          <div
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={selectedOpp.name}
          >
            <div className="max-w-xl w-full bg-[#101726] border border-white/[0.14] rounded-xl overflow-hidden">
              <div className="px-6 py-5 border-b border-white/[0.08] flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-amber-400">
                    Sample / Demo Entry · {selectedOpp.category} · {fit.score}% Readiness Fit
                  </p>
                  <h2 className="text-lg font-display font-semibold text-white mt-1">
                    {selectedOpp.name}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{selectedOpp.organization}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOpp(null)}
                  aria-label="Close detail"
                  className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-[#162033]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto text-sm">
                <p className="text-slate-300 leading-relaxed">{selectedOpp.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-y border-white/[0.08] py-4">
                  <div>
                    <p className="text-emerald-400 font-medium mb-1">Matched Skills</p>
                    <p className="text-slate-200">
                      {fit.matchedSkills.length > 0
                        ? fit.matchedSkills.join(' · ')
                        : 'None yet — good stretch opportunity'}
                    </p>
                  </div>
                  <div>
                    <p className="text-amber-400 font-medium mb-1">Skills to Strengthen</p>
                    <p className="text-slate-200">
                      {fit.missingSkills.length > 0
                        ? fit.missingSkills.join(' · ')
                        : 'All core listed skills covered'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-white">Application Preparation Checklist</p>
                  <ul className="space-y-2">
                    {selectedOpp.applicationChecklist.map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-[#F59B85] shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <label htmlFor="opp-application-notes" className="block text-xs font-medium text-slate-300">
                    Personal Application Notes
                  </label>
                  <textarea
                    id="opp-application-notes"
                    rows={3}
                    value={saved?.notes || ''}
                    onChange={(e) =>
                      onSaveOpportunity(
                        selectedOpp.id,
                        saved?.status || 'Saved',
                        e.target.value
                      )
                    }
                    placeholder="Record referral ideas, project links to attach, or preparation milestones..."
                    className="w-full px-3.5 py-2.5 text-xs bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none resize-none"
                  />
                </div>
              </div>

              <div className="px-6 py-4 border-t border-white/[0.08] bg-[#090C14] flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  No fabricated external application link
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (!saved) {
                      onSaveOpportunity(selectedOpp.id, 'Preparing', '');
                    }
                    setSelectedOpp(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] rounded-lg transition-colors whitespace-nowrap"
                >
                  {saved ? 'Done' : 'Track as Preparing'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
