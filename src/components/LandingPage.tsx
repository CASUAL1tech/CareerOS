import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  FolderGit2,
  Map,
  Radar,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { getPresetPersonas, HERO_WORKSPACE_IMAGE } from '../data/presets';

interface LandingPageProps {
  onLaunchDemo: (personaKey?: 'aarav' | 'maya' | 'marcus') => void;
  onStartOnboarding: () => void;
}

const CAPABILITIES = [
  {
    index: '01',
    title: 'AI Career Discovery',
    description:
      'Analyze academic coursework, technical skills, and learning cadence to compare 4 concrete engineering tracks with transparent skill-gap breakdowns.',
    icon: Compass,
  },
  {
    index: '02',
    title: 'Dynamic 90-Day Roadmaps',
    description:
      'Turn broad career goals into sequenced Immediate, 30-, 60-, and 90-day milestones with interactive task checklists that update dashboard readiness live.',
    icon: Map,
  },
  {
    index: '03',
    title: 'Project Studio & Learn Center',
    description:
      'Generate original GitHub portfolio projects, full architecture plans, README drafts, skill-gap schedules, coding exercises, and diagnostic assessments.',
    icon: FolderGit2,
  },
  {
    index: '04',
    title: 'Opportunity Radar & CareerOS AI',
    description:
      'Track hackathons, internships, fellowships, and open-source cycles alongside a persistent Gemini agent grounded in your actual workspace progress.',
    icon: Radar,
  },
];

export function LandingPage({ onLaunchDemo, onStartOnboarding }: LandingPageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const personas = getPresetPersonas();

  return (
    <div className="min-h-screen bg-[#070910] text-slate-100 ambient-canvas">
      {/* Top Bar Contract: Zone 1 Brand — Zone 2 4 concise links — Zone 3 1 Primary CTA */}
      <header className="sticky top-0 z-30 border-b border-[#1D2538]/80 bg-[#070910]/90 backdrop-blur-md">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            CareerOS
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400">
            <a
              href="#modules"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Modules
            </a>
            <a
              href="#workflow"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#personas"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Sample Profiles
            </a>
            <a
              href="#agent"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              CareerOS AI
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onLaunchDemo('aarav')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#7C5CFF] hover:bg-[#6D4AF4] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Launch Workspace
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="max-w-[1280px] mx-auto px-6">
        {/* Hero Split Section */}
        <section className="pt-14 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div className="space-y-6">
                <p className="text-xs font-mono tracking-wide text-[#A78BFA]">
                  Your Future · Your Roadmap · Your AI
                </p>

                <h1
                  className="font-display font-bold tracking-tight text-white leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
                >
                  Turn engineering career confusion into a measurable plan.
                </h1>

                <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                  CareerOS connects career discovery, 90-day skill roadmaps, portfolio
                  project blueprints, resume reviews, and a persistent Gemini career
                  advisor inside one focused workspace built for undergraduate engineers.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onLaunchDemo('aarav')}
                    className="inline-flex items-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-[#7C5CFF] hover:bg-[#6D4AF4] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore Demo Workspace
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onStartOnboarding}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-200 border border-[#2B3652] hover:border-slate-500 hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Create Your Own Profile
                  </button>
                </div>

                <p className="text-xs text-slate-400">
                  No sign-up required to explore · Preloaded with realistic student data · Optional Google Cloud Firestore sync
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#1D2538] bg-[#0D111C]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_WORKSPACE_IMAGE}
                    alt="Minimalist dark engineering workstation illuminated by soft ambient twilight light"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#0D111C] via-[#131929] to-[#070910]">
                    <Sparkles className="w-8 h-8 text-[#7C5CFF] mb-3" />
                    <p className="font-display text-lg font-semibold text-white">
                      CareerOS Workspace
                    </p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#070910]/90 via-[#070910]/25 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono text-slate-300">
                      Connected Student Ecosystem
                    </p>
                    <p className="text-base font-display font-semibold text-white mt-1">
                      8 Integrated Modules · Live Progress Sync
                    </p>
                  </div>
                  <p className="text-xs text-slate-300 font-mono tabular-nums">
                    Powered by Gemini AI
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column Architectural Strip */}
          <div className="mt-12 pt-8 border-t border-[#1D2538] grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                8 Modules
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Discovery, roadmaps, upskilling, projects, radar, profile & AI agent
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                5 Phases
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Immediate, 30-, 60-, 90-day, and long-term engineering milestones
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                3 Personas
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Instant guest demos across AI/ML, Systems, and Cybersecurity tracks
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                Zero Lock-In
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Explore locally right away or sign in with Google for Cloud Firestore sync
              </p>
            </div>
          </div>
        </section>

        {/* Core Modules Section */}
        <section id="modules" className="py-16 border-t border-[#1D2538]">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
              One connected operating system instead of scattered spreadsheets.
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mt-3 leading-relaxed">
              Every action inside CareerOS feeds the rest of your workspace. Completing a
              roadmap task updates your dashboard readiness, informs your project next steps,
              and gives CareerOS AI fresh context for your next weekly plan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.index}
                  className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-6 hover:border-[#2B3652] transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {item.index}.
                    </span>
                    <Icon className="w-4 h-4 text-[#A78BFA]" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Workflow Mechanism Chain */}
        <section id="workflow" className="py-16 border-t border-[#1D2538]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4">
              <h2 className="text-2xl font-display font-bold tracking-tight text-white">
                Built around how engineering students actually ship.
              </h2>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                Calibrated to real semester schedules and weekly study hours—not generic
                motivational advice.
              </p>
            </div>
            <div className="lg:col-span-8 divide-y divide-[#1D2538] border-y border-[#1D2538]">
              {[
                {
                  step: '01. Profile & Skill Baseline',
                  detail:
                    'Capture your engineering branch, academic year, technical skills, strengths, and weekly hours in under 2 minutes.',
                },
                {
                  step: '02. Compare Paths & Commit',
                  detail:
                    'Inspect 4 AI-matched career paths with explicit missing skills, progression stages, and transparent fit reasoning.',
                },
                {
                  step: '03. Execute Milestones & Projects',
                  detail:
                    'Check off roadmap tasks, run coding drills, generate project development plans and README drafts, and track applications.',
                },
                {
                  step: '04. Weekly CareerOS AI Check-Ins',
                  detail:
                    'Ask concrete questions like "What should I learn today?" or "Am I ready for an internship?" grounded in your live progress.',
                },
              ].map((row) => (
                <div key={row.step} className="py-5 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
                  <p className="font-display text-sm font-semibold text-white sm:w-60 shrink-0">
                    {row.step}
                  </p>
                  <p className="text-sm text-slate-400 leading-relaxed">{row.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Preloaded Sample Personas */}
        <section id="personas" className="py-16 border-t border-[#1D2538]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                Explore with a preloaded student profile.
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                Jump straight into a populated workspace—no account creation required.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartOnboarding}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#A78BFA] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <UserCheck className="w-4 h-4" />
              Or build your own profile
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {personas.map((persona) => (
              <div
                key={persona.key}
                className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-6 flex flex-col justify-between gap-6 hover:border-[#2B3652] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={persona.avatarUrl}
                    alt={`${persona.label} portrait`}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover border border-[#1D2538] shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display font-semibold text-white truncate">
                      {persona.label}
                    </h3>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {persona.subtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchDemo(persona.key)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-100 bg-[#131929] hover:bg-[#1B2338] border border-[#2B3652] rounded-lg transition-colors whitespace-nowrap"
                >
                  Open {persona.label.split(' ')[0]}&apos;s Workspace
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Agent Spotlight CTA */}
        <section id="agent" className="py-16 border-t border-[#1D2538]">
          <div className="bg-[#0D111C] border border-[#1D2538] rounded-xl p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-mono text-[#A78BFA]">
                Persistent Context · Grounded Engineering Advice
              </p>
              <h2 className="text-2xl font-display font-bold text-white">
                Meet CareerOS AI — your advisor that reads your actual roadmap.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Instead of generic chat answers, CareerOS AI inspects your unfinished
                milestones, neglected skill gaps, GitHub project status, and weekly hours
                to tell you exactly what to execute next.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onLaunchDemo('aarav')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#7C5CFF] hover:bg-[#6D4AF4] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Launch CareerOS
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1D2538] mt-10">
        <div className="max-w-[1280px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-display font-semibold text-slate-300">
            CareerOS — Your Future. Your Roadmap. Your AI.
          </p>
          <p>
            Built for undergraduate engineering students · Guest mode + optional Cloud Firestore sync
          </p>
        </div>
      </footer>
    </div>
  );
}
