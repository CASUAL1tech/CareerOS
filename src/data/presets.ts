import type { CareerWorkspaceState } from '../types/career';

export const CAREER_PATH_OPTIONS = [
  'Software Engineering',
  'AI and Machine Learning',
  'Data Science',
  'Cybersecurity',
  'Cloud Engineering',
  'Systems Engineering',
  'Quantitative Engineering',
];

export const LEARNING_STYLE_OPTIONS = [
  'Hands-on projects & shipping code',
  'Structured theory then lab exercises',
  'Interactive problem solving & visual breakdowns',
  'Reading official docs & source code',
];

export const STUDENT_AVATARS = {
  aarav: '/src/assets/images/avatar_student_aarav_1796293076551.jpg',
  maya: '/src/assets/images/avatar_student_maya_1796293080828.jpg',
  marcus: '/src/assets/images/avatar_student_marcus_1796293080294.jpg',
};

export const HERO_WORKSPACE_IMAGE =
  '/src/assets/images/hero_careeros_workspace_1796293079102.jpg';

function buildAaravWorkspace(): CareerWorkspaceState {
  const now = new Date().toISOString();
  return {
    profile: {
      id: 'student-aarav',
      name: 'Aarav Sharma',
      avatarUrl: STUDENT_AVATARS.aarav,
      educationLevel: 'Undergraduate (B.Tech)',
      academicYear: '3rd Year (Pre-Final)',
      college: 'National Institute of Technology, Trichy',
      branch: 'Computer Science & Engineering',
      favoriteSubjects: ['Operating Systems', 'Linear Algebra', 'Database Management Systems', 'Algorithms'],
      technicalInterests: ['Applied Machine Learning', 'Distributed Backend Systems', 'Developer Tooling'],
      nonTechnicalInterests: ['Technical Writing', 'Chess', 'Campus Robotics Club'],
      currentSkills: ['Python', 'TypeScript', 'React', 'SQL', 'Git', 'Data Structures & Algorithms', 'REST APIs'],
      strengths: ['Fast debugging', 'Strong algorithmic foundations', 'Clear written communication'],
      improvementAreas: ['Production ML deployment', 'System design trade-offs', 'Testing & CI/CD rigor'],
      targetCareerPaths: ['AI and Machine Learning', 'Software Engineering'],
      selectedCareer: 'AI and Machine Learning',
      weeklyHours: 14,
      learningStyle: 'Hands-on projects & shipping code',
      bio: 'Pre-final year CS undergraduate bridging backend web engineering with applied machine learning systems.',
    },
    profileSummary: {
      headline: 'CS Undergraduate · Applied ML & Full-Stack Systems Builder',
      summary:
        'Aarav combines solid Python, TypeScript, and algorithmic fundamentals with strong curiosity in applied AI systems. Closing the gap in PyTorch modeling, evaluation harnesses, and containerized model serving will position him competitively for upcoming ML engineering internships.',
      readinessEstimate: 68,
      readinessExplanation:
        'AI-generated estimate based on self-reported 3rd-year coursework, 7 core skills, and active project history—not a formal placement score.',
      nextBestMove: {
        title: 'Finish PyTorch training loop & evaluation milestone in Phase 1',
        rationale:
          'You already have strong Python and SQL skills, so completing your first reproducible model evaluation pipeline unlocks both your roadmap and internship portfolio readiness.',
        estimatedTime: '3.5 hours this week',
        targetSection: 'roadmap',
      },
      keyInsights: [
        'Your TypeScript + Python combination is a distinct advantage for Applied AI Engineering roles that ship end-to-end products.',
        'Two high-priority internship gaps stand out right now: PyTorch model instrumentation and Dockerized inference serving.',
        'At 14 hours/week, pairing 2 coding exercises with 1 active GitHub project milestone keeps steady momentum without exam burnout.',
      ],
    },
    careerDiscovery: {
      disclaimer:
        'Match percentages are AI-generated estimates based on self-reported subjects, skills, and goals—not scientifically validated aptitude tests or employment guarantees.',
      generatedAt: now,
      recommendations: [
        {
          id: 'rec-ai-ml',
          title: 'AI and Machine Learning',
          matchPercent: 91,
          matchBasis: 'AI estimate derived from Linear Algebra affinity, Python strength, and applied ML ambition.',
          whyItMatches:
            'Your coursework in Linear Algebra and Algorithms paired with full-stack TypeScript/Python skills makes you well suited for Applied ML Engineering teams that build real inference workflows rather than isolated notebooks.',
          requiredSkills: ['Python', 'PyTorch', 'Linear Algebra', 'ML Evaluation', 'Docker', 'SQL', 'API Serving'],
          missingSkills: ['PyTorch', 'ML Evaluation', 'Docker', 'Model Serving'],
          recommendedQualifications: [
            'B.Tech / B.S. in CS or related engineering discipline',
            '2–3 reproducible ML repositories with benchmarks and error analysis',
            'Strong Python engineering and probability fundamentals',
          ],
          potentialRoles: ['ML Engineering Intern', 'Applied AI Engineer', 'LLM Systems Engineer', 'Junior ML Engineer'],
          careerProgression: [
            'ML Engineering Intern',
            'Junior Applied ML Engineer',
            'Machine Learning Engineer',
            'Senior / Staff ML Systems Engineer',
          ],
        },
        {
          id: 'rec-swe',
          title: 'Software Engineering',
          matchPercent: 86,
          matchBasis: 'AI estimate reflecting existing proficiency in TypeScript, React, SQL, REST APIs, and DSA.',
          whyItMatches:
            'You already hold a strong baseline across modern web engineering, databases, and operating systems. Deepening distributed system design and automated testing creates a direct path to product and backend engineering roles.',
          requiredSkills: ['TypeScript', 'Data Structures & Algorithms', 'SQL', 'System Design', 'Testing', 'Docker', 'Git'],
          missingSkills: ['System Design', 'Testing', 'Docker'],
          recommendedQualifications: [
            'B.Tech / B.S. in Computer Science or Software Engineering',
            'End-to-end deployed full-stack or backend service with tests',
            'Consistent problem-solving fluency in algorithms and complexity analysis',
          ],
          potentialRoles: ['Software Engineering Intern', 'Backend Engineer', 'Full-Stack Product Engineer'],
          careerProgression: [
            'SWE Intern',
            'Software Engineer I',
            'Senior Software Engineer',
            'Staff / Principal Engineer',
          ],
        },
        {
          id: 'rec-data',
          title: 'Data Science',
          matchPercent: 78,
          matchBasis: 'AI estimate based on Python, SQL, and DBMS strengths alongside analytical interests.',
          whyItMatches:
            'Your database fundamentals and Python experience translate smoothly into experimentation, causal analytics, and predictive modeling, though you would need deeper statistical inference coursework.',
          requiredSkills: ['Python', 'SQL', 'Statistics', 'Experiment Design', 'Data Visualization', 'Scikit-learn'],
          missingSkills: ['Statistics', 'Experiment Design', 'Scikit-learn'],
          recommendedQualifications: [
            'Strong foundation in probability, hypothesis testing, and SQL analytics',
            'Portfolio notebooks documenting real cleaning, validation, and business framing',
          ],
          potentialRoles: ['Data Science Intern', 'Product Data Scientist', 'Decision Scientist'],
          careerProgression: [
            'Data Science Intern',
            'Associate Data Scientist',
            'Senior Data Scientist',
            'Lead / Principal Data Scientist',
          ],
        },
        {
          id: 'rec-cloud',
          title: 'Cloud Engineering',
          matchPercent: 72,
          matchBasis: 'AI estimate reflecting Operating Systems interest and backend API experience.',
          whyItMatches:
            'Interest in Operating Systems and distributed backends aligns closely with cloud infrastructure and MLOps, especially if you enjoy reliability, observability, and automation.',
          requiredSkills: ['Linux', 'Docker', 'CI/CD', 'Networking', 'Infrastructure as Code', 'Python', 'Monitoring'],
          missingSkills: ['Linux', 'Docker', 'CI/CD', 'Infrastructure as Code'],
          recommendedQualifications: [
            'Hands-on Linux administration and container orchestration labs',
            'Automated CI/CD deployment pipeline demonstrated in a public repository',
          ],
          potentialRoles: ['Cloud Infrastructure Intern', 'MLOps Intern', 'Site Reliability Engineer'],
          careerProgression: [
            'Cloud / DevOps Intern',
            'Cloud Systems Engineer',
            'Senior SRE / Platform Engineer',
            'Principal Infrastructure Architect',
          ],
        },
      ],
    },
    roadmap: {
      id: 'roadmap-aarav-initial',
      careerTitle: 'AI and Machine Learning',
      overview:
        'A structured 90-day and beyond progression calibrated to 14 hours/week, turning your Python and web engineering strengths into production-ready Applied ML engineering capability.',
      generatedAt: now,
      phases: [
        {
          id: 'phase-1',
          phaseName: 'Immediate Priorities',
          timeframe: 'Days 1–14',
          focusSummary: 'Establish reproducible ML foundations and clean repository hygiene.',
          milestones: [
            {
              id: 'ms-1-1',
              title: 'Master NumPy Vectorization & PyTorch Tensor Mechanics',
              objective: 'Eliminate Python loop bottlenecks and internalize autograd, datasets, and dataloaders.',
              requiredSkills: ['Python', 'Linear Algebra', 'PyTorch'],
              recommendedResources: [
                'PyTorch Official Tutorials: Learn the Basics & Autograd',
                'NumPy Documentation: Broadcasting and Array Indexing',
              ],
              practicalTasks: [
                'Implement linear and logistic regression from scratch using only NumPy',
                'Rebuild the same training loop in PyTorch with DataLoader batching',
                'Log train/validation loss curves and document gradient checks in Markdown',
              ],
              expectedOutcome: 'Clean foundational repository demonstrating tensor fluency and training loop discipline.',
              completedTaskIndexes: [0, 1],
              completed: false,
            },
            {
              id: 'ms-1-2',
              title: 'Audit Engineering Portfolio & GitHub Profile',
              objective: 'Ensure recruiters can inspect your top 3 repositories in under 60 seconds.',
              requiredSkills: ['Git', 'Technical Writing'],
              recommendedResources: [
                'Standard Open-Source README Structure Guidelines',
                'Git Conventional Commits Reference',
              ],
              practicalTasks: [
                'Pin 3 strongest repositories with clear problem statements and architecture diagrams',
                'Add reproducible local setup commands and license files to each pinned repo',
              ],
              expectedOutcome: 'Recruiter-ready GitHub presence aligned to Applied ML and Software Engineering.',
              completedTaskIndexes: [0, 1],
              completed: true,
            },
          ],
        },
        {
          id: 'phase-2',
          phaseName: 'First 30 Days',
          timeframe: 'Days 15–30',
          focusSummary: 'Build classical ML baselines and rigorous offline evaluation suites.',
          milestones: [
            {
              id: 'ms-2-1',
              title: 'Structured ML Evaluation & Error Analysis Workflow',
              objective: 'Prevent data leakage and compare baselines systematically with precision/recall/F1 and calibration.',
              requiredSkills: ['Scikit-learn', 'Statistics', 'ML Evaluation'],
              recommendedResources: [
                'Scikit-learn User Guide: Cross-Validation & Pipelines',
                'Google Machine Learning Crash Course: Classification Metrics',
              ],
              practicalTasks: [
                'Build a leak-free preprocessing + cross-validation pipeline on a tabular dataset',
                'Compare Logistic Regression, Random Forest, and Gradient Boosted Trees systematically',
                'Write an error analysis report identifying the top 3 failure slices',
              ],
              expectedOutcome: 'Evidence that you evaluate models rigorously instead of chasing single accuracy numbers.',
              completedTaskIndexes: [0],
              completed: false,
            },
          ],
        },
        {
          id: 'phase-3',
          phaseName: 'First 60 Days',
          timeframe: 'Days 31–60',
          focusSummary: 'Ship an end-to-end applied ML system with containerized API serving.',
          milestones: [
            {
              id: 'ms-3-1',
              title: 'Containerize and Serve an Applied ML / RAG Service',
              objective: 'Bridge model code with production engineering: FastAPI/Express serving, Docker, and latency profiling.',
              requiredSkills: ['Docker', 'REST APIs', 'PyTorch', 'System Design'],
              recommendedResources: [
                'Docker Official Getting Started & Multi-Stage Builds Docs',
                'FastAPI Documentation: Async Endpoints & Pydantic Validation',
              ],
              practicalTasks: [
                'Build a retrieval + reranking backend with deterministic evaluation test cases',
                'Package the service in a multi-stage Dockerfile with health checks',
                'Benchmark p50 and p95 latency across 100 test queries and document tradeoffs',
              ],
              expectedOutcome: 'Flagship portfolio project combining ML quality with clean backend architecture.',
              completedTaskIndexes: [],
              completed: false,
            },
          ],
        },
        {
          id: 'phase-4',
          phaseName: 'First 90 Days',
          timeframe: 'Days 61–90',
          focusSummary: 'Placement & internship readiness: DSA cadence, system design, and mock interviews.',
          milestones: [
            {
              id: 'ms-4-1',
              title: 'ML System Design & Algorithmic Interview Sprint',
              objective: 'Practice articulating end-to-end ML architecture and solving core DSA patterns under time limits.',
              requiredSkills: ['Data Structures & Algorithms', 'System Design', 'ML Evaluation'],
              recommendedResources: [
                'Designing Machine Learning Systems (Chip Huyen) — Key Architecture Concepts',
                'Core Graph, Dynamic Programming & Heap Problem Patterns',
              ],
              practicalTasks: [
                'Complete 4 timed mock interviews (2 DSA + 2 ML System Design)',
                'Refine 1-page technical resume with concrete project latency and evaluation findings',
                'Apply systematically to 10–15 matched internships and open-source cohorts',
              ],
              expectedOutcome: 'Confidence across both coding rounds and applied ML architectural discussions.',
              completedTaskIndexes: [],
              completed: false,
            },
          ],
        },
        {
          id: 'phase-5',
          phaseName: 'Long-Term Milestones',
          timeframe: 'Months 4–9',
          focusSummary: 'Deepen specialization through real-world engineering experience and open-source impact.',
          milestones: [
            {
              id: 'ms-5-1',
              title: 'Complete Production Internship or Mentored Open-Source Contribution',
              objective: 'Gain experience shipping reviewed code in large multi-engineer codebases.',
              requiredSkills: ['Git', 'CI/CD', 'PyTorch', 'System Design'],
              recommendedResources: [
                'Open-Source Contribution Guides for Major Python ML Libraries',
                'Engineering Design Doc Templates (RFC Style)',
              ],
              practicalTasks: [
                'Submit at least 3 meaningful pull requests (tests, bug fixes, or docs) to an active ML tooling repo',
                'Publish a technical deep-dive article summarizing one engineering lesson learned',
              ],
              expectedOutcome: 'Verified collaborative engineering track record for full-time new-grad roles.',
              completedTaskIndexes: [],
              completed: false,
            },
          ],
        },
      ],
    },
    learningPlan: {
      generatedAt: now,
      skillGaps: [
        {
          id: 'sg-1',
          skill: 'PyTorch Fundamentals',
          tier: 'Beginner',
          currentLevel: 45,
          targetLevel: 85,
          priority: 'High',
          studyTopic: 'Autograd, custom Dataset classes, training/validation loops, and checkpointing',
          resourceNote: 'Study via PyTorch Official Learn the Basics documentation and local notebooks.',
          completed: false,
        },
        {
          id: 'sg-2',
          skill: 'ML Evaluation & Error Analysis',
          tier: 'Beginner',
          currentLevel: 40,
          targetLevel: 80,
          priority: 'High',
          studyTopic: 'Stratified splits, leakage prevention, ROC-AUC vs PR-AUC, and confusion slices',
          resourceNote: 'Review Scikit-learn Model Evaluation user guide and Google ML Crash Course topics.',
          completed: false,
        },
        {
          id: 'sg-3',
          skill: 'Docker & Containerized Serving',
          tier: 'Intermediate',
          currentLevel: 30,
          targetLevel: 75,
          priority: 'High',
          studyTopic: 'Multi-stage Dockerfiles, environment isolation, health checks, and port binding',
          resourceNote: 'Practice with Docker Official Docs: Build & Run guides for Python/Node services.',
          completed: false,
        },
        {
          id: 'sg-4',
          skill: 'Automated Testing & CI Pipelines',
          tier: 'Intermediate',
          currentLevel: 50,
          targetLevel: 80,
          priority: 'Medium',
          studyTopic: 'Pytest fixtures, deterministic model contract tests, and GitHub Actions workflows',
          resourceNote: 'Read Pytest official documentation and GitHub Actions workflow syntax docs.',
          completed: false,
        },
        {
          id: 'sg-5',
          skill: 'ML System Design & Retrieval Architectures',
          tier: 'Advanced',
          currentLevel: 25,
          targetLevel: 70,
          priority: 'Medium',
          studyTopic: 'Hybrid BM25 + dense vector retrieval, latency budgets, caching, and offline evals',
          resourceNote: 'Study Chip Huyen ML Systems Design concepts and vector indexing tradeoffs.',
          completed: false,
        },
        {
          id: 'sg-6',
          skill: 'Inference Optimization & Quantization',
          tier: 'Advanced',
          currentLevel: 15,
          targetLevel: 65,
          priority: 'Foundational',
          studyTopic: 'ONNX export, dynamic batching, KV caching concepts, and p95 latency profiling',
          resourceNote: 'Explore ONNX Runtime documentation and PyTorch Profiler tutorials.',
          completed: false,
        },
      ],
      weeklySchedule: [
        {
          day: 'Monday',
          hours: 2,
          focus: 'PyTorch Core Mechanics',
          deliverable: 'Implement custom Dataset + training loop with deterministic seeds',
          completed: true,
        },
        {
          day: 'Tuesday',
          hours: 2,
          focus: 'Algorithms & Data Structures',
          deliverable: 'Solve 2 medium graph or heap problems and analyze time/space complexity',
          completed: true,
        },
        {
          day: 'Wednesday',
          hours: 2,
          focus: 'ML Evaluation & Leakage Audits',
          deliverable: 'Add stratified cross-validation and error-slice table to baseline notebook',
          completed: false,
        },
        {
          day: 'Thursday',
          hours: 2,
          focus: 'Docker & Serving API',
          deliverable: 'Containerize prediction endpoint and verify local health check',
          completed: false,
        },
        {
          day: 'Friday',
          hours: 2,
          focus: 'Flagship Project Implementation',
          deliverable: 'Ship one concrete pull request toward your active Project Studio milestone',
          completed: false,
        },
        {
          day: 'Saturday',
          hours: 3,
          focus: 'Deep Build Session & Benchmarking',
          deliverable: 'Run latency/accuracy evaluation suite and update README notes',
          completed: false,
        },
        {
          day: 'Sunday',
          hours: 1,
          focus: 'Weekly Review & CareerOS AI Check-in',
          deliverable: 'Review completed tasks and adjust next week priorities',
          completed: false,
        },
      ],
      codingExercises: [
        {
          id: 'ex-1',
          title: 'Vectorized Cosine Similarity & Top-K Retrieval',
          difficulty: 'Beginner',
          estimatedMinutes: 35,
          prompt:
            'Given a matrix of N document embeddings (N x D) and a query vector (D,), write a NumPy function returning the top-K document indices and cosine scores without Python loops, safely handling zero-norm edge cases.',
          concepts: ['NumPy Broadcasting', 'Linear Algebra', 'Edge-Case Guards'],
          completed: true,
        },
        {
          id: 'ex-2',
          title: 'Leak-Free Cross-Validation Pipeline',
          difficulty: 'Intermediate',
          estimatedMinutes: 45,
          prompt:
            'Build a scikit-learn Pipeline that imputes missing numeric values, scales features, one-hot encodes categorical columns, and evaluates PR-AUC across 5 stratified folds without leaking test-fold statistics.',
          concepts: ['ColumnTransformer', 'Data Leakage Prevention', 'PR-AUC'],
          completed: false,
        },
        {
          id: 'ex-3',
          title: 'Deterministic Evaluation Harness for Retrieval Prompts',
          difficulty: 'Advanced',
          estimatedMinutes: 60,
          prompt:
            'Design a CLI harness that runs 25 benchmark queries against a retrieval service, computes Recall@5 and MRR, logs p95 latency, and exits non-zero if recall drops below a configured regression threshold.',
          concepts: ['Evaluation Harnesses', 'Latency Profiling', 'CI Quality Gates'],
          completed: false,
        },
      ],
      assessmentQuestions: [
        {
          id: 'aq-1',
          skillArea: 'ML Evaluation',
          question:
            'Why should feature scaling (e.g. StandardScaler) be fit only on the training fold rather than the entire dataset before splitting?',
          options: [
            'It reduces memory allocation during model inference.',
            'Fitting on the full dataset leaks validation distribution statistics into training, inflating offline metrics.',
            'StandardScaler cannot accept more than 10,000 rows at once.',
            'Validation folds must remain unnormalized during inference.',
          ],
          correctIndex: 1,
          explanation:
            'Computing mean/variance across the whole dataset leaks information from validation/test samples into the training transformation, producing unrealistically optimistic evaluation scores.',
        },
        {
          id: 'aq-2',
          skillArea: 'PyTorch',
          question:
            'In a standard PyTorch training loop, why do we call optimizer.zero_grad() before loss.backward()?',
          options: [
            'To reset model weights back to random initialization.',
            'Because PyTorch accumulates gradients by default across backward passes.',
            'To switch the model into evaluation mode.',
            'To flush GPU VRAM after every single tensor multiplication.',
          ],
          correctIndex: 1,
          explanation:
            'PyTorch accumulates gradients into .grad tensors by default (useful for gradient accumulation across micro-batches). Clearing gradients prevents stale updates from previous batches.',
        },
        {
          id: 'aq-3',
          skillArea: 'Classification Metrics',
          question:
            'You are detecting rare hardware failures occurring in 0.8% of telemetry windows. Which metric is most informative alongside precision/recall?',
          options: [
            'Raw classification accuracy alone',
            'Precision-Recall AUC (PR-AUC)',
            'Mean Absolute Error (MAE)',
            'R-squared',
          ],
          correctIndex: 1,
          explanation:
            'With severe class imbalance (0.8% positives), a trivial all-negative classifier achieves 99.2% accuracy. PR-AUC directly captures the tradeoff between false alarms and missed failures.',
        },
        {
          id: 'aq-4',
          skillArea: 'Docker & Serving',
          question:
            'What is the main engineering advantage of a multi-stage Dockerfile for an ML or web inference service?',
          options: [
            'It automatically retrains the neural network on every container boot.',
            'It separates heavy build toolchains from the slim runtime image, shrinking image size and attack surface.',
            'It bypasses the need for pinned dependency versions.',
            'It allows containers to run without a Linux kernel.',
          ],
          correctIndex: 1,
          explanation:
            'Multi-stage builds compile dependencies in a builder stage and copy only runtime artifacts into a minimal final image, reducing cold-start times and vulnerabilities.',
        },
      ],
    },
    projects: [
      {
        id: 'proj-eval-rag',
        title: 'VeriDocs — Evaluated Technical Documentation Search Engine',
        description:
          'A hybrid semantic + keyword retrieval engine over engineering documentation with an automated offline evaluation suite measuring Recall@5, citation faithfulness, and p95 latency.',
        difficulty: 'Intermediate',
        technologies: ['Python', 'TypeScript', 'FastAPI', 'SQLite/pgvector', 'Docker'],
        skillsGained: ['Hybrid Retrieval', 'Evaluation Harnesses', 'Containerized Serving', 'Latency Profiling'],
        estimatedEffort: '3–4 weeks (~40 hours)',
        portfolioValue:
          'Signals real Applied AI engineering maturity: instead of a bare chatbot wrapper, you demonstrate measurable retrieval quality, error analysis, and Dockerized deployment.',
        milestones: [
          'Build markdown chunking pipeline with deterministic section metadata',
          'Implement BM25 + dense embedding hybrid ranking baseline',
          'Create 50-question golden evaluation dataset and Recall@5 / MRR script',
          'Wrap retrieval API in Docker with health checks and latency logging',
          'Publish architecture diagram and benchmark results in README',
        ],
        completedMilestones: [0, 1],
        saved: true,
        selected: true,
        status: 'in_progress',
        githubUrl: 'https://github.com/aarav-sharma-dev/veridocs-eval',
      },
      {
        id: 'proj-tabular-audit',
        title: 'LeakGuard — Automated ML Dataset & Drift Inspector',
        description:
          'A lightweight CLI and dashboard tool that scans tabular ML datasets for target leakage, train/test distribution drift, and class-imbalance pitfalls before model training.',
        difficulty: 'Beginner',
        technologies: ['Python', 'Pandas', 'Scikit-learn', 'Pytest'],
        skillsGained: ['Feature Auditing', 'Statistical Testing', 'CLI Packaging', 'Unit Testing'],
        estimatedEffort: '1–2 weeks (~18 hours)',
        portfolioValue:
          'Shows recruiters you understand the real-world data pitfalls that break ML models in production, backed by clean automated tests.',
        milestones: [
          'Write schema validator detecting high-cardinality IDs and duplicate rows',
          'Implement KS-test and PSI drift metrics between train and validation splits',
          'Generate clean Markdown + JSON audit reports via CLI',
          'Add 15+ Pytest unit tests with synthetic leaky datasets',
        ],
        completedMilestones: [0, 1, 2, 3],
        saved: true,
        selected: false,
        status: 'completed',
        githubUrl: 'https://github.com/aarav-sharma-dev/leakguard-cli',
      },
      {
        id: 'proj-edge-bench',
        title: 'QuantBench — ONNX Model Compression & Latency Profiler',
        description:
          'Benchmarking studio comparing FP32, FP16, and INT8 quantized PyTorch vision/text models on CPU throughput, memory footprint, and accuracy degradation.',
        difficulty: 'Advanced',
        technologies: ['Python', 'PyTorch', 'ONNX Runtime', 'Docker', 'React'],
        skillsGained: ['Model Quantization', 'Performance Profiling', 'Systems Tradeoff Analysis'],
        estimatedEffort: '4–5 weeks (~55 hours)',
        portfolioValue:
          'Rare among undergraduates—demonstrates deep understanding of ML inference costs, memory bottlenecks, and production deployment constraints.',
        milestones: [
          'Export baseline PyTorch classifier to ONNX and verify numerical parity',
          'Apply dynamic and static INT8 quantization pipelines',
          'Measure p50/p95 latency, throughput, and peak RSS memory across batch sizes',
          'Visualize accuracy-vs-latency Pareto frontier in an interactive report',
        ],
        completedMilestones: [],
        saved: false,
        selected: false,
        status: 'idea',
        githubUrl: '',
      },
    ],
    savedOpportunities: {
      'opp-ai-systems-hack': {
        opportunityId: 'opp-ai-systems-hack',
        status: 'Preparing',
        notes: 'Can adapt VeriDocs evaluation harness architecture for the 48h sprint.',
        savedAt: now,
      },
      'opp-ml-fellowship': {
        opportunityId: 'opp-ml-fellowship',
        status: 'Saved',
        notes: 'Finish PyTorch training loop milestone before drafting research statement.',
        savedAt: now,
      },
    },
    agentMessages: [
      {
        id: 'msg-welcome-aarav',
        role: 'assistant',
        content: `Welcome back, **Aarav**. I have synced with your **AI and Machine Learning** roadmap, your active **VeriDocs** project (2/5 milestones complete), and your **14 hrs/week** schedule.\n\n**Immediate focus for this week:**\n1. Finish the final task in **Master NumPy Vectorization & PyTorch Tensor Mechanics** (logging train/validation loss curves).\n2. Complete the **Leak-Free Cross-Validation Pipeline** coding exercise in Learn & Upskill.\n3. Add your 50-question golden evaluation set to **VeriDocs** so you have real Recall@5 metrics before internship resume reviews.\n\nAsk me to plan your week, diagnose skill gaps, review internship readiness, or choose your next project milestone.`,
        timestamp: now,
      },
    ],
    resumeData: {
      headline: 'B.Tech Computer Science Undergraduate | Applied ML & Full-Stack Systems',
      educationSummary:
        'B.Tech in Computer Science & Engineering, NIT Trichy (Expected 2027) · Relevant Coursework: Operating Systems, Algorithms, DBMS, Linear Algebra.',
      experienceBullets:
        '- Built VeriDocs, a hybrid BM25 + semantic technical documentation search service with FastAPI and an offline Recall@5 evaluation pipeline.\n- Engineered LeakGuard, a Python CLI auditing tabular ML datasets for train/test leakage and distribution drift with 15+ automated Pytest cases.\n- Mentored 20+ junior students in the Campus Robotics Club on Git workflows and Python debugging.',
      projectsSummary:
        'VeriDocs (In Progress): Python, FastAPI, Docker — Hybrid retrieval + evaluation harness.\nLeakGuard (Completed): Python, Pandas, Scikit-learn, Pytest — Automated dataset drift & leakage CLI.',
      skillsLine: 'Python, TypeScript, React, SQL, FastAPI, Scikit-learn, Git, Docker (learning), PyTorch (learning)',
      linkedinAbout:
        'Third-year Computer Science undergraduate at NIT Trichy interested in Applied Machine Learning and reliable backend systems. I enjoy building measurable software tools—from dataset leakage auditors to evaluated retrieval pipelines.',
    },
    weeklyActivity: [
      { day: 'Mon', hoursLogged: 2.2, targetHours: 2.0 },
      { day: 'Tue', hoursLogged: 2.0, targetHours: 2.0 },
      { day: 'Wed', hoursLogged: 1.5, targetHours: 2.0 },
      { day: 'Thu', hoursLogged: 2.4, targetHours: 2.0 },
      { day: 'Fri', hoursLogged: 1.8, targetHours: 2.0 },
      { day: 'Sat', hoursLogged: 2.5, targetHours: 3.0 },
      { day: 'Sun', hoursLogged: 0.8, targetHours: 1.0 },
    ],
    lastUpdated: now,
  };
}

function buildMayaWorkspace(): CareerWorkspaceState {
  const now = new Date().toISOString();
  return {
    profile: {
      id: 'student-maya',
      name: 'Maya Lin',
      avatarUrl: STUDENT_AVATARS.maya,
      educationLevel: 'Undergraduate (B.S.)',
      academicYear: '2nd Year (Sophomore)',
      college: 'UC Berkeley',
      branch: 'Electrical Engineering & Computer Sciences',
      favoriteSubjects: ['Computer Architecture', 'Discrete Mathematics', 'Signals & Systems'],
      technicalInterests: ['Systems Engineering', 'Compilers & Runtimes', 'Edge AI Inference'],
      nonTechnicalInterests: ['Industrial Design', 'Trail Running', 'Open Hardware'],
      currentSkills: ['C++', 'Python', 'C', 'Linux', 'Git', 'Computer Architecture'],
      strengths: ['Low-level debugging', 'Memory & performance intuition', 'Independent research'],
      improvementAreas: ['Distributed networking', 'Concurrency patterns', 'Technical interviewing'],
      targetCareerPaths: ['Systems Engineering', 'AI and Machine Learning'],
      selectedCareer: 'Systems Engineering',
      weeklyHours: 12,
      learningStyle: 'Reading official docs & source code',
      bio: 'Sophomore EECS student fascinated by compilers, Linux internals, and low-latency edge compute.',
    },
    profileSummary: {
      headline: 'EECS Sophomore · Low-Level Systems & Performance Engineering',
      summary:
        'Maya brings strong C/C++, Linux, and Computer Architecture fundamentals unusually early in her degree. Building concurrency fluency and shipping a profiled systems project will set her up strongly for sophomore/junior systems internships.',
      readinessEstimate: 61,
      readinessExplanation:
        'AI-generated estimate based on 2nd-year EECS profile inputs and low-level technical strengths—not an official benchmark.',
      nextBestMove: {
        title: 'Build a multithreaded key-value store storage engine milestone',
        rationale:
          'Demonstrating clean C++ concurrency, mutex discipline, and disk persistence directly closes your biggest systems gap.',
        estimatedTime: '4 hours this week',
        targetSection: 'projects',
      },
      keyInsights: [
        'C/C++ and Linux fluency in 2nd year differentiates you strongly in systems and infrastructure tracks.',
        'Adding POSIX threading, TCP sockets, and benchmarking discipline will round out your core systems toolkit.',
        'Open-source systems mentorship tracks are an ideal next step before junior-year internship cycles.',
      ],
    },
    careerDiscovery: {
      disclaimer:
        'Match percentages are AI-generated estimates based on self-reported subjects, skills, and goals—not scientifically validated aptitude tests or employment guarantees.',
      generatedAt: now,
      recommendations: [
        {
          id: 'rec-sys',
          title: 'Systems Engineering',
          matchPercent: 93,
          matchBasis: 'AI estimate grounded in C/C++, Linux, and Computer Architecture strengths.',
          whyItMatches:
            'Your affinity for hardware-software boundaries, memory behavior, and low-level debugging aligns directly with core systems, runtime, and embedded software engineering.',
          requiredSkills: ['C++', 'Linux', 'Concurrency', 'Networking', 'Profiling', 'Git'],
          missingSkills: ['Concurrency', 'Networking', 'Profiling'],
          recommendedQualifications: [
            'Strong command of memory management, OS abstractions, and systems debugging tools',
            '1–2 benchmarked C/C++ or Rust systems projects with clear profiling data',
          ],
          potentialRoles: ['Systems Software Intern', 'Embedded Systems Engineer', 'Kernel / Runtime Intern'],
          careerProgression: ['Systems Intern', 'Systems Software Engineer', 'Senior Systems Engineer', 'Staff / Architect'],
        },
        {
          id: 'rec-ai-infra',
          title: 'AI and Machine Learning',
          matchPercent: 82,
          matchBasis: 'AI estimate connecting edge inference interest with C++ and Python skills.',
          whyItMatches:
            'Modern ML systems teams urgently need engineers who understand hardware bottlenecks, quantization, and inference runtimes rather than only high-level training scripts.',
          requiredSkills: ['C++', 'Python', 'PyTorch', 'Performance Profiling', 'Linear Algebra'],
          missingSkills: ['PyTorch', 'Performance Profiling'],
          recommendedQualifications: ['Experience profiling neural network runtimes or quantized inference pipelines'],
          potentialRoles: ['ML Systems Intern', 'Edge AI Engineer', 'Inference Optimization Intern'],
          careerProgression: ['ML Systems Intern', 'ML Infrastructure Engineer', 'Senior ML Systems Engineer'],
        },
        {
          id: 'rec-cloud-m',
          title: 'Cloud Engineering',
          matchPercent: 75,
          matchBasis: 'AI estimate derived from Linux comfort and systems reliability curiosity.',
          whyItMatches:
            'Linux internals and networking fundamentals provide an ideal foundation for container runtimes, Kubernetes internals, and distributed cloud platforms.',
          requiredSkills: ['Linux', 'Networking', 'Docker', 'Go / C++', 'Observability'],
          missingSkills: ['Networking', 'Docker', 'Observability'],
          recommendedQualifications: ['Linux troubleshooting labs and containerized systems deployments'],
          potentialRoles: ['Infrastructure Engineering Intern', 'Platform Engineer'],
          careerProgression: ['Infra Intern', 'Cloud Platform Engineer', 'Staff SRE'],
        },
      ],
    },
    roadmap: {
      id: 'roadmap-maya-initial',
      careerTitle: 'Systems Engineering',
      overview:
        'A 90-day systems engineering track calibrated to 12 hours/week focusing on concurrency, Linux profiling, and networked storage primitives.',
      generatedAt: now,
      phases: [
        {
          id: 'm-phase-1',
          phaseName: 'Immediate Priorities',
          timeframe: 'Days 1–14',
          focusSummary: 'Solidify Linux tooling, sanitizers, and concurrency primitives.',
          milestones: [
            {
              id: 'm-ms-1',
              title: 'Master AddressSanitizer, ThreadSanitizer & perf Profiling',
              objective: 'Catch memory leaks, data races, and CPU hotspots methodically in C++.',
              requiredSkills: ['C++', 'Linux', 'Profiling'],
              recommendedResources: [
                'Linux perf Wiki & FlameGraph Profiling Guide',
                'Clang/GCC Sanitizer Official Documentation',
              ],
              practicalTasks: [
                'Compile a multithreaded C++ benchmark with -fsanitize=thread and fix intentional races',
                'Generate a CPU flamegraph using perf and document a 2x hotspot speedup',
              ],
              expectedOutcome: 'Repeatable debugging and performance workflow for every future systems repo.',
              completedTaskIndexes: [0],
              completed: false,
            },
          ],
        },
        {
          id: 'm-phase-2',
          phaseName: 'First 30 Days',
          timeframe: 'Days 15–30',
          focusSummary: 'Implement POSIX sockets and event-driven networking.',
          milestones: [
            {
              id: 'm-ms-2',
              title: 'Build Non-Blocking TCP Echo & Command Server',
              objective: 'Understand file descriptors, epoll/kqueue, and backpressure under load.',
              requiredSkills: ['C++', 'Networking', 'Linux'],
              recommendedResources: [
                'Beej’s Guide to Network Programming',
                'Linux man-pages: epoll(7) and socket(2)',
              ],
              practicalTasks: [
                'Implement a single-threaded epoll TCP server supporting 500 concurrent clients',
                'Write a Python load generator measuring throughput and tail latency',
              ],
              expectedOutcome: 'Concrete understanding of how real high-throughput servers multiplex I/O.',
              completedTaskIndexes: [],
              completed: false,
            },
          ],
        },
        {
          id: 'm-phase-3',
          phaseName: 'First 60 Days',
          timeframe: 'Days 31–60',
          focusSummary: 'Ship a persistent Write-Ahead Log (WAL) key-value store.',
          milestones: [
            {
              id: 'm-ms-3',
              title: 'Implement Log-Structured Key-Value Engine with Crash Recovery',
              objective: 'Apply disk I/O durability, compaction, and read-write locking.',
              requiredSkills: ['C++', 'Concurrency', 'System Design'],
              recommendedResources: [
                'Designing Data-Intensive Applications — Storage Engines Concepts',
                'POSIX fsync & File I/O Man Pages',
              ],
              practicalTasks: [
                'Build append-only WAL writer and in-memory index rebuild on restart',
                'Add automated crash-recovery tests killing the process mid-write',
              ],
              expectedOutcome: 'Standout flagship systems repository backed by benchmarks.',
              completedTaskIndexes: [],
              completed: false,
            },
          ],
        },
        {
          id: 'm-phase-4',
          phaseName: 'First 90 Days',
          timeframe: 'Days 61–90',
          focusSummary: 'Prepare for systems interviews and open-source contributions.',
          milestones: [
            {
              id: 'm-ms-4',
              title: 'Open-Source Patch & Systems Interview Drill',
              objective: 'Ship a reviewed PR to a systems tool and rehearse OS/concurrency questions.',
              requiredSkills: ['Git', 'C++', 'Data Structures & Algorithms'],
              recommendedResources: [
                'Operating Systems: Three Easy Pieces (OSTEP) Concurrency Chapters',
              ],
              practicalTasks: [
                'Submit 2 documentation or test PRs to an open-source C++/Rust systems project',
                'Complete 3 timed mock interviews covering pointers, locks, and cache locality',
              ],
              expectedOutcome: 'Interview-ready systems portfolio before internship applications open.',
              completedTaskIndexes: [],
              completed: false,
            },
          ],
        },
        {
          id: 'm-phase-5',
          phaseName: 'Long-Term Milestones',
          timeframe: 'Months 4–9',
          focusSummary: 'Bridge systems programming with edge AI inference acceleration.',
          milestones: [
            {
              id: 'm-ms-5',
              title: 'SIMD Matrix Multiplication Kernel & Edge Benchmark',
              objective: 'Optimize dense linear algebra kernels using cache tiling and SIMD intrinsics.',
              requiredSkills: ['C++', 'Computer Architecture', 'Profiling'],
              recommendedResources: ['Intel Intrinsics Guide & ARM NEON Reference'],
              practicalTasks: [
                'Benchmark naive vs cache-tiled vs SIMD matrix multiply across sizes',
                'Publish technical blog post comparing L1/L2 cache miss rates',
              ],
              expectedOutcome: 'Deep hardware-aware portfolio piece respected by systems and AI infra teams.',
              completedTaskIndexes: [],
              completed: false,
            },
          ],
        },
      ],
    },
    learningPlan: {
      generatedAt: now,
      skillGaps: [
        {
          id: 'm-sg-1',
          skill: 'C++ Concurrency & Memory Model',
          tier: 'Beginner',
          currentLevel: 40,
          targetLevel: 85,
          priority: 'High',
          studyTopic: 'std::thread, mutex, condition_variable, lock-free atomics, ThreadSanitizer',
          resourceNote: 'Study cppreference.com Concurrency Support Library and OSTEP Threads chapters.',
          completed: false,
        },
        {
          id: 'm-sg-2',
          skill: 'TCP/IP & Socket Programming',
          tier: 'Intermediate',
          currentLevel: 30,
          targetLevel: 75,
          priority: 'High',
          studyTopic: 'Non-blocking sockets, epoll event loops, framing protocols, and tcpdump analysis',
          resourceNote: 'Work through Beej’s Guide to Network Programming and Linux socket man pages.',
          completed: false,
        },
        {
          id: 'm-sg-3',
          skill: 'Linux Profiling & Cache Locality',
          tier: 'Advanced',
          currentLevel: 35,
          targetLevel: 80,
          priority: 'Medium',
          studyTopic: 'perf stat/record, branch misprediction, false sharing, and memory alignment',
          resourceNote: 'Read Brendan Gregg Systems Performance concepts and Linux perf documentation.',
          completed: false,
        },
      ],
      weeklySchedule: [
        { day: 'Monday', hours: 2, focus: 'C++ Concurrency Labs', deliverable: 'Build bounded thread-safe ring buffer', completed: true },
        { day: 'Wednesday', hours: 2.5, focus: 'Linux Profiling & Sanitizers', deliverable: 'Profile memory allocations with perf', completed: false },
        { day: 'Friday', hours: 2.5, focus: 'Storage Engine Project', deliverable: 'Implement WAL CRC32 checksum verification', completed: false },
        { day: 'Saturday', hours: 4, focus: 'Networking & Systems Build', deliverable: 'Benchmark concurrent client connections', completed: false },
        { day: 'Sunday', hours: 1, focus: 'Weekly Reflection', deliverable: 'Update roadmap milestones and CareerOS AI check-in', completed: false },
      ],
      codingExercises: [
        {
          id: 'm-ex-1',
          title: 'Thread-Safe Bounded Ring Buffer',
          difficulty: 'Intermediate',
          estimatedMinutes: 45,
          prompt: 'Implement a fixed-capacity producer-consumer queue in C++ using std::mutex and std::condition_variable with graceful shutdown signaling.',
          concepts: ['Condition Variables', 'Deadlock Prevention', 'RAII Locking'],
          completed: false,
        },
      ],
      assessmentQuestions: [
        {
          id: 'm-aq-1',
          skillArea: 'Concurrency',
          question: 'Why should condition_variable::wait() always be paired with a predicate loop instead of a single if-check?',
          options: [
            'To allow spurious wakeups and re-check the shared state invariant safely.',
            'Because C++ forbids if-statements inside locked scopes.',
            'To bypass acquiring the associated mutex.',
            'It doubles thread scheduling priority automatically.',
          ],
          correctIndex: 0,
          explanation: 'OS threads can experience spurious wakeups or another consumer can consume the item first; checking the predicate in a loop guarantees correctness.',
        },
      ],
    },
    projects: [
      {
        id: 'proj-wal-kv',
        title: 'BoltLog — Crash-Safe Log-Structured Key-Value Engine',
        description:
          'A minimalist C++20 key-value storage engine featuring append-only write-ahead logs, CRC32 integrity checks, background compaction, and a TCP wire protocol.',
        difficulty: 'Intermediate',
        technologies: ['C++20', 'Linux', 'CMake', 'POSIX Sockets'],
        skillsGained: ['Storage Engines', 'Concurrency', 'Crash Recovery', 'Profiling'],
        estimatedEffort: '4 weeks (~45 hours)',
        portfolioValue:
          'Demonstrates real systems engineering rigor—durability, concurrency, and reproducible throughput benchmarks.',
        milestones: [
          'Design binary record layout with CRC32 checksums',
          'Implement append-only WAL and restart index recovery',
          'Add read-write lock synchronization and ThreadSanitizer CI check',
          'Benchmark ops/sec and p99 latency under concurrent load',
        ],
        completedMilestones: [0],
        saved: true,
        selected: true,
        status: 'in_progress',
        githubUrl: '',
      },
    ],
    savedOpportunities: {
      'opp-hardware-systems-hack': {
        opportunityId: 'opp-hardware-systems-hack',
        status: 'Preparing',
        notes: 'Great match for edge inference + C++ profiling skills.',
        savedAt: now,
      },
    },
    agentMessages: [
      {
        id: 'msg-welcome-maya',
        role: 'assistant',
        content: `Welcome, **Maya**. Your **Systems Engineering** workspace is calibrated to **12 hrs/week**.\n\nYour strongest near-term leverage is completing **BoltLog** (currently at 1/4 milestones) while mastering **ThreadSanitizer and Linux perf** so you have verifiable performance data for systems internships and open-source proposals.`,
        timestamp: now,
      },
    ],
    resumeData: {
      headline: 'EECS Undergraduate at UC Berkeley | C++ Systems & Performance Engineering',
      educationSummary: 'B.S. Electrical Engineering & Computer Sciences, UC Berkeley (Expected 2028).',
      experienceBullets:
        '- Building BoltLog, a C++20 log-structured key-value store with CRC32 checksums and crash recovery.\n- Contributed hardware lab automation scripts in Python and Linux shell for undergraduate robotics workshops.',
      projectsSummary: 'BoltLog (In Progress): C++20, Linux, CMake — Persistent log-structured KV storage engine.',
      skillsLine: 'C++, C, Python, Linux, Git, CMake, Computer Architecture, GDB',
      linkedinAbout:
        'Sophomore EECS student at UC Berkeley exploring systems programming, OS internals, and efficient edge inference.',
    },
    weeklyActivity: [
      { day: 'Mon', hoursLogged: 2.0, targetHours: 2.0 },
      { day: 'Tue', hoursLogged: 1.0, targetHours: 0.0 },
      { day: 'Wed', hoursLogged: 2.2, targetHours: 2.5 },
      { day: 'Thu', hoursLogged: 0.5, targetHours: 0.0 },
      { day: 'Fri', hoursLogged: 2.0, targetHours: 2.5 },
      { day: 'Sat', hoursLogged: 3.1, targetHours: 4.0 },
      { day: 'Sun', hoursLogged: 1.0, targetHours: 1.0 },
    ],
    lastUpdated: now,
  };
}

function buildMarcusWorkspace(): CareerWorkspaceState {
  const now = new Date().toISOString();
  return {
    profile: {
      id: 'student-marcus',
      name: 'Marcus Vance',
      avatarUrl: STUDENT_AVATARS.marcus,
      educationLevel: 'Undergraduate (B.S.)',
      academicYear: '4th Year (Final)',
      college: 'Georgia Institute of Technology',
      branch: 'Computer Engineering & Information Security',
      favoriteSubjects: ['Computer Networks', 'Applied Cryptography', 'Operating Systems'],
      technicalInterests: ['Cloud Security', 'Application Security', 'Zero-Trust Infrastructure'],
      nonTechnicalInterests: ['CTF Mentorship', 'Jazz Percussion', 'Policy & Privacy'],
      currentSkills: ['Linux', 'Networking', 'Python', 'Docker', 'Web Security', 'Git', 'Bash'],
      strengths: ['Threat modeling', 'Packet & log analysis', 'Clear incident documentation'],
      improvementAreas: ['Kubernetes hardening', 'Go backend tooling', 'Behavioral interview storytelling'],
      targetCareerPaths: ['Cybersecurity', 'Cloud Engineering'],
      selectedCareer: 'Cybersecurity',
      weeklyHours: 16,
      learningStyle: 'Structured theory then lab exercises',
      bio: 'Final-year security engineering student focused on cloud IAM hardening, container defense, and automated threat detection.',
    },
    profileSummary: {
      headline: 'Final-Year Security Engineering Student · Cloud & Product Security',
      summary:
        'Marcus brings hands-on Linux, networking, Docker, and web security experience into his final year. Pairing a cloud IAM policy scanner project with crisp behavioral interview preparation will sharpen his readiness for Product Security and Cloud Defense roles.',
      readinessEstimate: 79,
      readinessExplanation:
        'AI-generated estimate based on 4th-year coursework, 7 relevant security skills, and practical lab depth—not a formal certification score.',
      nextBestMove: {
        title: 'Run a behavioral + threat-modeling mock interview in Professional Profile',
        rationale:
          'Your technical security foundation is already strong; practicing structured communication around risk prioritization directly addresses your stated improvement area.',
        estimatedTime: '45 minutes today',
        targetSection: 'profile',
      },
      keyInsights: [
        'Your combination of Docker, Linux, and Web Security maps cleanly to Cloud & Product Security Engineer roles.',
        'Shipping a public IAM/container policy auditing CLI provides concrete engineering proof beyond CTF scores.',
        'With 16 hrs/week in final year, dedicate 30% of weekly hours to mock interviews and targeted applications.',
      ],
    },
    careerDiscovery: {
      disclaimer:
        'Match percentages are AI-generated estimates based on self-reported subjects, skills, and goals—not scientifically validated aptitude tests or employment guarantees.',
      generatedAt: now,
      recommendations: [
        {
          id: 'rec-cyber',
          title: 'Cybersecurity',
          matchPercent: 94,
          matchBasis: 'AI estimate grounded in Computer Networks, Cryptography, Web Security, and Linux depth.',
          whyItMatches:
            'Your coursework, CTF mentorship, and threat-modeling instincts map directly to Product Security, Cloud Security, and Detection Engineering roles.',
          requiredSkills: ['Linux', 'Networking', 'Web Security', 'Python', 'Cloud IAM', 'Threat Modeling'],
          missingSkills: ['Cloud IAM', 'Kubernetes Hardening'],
          recommendedQualifications: [
            'Demonstrated security tooling repositories or documented vulnerability writeups',
            'Strong command of OWASP Top 10, TLS, authentication protocols, and Linux isolation',
          ],
          potentialRoles: ['Product Security Engineer', 'Cloud Security Engineer', 'Security Operations Analyst'],
          careerProgression: ['Associate Security Engineer', 'Security Engineer', 'Senior Product Security Engineer', 'Principal Security Architect'],
        },
        {
          id: 'rec-cloud-sec',
          title: 'Cloud Engineering',
          matchPercent: 84,
          matchBasis: 'AI estimate reflecting Docker, Linux, Networking, and Bash automation skills.',
          whyItMatches:
            'Zero-trust infrastructure sits at the intersection of Cloud Engineering and Security; strengthening Terraform and Kubernetes unlocks Platform Security roles.',
          requiredSkills: ['Linux', 'Docker', 'Kubernetes', 'Terraform', 'Networking', 'CI/CD'],
          missingSkills: ['Kubernetes', 'Terraform'],
          recommendedQualifications: ['Hands-on IaC templates and hardened cluster configurations'],
          potentialRoles: ['Cloud Infrastructure Engineer', 'DevSecOps Engineer'],
          careerProgression: ['Junior Cloud Engineer', 'DevSecOps Engineer', 'Staff Infrastructure Engineer'],
        },
      ],
    },
    roadmap: {
      id: 'roadmap-marcus-initial',
      careerTitle: 'Cybersecurity',
      overview:
        'A final-year 90-day acceleration plan focused on cloud IAM security tooling, Kubernetes hardening, and new-grad security interviews.',
      generatedAt: now,
      phases: [
        {
          id: 'c-phase-1',
          phaseName: 'Immediate Priorities',
          timeframe: 'Days 1–14',
          focusSummary: 'Harden container & IAM audit skills and finalize resume.',
          milestones: [
            {
              id: 'c-ms-1',
              title: 'Build Automated Dockerfile & Least-Privilege Linter',
              objective: 'Detect root user defaults, leaked secrets, and unpinned base images in CI.',
              requiredSkills: ['Python', 'Docker', 'Web Security'],
              recommendedResources: ['CIS Docker Benchmark Concepts', 'OWASP Docker Security Cheat Sheet'],
              practicalTasks: [
                'Write AST/parser checks for 8 common Dockerfile misconfigurations',
                'Output SARIF-compatible JSON reports for GitHub Code Scanning',
              ],
              expectedOutcome: 'Recruiter-visible security engineering tool showing builder mindset.',
              completedTaskIndexes: [0, 1],
              completed: true,
            },
          ],
        },
        {
          id: 'c-phase-2',
          phaseName: 'First 30 Days',
          timeframe: 'Days 15–30',
          focusSummary: 'Deepen Kubernetes RBAC, network policies, and threat modeling.',
          milestones: [
            {
              id: 'c-ms-2',
              title: 'STRIDE Threat Model & Hardened Multi-Service Lab',
              objective: 'Document realistic trust boundaries and mitigations for a microservice API.',
              requiredSkills: ['Threat Modeling', 'Networking', 'Linux'],
              recommendedResources: ['OWASP Threat Modeling Process Guide', 'Kubernetes Security Context Docs'],
              practicalTasks: [
                'Draft a full STRIDE threat model with ranked risk mitigations',
                'Implement least-privilege network policies and non-root pod specs',
              ],
              expectedOutcome: 'Concrete artifact you can walk through during Product Security interviews.',
              completedTaskIndexes: [0],
              completed: false,
            },
          ],
        },
        {
          id: 'c-phase-3',
          phaseName: 'First 60 Days',
          timeframe: 'Days 31–60',
          focusSummary: 'Interview execution across web security, networking, and behavioral rounds.',
          milestones: [
            {
              id: 'c-ms-3',
              title: 'Security Architecture & Behavioral Interview Readiness',
              objective: 'Communicate vulnerability impact and remediation clearly to engineers.',
              requiredSkills: ['Web Security', 'Networking', 'Incident Documentation'],
              recommendedResources: ['OWASP API Security Top 10 Reference'],
              practicalTasks: [
                'Complete 5 mock threat-modeling and secure code review sessions',
                'Prepare 6 STAR stories covering debugging, mentorship, and incident triage',
              ],
              expectedOutcome: 'High clarity across both technical security panels and hiring manager interviews.',
              completedTaskIndexes: [],
              completed: false,
            },
          ],
        },
        {
          id: 'c-phase-4',
          phaseName: 'First 90 Days',
          timeframe: 'Days 61–90',
          focusSummary: 'Active new-grad applications and public security research writeups.',
          milestones: [
            {
              id: 'c-ms-4',
              title: 'Publish 2 Technical Security Engineering Writeups',
              objective: 'Showcase clear analytical communication to hiring teams.',
              requiredSkills: ['Technical Writing', 'Web Security'],
              recommendedResources: ['Responsible Disclosure & Technical Advisory Formatting Guides'],
              practicalTasks: [
                'Publish clean writeups explaining container breakout defenses and OAuth pitfalls',
                'Track targeted role applications and follow-up loops in Opportunity Radar',
              ],
              expectedOutcome: 'Strong public signal reinforcing resume credentials.',
              completedTaskIndexes: [],
              completed: false,
            },
          ],
        },
        {
          id: 'c-phase-5',
          phaseName: 'Long-Term Milestones',
          timeframe: 'Months 4–9',
          focusSummary: 'Transition into full-time Cloud / Product Security engineering.',
          milestones: [
            {
              id: 'c-ms-5',
              title: 'Expand into Go-Based Security Automation Tooling',
              objective: 'Build fast compiled CLIs for cloud posture and supply-chain verification.',
              requiredSkills: ['Go', 'Cloud IAM', 'CI/CD'],
              recommendedResources: ['Official Go Tour & Standard Library Crypto/Net Docs'],
              practicalTasks: [
                'Port policy scanner engine to Go for zero-dependency CI execution',
              ],
              expectedOutcome: 'Production-aligned tooling fluency common across modern security teams.',
              completedTaskIndexes: [],
              completed: false,
            },
          ],
        },
      ],
    },
    learningPlan: {
      generatedAt: now,
      skillGaps: [
        {
          id: 'c-sg-1',
          skill: 'Kubernetes RBAC & Pod Security',
          tier: 'Intermediate',
          currentLevel: 35,
          targetLevel: 80,
          priority: 'High',
          studyTopic: 'Service accounts, seccomp profiles, NetworkPolicies, and admission controls',
          resourceNote: 'Study Kubernetes Official Documentation: Security Checklist & RBAC.',
          completed: false,
        },
        {
          id: 'c-sg-2',
          skill: 'STRIDE Threat Modeling Communication',
          tier: 'Beginner',
          currentLevel: 55,
          targetLevel: 90,
          priority: 'High',
          studyTopic: 'Trust boundaries, attack trees, and practical engineering trade-offs',
          resourceNote: 'Review OWASP Threat Modeling guidelines and real post-mortem analyses.',
          completed: false,
        },
      ],
      weeklySchedule: [
        { day: 'Monday', hours: 3, focus: 'Kubernetes Security Labs', deliverable: 'Write least-privilege RBAC manifests', completed: true },
        { day: 'Tuesday', hours: 2.5, focus: 'Secure Code Review Drills', deliverable: 'Audit sample Node/Python auth endpoints', completed: true },
        { day: 'Thursday', hours: 3, focus: 'Security CLI Project', deliverable: 'Add SARIF output test suite', completed: false },
        { day: 'Saturday', hours: 4.5, focus: 'Mock Interviews & Threat Modeling', deliverable: 'Complete 2 timed design reviews', completed: false },
        { day: 'Sunday', hours: 3, focus: 'Applications & Writeups', deliverable: 'Draft security blog post and update tracker', completed: false },
      ],
      codingExercises: [
        {
          id: 'c-ex-1',
          title: 'JWT Verification & Algorithm Confusion Guard',
          difficulty: 'Intermediate',
          estimatedMinutes: 35,
          prompt: 'Write a strict token validation middleware that pins allowed signing algorithms, rejects "none", enforces exp/aud/iss claims, and fails closed on malformed inputs.',
          concepts: ['Authentication Hardening', 'Fail-Closed Validation', 'Cryptography Hygiene'],
          completed: false,
        },
      ],
      assessmentQuestions: [
        {
          id: 'c-aq-1',
          skillArea: 'Container Security',
          question: 'Why is running application processes as root (UID 0) inside a Docker container considered a high-risk practice?',
          options: [
            'Docker refuses to bind ports below 8000 for root processes.',
            'If a container breakout vulnerability occurs, root inside the container can escalate to host-level privileges more easily.',
            'Root containers cannot mount read-only volumes.',
            'It disables TLS encryption on outbound requests.',
          ],
          correctIndex: 1,
          explanation: 'Running as a non-root user applies defense-in-depth so application compromise or runtime escapes have drastically reduced impact.',
        },
      ],
    },
    projects: [
      {
        id: 'proj-dockshield',
        title: 'DockShield — CI Container & IAM Policy Auditor',
        description:
          'An automated static analyzer for Dockerfiles and cloud IAM JSON policies that flags privilege escalation paths and exports GitHub SARIF findings.',
        difficulty: 'Intermediate',
        technologies: ['Python', 'Docker', 'JSON Schema', 'GitHub Actions'],
        skillsGained: ['Static Analysis', 'Cloud IAM Security', 'DevSecOps CI'],
        estimatedEffort: '3 weeks (~35 hours)',
        portfolioValue: 'Proves you can build scalable preventative security tooling rather than manual checklists.',
        milestones: [
          'Parse Dockerfile directives and detect root/unpinned base image risks',
          'Add wildcard IAM policy analyzer for overly broad permissions',
          'Emit SARIF 2.1.0 output for GitHub Security tab integration',
          'Publish full documentation with safe/unsafe fixture examples',
        ],
        completedMilestones: [0, 1, 2],
        saved: true,
        selected: true,
        status: 'in_progress',
        githubUrl: 'https://github.com/mvance-sec/dockshield',
      },
    ],
    savedOpportunities: {
      'opp-security-intern': {
        opportunityId: 'opp-security-intern',
        status: 'Interviewing',
        notes: 'Final technical round focuses on threat modeling and Linux namespaces.',
        savedAt: now,
      },
      'opp-sec-ctf': {
        opportunityId: 'opp-sec-ctf',
        status: 'Applied',
        notes: 'Competing with 3 Georgia Tech InfoSec lab teammates.',
        savedAt: now,
      },
    },
    agentMessages: [
      {
        id: 'msg-welcome-marcus',
        role: 'assistant',
        content: `Welcome, **Marcus**. Your **Cybersecurity** workspace reflects strong final-year momentum (**DockShield** is 3/4 milestones complete).\n\nYour highest-leverage action right now is rehearsing **threat modeling and STAR behavioral responses** in Professional Profile ahead of upcoming security interviews.`,
        timestamp: now,
      },
    ],
    resumeData: {
      headline: 'B.S. Computer Engineering & InfoSec | Cloud & Product Security',
      educationSummary: 'B.S. Computer Engineering, Georgia Institute of Technology (Expected 2027).',
      experienceBullets:
        '- Created DockShield, a Python static analysis CLI flagging container privilege escalations and wildcard IAM rules with SARIF CI reporting.\n- Led weekly university CTF training labs for 35+ students covering web exploitation and network packet forensics.',
      projectsSummary: 'DockShield (In Progress): Python, Docker, GitHub Actions — Automated container & IAM policy auditor.',
      skillsLine: 'Linux, Python, Networking, Docker, Web Security, Bash, Git, Wireshark',
      linkedinAbout:
        'Final-year Computer Engineering student at Georgia Tech building preventative cloud security tooling and mentoring campus CTF teams.',
    },
    weeklyActivity: [
      { day: 'Mon', hoursLogged: 3.0, targetHours: 3.0 },
      { day: 'Tue', hoursLogged: 2.5, targetHours: 2.5 },
      { day: 'Wed', hoursLogged: 1.2, targetHours: 0.0 },
      { day: 'Thu', hoursLogged: 2.8, targetHours: 3.0 },
      { day: 'Fri', hoursLogged: 1.5, targetHours: 0.0 },
      { day: 'Sat', hoursLogged: 4.0, targetHours: 4.5 },
      { day: 'Sun', hoursLogged: 2.0, targetHours: 3.0 },
    ],
    lastUpdated: now,
  };
}

export function getPresetPersonas(): Array<{
  key: 'aarav' | 'maya' | 'marcus';
  label: string;
  subtitle: string;
  avatarUrl: string;
  build: () => CareerWorkspaceState;
}> {
  return [
    {
      key: 'aarav',
      label: 'Aarav Sharma',
      subtitle: '3rd Yr CS · AI & ML',
      avatarUrl: STUDENT_AVATARS.aarav,
      build: buildAaravWorkspace,
    },
    {
      key: 'maya',
      label: 'Maya Lin',
      subtitle: '2nd Yr EECS · Systems',
      avatarUrl: STUDENT_AVATARS.maya,
      build: buildMayaWorkspace,
    },
    {
      key: 'marcus',
      label: 'Marcus Vance',
      subtitle: '4th Yr InfoSec · Cybersecurity',
      avatarUrl: STUDENT_AVATARS.marcus,
      build: buildMarcusWorkspace,
    },
  ];
}

export function getDefaultWorkspace(): CareerWorkspaceState {
  return buildAaravWorkspace();
}
