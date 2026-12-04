import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Bot, Loader2, RotateCcw, Send, User } from 'lucide-react';
import type { AgentMessage, CareerWorkspaceState } from '../types/career';
import { computeDerivedMetrics } from '../utils/metrics';

interface CareerAgentViewProps {
  workspace: CareerWorkspaceState;
  isSending: boolean;
  error: string | null;
  onSendMessage: (message: string) => Promise<void>;
  onResetConversation: () => void;
}

const SUGGESTED_PROMPTS = [
  'Plan my week',
  'Analyse my skill gaps',
  'Recommend my next project',
  'Find my next opportunity',
  'Review my career progress',
  'What should I learn today?',
  'Am I ready for an internship?',
];

export function CareerAgentView({
  workspace,
  isSending,
  error,
  onSendMessage,
  onResetConversation,
}: CareerAgentViewProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const metrics = computeDerivedMetrics(workspace);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [workspace.agentMessages.length, isSending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput('');
    await onSendMessage(trimmed);
  };

  const handleChipClick = async (prompt: string) => {
    if (isSending) return;
    await onSendMessage(prompt);
  };

  const activeProject = workspace.projects.find((p) => p.selected || p.status === 'in_progress');
  const openGaps = workspace.learningPlan.skillGaps.filter((g) => !g.completed);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#F59B85]">
            Persistent Context · Powered by Gemini AI
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
            CareerOS AI
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            Grounded directly in {workspace.profile.name}&apos;s live profile, roadmap progress,
            neglected skill gaps, active projects, and saved opportunities.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetConversation}
          disabled={isSending}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#101726] border border-white/[0.08] hover:border-white/[0.14] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New Check-In
        </button>
      </div>

      {/* Main Split: Conversation Canvas + Grounded Context Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Chat Column */}
        <div className="xl:col-span-8 bg-[#101726] border border-white/[0.08] rounded-xl flex flex-col h-[640px] overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {workspace.agentMessages.map((msg: AgentMessage) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3.5 ${isUser ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                      isUser
                        ? 'bg-[#162033] border-white/[0.14] text-slate-200'
                        : 'bg-[#F27D63]/15 border-[#F27D63]/40 text-[#F59B85]'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3.5 text-sm ${
                      isUser
                        ? 'bg-[#162033] border border-white/[0.14] text-slate-100'
                        : 'bg-[#080D18] border border-white/[0.08] text-slate-200'
                    }`}
                  >
                    <p className="text-[11px] font-mono text-slate-500 mb-1.5">
                      {isUser ? workspace.profile.name : 'CareerOS AI'}
                    </p>
                    {isUser ? (
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <div className="careeros-prose text-sm">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-[#F27D63]/15 border border-[#F27D63]/40 text-[#F59B85]">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-[#080D18] border border-white/[0.08] rounded-xl px-4 py-3.5 flex items-center gap-2.5 text-xs text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin text-[#F27D63]" />
                  Evaluating your roadmap, projects, and weekly availability...
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                {error}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggested Prompt Chips & Input Composer */}
          <div className="border-t border-white/[0.08] bg-[#090C14] p-4 space-y-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {SUGGESTED_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={isSending}
                  onClick={() => handleChipClick(chip)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-[#162033] hover:bg-[#1D2940] border border-white/[0.14] rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isSending}
                placeholder="Ask CareerOS AI about your roadmap, skill gaps, projects, or internship readiness..."
                className="flex-1 px-4 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                Send
              </button>
            </form>
          </div>
        </div>

        {/* Live Context Sidebar (Transparently shows real app data sent to Gemini) */}
        <aside className="xl:col-span-4 bg-[#101726] border border-white/[0.08] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-display font-semibold text-white">
              Active Context Grounding
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              CareerOS AI reads these live values on every turn—never fabricated memory.
            </p>
          </div>

          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-xs">
            <div className="py-3 flex justify-between gap-3">
              <span className="text-slate-400">Target Career</span>
              <span className="font-medium text-white text-right">
                {workspace.profile.selectedCareer}
              </span>
            </div>
            <div className="py-3 flex justify-between gap-3">
              <span className="text-slate-400">Roadmap Progress</span>
              <span className="font-mono text-[#F59B85] tabular-nums">
                {metrics.roadmapPercent}% ({metrics.completedTasks}/{metrics.totalTasks} tasks)
              </span>
            </div>
            <div className="py-3 flex justify-between gap-3">
              <span className="text-slate-400">Weekly Bandwidth</span>
              <span className="font-mono text-white tabular-nums">
                {metrics.weeklyHoursLogged}h / {metrics.weeklyHoursTarget}h
              </span>
            </div>
            <div className="py-3 flex justify-between gap-3">
              <span className="text-slate-400">Open Skill Gaps</span>
              <span className="font-mono text-amber-400 tabular-nums">
                {openGaps.length} remaining
              </span>
            </div>
            <div className="py-3 flex justify-between gap-3">
              <span className="text-slate-400">Saved Opportunities</span>
              <span className="font-mono text-white tabular-nums">
                {metrics.savedOpportunitiesCount} tracked
              </span>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-semibold text-slate-300">Current Focus Project</p>
            {activeProject ? (
              <p className="text-slate-400 leading-relaxed">
                <span className="text-white font-medium">{activeProject.title}</span> —{' '}
                {activeProject.completedMilestones.length}/{activeProject.milestones.length}{' '}
                milestones completed
                {activeProject.githubUrl ? ' · GitHub linked' : ' · No GitHub link yet'}
              </p>
            ) : (
              <p className="text-slate-500">No active project selected in Project Studio yet.</p>
            )}
          </div>

          <div className="space-y-1.5 text-xs">
            <p className="font-semibold text-slate-300">Priority Open Gaps</p>
            <p className="text-slate-400 leading-relaxed">
              {openGaps.length > 0
                ? openGaps
                    .slice(0, 4)
                    .map((g) => g.skill)
                    .join(' · ')
                : 'All current skill gaps marked practiced.'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
