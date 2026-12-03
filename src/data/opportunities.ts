import type { OpportunityItem } from '../types/career';

/**
 * Sample / Demo Opportunities curated for undergraduate engineering students.
 * NOTE: Live external opportunity feeds are not connected in this build.
 * Every record is explicitly marked `isSampleDemo: true` with no fabricated external URLs.
 */
export const SAMPLE_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: 'opp-ai-systems-hack',
    name: 'Global Applied AI Systems Hackathon',
    organization: 'Open Compute Student Collective (Sample)',
    category: 'Hackathon',
    description:
      '48-hour engineering sprint focused on building verifiable RAG pipelines, evaluation harnesses, and low-latency inference tooling with open models.',
    eligibility: 'Undergraduate & graduate engineering students worldwide (teams of 1-4).',
    requiredSkills: ['Python', 'TypeScript', 'REST APIs', 'Machine Learning', 'Git'],
    sampleTimeline: 'Sample Cycle · Registration typically opens Q1',
    mode: 'Remote',
    isSampleDemo: true,
    applicationChecklist: [
      'Prepare a 1-page architecture sketch before kickoff',
      'Set up a clean GitHub repository with reproducible setup scripts',
      'Record a 2-minute live walkthrough of latency and evaluation results',
    ],
    careerRelevance: ['AI and Machine Learning', 'Software Engineering', 'Data Science'],
  },
  {
    id: 'opp-cloud-swe-intern',
    name: 'Summer Distributed Backend Engineering Internship',
    organization: 'Vertex Cloud Infrastructure (Sample)',
    category: 'Internship',
    description:
      '12-week software engineering internship working on container scheduling, observability metrics pipelines, and high-throughput API gateways.',
    eligibility: 'Pre-final year (3rd year) B.Tech / B.S. Computer Science or related engineering students.',
    requiredSkills: ['Data Structures & Algorithms', 'TypeScript', 'Docker', 'PostgreSQL', 'Linux'],
    sampleTimeline: 'Sample Cycle · Rolling review (Autumn / Winter)',
    mode: 'Hybrid',
    isSampleDemo: true,
    applicationChecklist: [
      'Tailor resume with 2 quantified backend or systems projects',
      'Review medium-to-hard graph, tree, and concurrency problems',
      'Prepare a 5-minute deep dive on one production architectural tradeoff',
    ],
    careerRelevance: ['Software Engineering', 'Cloud Engineering', 'Systems Engineering'],
  },
  {
    id: 'opp-oss-summer',
    name: 'Open Source Systems & AI Maintainer Track',
    organization: 'Global Open-Source Mentorship Initiative (Sample)',
    category: 'Open-Source',
    description:
      '12-week mentored contribution programme pairing engineering undergraduates with maintainers of popular compiler, ML runtime, and developer tools.',
    eligibility: 'Students 18+ with at least 2 merged pull requests or strong documentation/test contributions.',
    requiredSkills: ['Git', 'Python', 'C++', 'Testing', 'Technical Writing'],
    sampleTimeline: 'Sample Cycle · Proposal window in Spring',
    mode: 'Remote',
    isSampleDemo: true,
    applicationChecklist: [
      'Identify 2 target repositories and close two good-first-issues',
      'Draft a milestone-driven technical proposal with weekly deliverables',
      'Request early feedback from maintainers before final submission',
    ],
    careerRelevance: ['Software Engineering', 'Systems Engineering', 'AI and Machine Learning'],
  },
  {
    id: 'opp-ml-fellowship',
    name: 'Undergraduate Machine Learning Research Fellowship',
    organization: 'Applied Intelligence Academic Consortium (Sample)',
    category: 'Fellowship',
    description:
      'Semester-long mentored research fellowship focusing on model interpretability, multimodal benchmarks, and efficient fine-tuning methods.',
    eligibility: '2nd–4th year undergraduates with coursework in linear algebra, probability, and PyTorch.',
    requiredSkills: ['Python', 'PyTorch', 'Linear Algebra', 'Machine Learning', 'Statistics'],
    sampleTimeline: 'Sample Cycle · Bi-annual cohort intake',
    mode: 'Remote',
    isSampleDemo: true,
    applicationChecklist: [
      'Reproduce one recent benchmark paper in a clean notebook or repo',
      'Write a 500-word statement of research curiosity and open questions',
      'Attach transcripts and 1 faculty or project mentor reference',
    ],
    careerRelevance: ['AI and Machine Learning', 'Data Science', 'Quantitative Engineering'],
  },
  {
    id: 'opp-fullstack-buildathon',
    name: 'Developer Tools & DevOps Buildathon',
    organization: 'Cloud Native Builders Network (Sample)',
    category: 'Buildathon',
    description:
      '2-week shipping sprint where student builders design, deploy, and document real CLI tools, CI visualizers, or local-first engineering workflows.',
    eligibility: 'Open to individual builders and student duos.',
    requiredSkills: ['TypeScript', 'React', 'Node.js', 'Docker', 'CI/CD'],
    sampleTimeline: 'Sample Cycle · Quarterly 14-day cohorts',
    mode: 'Remote',
    isSampleDemo: true,
    applicationChecklist: [
      'Deploy a live interactive demo with zero-auth guest inspection',
      'Publish a concise engineering blog post explaining design tradeoffs',
      'Include automated tests and a crisp README with architecture diagram',
    ],
    careerRelevance: ['Software Engineering', 'Cloud Engineering'],
  },
  {
    id: 'opp-sec-ctf',
    name: 'Collegiate Cloud & Binary Security Championship',
    organization: 'National Cyber Defense League (Sample)',
    category: 'Coding Competition',
    description:
      'Jeopardy and attack-defense security competition covering web exploitation, IAM privilege escalation, cryptography, and Linux binary hardening.',
    eligibility: 'Verified undergraduate engineering teams (2-4 members).',
    requiredSkills: ['Linux', 'Networking', 'Python', 'Web Security', 'Cryptography'],
    sampleTimeline: 'Sample Cycle · Qualifiers in Q2',
    mode: 'Remote',
    isSampleDemo: true,
    applicationChecklist: [
      'Practice 10 privilege escalation and web exploitation labs',
      'Prepare reusable Python scripting templates for network automation',
      'Write clean post-CTF writeups to showcase security methodology',
    ],
    careerRelevance: ['Cybersecurity', 'Systems Engineering', 'Cloud Engineering'],
  },
  {
    id: 'opp-stem-scholarship',
    name: 'Future Systems Engineers Merit Scholarship',
    organization: 'Engineering Access Foundation (Sample)',
    category: 'Scholarship',
    description:
      'Tuition and hardware grant supporting undergraduate engineering students demonstrating technical initiative, community mentorship, and academic rigor.',
    eligibility: 'Full-time undergraduate students in CS, ECE, or Software Engineering.',
    requiredSkills: ['Technical Writing', 'System Design', 'Leadership', 'Git'],
    sampleTimeline: 'Sample Cycle · Annual Spring review',
    mode: 'Remote',
    isSampleDemo: true,
    applicationChecklist: [
      'Draft two concise essays on an engineering problem you solved',
      'Curate links to 3 documented projects or community workshops',
      'Verify enrollment documentation and referee contact details',
    ],
    careerRelevance: [
      'Software Engineering',
      'AI and Machine Learning',
      'Cybersecurity',
      'Cloud Engineering',
      'Systems Engineering',
      'Data Science',
    ],
  },
  {
    id: 'opp-quant-challenge',
    name: 'Algorithmic Trading & Quantitative Modeling Contest',
    organization: 'Collegiate Quantitative Engineering Society (Sample)',
    category: 'Coding Competition',
    description:
      'Multi-round competition testing statistical arbitrage modeling, stochastic probability puzzles, and low-latency C++/Python backtesting.',
    eligibility: 'Undergraduate students in CS, Mathematics, Electrical, or Financial Engineering.',
    requiredSkills: ['Python', 'C++', 'Statistics', 'Linear Algebra', 'Data Structures & Algorithms'],
    sampleTimeline: 'Sample Cycle · Autumn & Spring rounds',
    mode: 'Remote',
    isSampleDemo: true,
    applicationChecklist: [
      'Refresh probability, expected value, and Markov chain fundamentals',
      'Benchmark vectorized NumPy / C++ simulation performance',
      'Document risk controls and out-of-sample validation methodology',
    ],
    careerRelevance: ['Quantitative Engineering', 'Data Science', 'AI and Machine Learning'],
  },
  {
    id: 'opp-dev-summit',
    name: 'Student Systems & Cloud Engineering Summit',
    organization: 'Modern Infrastructure Student Forum (Sample)',
    category: 'Developer Event',
    description:
      'Two-day technical conference featuring lightning talks, distributed systems workshops, resume clinics, and live debugging labs.',
    eligibility: 'Open to undergraduate and graduate engineering students.',
    requiredSkills: ['Linux', 'System Design', 'Cloud Fundamentals', 'Git'],
    sampleTimeline: 'Sample Cycle · Regional chapters in Q3',
    mode: 'Hybrid',
    isSampleDemo: true,
    applicationChecklist: [
      'Submit a 15-minute student lightning talk abstract (optional)',
      'Prepare 3 thoughtful questions for systems engineering panelists',
      'Update LinkedIn and GitHub profile before networking sessions',
    ],
    careerRelevance: ['Cloud Engineering', 'Systems Engineering', 'Software Engineering'],
  },
  {
    id: 'opp-security-intern',
    name: 'Product Security & Cloud Defense Internship',
    organization: 'Aegis Telemetry Systems (Sample)',
    category: 'Internship',
    description:
      '10-week internship building automated IAM policy scanners, container vulnerability triage pipelines, and threat models for microservice APIs.',
    eligibility: '3rd and 4th year Computer Science, Cybersecurity, or Network Engineering students.',
    requiredSkills: ['Linux', 'Networking', 'Python', 'Docker', 'Web Security'],
    sampleTimeline: 'Sample Cycle · Winter recruitment cohort',
    mode: 'Hybrid',
    isSampleDemo: true,
    applicationChecklist: [
      'Document at least one security audit or threat-modeling repo on GitHub',
      'Review OWASP Top 10, TLS handshakes, and Linux namespaces',
      'Practice articulating risk severity and remediation clearly',
    ],
    careerRelevance: ['Cybersecurity', 'Cloud Engineering'],
  },
  {
    id: 'opp-data-buildathon',
    name: 'Civic Data Engineering & Forecasting Buildathon',
    organization: 'Open Civic Analytics Lab (Sample)',
    category: 'Buildathon',
    description:
      '10-day challenge building transparent ETL pipelines, anomaly detectors, and reproducible forecasting notebooks on public transit and energy datasets.',
    eligibility: 'Students interested in Data Science, Analytics Engineering, and Applied ML.',
    requiredSkills: ['Python', 'SQL', 'Statistics', 'Data Visualization', 'Pandas'],
    sampleTimeline: 'Sample Cycle · Bi-annual civic sprint',
    mode: 'Remote',
    isSampleDemo: true,
    applicationChecklist: [
      'Define clear evaluation metrics before model training',
      'Write reproducible SQL/Python cleaning transforms with data tests',
      'Publish an interactive summary dashboard explaining methodology',
    ],
    careerRelevance: ['Data Science', 'AI and Machine Learning'],
  },
  {
    id: 'opp-hardware-systems-hack',
    name: 'Embedded & Edge Inference Systems Hackathon',
    organization: 'Silicon & Systems Student Guild (Sample)',
    category: 'Hackathon',
    description:
      '36-hour hackathon optimizing quantized neural networks, telemetry drivers, and real-time control loops on resource-constrained edge compute.',
    eligibility: 'ECE, Computer Engineering, Robotics, and CS undergraduates.',
    requiredSkills: ['C++', 'Python', 'Linux', 'Computer Architecture', 'Machine Learning'],
    sampleTimeline: 'Sample Cycle · Annual Spring showcase',
    mode: 'Hybrid',
    isSampleDemo: true,
    applicationChecklist: [
      'Measure baseline latency and memory footprint before optimization',
      'Test quantization or SIMD acceleration tradeoffs reproducibly',
      'Prepare live profiling graphs for final technical judging',
    ],
    careerRelevance: ['Systems Engineering', 'AI and Machine Learning'],
  },
];

export function computeOpportunityFit(
  studentSkills: string[],
  selectedCareer: string,
  opp: OpportunityItem
): { score: number; matchedSkills: string[]; missingSkills: string[]; label: 'Strong Fit' | 'Growing Fit' | 'Stretch Goal' } {
  const normalizedStudent = studentSkills.map((s) => s.toLowerCase().trim());
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const req of opp.requiredSkills) {
    const lowerReq = req.toLowerCase();
    const isMatch = normalizedStudent.some(
      (s) => s === lowerReq || s.includes(lowerReq) || lowerReq.includes(s)
    );
    if (isMatch) {
      matchedSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  }

  const skillRatio = opp.requiredSkills.length > 0 ? matchedSkills.length / opp.requiredSkills.length : 0.5;
  const careerBonus = opp.careerRelevance.some(
    (c) => c.toLowerCase() === selectedCareer.toLowerCase()
  )
    ? 20
    : 5;

  const rawScore = Math.round(skillRatio * 75 + careerBonus);
  const score = Math.min(96, Math.max(25, rawScore));

  let label: 'Strong Fit' | 'Growing Fit' | 'Stretch Goal' = 'Stretch Goal';
  if (score >= 72) label = 'Strong Fit';
  else if (score >= 48) label = 'Growing Fit';

  return { score, matchedSkills, missingSkills, label };
}
