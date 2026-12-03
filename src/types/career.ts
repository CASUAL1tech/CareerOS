export type NavSection =
  | 'overview'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'projects'
  | 'opportunities'
  | 'profile'
  | 'agent';

export interface StudentProfile {
  id: string;
  name: string;
  avatarUrl: string;
  educationLevel: string;
  academicYear: string;
  college: string;
  branch: string;
  favoriteSubjects: string[];
  technicalInterests: string[];
  nonTechnicalInterests: string[];
  currentSkills: string[];
  strengths: string[];
  improvementAreas: string[];
  targetCareerPaths: string[];
  selectedCareer: string;
  weeklyHours: number;
  learningStyle: string;
  bio?: string;
}

export interface ProfileSummary {
  headline: string;
  summary: string;
  readinessEstimate: number;
  readinessExplanation: string;
  nextBestMove: {
    title: string;
    rationale: string;
    estimatedTime: string;
    targetSection: NavSection;
  };
  keyInsights: string[];
}

export interface CareerRecommendation {
  id: string;
  title: string;
  matchPercent: number;
  matchBasis: string;
  whyItMatches: string;
  requiredSkills: string[];
  missingSkills: string[];
  recommendedQualifications: string[];
  potentialRoles: string[];
  careerProgression: string[];
}

export interface CareerDiscoveryData {
  disclaimer: string;
  recommendations: CareerRecommendation[];
  generatedAt: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  objective: string;
  requiredSkills: string[];
  recommendedResources: string[];
  practicalTasks: string[];
  expectedOutcome: string;
  completedTaskIndexes: number[];
  completed: boolean;
}

export interface RoadmapPhase {
  id: string;
  phaseName: string;
  timeframe: string;
  focusSummary: string;
  milestones: RoadmapMilestone[];
}

export interface CareerRoadmap {
  id: string;
  careerTitle: string;
  overview: string;
  phases: RoadmapPhase[];
  generatedAt: string;
}

export interface SkillGapItem {
  id: string;
  skill: string;
  tier: 'Beginner' | 'Intermediate' | 'Advanced';
  currentLevel: number;
  targetLevel: number;
  priority: 'High' | 'Medium' | 'Foundational';
  studyTopic: string;
  resourceNote: string;
  completed?: boolean;
}

export interface WeeklyScheduleItem {
  day: string;
  hours: number;
  focus: string;
  deliverable: string;
  completed?: boolean;
}

export interface CodingExercise {
  id: string;
  title: string;
  difficulty: string;
  estimatedMinutes: number;
  prompt: string;
  concepts: string[];
  completed?: boolean;
}

export interface AssessmentQuestion {
  id: string;
  skillArea: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningPlanData {
  skillGaps: SkillGapItem[];
  weeklySchedule: WeeklyScheduleItem[];
  codingExercises: CodingExercise[];
  assessmentQuestions: AssessmentQuestion[];
  generatedAt: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  technologies: string[];
  skillsGained: string[];
  estimatedEffort: string;
  portfolioValue: string;
  milestones: string[];
  completedMilestones: number[];
  saved: boolean;
  selected: boolean;
  status: 'idea' | 'in_progress' | 'completed';
  githubUrl: string;
  devPlanMarkdown?: string;
  readmeMarkdown?: string;
}

export type OpportunityCategory =
  | 'Hackathon'
  | 'Buildathon'
  | 'Internship'
  | 'Open-Source'
  | 'Fellowship'
  | 'Scholarship'
  | 'Developer Event'
  | 'Coding Competition';

export type ApplicationStatus = 'Saved' | 'Preparing' | 'Applied' | 'Interviewing' | 'Completed';

export interface OpportunityItem {
  id: string;
  name: string;
  organization: string;
  category: OpportunityCategory;
  description: string;
  eligibility: string;
  requiredSkills: string[];
  sampleTimeline: string;
  mode: 'Remote' | 'Hybrid' | 'On-site';
  isSampleDemo: true;
  applicationChecklist: string[];
  careerRelevance: string[];
}

export interface SavedOpportunityState {
  opportunityId: string;
  status: ApplicationStatus;
  notes: string;
  savedAt: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ResumeData {
  headline: string;
  educationSummary: string;
  experienceBullets: string;
  projectsSummary: string;
  skillsLine: string;
  linkedinAbout: string;
}

export interface WeeklyActivityPoint {
  day: string;
  hoursLogged: number;
  targetHours: number;
}

export interface CareerWorkspaceState {
  profile: StudentProfile;
  profileSummary: ProfileSummary;
  careerDiscovery: CareerDiscoveryData;
  roadmap: CareerRoadmap;
  learningPlan: LearningPlanData;
  projects: ProjectItem[];
  savedOpportunities: Record<string, SavedOpportunityState>;
  agentMessages: AgentMessage[];
  resumeData: ResumeData;
  weeklyActivity: WeeklyActivityPoint[];
  lastUpdated: string;
}
