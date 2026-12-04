import { useState } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  FileText,
  Linkedin,
  Loader2,
  MessageSquareCode,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  fetchInterviewEvaluation,
  fetchInterviewQuestions,
  fetchLinkedInFeedback,
  fetchResumeFeedback,
  type InterviewEvaluationResult,
  type InterviewQuestionItem,
  type LinkedInFeedbackResult,
  type ResumeFeedbackResult,
} from '../services/aiClient';
import type { ResumeData, StudentProfile } from '../types/career';

interface ProfessionalProfileViewProps {
  profile: StudentProfile;
  resumeData: ResumeData;
  onUpdateResume: (updater: (prev: ResumeData) => ResumeData) => void;
}

type ProfileTab = 'resume' | 'linkedin' | 'interview';

export function ProfessionalProfileView({
  profile,
  resumeData,
  onUpdateResume,
}: ProfessionalProfileViewProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>('resume');

  // Resume AI state
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [resumeFeedback, setResumeFeedback] = useState<ResumeFeedbackResult | null>(null);
  const [copiedResume, setCopiedResume] = useState(false);

  // LinkedIn / Portfolio AI state
  const [linkedinLoading, setLinkedinLoading] = useState(false);
  const [linkedinError, setLinkedinError] = useState<string | null>(null);
  const [linkedinFeedback, setLinkedinFeedback] = useState<LinkedInFeedbackResult | null>(null);

  // Mock Interview state
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionsError, setQuestionsError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestionItem[]>([
    {
      id: 'init-tech-1',
      category: 'Technical',
      difficulty: 'Intermediate',
      question: `Walk through the architecture of your strongest ${profile.selectedCareer} project. What was the hardest technical bottleneck and how did you measure improvement?`,
      interviewerFocus: 'System tradeoffs, concrete debugging evidence, and clear measurement.',
    },
    {
      id: 'init-tech-2',
      category: 'Technical',
      difficulty: 'Intermediate',
      question: `How do you design automated tests and failure checks for a core component in ${profile.selectedCareer}?`,
      interviewerFocus: 'Edge-case thinking, reproducibility, and production engineering habits.',
    },
    {
      id: 'init-beh-1',
      category: 'Behavioral',
      difficulty: 'Standard',
      question:
        'Tell me about a time a project deadline or technical assumption broke unexpectedly. How did you triage and recover?',
      interviewerFocus: 'STAR structure, ownership without blame, and concrete takeaway.',
    },
  ]);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>('init-tech-1');
  const [interviewAnswer, setInterviewAnswer] = useState('');
  const [evaluatingAnswer, setEvaluatingAnswer] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<InterviewEvaluationResult | null>(null);

  const selectedQuestion =
    questions.find((q) => q.id === selectedQuestionId) || questions[0];

  const buildResumePlainText = () =>
    [
      profile.name.toUpperCase(),
      resumeData.headline,
      '',
      'EDUCATION',
      resumeData.educationSummary,
      '',
      'EXPERIENCE & IMPACT',
      resumeData.experienceBullets,
      '',
      'PROJECTS',
      resumeData.projectsSummary,
      '',
      'TECHNICAL SKILLS',
      resumeData.skillsLine,
    ].join('\n');

  const handleReviewResume = async () => {
    setResumeLoading(true);
    setResumeError(null);
    try {
      const result = await fetchResumeFeedback(
        profile,
        profile.selectedCareer,
        buildResumePlainText()
      );
      setResumeFeedback(result);
    } catch (err) {
      setResumeError(err instanceof Error ? err.message : 'Unable to review resume.');
    } finally {
      setResumeLoading(false);
    }
  };

  const handleCopyResume = async () => {
    try {
      await navigator.clipboard.writeText(buildResumePlainText());
      setCopiedResume(true);
      setTimeout(() => setCopiedResume(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleReviewLinkedIn = async () => {
    setLinkedinLoading(true);
    setLinkedinError(null);
    try {
      const result = await fetchLinkedInFeedback(
        profile,
        profile.selectedCareer,
        resumeData.linkedinAbout
      );
      setLinkedinFeedback(result);
    } catch (err) {
      setLinkedinError(err instanceof Error ? err.message : 'Unable to generate LinkedIn feedback.');
    } finally {
      setLinkedinLoading(false);
    }
  };

  const handleGenerateQuestions = async () => {
    setQuestionsLoading(true);
    setQuestionsError(null);
    try {
      const res = await fetchInterviewQuestions(profile, profile.selectedCareer);
      if (Array.isArray(res.questions) && res.questions.length > 0) {
        setQuestions(res.questions);
        setSelectedQuestionId(res.questions[0].id);
        setEvaluation(null);
        setInterviewAnswer('');
      }
    } catch (err) {
      setQuestionsError(err instanceof Error ? err.message : 'Unable to generate interview questions.');
    } finally {
      setQuestionsLoading(false);
    }
  };

  const handleEvaluateAnswer = async () => {
    if (!selectedQuestion || !interviewAnswer.trim()) return;
    setEvaluatingAnswer(true);
    setEvalError(null);
    try {
      const result = await fetchInterviewEvaluation(
        profile,
        profile.selectedCareer,
        selectedQuestion.question,
        interviewAnswer.trim()
      );
      setEvaluation(result);
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Unable to evaluate answer.');
    } finally {
      setEvaluatingAnswer(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1.5">
        <p className="text-xs font-mono text-[#F59B85]">
          Placement &amp; Portfolio Studio · Target Role: {profile.selectedCareer}
        </p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
          Professional Profile &amp; Interview Prep
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
          Sharpen your technical resume, align your LinkedIn and GitHub portfolio structure,
          and practice role-specific technical and behavioral interviews with Gemini feedback.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-white/[0.08]">
        {[
          { id: 'resume' as ProfileTab, label: 'Resume Builder & Critique', icon: FileText },
          { id: 'linkedin' as ProfileTab, label: 'LinkedIn & Portfolio', icon: Linkedin },
          { id: 'interview' as ProfileTab, label: 'Mock Interview Studio', icon: MessageSquareCode },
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

      {/* TAB 1: Resume Builder & AI Feedback */}
      {activeTab === 'resume' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 bg-[#101726] border border-white/[0.08] rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-display font-semibold text-white">
                Structured Technical Resume Draft
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyResume}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#162033] border border-white/[0.14] rounded-lg hover:text-white whitespace-nowrap"
                >
                  {copiedResume ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedResume ? 'Copied Text' : 'Copy Text'}
                </button>
                <button
                  type="button"
                  onClick={handleReviewResume}
                  disabled={resumeLoading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-60 rounded-lg whitespace-nowrap"
                >
                  {resumeLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  Review with Gemini
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="resume-headline" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Headline / Target Positioning
                </label>
                <input
                  id="resume-headline"
                  type="text"
                  value={resumeData.headline}
                  onChange={(e) =>
                    onUpdateResume((prev) => ({ ...prev, headline: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white outline-none"
                />
              </div>

              <div>
                <label htmlFor="resume-education" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Education &amp; Relevant Coursework
                </label>
                <textarea
                  id="resume-education"
                  rows={2}
                  value={resumeData.educationSummary}
                  onChange={(e) =>
                    onUpdateResume((prev) => ({ ...prev, educationSummary: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white outline-none resize-none"
                />
              </div>

              <div>
                <label htmlFor="resume-experience" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Experience &amp; Engineering Impact Bullets
                </label>
                <textarea
                  id="resume-experience"
                  rows={5}
                  value={resumeData.experienceBullets}
                  onChange={(e) =>
                    onUpdateResume((prev) => ({ ...prev, experienceBullets: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm font-mono text-xs leading-relaxed bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-slate-100 outline-none"
                />
              </div>

              <div>
                <label htmlFor="resume-projects" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Selected Projects Summary
                </label>
                <textarea
                  id="resume-projects"
                  rows={3}
                  value={resumeData.projectsSummary}
                  onChange={(e) =>
                    onUpdateResume((prev) => ({ ...prev, projectsSummary: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white outline-none resize-none"
                />
              </div>

              <div>
                <label htmlFor="resume-skills" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Technical Skills Line
                </label>
                <input
                  id="resume-skills"
                  type="text"
                  value={resumeData.skillsLine}
                  onChange={(e) =>
                    onUpdateResume((prev) => ({ ...prev, skillsLine: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Gemini Resume Feedback Column */}
          <div className="xl:col-span-5 bg-[#101726] border border-white/[0.08] rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-white">
                AI Resume Critique
              </h2>
              <Briefcase className="w-4 h-4 text-[#F59B85]" />
            </div>

            {resumeError && (
              <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                {resumeError}
              </div>
            )}

            {!resumeFeedback && !resumeLoading && (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-slate-300">
                  Run Gemini critique to audit your bullets for {profile.selectedCareer} roles.
                </p>
                <p className="text-xs text-slate-500">
                  CareerOS flags weak phrasing, missing technical keywords, and suggests structured bullet rewrites without inventing fake metrics.
                </p>
              </div>
            )}

            {resumeLoading && (
              <div className="py-10 flex flex-col items-center gap-3 text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin text-[#F27D63]" />
                <p className="text-xs">Analyzing resume alignment for {profile.selectedCareer}...</p>
              </div>
            )}

            {resumeFeedback && !resumeLoading && (
              <div className="space-y-5 text-xs">
                <p className="text-sm text-slate-200 leading-relaxed">
                  {resumeFeedback.summaryVerdict}
                </p>

                <div className="space-y-1.5 pt-3 border-t border-white/[0.08]">
                  <p className="font-semibold text-emerald-400">What Works Well</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-300">
                    {resumeFeedback.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-white/[0.08]">
                  <p className="font-semibold text-amber-400">Priority Improvements</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-300">
                    {resumeFeedback.improvements.map((imp, i) => (
                      <li key={i}>{imp}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-white/[0.08]">
                  <p className="font-semibold text-white">Suggested Bullet Rewrites</p>
                  <ul className="space-y-2 text-slate-200">
                    {resumeFeedback.rewrittenBullets.map((b, i) => (
                      <li key={i} className="p-2.5 rounded-lg bg-[#080D18] border border-white/[0.08] leading-relaxed">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1 pt-3 border-t border-white/[0.08]">
                  <p className="font-semibold text-slate-400">Missing Technical Signals</p>
                  <p className="text-slate-200">{resumeFeedback.missingKeywords.join(' · ')}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: LinkedIn & Portfolio Planner */}
      {activeTab === 'linkedin' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5 bg-[#101726] border border-white/[0.08] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-display font-semibold text-white">
              Current LinkedIn &amp; Portfolio Summary
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Edit your current LinkedIn About summary below and ask Gemini for headline options,
              clearer positioning, and an engineering portfolio layout checklist.
            </p>
            <textarea
              rows={7}
              value={resumeData.linkedinAbout}
              onChange={(e) =>
                onUpdateResume((prev) => ({ ...prev, linkedinAbout: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white outline-none resize-none"
            />
            <button
              type="button"
              onClick={handleReviewLinkedIn}
              disabled={linkedinLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-60 rounded-lg transition-colors"
            >
              {linkedinLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {linkedinLoading ? 'Generating Feedback...' : 'Optimize LinkedIn & Portfolio Plan'}
            </button>

            {linkedinError && (
              <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">
                {linkedinError}
              </p>
            )}
          </div>

          <div className="xl:col-span-7 bg-[#101726] border border-white/[0.08] rounded-xl p-6 space-y-5">
            <h2 className="text-base font-display font-semibold text-white">
              LinkedIn &amp; Portfolio Recommendations
            </h2>

            {!linkedinFeedback && !linkedinLoading && (
              <p className="text-sm text-slate-400 py-8 text-center">
                Click &quot;Optimize LinkedIn &amp; Portfolio Plan&quot; to get tailored headlines, an About draft, and a concrete portfolio checklist for {profile.selectedCareer}.
              </p>
            )}

            {linkedinLoading && (
              <div className="py-10 flex flex-col items-center gap-3 text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin text-[#F27D63]" />
                <p className="text-xs">Crafting positioning guidance...</p>
              </div>
            )}

            {linkedinFeedback && !linkedinLoading && (
              <div className="space-y-5 text-xs">
                <div className="space-y-2">
                  <p className="font-semibold text-[#F59B85]">Recommended Headline Options</p>
                  <div className="space-y-2">
                    {linkedinFeedback.headlineOptions.map((opt, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-[#080D18] border border-white/[0.08] text-sm text-white"
                      >
                        {opt}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-white/[0.08]">
                  <p className="font-semibold text-white">About Section Critique</p>
                  <p className="text-slate-300 leading-relaxed">
                    {linkedinFeedback.aboutSectionFeedback}
                  </p>
                  <div className="p-3.5 rounded-lg bg-[#080D18] border border-white/[0.08] text-slate-200 leading-relaxed">
                    <p className="text-[11px] font-mono text-slate-400 mb-1.5">Suggested About Draft</p>
                    {linkedinFeedback.suggestedAboutDraft}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-white/[0.08]">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-white">Engineering Portfolio Checklist</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-300">
                      {linkedinFeedback.portfolioChecklist.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-semibold text-white">Practical Networking Actions</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-300">
                      {linkedinFeedback.networkingActions.map((act, i) => (
                        <li key={i}>{act}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Mock Interview Simulator */}
      {activeTab === 'interview' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Question List */}
          <div className="xl:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold text-white">
                Interview Question Bank
              </h2>
              <button
                type="button"
                onClick={handleGenerateQuestions}
                disabled={questionsLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-60 rounded-lg whitespace-nowrap"
              >
                {questionsLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                New Set
              </button>
            </div>

            {questionsError && (
              <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">
                {questionsError}
              </p>
            )}

            <div className="space-y-2.5">
              {questions.map((q) => {
                const isSelected = selectedQuestion?.id === q.id;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setSelectedQuestionId(q.id);
                      setEvaluation(null);
                      setEvalError(null);
                    }}
                    className={`w-full text-left bg-[#101726] border rounded-xl p-4 space-y-1.5 transition-colors ${
                      isSelected
                        ? 'border-[#F27D63]'
                        : 'border-white/[0.08] hover:border-white/[0.14]'
                    }`}
                  >
                    <p className="text-xs font-mono text-slate-400">
                      {q.category} · {q.difficulty}
                    </p>
                    <p className="text-sm font-medium text-white leading-snug">{q.question}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Answer Practice & Gemini Evaluation */}
          {selectedQuestion && (
            <div className="xl:col-span-7 bg-[#101726] border border-white/[0.08] rounded-xl p-6 space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-mono text-[#F59B85]">
                  {selectedQuestion.category} Interview Prompt · {selectedQuestion.difficulty}
                </p>
                <h3 className="text-lg font-display font-semibold text-white leading-snug">
                  {selectedQuestion.question}
                </h3>
                <p className="text-xs text-slate-400">
                  Interviewer looks for: {selectedQuestion.interviewerFocus}
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="interview-answer-input" className="block text-xs font-medium text-slate-300">
                  Your Response (write how you would explain this aloud)
                </label>
                <textarea
                  id="interview-answer-input"
                  rows={6}
                  value={interviewAnswer}
                  onChange={(e) => setInterviewAnswer(e.target.value)}
                  placeholder="Outline your technical reasoning, tradeoffs, complexity, or STAR context here..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleEvaluateAnswer}
                  disabled={evaluatingAnswer || !interviewAnswer.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  {evaluatingAnswer ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  {evaluatingAnswer ? 'Evaluating Answer...' : 'Get Interview Feedback'}
                </button>
              </div>

              {evalError && (
                <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">
                  {evalError}
                </p>
              )}

              {evaluation && (
                <div className="pt-5 border-t border-white/[0.08] space-y-4 text-xs">
                  <p className="text-sm font-medium text-white leading-relaxed">
                    {evaluation.verdict}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <p className="font-semibold text-emerald-400">Strong Signals</p>
                      <ul className="list-disc pl-4 space-y-1 text-slate-300">
                        {evaluation.strengths.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-semibold text-amber-400">Missing Details / Gaps</p>
                      <ul className="list-disc pl-4 space-y-1 text-slate-300">
                        {evaluation.gaps.map((g, i) => (
                          <li key={i}>{g}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#080D18] border border-white/[0.08] space-y-1">
                    <p className="font-semibold text-[#F59B85]">Likely Follow-Up Question</p>
                    <p className="text-slate-200">{evaluation.followUpQuestion}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="font-semibold text-white">Stronger Answer Structure</p>
                    <p className="text-slate-300 leading-relaxed">{evaluation.refinedOutline}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
