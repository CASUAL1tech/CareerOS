import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  FolderGit2,
  Map,
  Radar,
  ShieldCheck,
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

/**
 * Executive dark-mode landing experience for CareerOS with obsidian-navy and warm-coral
 * ambient glow, editorial serif headline, and instant zero-friction Guest Demo entry.
 */
export function LandingPage({ onLaunchDemo, onStartOnboarding }: LandingPageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const personas = getPresetPersonas();

  return (
    <div className="min-h-screen bg-[#080D18] text-slate-100 ambient-canvas">
      {/* Top Bar Contract: Zone 1 Brand — Zone 2 4 concise links — Zone 3 1 Primary CTA */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#080D18]/90 backdrop-blur-md">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            CareerOS
          </a>

          <nav
            aria-label="Landing sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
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
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] rounded-xl transition-colors whitespace-nowrap shrink-0"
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
                <p className="text-xs font-mono tracking-wide text-[#F59B85]">
                  CareerOS · Career Intelligence Command Center
                </p>

                <h1
                  className="font-editorial font-semibold tracking-tight text-white leading-[1.06]"
                  style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.75rem)' }}
                >
                  AI-Powered Career Clarity. Smarter Moves. Stronger Futures.
                </h1>

                <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                  CareerOS unifies career discovery, 90-day skill roadmaps, portfolio project
                  blueprints, resume critiques, and a persistent Gemini career advisor inside one
                  executive workspace built for undergraduate engineers.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onLaunchDemo('aarav')}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-[0_8px_28px_rgba(242,125,99,0.28)]"
                  >
                    Explore Demo Workspace
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onStartOnboarding}
                    className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-slate-100 bg-[#101726] border border-white/[0.12] hover:border-white/30 hover:text-white rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    Create Your Own Profile
                  </button>
                </div>

                <p className="text-xs text-slate-400">
                  Zero sign-up required to explore · Preloaded engineering personas · Optional
                  Google Cloud Firestore sync
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] lg:min-h-[430px] rounded-2xl overflow-hidden border border-white/[0.08] bg-[#101726]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_WORKSPACE_IMAGE}
                    alt="Minimalist dark engineering workstation illuminated by soft ambient twilight light"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#101726] via-[#162033] to-[#080D18]">
                    <Sparkles className="w-8 h-8 text-[#F27D63] mb-3" />
                    <p className="font-editorial text-xl font-semibold text-white">
                      CareerOS Command Center
                    </p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#080D18]/92 via-[#080D18]/30 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono text-[#F59B85]">
                      Connected Student Ecosystem
                    </p>
                    <p className="text-base font-display font-semibold text-white mt-1">
                      8 Integrated Modules · Live Readiness Sync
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
          <div className="mt-12 pt-8 border-t border-white/[0.08] grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-editorial text-2xl font-semibold text-white tabular-nums">
                8 Modules
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Discovery, roadmaps, upskilling, projects, radar, profile &amp; AI agent
              </p>
            </div>
            <div>
              <p className="font-editorial text-2xl font-semibold text-white tabular-nums">
                5 Phases
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Immediate, 30-, 60-, 90-day, and long-term engineering milestones
              </p>
            </div>
            <div>
              <p className="font-editorial text-2xl font-semibold text-white tabular-nums">
                3 Personas
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Instant guest demos across AI/ML, Systems, and Cybersecurity tracks
              </p>
            </div>
            <div>
              <p className="font-editorial text-2xl font-semibold text-white tabular-nums">
                Zero Lock-In
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Explore locally right away or sign in with Google for Cloud Firestore sync
              </p>
            </div>
          </div>
        </section>

        {/* Core Modules Section */}
        <section id="modules" className="py-16 border-t border-white/[0.08]">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-editorial font-semibold tracking-tight text-white">
              One connected operating system instead of scattered spreadsheets.
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mt-3 leading-relaxed">
              Every action inside CareerOS feeds the rest of your workspace. Completing a roadmap
              task updates your dashboard readiness ring, informs your project next steps, and gives
              CareerOS AI fresh context for your next weekly plan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.index}
                  className="bg-[#101726] border border-white/[0.08] rounded-2xl p-6 hover:border-white/[0.16] transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {item.index}.
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#F27D63]/15 text-[#F27D63] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">{item.title}</h3>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Workflow Mechanism Chain */}
        <section id="workflow" className="py-16 border-t border-white/[0.08]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4">
              <h2 className="text-2xl sm:text-3xl font-editorial font-semibold tracking-tight text-white">
                Built around how engineering students actually ship.
              </h2>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                Calibrated to real semester schedules and weekly study hours—not generic
                motivational advice.
              </p>
            </div>
            <div className="lg:col-span-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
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
                <div
                  key={row.step}
                  className="py-5 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8"
                >
                  <p className="font-display text-sm font-semibold text-white sm:w-60 shrink-0">
                    {row.step}
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">{row.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Preloaded Sample Personas */}
        <section id="personas" className="py-16 border-t border-white/[0.08]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-editorial font-semibold tracking-tight text-white">
                Explore with a preloaded student profile.
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                Jump straight into a populated Command Center—no account creation required.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartOnboarding}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#F59B85] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <UserCheck className="w-4 h-4" />
              Or build your own profile
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {personas.map((persona) => (
              <div
                key={persona.key}
                className="bg-[#101726] border border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between gap-6 hover:border-white/[0.16] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={persona.avatarUrl}
                    alt={`${persona.label} portrait`}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-white/[0.1] shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display font-semibold text-white truncate">
                      {persona.label}
                    </h3>
                    <p className="text-xs text-slate-400 truncate mt-0.5">{persona.subtitle}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchDemo(persona.key)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-100 bg-[#0B111E] hover:bg-[#162033] border border-white/[0.1] rounded-xl transition-colors whitespace-nowrap"
                >
                  Open {persona.label.split(' ')[0]}&apos;s Workspace
                  <ArrowRight className="w-4 h-4 text-[#F27D63]" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Agent Spotlight CTA */}
        <section id="agent" className="py-16 border-t border-white/[0.08]">
          <div className="bg-[#101726] border border-white/[0.08] rounded-2xl p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-mono text-[#F59B85]">
                Persistent Context · Grounded Engineering Advice
              </p>
              <h2 className="text-2xl sm:text-3xl font-editorial font-semibold text-white">
                Meet CareerOS AI — your advisor that reads your actual roadmap.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Instead of generic chat answers, CareerOS AI inspects your unfinished milestones,
                neglected skill gaps, GitHub project status, and weekly hours to tell you exactly
                what to execute next.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onLaunchDemo('aarav')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B111E] bg-[#F27D63] hover:bg-[#E86A50] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Launch CareerOS
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.08] mt-10">
        <div className="max-w-[1280px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#F27D63]" aria-hidden="true" />
            <p className="font-display font-semibold text-slate-200">
              CareerOS — Secure. Private. Built for Your Success.
            </p>
          </div>
          <p>AI-Powered Insights · Personalized for You · Guest mode + optional Cloud sync</p>
        </div>
      </footer>
    </div>
  );
}
