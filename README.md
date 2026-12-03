# CareerOS — Your Career, Connected.

**From career uncertainty to a structured, actionable career journey.**

CareerOS is an AI-powered career development platform built for **Hack2Skill × Prompt War**, developed using **Google AI Studio** and **Gemini**. Instead of treating career development as a collection of disconnected tasks, CareerOS brings career discovery, skill development, project building, opportunity exploration, professional branding, and job preparation into one personalized workspace.

The goal is simple: help users understand where they stand, identify where they want to go, and figure out what they should do next.

- **Live Link:** `https://careeros-3064-794227840581.asia-southeast1.run.app`

---

## 1. The Problem

Most conventional job portals are designed around a relatively narrow objective: connecting candidates with job listings.

But finding a suitable job is only one part of building a career. A student or early-career professional may have questions long before they are ready to apply:
- Which career direction actually suits my interests and abilities?
- What skills am I missing for my target role?
- How should I organize my learning?
- What projects can demonstrate my abilities?
- Where can I find hackathons, open-source programs, internships, and other opportunities?
- How do I communicate my experience through a resume or professional profile?
- Am I genuinely ready to apply for a particular position?

These questions are interconnected, but most platforms address them separately. This creates a gap between knowing what a career requires and having a practical system to work towards it.

---

## 2. Our Approach

CareerOS approaches career development as a continuous process rather than a one-time job search. The platform is built around connected workflows that address each stage of the user's career journey, supported by guest-mode access and optional Google Cloud / Firebase persistence.

Our approach follows three principles:
- **Personalization over generic recommendations:** Career guidance considers a person's academic background, skills, interests, experience, projects, and career goals instead of giving everyone the same recommendations.
- **Action over information overload:** Recommendations translate into practical next steps, milestones, learning activities, projects, and opportunities that users can actually work on.
- **One connected ecosystem:** Progress in one area informs the others—target roles shape roadmaps, skill gaps drive learning plans, and built projects strengthen professional identity and readiness.

---

## 3. Core Capabilities & Workspace Modules

### 01 — Discover & Onboarding
*Where should I start?*
- Explore career paths and domains tailored to academic background, skills, interests, and goals.
- Start immediately in **Guest / Demo Mode** or create a personal profile.
- Understand why roles fit a user's profile and map out core skill expectations.

### 02 — Roadmap & Daily Execution
*What's next?*
- Turn career goals into structured milestones with priorities and effort estimates.
- Organize progress across horizons and generate actionable next steps.
- Recalibrate plans as skills, goals, and momentum evolve.

### 03 — Learn & Upskill
*What should I learn?*
- Connect learning directly to target roles and identified skill gaps.
- Browse, search, filter, and save learning resources into a personal workspace.
- Track learning consistency and progress over time.

### 04 — Build & Showcase (Project Blueprints)
*What can I create?*
- Turn skills into tangible proof of work with structured project blueprints and records.
- Document project descriptions, tech stacks, repositories, and live demos.
- Generate AI-assisted project ideas and improvement feedback.

### 05 — Opportunities
*Where can I participate?*
- Discover hackathons, open-source programs, coding competitions, internships, and technical opportunities.
- Search, filter, and bookmark opportunities for later execution.

### 06 — Professional Identity & Resume Review
*How do I present myself?*
- Maintain a structured student/developer profile and resume details.
- Run AI-assisted resume reviews and role alignment checks.
- Keep career links and portfolio highlights consistent.

### 07 — Internships & Jobs
*How do I get selected?*
- Evaluate profile alignment against target roles and job descriptions.
- Spot missing skills and preparation priorities.
- Track application stages and practice interview preparation.

### 08 — Your AI Career Agent
*Make everything connected.*
- Conversational Gemini-powered career advisor aware of the user's workspace context.
- Ask questions about career direction, skill gaps, project ideas, roadmaps, and next steps.
- Get contextual guidance across every part of the CareerOS workspace.

---

## 4. How CareerOS Works

1. **Instant Guest Access or Account Setup:** Enter the workspace right away via Demo/Guest Mode or sign in with Firebase Authentication / backend session flows.
2. **Build Your Career Profile:** Capture academic details, skills, interests, target roles, and goals during onboarding.
3. **Generate Career Intelligence:** Use the server-side Gemini AI layer (`@google/genai`) to generate roadmaps, project blueprints, resume feedback, and career guidance.
4. **Execute Across the Workspace:** Manage milestones, learning items, project blueprints, and saved opportunities in one place.
5. **Track Progress & Readiness:** Monitor multi-signal readiness across profile setup, milestones

## 5. AI Implementation and Application Logic

CareerOS uses Google's Gemini models through the `@google/genai` SDK on the server side (`server/gemini.ts` and Express server routes), keeping API credentials off the client and structuring responses for career workflows:

| AI Capability | Purpose |
| :--- | :--- |
| **Career Discovery** | Generate and compare career directions tailored to user context |
| **Roadmap & Planning** | Build and adjust structured skill and milestone plans |
| **Skill Gap Analysis** | Identify relevant technical skills and growth priorities |
| **Project Blueprints** | Suggest hands-on projects and offer improvement feedback |
| **Resume & Profile Review** | Evaluate resume alignment, clarity, and positioning |
| **Career Agent** | Provide context-aware conversational career guidance |

---

## 6. Security and Data Management

- **Server-Side AI Keys:** Gemini API credentials are read from environment variables on the server rather than exposed in client code.
- **Authentication & Session Handling:** Integrates Firebase / backend authentication flows with protected API routes and user-scoped data access.
- **Persistence & Guest Support:** Supports seamless guest exploration alongside persistent workspace storage (`src/services/persistence.ts` and `src/services/firebase.ts`).
- **Safe Configuration:** Environment secrets stay in `.env` (gitignored) so public repositories never leak credentials.

---

## 7. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, TypeScript, Tailwind CSS, Lucide React |
| **Build & Dev Tooling** | Vite, TSX / Node.js |
| **Backend & API** | Node.js, Express (`server/`), REST endpoints |
| **AI** | Google Gemini API (`@google/genai`) |
| **Data & Auth** | Firebase, persistent workspace service layer |
| **Deployment** | Google AI Studio / Google Cloud Run |

---

## 8. Application Architecture


                        USER (Browser)
                              |
                              v
                    CAREEROS FRONTEND
                  React + TypeScript + Vite
                              |
                      API / Auth Layer
                              |
                              v
                    EXPRESS BACKEND SERVER
                 (server/ + Gemini Service)
                        /           \
                       v             v
              Google Gemini API   Firebase / Persistence
               (@google/genai)    & Workspace Store
                       \             /
                        v           v
               PERSONALIZED CAREER WORKSPACE
         (Discover · Roadmap · Learn · Projects · AI Agent)
         
9. Run CareerOS Locally
Prerequisites
Node.js (v18+ recommended) and npm

Google AI Studio / Gemini API key

Firebase project configuration (if enabling cloud persistence/auth)

Installation
Clone the repository:

Bash
git clone [https://github.com/akash-ad-1/careeros-ai.git](https://github.com/akash-ad-1/careeros-ai.git)
cd careeros-ai
Install dependencies:

Bash
npm install
Configure environment variables:
Create a .env file (or copy .env.example if present) and add your required environment variables, including your Gemini API key and any Firebase settings.

Start the development / preview server:

Bash
npm run dev
The application server runs on http://localhost:3000.

Build for production:

Bash
npm run build
Run type-checking / lint checks:

Bash
npm run lint
10. Assumptions and Design Decisions
Career development starts before job applications: Students need clarity, foundational skills, and proof-of-work projects long before applying to roles.

Personalization beats one-size-fits-all advice: Guidance adapts to a learner's current stage, interests, and target roles.

Actionable milestones drive consistency: Breaking broad goals into concrete steps prevents overwhelm.

Proof of work matters: Building projects and shipping real artifacts demonstrates capability beyond claims.

AI augments, not replaces, human judgment: Gemini helps structure options and next steps while the user makes final decisions.

Guest access lowers friction: Letting visitors explore immediately without a forced sign-up wall makes evaluation fast and accessible.

11. Current Scope and Future Possibilities
Deeper integrations with external job boards, hackathons, and learning platforms.

Richer progress analytics and readiness tracking across modules.

Expanded project blueprint templates and guided skill tracks.

More customizable user profiles and shareable portfolio views.

Enhanced multi-turn coaching workflows in the AI Career Agent.

12. Built For
Hack2Skill × Prompt War

Built using Google AI Studio and Gemini to turn scattered career exploration into a clear, actionable engineering roadmap.

CareerOS — Don't just search for a career. Build towards one.
