# CareerOS — Your Career, Connected.

> **From career uncertainty to a structured, actionable engineering journey.**  
> An AI-powered career development workspace built with **React**, **TypeScript**, **Express**, **Firebase**, and **Google Gemini**.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Cloud%20Run-4285F4?style=for-the-badge)](https://careeros-3064-794227840581.asia-southeast1.run.app)
[![TypeScript](https://img.shields.io/badge/TypeScript-98.8%25-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://github.com/CASUAL1tech/CareerOS)
[![Hackathon](https://img.shields.io/badge/Built%20For-Hack2Skill%20%C3%97%20Prompt%20War-7C3AED?style=for-the-badge)](https://github.com/CASUAL1tech/CareerOS)

CareerOS is an AI-powered career development platform built for **Hack2Skill × Prompt War**, developed using **Google AI Studio** and **Google Gemini**. Instead of treating career growth as scattered, disconnected tasks, CareerOS unifies career discovery, 90-day skill roadmaps, learning tracks, project blueprints, opportunities, resume alignment, and a workspace-aware AI advisor into a single connected system.

**Live App:** [https://careeros-3064-794227840581.asia-southeast1.run.app](https://careeros-3064-794227840581.asia-southeast1.run.app)

---

## Table of Contents

1. [The Problem](#1-the-problem)
2. [Our Approach](#2-our-approach)
3. [Core Workspace Modules](#3-core-workspace-modules)
4. [How CareerOS Works](#4-how-careeros-works)
5. [AI Implementation & Application Logic](#5-ai-implementation--application-logic)
6. [Architecture & Project Structure](#6-architecture--project-structure)
7. [Security & Data Management](#7-security--data-management)
8. [Tech Stack](#8-tech-stack)
9. [Run CareerOS Locally](#9-run-careeros-locally)
10. [Assumptions & Design Decisions](#10-assumptions--design-decisions)
11. [What Is Real vs. Demo / Sample Data](#11-what-is-real-vs-demo--sample-data)
12. [Current Scope & Future Roadmap](#12-current-scope--future-roadmap)
13. [Built For](#13-built-for)

---

## 1. The Problem

Conventional job boards are built around a narrow end-stage goal: showing listings to candidates who are already ready to apply. Students and early-career engineers face critical questions long before submitting a job application:

- Which engineering career path actually fits my background, skills, and interests?
- Which concrete skills am I missing for my target role?
- How should I sequence my learning over the next 90 days?
- What hands-on projects will prove my capabilities to recruiters?
- Where can I find relevant hackathons, internships, and open-source programs?
- How do I position my experience clearly in a resume or developer profile?
- Am I genuinely ready to apply for a specific role right now?

Most existing tools treat these questions in isolation—creating a gap between knowing what a career demands and having a practical, day-to-day system to build toward it.

---

## 2. Our Approach

CareerOS treats career building as a continuous, connected workflow rather than a one-time job search, supported by instant guest exploration and optional Firebase / Google Cloud persistence:

- **Personalization over generic advice:** Guidance adapts to your academic background, current skill set, interests, built projects, and target engineering roles.
- **Action over information overload:** Insights convert directly into prioritized milestones, effort estimates, project blueprints, and curated opportunities.
- **One connected ecosystem:** Progress in one module updates the rest—target roles shape your 90-day roadmap, skill gaps drive learning plans, and completed projects strengthen your resume and readiness signals.

---

## 3. Core Workspace Modules

### 01 — Discover & Onboarding (`Where should I start?`)
- Explore engineering career paths and domains matched to your academic background, skills, and goals.
- Jump in immediately via **Guest / Demo Mode** or sign in to create a persistent profile.
- Understand *why* specific roles fit your profile alongside core skill expectations.

### 02 — 90-Day Roadmap & Daily Execution (`What's next?`)
- Break broad career goals into structured milestones with priority levels and effort estimates.
- Organize execution across time horizons with clear, actionable next steps.
- Dynamically recalibrate plans as your skills, goals, and momentum evolve.

### 03 — Learn & Upskill (`What should I learn?`)
- Tie learning directly to target role requirements and identified skill gaps.
- Browse, search, filter, and save learning resources into your personal workspace.
- Track learning consistency and completion over time.

### 04 — Build & Showcase — Project Blueprints (`What can I create?`)
- Turn theoretical skills into tangible proof of work with structured project blueprints.
- Document project descriptions, tech stacks, GitHub repositories, and live demo links.
- Generate AI-assisted project ideas and architectural improvement feedback.

### 05 — Opportunities Tracker (`Where can I participate?`)
- Discover hackathons, open-source programs, coding competitions, internships, and technical challenges.
- Search, filter, and bookmark opportunities for upcoming execution.

### 06 — Professional Identity & Resume Review (`How do I present myself?`)
- Maintain a structured student/developer profile and resume summary.
- Run AI-assisted resume reviews and target-role alignment checks.
- Keep portfolio highlights and professional links consistent.

### 07 — Internships & Jobs (`How do I get selected?`)
- Evaluate profile alignment against specific target roles and job descriptions.
- Identify missing technical skills and top interview preparation priorities.
- Track application stages and practice targeted interview prep.

### 08 — Your AI Career Agent (`Make everything connected.`)
- Chat with a conversational Gemini-powered advisor that understands your active workspace context.
- Ask questions about career direction, skill gaps, project ideas, roadmaps, and immediate next steps.
- Get context-aware recommendations connected across every module.

---

## 4. How CareerOS Works

1. **Instant Guest Access or Account Setup:** Enter the workspace immediately through Demo/Guest Mode or authenticate via Firebase Authentication.
2. **Build Your Career Profile:** Capture academic details, technical skills, interests, target roles, and goals during onboarding.
3. **Generate Career Intelligence:** Call the server-side Gemini AI layer (`@google/genai`) to generate tailored 90-day roadmaps, project blueprints, resume feedback, and career guidance.
4. **Execute Across the Workspace:** Manage milestones, learning items, project records, and bookmarked opportunities from one unified dashboard.
5. **Track Progress & Readiness:** Monitor multi-signal readiness across profile completion, roadmap milestones, projects built, and skill coverage.

---

## 5. AI Implementation & Application Logic

CareerOS integrates Google's Gemini models via the official `@google/genai` SDK on the Express backend (`server.ts` and `server/`), keeping API credentials isolated from the browser and structuring outputs for deterministic workspace workflows:

| AI Capability | Purpose |
| :--- | :--- |
| **Career Discovery** | Generate and compare engineering career directions tailored to user context |
| **90-Day Roadmap & Planning** | Build and recalibrate structured skill and milestone execution plans |
| **Skill Gap Analysis** | Identify missing technical competencies and prioritized learning paths |
| **Project Blueprints** | Suggest hands-on proof-of-work projects and provide improvement feedback |
| **Resume & Profile Review** | Evaluate resume alignment, clarity, and role-specific positioning |
| **Workspace Career Agent** | Deliver context-aware conversational career guidance across modules |

---

## 6. Architecture & Project Structure

### System Flow

```text
USER (Browser)
      │
      ▼
CAREEROS FRONTEND
React + TypeScript + Vite
      │
  API / Auth Layer
      │
      ▼
EXPRESS BACKEND SERVER
(server.ts + server/)
   /             \
  ▼               ▼
Google Gemini API   Firebase / Persistence
(@google/genai)     & Workspace Store
  \               /
   ▼             ▼
PERSONALIZED CAREER WORKSPACE

(Discover · Roadmap · Learn · Projects · Agent)
```
### Scripts

```bash
npm run dev — Start local development server
npm run build — Production Next.js build
npm run start — Start production build locally
npm run typecheck — Strict TypeScript check (tsc --noEmit)
npm run lint — ESLint check
npm run test — Unit & AI contract tests
npm run validate:data — Verify all 10 blueprints, skills, resources, and opportunities schemas & DAG acyclicity
npm run check:links — Verify dataset URLs in data/*.json
npm run test:e2e — Run Playwright E2E + axe accessibility suite
npm run test:live-ai — Run live smoke calls against /api/ai/*
```


## 7. Security & Data Management

- **Server-Side AI Credentials:** Gemini API keys are loaded strictly from server environment variables (`.env`) and never bundled into client-side assets.
- **User-Scoped Firestore Rules:** Access control is enforced through `firestore.rules` (validated with `firestore.rules.test.ts`) alongside protected backend API routes.
- **Seamless Guest & Cloud Persistence:** Supports frictionless local/guest exploration alongside persistent cloud synchronization via Firebase.
- **Secret Hygiene & CI Checks:** Sensitive `.env` files are gitignored, documented via `.env.example`, and guarded by automated CI workflows (`.github/workflows/`) and `security_spec.md`.

---

## 8. Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, TypeScript, Tailwind CSS, Lucide React |
| **Backend & API** | Node.js, Express (`server.ts`, `server/`), REST Endpoints |
| **AI Engine** | Google Gemini API (`@google/genai`) |
| **Data & Auth** | Firebase Authentication, Cloud Firestore, Persistence Service Layer |
| **Testing & CI** | Vitest, Firestore Rules Testing, ESLint, GitHub Actions |
| **Build & Deployment** | Vite, TSX, Bun / npm, Google AI Studio, Google Cloud Run |

---

## 9. Run CareerOS Locally

### Prerequisites

- **Node.js** (v18+ recommended) with `npm` (or `bun`)
- A **Google AI Studio / Gemini API key**
- *(Optional)* A **Firebase** project configuration for cloud authentication and Firestore persistence

### Installation & Setup

0. **Clone the repository:**
   ```bash
   git clone [https://github.com/CASUAL1tech/CareerOS.git](https://github.com/CASUAL1tech/CareerOS.git)
   cd CareerOS
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. Get a free Gemini API key from Google AI Studio: [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey) and paste it into `.env.local` as `GEMINI_API_KEY=...`. *(Optional: CareerOS still loads and all deterministic engines work without a key.)*
4. Run locally:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).


## 10. Assumptions & Design Decisions
Career development starts before job applications: Students need role clarity, structured skill building, and tangible projects long before applying to full-time roles.

Personalization beats generic advice: Recommendations adapt to a learner's current academic stage, existing skills, and target engineering track.

Actionable milestones drive consistency: Breaking broad goals into small, prioritized tasks prevents overwhelm and builds steady momentum.

Proof of work matters: Shipping documented, working projects demonstrates engineering capability far better than buzzwords alone.

AI augments human judgment: Gemini structures roadmaps, ideas, and feedback while leaving final career decisions in the user's hands.

Guest access removes friction: Allowing visitors and hackathon judges to explore immediately without a mandatory sign-up wall makes evaluation fast and accessible.

## 11. What Is Real vs. Demo / Sample Data
To keep evaluation transparent for judges and users, CareerOS separates live production services from local guest/sample data:

| Component | Real / Live Production Behavior | Guest / Sample Behavior |
| :--- | :--- | :--- |
| **AI Generation & Career Agent** | Live server-side calls to Google Gemini (`@google/genai`) through Express API endpoints in `server/` | Same live Gemini API responses when server keys are configured; deterministic fallback templates if offline |
| **Authentication & Storage** | Real Firebase Authentication and user-scoped Cloud Firestore persistence (`firestore.rules`) | Browser-local persistence in Guest/Demo Mode so visitors can test immediately without signing up |
| **Readiness & Gap Scoring** | Deterministic TypeScript logic calculating profile completion, milestone progress, and skill coverage | Runs identically on guest workspace state |
| **Opportunities & Tracks** | User-bookmarked and custom-tracked opportunities stored in workspace state | Pre-seeded starter catalog of hackathons, programs, and learning tracks for instant exploration |

## 12. Current Scope & Future Roadmap
Deeper integrations with live job boards, hackathon platforms, and structured learning providers

Richer readiness analytics and cross-module progress visualizations

Expanded library of guided project blueprint templates and role tracks

Public, shareable developer portfolio and readiness profile links

Multi-turn coaching workflows and proactive check-ins in the AI Career Agent

## 13. Built For
Hack2Skill × Prompt War

Built by A.D. Akash (@CASUAL1tech) using Google AI Studio and Google Gemini to turn scattered career exploration into a clear, actionable engineering roadmap.

CareerOS — Don't just search for a career. Build towards one.
   
