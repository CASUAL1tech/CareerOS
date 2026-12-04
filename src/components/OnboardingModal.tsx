import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2, X } from 'lucide-react';
import {
  CAREER_PATH_OPTIONS,
  LEARNING_STYLE_OPTIONS,
  STUDENT_AVATARS,
} from '../data/presets';
import type { StudentProfile } from '../types/career';

interface OnboardingModalProps {
  mode: 'create' | 'edit';
  initialProfile: StudentProfile;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (profile: StudentProfile, regenerateAll: boolean) => Promise<void>;
}

const STEPS = [
  'Academic Foundation',
  'Subjects & Interests',
  'Skills & Self-Assessment',
  'Goals & Weekly Cadence',
];

function splitCommaList(val: string): string[] {
  return val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function OnboardingModal({
  mode,
  initialProfile,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: OnboardingModalProps) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState(mode === 'create' ? '' : initialProfile.name);
  const [educationLevel, setEducationLevel] = useState(initialProfile.educationLevel);
  const [academicYear, setAcademicYear] = useState(initialProfile.academicYear);
  const [college, setCollege] = useState(mode === 'create' ? '' : initialProfile.college);
  const [branch, setBranch] = useState(mode === 'create' ? 'Computer Science & Engineering' : initialProfile.branch);

  const [favoriteSubjects, setFavoriteSubjects] = useState(
    mode === 'create' ? 'Data Structures, Operating Systems, Linear Algebra' : initialProfile.favoriteSubjects.join(', ')
  );
  const [technicalInterests, setTechnicalInterests] = useState(
    mode === 'create' ? 'Backend Engineering, Applied AI' : initialProfile.technicalInterests.join(', ')
  );
  const [nonTechnicalInterests, setNonTechnicalInterests] = useState(
    mode === 'create' ? 'Technical Writing, Robotics Club' : initialProfile.nonTechnicalInterests.join(', ')
  );

  const [currentSkills, setCurrentSkills] = useState(
    mode === 'create' ? 'Python, C++, Git, SQL' : initialProfile.currentSkills.join(', ')
  );
  const [strengths, setStrengths] = useState(
    mode === 'create' ? 'Analytical debugging, fast learner' : initialProfile.strengths.join(', ')
  );
  const [improvementAreas, setImprovementAreas] = useState(
    mode === 'create' ? 'System design, deploying projects, interview communication' : initialProfile.improvementAreas.join(', ')
  );

  const [targetCareerPaths, setTargetCareerPaths] = useState<string[]>(
    initialProfile.targetCareerPaths.length > 0
      ? initialProfile.targetCareerPaths
      : ['Software Engineering', 'AI and Machine Learning']
  );
  const [weeklyHours, setWeeklyHours] = useState<number>(initialProfile.weeklyHours || 12);
  const [learningStyle, setLearningStyle] = useState(
    initialProfile.learningStyle || LEARNING_STYLE_OPTIONS[0]
  );
  const [regenerateAll, setRegenerateAll] = useState(mode === 'create');
  const [validationError, setValidationError] = useState<string | null>(null);

  const toggleCareerPath = (career: string) => {
    setTargetCareerPaths((prev) =>
      prev.includes(career)
        ? prev.length > 1
          ? prev.filter((c) => c !== career)
          : prev
        : [...prev, career]
    );
  };

  const validateCurrentStep = (): boolean => {
    setValidationError(null);
    if (step === 0) {
      if (!name.trim()) {
        setValidationError('Please enter your name.');
        return false;
      }
      if (!college.trim() || !branch.trim()) {
        setValidationError('Please enter your college and engineering branch.');
        return false;
      }
    }
    if (step === 2 && splitCommaList(currentSkills).length === 0) {
      setValidationError('Please enter at least one technical skill.');
      return false;
    }
    if (step === 3 && targetCareerPaths.length === 0) {
      setValidationError('Please select at least one target career path.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleFinish = async () => {
    if (!validateCurrentStep()) return;
    const primaryCareer = targetCareerPaths.includes(initialProfile.selectedCareer)
      ? initialProfile.selectedCareer
      : targetCareerPaths[0];

    const updatedProfile: StudentProfile = {
      id: mode === 'create' ? `student-${Date.now()}` : initialProfile.id,
      name: name.trim(),
      avatarUrl: initialProfile.avatarUrl || STUDENT_AVATARS.aarav,
      educationLevel: educationLevel.trim(),
      academicYear: academicYear.trim(),
      college: college.trim(),
      branch: branch.trim(),
      favoriteSubjects: splitCommaList(favoriteSubjects),
      technicalInterests: splitCommaList(technicalInterests),
      nonTechnicalInterests: splitCommaList(nonTechnicalInterests),
      currentSkills: splitCommaList(currentSkills),
      strengths: splitCommaList(strengths),
      improvementAreas: splitCommaList(improvementAreas),
      targetCareerPaths,
      selectedCareer: primaryCareer,
      weeklyHours: Math.max(2, Math.min(50, Number(weeklyHours) || 12)),
      learningStyle,
      bio: `${academicYear} ${branch} student at ${college.trim()} focused on ${primaryCareer}.`,
    };

    await onSubmit(updatedProfile, regenerateAll);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'create' ? 'Student Onboarding' : 'Edit Student Profile'}
    >
      <div className="w-full max-w-2xl bg-[#101726] border border-white/[0.08] rounded-xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/[0.08] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-[#F59B85] tabular-nums">
              Step {step + 1} of {STEPS.length} · {STEPS[step]}
            </p>
            <h2 className="text-lg font-display font-semibold text-white mt-0.5">
              {mode === 'create'
                ? 'Configure Your CareerOS Profile'
                : 'Edit Student Profile'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-[#162033] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step progress bar */}
        <div className="grid grid-cols-4 h-1 bg-[#162033]">
          {STEPS.map((label, idx) => (
            <div
              key={label}
              className={`transition-colors ${
                idx <= step ? 'bg-[#F27D63]' : 'bg-transparent'
              }`}
            />
          ))}
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-5 max-h-[68vh] overflow-y-auto">
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="onboard-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input
                  id="onboard-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Priya Nair"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onboard-edu" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Education Level
                  </label>
                  <select
                    id="onboard-edu"
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white outline-none"
                  >
                    <option value="Undergraduate (B.Tech)">Undergraduate (B.Tech)</option>
                    <option value="Undergraduate (B.E.)">Undergraduate (B.E.)</option>
                    <option value="Undergraduate (B.S.)">Undergraduate (B.S.)</option>
                    <option value="Integrated Dual Degree">Integrated Dual Degree</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="onboard-year" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Current Academic Year
                  </label>
                  <select
                    id="onboard-year"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white outline-none"
                  >
                    <option value="1st Year (Freshman)">1st Year (Freshman)</option>
                    <option value="2nd Year (Sophomore)">2nd Year (Sophomore)</option>
                    <option value="3rd Year (Pre-Final)">3rd Year (Pre-Final)</option>
                    <option value="4th Year (Final)">4th Year (Final)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onboard-college" className="block text-xs font-medium text-slate-300 mb-1.5">
                    College / University
                  </label>
                  <input
                    id="onboard-college"
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g. IIT Roorkee / Purdue University"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="onboard-branch" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Engineering Branch
                  </label>
                  <input
                    id="onboard-branch"
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="e.g. Computer Science & Engineering"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="onboard-subjects" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Favourite Engineering Subjects (comma-separated)
                </label>
                <input
                  id="onboard-subjects"
                  type="text"
                  value={favoriteSubjects}
                  onChange={(e) => setFavoriteSubjects(e.target.value)}
                  placeholder="Operating Systems, Linear Algebra, Networks, Algorithms"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none"
                />
              </div>
              <div>
                <label htmlFor="onboard-tech-interests" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Technical Interests (comma-separated)
                </label>
                <input
                  id="onboard-tech-interests"
                  type="text"
                  value={technicalInterests}
                  onChange={(e) => setTechnicalInterests(e.target.value)}
                  placeholder="Applied AI, Distributed Systems, Cloud Infrastructure"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none"
                />
              </div>
              <div>
                <label htmlFor="onboard-nontech-interests" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Non-Technical Interests &amp; Activities (comma-separated)
                </label>
                <input
                  id="onboard-nontech-interests"
                  type="text"
                  value={nonTechnicalInterests}
                  onChange={(e) => setNonTechnicalInterests(e.target.value)}
                  placeholder="Technical Writing, Open-Source Community, Debate"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="onboard-skills" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Current Technical Skills (comma-separated)
                </label>
                <textarea
                  id="onboard-skills"
                  rows={2}
                  value={currentSkills}
                  onChange={(e) => setCurrentSkills(e.target.value)}
                  placeholder="Python, TypeScript, React, SQL, Git, Docker"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none resize-none"
                />
              </div>
              <div>
                <label htmlFor="onboard-strengths" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Key Strengths (comma-separated)
                </label>
                <input
                  id="onboard-strengths"
                  type="text"
                  value={strengths}
                  onChange={(e) => setStrengths(e.target.value)}
                  placeholder="Fast debugging, mathematical rigor, clear documentation"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none"
                />
              </div>
              <div>
                <label htmlFor="onboard-improve" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Areas Requiring Improvement (comma-separated)
                </label>
                <input
                  id="onboard-improve"
                  type="text"
                  value={improvementAreas}
                  onChange={(e) => setImprovementAreas(e.target.value)}
                  placeholder="System design, cloud deployment, mock interviews"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white placeholder:text-slate-500 outline-none"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <p className="block text-xs font-medium text-slate-300 mb-2">
                  Target Career Paths (select one or more)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CAREER_PATH_OPTIONS.map((career) => {
                    const active = targetCareerPaths.includes(career);
                    return (
                      <button
                        key={career}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleCareerPath(career)}
                        className={`flex items-center justify-between px-3.5 py-2.5 text-sm rounded-lg border text-left transition-colors ${
                          active
                            ? 'bg-[#F27D63]/15 border-[#F27D63] text-white font-medium'
                            : 'bg-[#080D18] border-white/[0.08] text-slate-300 hover:border-white/[0.14]'
                        }`}
                      >
                        <span className="truncate">{career}</span>
                        {active && <Check className="w-4 h-4 text-[#F59B85] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onboard-hours" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Weekly Available Learning Hours:{' '}
                    <span className="font-mono text-white tabular-nums">{weeklyHours} hrs/wk</span>
                  </label>
                  <input
                    id="onboard-hours"
                    type="range"
                    min={4}
                    max={35}
                    value={weeklyHours}
                    onChange={(e) => setWeeklyHours(Number(e.target.value))}
                    className="w-full accent-[#F27D63] mt-2"
                  />
                  <div className="flex justify-between text-xs text-slate-500 font-mono tabular-nums mt-1">
                    <span>4h</span>
                    <span>15h</span>
                    <span>35h</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="onboard-style" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Preferred Learning Style
                  </label>
                  <select
                    id="onboard-style"
                    value={learningStyle}
                    onChange={(e) => setLearningStyle(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#080D18] border border-white/[0.08] focus:border-[#F27D63] rounded-lg text-white outline-none"
                  >
                    {LEARNING_STYLE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label htmlFor="onboard-regenerate" className="flex items-start gap-3 p-3.5 rounded-lg bg-[#080D18] border border-white/[0.08] cursor-pointer">
                <input
                  id="onboard-regenerate"
                  type="checkbox"
                  checked={regenerateAll}
                  onChange={(e) => setRegenerateAll(e.target.checked)}
                  className="mt-0.5 accent-[#F27D63]"
                />
                <span className="text-xs text-slate-300 leading-relaxed">
                  Use Gemini AI to immediately generate a personalized profile assessment
                  and refresh my Career Discovery recommendations.
                </span>
              </label>
            </div>
          )}

          {(validationError || error) && (
            <div role="alert" className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
              {validationError || error}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-white/[0.08] bg-[#090C14] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => (step === 0 ? onClose() : setStep((s) => s - 1))}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {step > 0 && <ArrowLeft className="w-4 h-4" />}
            {step === 0 ? 'Cancel' : 'Back'}
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating with Gemini...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  {mode === 'create' ? 'Generate My Workspace' : 'Save Profile Changes'}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
