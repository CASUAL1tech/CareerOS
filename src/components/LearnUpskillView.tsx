import { useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Code2,
  HelpCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import type { LearningPlanData, StudentProfile } from '../types/career';

interface LearnUpskillViewProps {
  profile: StudentProfile;
  learningPlan: LearningPlanData;
  isLoading: boolean;
  error: string | null;
  onRefreshPlan: () => Promise<void>;
  onToggleSkillGap: (skillId: string) => void;
  onToggleScheduleDay: (dayIndex: number) => void;
  onToggleExercise: (exerciseId: string) => void;
}

type TierFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';
type LearnTab = 'skills' | 'schedule' | 'exercises' | 'assessment';

export function LearnUpskillView({
  profile,
  learningPlan,
  isLoading,
  error,
  onRefreshPlan,
  onToggleSkillGap,
  onToggleScheduleDay,
  onToggleExercise,
}: LearnUpskillViewProps) {
  const [activeTab, setActiveTab] = useState<LearnTab>('skills');
  const [tierFilter, setTierFilter] = useState<TierFilter>('All');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState(false);

  const filteredGaps =
    tierFilter === 'All'
      ? learningPlan.skillGaps
      : learningPlan.skillGaps.filter((g) => g.tier === tierFilter);

  const completedGapsCount = learningPlan.skillGaps.filter((g) => g.completed).length;
  const completedDaysCount = learningPlan.weeklySchedule.filter((s) => s.completed).length;
  const totalScheduledHours = learningPlan.weeklySchedule.reduce((sum, s) => sum + s.hours, 0);

  const quizScore = learningPlan.assessmentQuestions.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#F59B85] tabular-nums">
            {profile.selectedCareer} · Calibrated to {profile.weeklyHours} hrs/week · {profile.learningStyle}
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
            Learn &amp; Upskill Center
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            Close prioritized skill gaps across Beginner, Intermediate, and Advanced tiers with
            structured weekly study blocks, practical coding drills, and concept diagnostics.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefreshPlan}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" />
          )}
          {isLoading ? 'Generating Plan...' : 'Regenerate Plan with Gemini'}
        </button>
      </div>

      {/* Summary Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#101726] border border-white/[0.08] rounded-xl p-4">
          <p className="text-xs text-slate-400">Skill Gaps Mastered</p>
          <p className="font-mono text-xl font-semibold text-white tabular-nums mt-1">
            {completedGapsCount} / {learningPlan.skillGaps.length}
          </p>
        </div>
        <div className="bg-[#101726] border border-white/[0.08] rounded-xl p-4">
          <p className="text-xs text-slate-400">Weekly Schedule Completed</p>
          <p className="font-mono text-xl font-semibold text-white tabular-nums mt-1">
            {completedDaysCount} / {learningPlan.weeklySchedule.length} sessions · {totalScheduledHours}h
          </p>
        </div>
        <div className="bg-[#101726] border border-white/[0.08] rounded-xl p-4">
          <p className="text-xs text-slate-400">Coding Exercises Completed</p>
          <p className="font-mono text-xl font-semibold text-white tabular-nums mt-1">
            {learningPlan.codingExercises.filter((e) => e.completed).length} /{' '}
            {learningPlan.codingExercises.length}
          </p>
        </div>
      </div>

      {/* Segmented Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-white/[0.08]">
        {[
          { id: 'skills' as LearnTab, label: 'Skill-Gap Analysis', icon: BookOpen },
          { id: 'schedule' as LearnTab, label: 'Weekly Schedule', icon: Calendar },
          { id: 'exercises' as LearnTab, label: 'Coding Exercises', icon: Code2 },
          { id: 'assessment' as LearnTab, label: 'Skill Assessment', icon: HelpCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[#F27D63] text-white'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-rose-200">{error}</p>
          <button
            type="button"
            onClick={onRefreshPlan}
            className="px-3.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-500 rounded-lg whitespace-nowrap shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* TAB 1: Skill-Gap Analysis */}
      {activeTab === 'skills' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as TierFilter[]).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    tierFilter === tier
                      ? 'bg-[#162033] text-white border border-white/[0.14]'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Study notes reference official docs and core topics directly—no unverified external links.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredGaps.map((item) => {
              const displayLevel = item.completed ? item.targetLevel : item.currentLevel;
              return (
                <article
                  key={item.id}
                  className={`bg-[#101726] border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                    item.completed ? 'border-emerald-500/40' : 'border-white/[0.08]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-400">
                          {item.tier} · {item.priority} Priority
                        </p>
                        <h3 className="text-base font-display font-semibold text-white mt-0.5">
                          {item.skill}
                        </h3>
                      </div>
                      <span className="font-mono text-xs text-[#F59B85] tabular-nums shrink-0">
                        {displayLevel}% / {item.targetLevel}%
                      </span>
                    </div>

                    <div className="h-1.5 bg-[#162033] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          item.completed ? 'bg-emerald-500' : 'bg-[#F27D63]'
                        }`}
                        style={{ width: `${Math.min(100, displayLevel)}%` }}
                      />
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <p className="text-slate-200 leading-relaxed">
                        <span className="text-slate-400 font-medium">Focus Topics: </span>
                        {item.studyTopic}
                      </p>
                      <p className="text-slate-400 leading-relaxed">
                        <span className="text-slate-300 font-medium">Recommended Docs: </span>
                        {item.resourceNote}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSkillGap(item.id)}
                    className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      item.completed
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#162033] border-white/[0.14] text-slate-200 hover:text-white'
                    }`}
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Circle className="w-3.5 h-3.5" />
                    )}
                    {item.completed ? 'Target Reached' : 'Mark Skill Practiced'}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Weekly Schedule */}
      {activeTab === 'schedule' && (
        <div className="bg-[#101726] border border-white/[0.08] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-base font-display font-semibold text-white">
              Weekly Learning Cadence ({totalScheduledHours} hrs planned)
            </h2>
            <p className="text-xs text-slate-400">
              Matched to your {profile.weeklyHours} hrs/week availability
            </p>
          </div>
          <div className="divide-y divide-white/[0.08]">
            {learningPlan.weeklySchedule.map((slot, idx) => (
              <label
                key={`${slot.day}-${idx}`}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#162033]/50 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3.5">
                  <input
                    type="checkbox"
                    checked={Boolean(slot.completed)}
                    onChange={() => onToggleScheduleDay(idx)}
                    className="mt-1 accent-[#F27D63] w-4 h-4 rounded shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-white">{slot.day}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#F59B85] tabular-nums">{slot.hours} hrs</span>
                    </div>
                    <p
                      className={`text-sm font-medium mt-0.5 ${
                        slot.completed ? 'line-through text-slate-500' : 'text-slate-100'
                      }`}
                    >
                      {slot.focus}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">Deliverable: {slot.deliverable}</p>
                  </div>
                </div>

                <span
                  className={`text-xs font-mono shrink-0 ${
                    slot.completed ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {slot.completed ? 'Completed' : 'Planned'}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Practical Coding Exercises */}
      {activeTab === 'exercises' && (
        <div className="space-y-4">
          {learningPlan.codingExercises.map((ex) => (
            <article
              key={ex.id}
              className={`bg-[#101726] border rounded-xl p-6 space-y-4 ${
                ex.completed ? 'border-emerald-500/40' : 'border-white/[0.08]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-400 font-mono tabular-nums">
                    {ex.difficulty} · ~{ex.estimatedMinutes} min · {ex.concepts.join(' · ')}
                  </p>
                  <h3 className="text-base font-display font-semibold text-white mt-1">
                    {ex.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleExercise(ex.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    ex.completed
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                      : 'bg-[#162033] border-white/[0.14] text-slate-200 hover:text-white'
                  }`}
                >
                  {ex.completed ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-3.5 h-3.5" />
                  )}
                  {ex.completed ? 'Solved' : 'Mark Completed'}
                </button>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{ex.prompt}</p>
            </article>
          ))}
        </div>
      )}

      {/* TAB 4: Diagnostic Skill Assessment */}
      {activeTab === 'assessment' && (
        <div className="space-y-6">
          <div className="bg-[#101726] border border-white/[0.08] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-display font-semibold text-white">
                {profile.selectedCareer} Concept Check
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Test core engineering reasoning to verify which fundamentals need revision.
              </p>
            </div>
            {submittedQuiz && (
              <div className="flex items-center gap-4 shrink-0">
                <p className="font-mono text-sm font-semibold text-[#F59B85] tabular-nums">
                  Score: {quizScore} / {learningPlan.assessmentQuestions.length}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAnswers({});
                    setSubmittedQuiz(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#162033] border border-white/[0.14] rounded-lg hover:text-white"
                >
                  Retake
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {learningPlan.assessmentQuestions.map((q, qIdx) => {
              const picked = selectedAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="bg-[#101726] border border-white/[0.08] rounded-xl p-6 space-y-4"
                >
                  <div>
                    <p className="text-xs font-mono text-slate-400">
                      Question 0{qIdx + 1} · {q.skillArea}
                    </p>
                    <h3 className="text-sm sm:text-base font-medium text-white mt-1 leading-relaxed">
                      {q.question}
                    </h3>
                  </div>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isPicked = picked === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      let stateStyle = 'bg-[#080D18] border-white/[0.08] text-slate-300 hover:border-white/[0.14]';
                      if (submittedQuiz) {
                        if (isCorrect) {
                          stateStyle = 'bg-emerald-500/10 border-emerald-500/50 text-emerald-200';
                        } else if (isPicked && !isCorrect) {
                          stateStyle = 'bg-rose-500/10 border-rose-500/50 text-rose-200';
                        }
                      } else if (isPicked) {
                        stateStyle = 'bg-[#F27D63]/15 border-[#F27D63] text-white';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submittedQuiz}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`w-full text-left px-4 py-3 text-sm rounded-lg border transition-colors ${stateStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {submittedQuiz && (
                    <p className="text-xs text-slate-300 pt-2 border-t border-white/[0.08] leading-relaxed">
                      <span className="font-semibold text-white">Explanation: </span>
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {!submittedQuiz && learningPlan.assessmentQuestions.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSubmittedQuiz(true)}
                disabled={
                  Object.keys(selectedAnswers).length < learningPlan.assessmentQuestions.length
                }
                className="px-5 py-2.5 text-sm font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap"
              >
                Check Answers ({Object.keys(selectedAnswers).length}/
                {learningPlan.assessmentQuestions.length})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
