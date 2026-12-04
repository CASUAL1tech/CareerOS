import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Bookmark,
  Check,
  Copy,
  FileCode2,
  FileText,
  FolderGit2,
  GitBranch,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import type { ProjectItem, StudentProfile } from '../types/career';

interface ProjectStudioViewProps {
  profile: StudentProfile;
  projects: ProjectItem[];
  isGeneratingIdeas: boolean;
  error: string | null;
  onGenerateProjects: () => Promise<void>;
  onUpdateProject: (projectId: string, updater: (p: ProjectItem) => ProjectItem) => void;
  onGenerateBlueprint: (project: ProjectItem, mode: 'plan' | 'readme') => Promise<string>;
}

type DifficultyFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Saved';

export function ProjectStudioView({
  profile,
  projects,
  isGeneratingIdeas,
  error,
  onGenerateProjects,
  onUpdateProject,
  onGenerateBlueprint,
}: ProjectStudioViewProps) {
  const [filter, setFilter] = useState<DifficultyFilter>('All');
  const [activeProjectId, setActiveProjectId] = useState<string>(
    projects.find((p) => p.selected)?.id || projects[0]?.id || ''
  );
  const [blueprintMode, setBlueprintMode] = useState<'plan' | 'readme' | null>(null);
  const [loadingBlueprint, setLoadingBlueprint] = useState<'plan' | 'readme' | null>(null);
  const [blueprintError, setBlueprintError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const visibleProjects = projects.filter((p) => {
    if (filter === 'All') return true;
    if (filter === 'Saved') return p.saved || p.selected;
    return p.difficulty === filter;
  });

  const activeProject =
    projects.find((p) => p.id === activeProjectId) || visibleProjects[0] || projects[0];

  const handleBlueprintClick = async (project: ProjectItem, mode: 'plan' | 'readme') => {
    setBlueprintMode(mode);
    setBlueprintError(null);
    const cached = mode === 'plan' ? project.devPlanMarkdown : project.readmeMarkdown;
    if (cached) return;

    setLoadingBlueprint(mode);
    try {
      await onGenerateBlueprint(project, mode);
    } catch (err) {
      setBlueprintError(
        err instanceof Error ? err.message : 'Unable to generate blueprint right now.'
      );
    } finally {
      setLoadingBlueprint(null);
    }
  };

  const handleCopyMarkdown = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const toggleProjectMilestone = (project: ProjectItem, idx: number) => {
    onUpdateProject(project.id, (prev) => {
      const exists = prev.completedMilestones.includes(idx);
      const nextCompleted = exists
        ? prev.completedMilestones.filter((i) => i !== idx)
        : [...prev.completedMilestones, idx];
      const status =
        nextCompleted.length === prev.milestones.length && prev.milestones.length > 0
          ? 'completed'
          : nextCompleted.length > 0
          ? 'in_progress'
          : prev.status;
      return {
        ...prev,
        completedMilestones: nextCompleted,
        status,
        saved: true,
      };
    });
  };

  const displayedMarkdown =
    activeProject && blueprintMode === 'plan'
      ? activeProject.devPlanMarkdown
      : activeProject && blueprintMode === 'readme'
      ? activeProject.readmeMarkdown
      : undefined;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#F59B85]">
            GitHub Portfolio Builder · {profile.selectedCareer}
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
            Project Studio
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            Convert coursework into portfolio-grade engineering repositories. Track milestones,
            generate architecture plans and README drafts, and attach your GitHub URLs.
          </p>
        </div>

        <button
          type="button"
          onClick={onGenerateProjects}
          disabled={isGeneratingIdeas}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          {isGeneratingIdeas ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" />
          )}
          {isGeneratingIdeas ? 'Generating Projects...' : 'Generate Fresh Project Ideas'}
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', 'Saved', 'Beginner', 'Intermediate', 'Advanced'] as DifficultyFilter[]).map(
          (tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                filter === tab
                  ? 'bg-[#162033] text-white border border-white/[0.14]'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {tab}
            </button>
          )
        )}
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-rose-200">{error}</p>
          <button
            type="button"
            onClick={onGenerateProjects}
            className="px-3.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-500 rounded-lg whitespace-nowrap shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Split: Left Project List + Right Project Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="xl:col-span-5 space-y-3">
          {visibleProjects.length === 0 ? (
            <div className="bg-[#101726] border border-white/[0.08] rounded-xl p-8 text-center space-y-3">
              <FolderGit2 className="w-7 h-7 text-slate-500 mx-auto" />
              <p className="text-sm text-slate-300">No projects match the selected filter.</p>
            </div>
          ) : (
            visibleProjects.map((proj) => {
              const isSelectedCard = activeProject?.id === proj.id;
              const pct =
                proj.milestones.length > 0
                  ? Math.round((proj.completedMilestones.length / proj.milestones.length) * 100)
                  : 0;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    setActiveProjectId(proj.id);
                    setBlueprintMode(null);
                    setBlueprintError(null);
                  }}
                  className={`w-full text-left bg-[#101726] border rounded-xl p-5 space-y-3 transition-colors ${
                    isSelectedCard
                      ? 'border-[#F27D63]'
                      : 'border-white/[0.08] hover:border-white/[0.14]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        {proj.difficulty} · {proj.estimatedEffort}
                        {proj.selected ? ' · Primary Build' : ''}
                      </p>
                      <h2 className="text-sm sm:text-base font-display font-semibold text-white mt-0.5">
                        {proj.title}
                      </h2>
                    </div>
                    <span className="font-mono text-xs text-[#F59B85] tabular-nums shrink-0">
                      {pct}%
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {proj.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="truncate">{proj.technologies.slice(0, 3).join(' · ')}</span>
                    <span className="shrink-0 capitalize">{proj.status.replace('_', ' ')}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail Workspace */}
        {activeProject && (
          <div className="xl:col-span-7 bg-[#101726] border border-white/[0.08] rounded-xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-mono text-slate-400">
                  {activeProject.difficulty} · {activeProject.estimatedEffort} · Status:{' '}
                  <span className="text-white capitalize">
                    {activeProject.status.replace('_', ' ')}
                  </span>
                </p>
                <h2 className="text-xl font-display font-semibold text-white">
                  {activeProject.title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProject(activeProject.id, (p) => ({ ...p, saved: !p.saved }))
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    activeProject.saved
                      ? 'bg-[#162033] border-[#F27D63] text-white'
                      : 'border-white/[0.08] text-slate-300 hover:text-white'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  {activeProject.saved ? 'Saved' : 'Save'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateProject(activeProject.id, (p) => ({
                      ...p,
                      selected: !p.selected,
                      saved: true,
                      status: p.status === 'idea' ? 'in_progress' : p.status,
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    activeProject.selected
                      ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300'
                      : 'bg-[#F27D63] hover:bg-[#E86A50] text-[#0B111E]'
                  }`}
                >
                  {activeProject.selected ? 'Active Build' : 'Select to Build'}
                </button>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{activeProject.description}</p>

            {/* Technical Specs */}
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-xs">
              <div className="py-3">
                <span className="font-medium text-slate-400">Technologies: </span>
                <span className="text-slate-200">{activeProject.technologies.join(' · ')}</span>
              </div>
              <div className="py-3">
                <span className="font-medium text-slate-400">Skills Gained: </span>
                <span className="text-slate-200">{activeProject.skillsGained.join(' · ')}</span>
              </div>
              <div className="py-3">
                <span className="font-medium text-slate-400">GitHub Portfolio Value: </span>
                <span className="text-slate-200 leading-relaxed">{activeProject.portfolioValue}</span>
              </div>
            </div>

            {/* Milestones Checklist */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <p className="font-semibold text-white">Development Milestones</p>
                <span className="font-mono text-slate-400 tabular-nums">
                  {activeProject.completedMilestones.length}/{activeProject.milestones.length} complete
                </span>
              </div>
              <div className="space-y-2">
                {activeProject.milestones.map((ms, idx) => {
                  const checked = activeProject.completedMilestones.includes(idx);
                  return (
                    <label
                      key={idx}
                      className="flex items-start gap-3 py-1.5 cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleProjectMilestone(activeProject, idx)}
                        className="mt-0.5 accent-[#F27D63] w-4 h-4 rounded shrink-0"
                      />
                      <span
                        className={`text-sm leading-relaxed ${
                          checked
                            ? 'line-through text-slate-500'
                            : 'text-slate-200 group-hover:text-white'
                        }`}
                      >
                        {ms}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* GitHub Repository Link */}
            <div className="space-y-2 pt-2 border-t border-white/[0.08]">
              <label htmlFor="project-github-url" className="block text-xs font-medium text-slate-300">
                GitHub Repository URL
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <GitBranch className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="project-github-url"
                    type="url"
                    value={activeProject.githubUrl}
                    onChange={(e) =>
                      onUpdateProject(activeProject.id, (p) => ({
                        ...p,
                        githubUrl: e.target.value,
                      }))
                    }
                    placeholder="https://github.com/username/project-repo"
                    className="w-full pl-9 pr-3.5 py-2 text-xs font-mono bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-slate-100 placeholder:text-slate-600 outline-none"
                  />
                </div>
                <select
                  aria-label="Project status"
                  value={activeProject.status}
                  onChange={(e) =>
                    onUpdateProject(activeProject.id, (p) => ({
                      ...p,
                      status: e.target.value as ProjectItem['status'],
                    }))
                  }
                  className="px-3 py-2 text-xs bg-[#080D18] border border-white/[0.08] rounded-lg text-slate-200 outline-none focus:border-[#F27D63]"
                >
                  <option value="idea">Idea</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {/* AI Blueprint Generators */}
            <div className="pt-2 border-t border-white/[0.08] space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleBlueprintClick(activeProject, 'plan')}
                  disabled={loadingBlueprint !== null}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#162033] hover:bg-[#1D2940] border border-white/[0.14] rounded-lg transition-colors whitespace-nowrap"
                >
                  {loadingBlueprint === 'plan' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileCode2 className="w-3.5 h-3.5 text-[#F59B85]" />
                  )}
                  Generate Development Plan
                </button>

                <button
                  type="button"
                  onClick={() => handleBlueprintClick(activeProject, 'readme')}
                  disabled={loadingBlueprint !== null}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#162033] hover:bg-[#1D2940] border border-white/[0.14] rounded-lg transition-colors whitespace-nowrap"
                >
                  {loadingBlueprint === 'readme' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-[#F59E0B]" />
                  )}
                  Generate README.md Draft
                </button>
              </div>

              {blueprintError && (
                <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">
                  {blueprintError}
                </p>
              )}

              {displayedMarkdown && (
                <div className="bg-[#080D18] border border-white/[0.08] rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                    <p className="text-xs font-mono text-[#F59B85]">
                      {blueprintMode === 'readme'
                        ? 'Generated README.md Draft'
                        : 'Generated Engineering Development Plan'}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopyMarkdown(displayedMarkdown)}
                      className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy Markdown'}
                    </button>
                  </div>
                  <div className="careeros-prose text-sm max-h-[380px] overflow-y-auto pr-2">
                    <ReactMarkdown>{displayedMarkdown}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
