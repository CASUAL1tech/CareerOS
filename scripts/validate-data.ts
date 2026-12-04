import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SAMPLE_OPPORTUNITIES } from '../src/data/opportunities.ts';
import {
  CAREER_PATH_OPTIONS,
  getDefaultWorkspace,
  getPresetPersonas,
} from '../src/data/presets.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const URL_REGEX = /https?:\/\/\S+/i;

const errors: string[] = [];

function assert(condition: boolean, message: string): void {
  if (!condition) {
    errors.push(message);
  }
}

function validateOpportunities(): Set<string> {
  const seenIds = new Set<string>();
  const validCareers = new Set(CAREER_PATH_OPTIONS);

  assert(SAMPLE_OPPORTUNITIES.length >= 6, 'Expected at least 6 curated sample opportunities.');

  for (const opp of SAMPLE_OPPORTUNITIES) {
    assert(VALID_ID_REGEX.test(opp.id), `Opportunity "${opp.id}" has an invalid Firestore ID format.`);
    assert(!seenIds.has(opp.id), `Duplicate opportunity ID detected: "${opp.id}".`);
    seenIds.add(opp.id);

    assert(opp.isSampleDemo === true, `Opportunity "${opp.id}" must set isSampleDemo: true.`);
    assert(opp.name.trim().length > 0, `Opportunity "${opp.id}" is missing a name.`);
    assert(opp.requiredSkills.length > 0, `Opportunity "${opp.id}" must list requiredSkills.`);
    assert(opp.applicationChecklist.length > 0, `Opportunity "${opp.id}" must include an applicationChecklist.`);
    assert(!URL_REGEX.test(opp.description), `Opportunity "${opp.id}" description contains an unverified external URL.`);

    for (const career of opp.careerRelevance) {
      assert(
        validCareers.has(career),
        `Opportunity "${opp.id}" references unknown careerRelevance "${career}".`
      );
    }
  }

  return seenIds;
}

function validateWorkspaces(validOpportunityIds: Set<string>): void {
  const personas = getPresetPersonas();
  const seenKeys = new Set<string>();
  assert(personas.length === 3, `Expected 3 preset personas, found ${personas.length}.`);

  const defaultWs = getDefaultWorkspace();
  assert(Boolean(defaultWs.profile.name), 'Default workspace must have a student profile name.');

  for (const persona of personas) {
    assert(!seenKeys.has(persona.key), `Duplicate persona key: "${persona.key}".`);
    seenKeys.add(persona.key);

    const ws = persona.build();
    const prefix = `[Persona:${persona.key}]`;

    assert(ws.profile.name === persona.label, `${prefix} profile.name must match persona.label.`);
    assert(
      CAREER_PATH_OPTIONS.includes(ws.profile.selectedCareer),
      `${prefix} selectedCareer "${ws.profile.selectedCareer}" is not in CAREER_PATH_OPTIONS.`
    );
    assert(
      ws.profile.weeklyHours >= 1 && ws.profile.weeklyHours <= 60,
      `${prefix} weeklyHours (${ws.profile.weeklyHours}) must be within 1..60.`
    );
    assert(ws.profile.currentSkills.length > 0, `${prefix} currentSkills must not be empty.`);
    assert(
      ws.profileSummary.readinessEstimate >= 0 && ws.profileSummary.readinessEstimate <= 100,
      `${prefix} readinessEstimate must be within 0..100.`
    );

    // Roadmap phase & milestone integrity (ordered, acyclic, unique IDs)
    assert(ws.roadmap.phases.length >= 4, `${prefix} roadmap must contain at least 4 phases.`);
    const phaseIds = new Set<string>();
    const phaseNames = new Set<string>();
    const milestoneIds = new Set<string>();

    for (const phase of ws.roadmap.phases) {
      assert(VALID_ID_REGEX.test(phase.id), `${prefix} phase ID "${phase.id}" is invalid.`);
      assert(!phaseIds.has(phase.id), `${prefix} duplicate phase ID "${phase.id}".`);
      assert(!phaseNames.has(phase.phaseName), `${prefix} duplicate phase name "${phase.phaseName}".`);
      phaseIds.add(phase.id);
      phaseNames.add(phase.phaseName);

      assert(phase.milestones.length > 0, `${prefix} phase "${phase.phaseName}" has no milestones.`);
      for (const ms of phase.milestones) {
        assert(VALID_ID_REGEX.test(ms.id), `${prefix} milestone ID "${ms.id}" is invalid.`);
        assert(!milestoneIds.has(ms.id), `${prefix} duplicate milestone ID "${ms.id}".`);
        milestoneIds.add(ms.id);

        assert(ms.practicalTasks.length > 0, `${prefix} milestone "${ms.id}" must have practicalTasks.`);
        for (const idx of ms.completedTaskIndexes) {
          assert(
            Number.isInteger(idx) && idx >= 0 && idx < ms.practicalTasks.length,
            `${prefix} milestone "${ms.id}" has out-of-bounds completedTaskIndex ${idx}.`
          );
        }
        for (const res of ms.recommendedResources) {
          assert(
            !URL_REGEX.test(res),
            `${prefix} milestone "${ms.id}" resource contains an unverified external URL: "${res}".`
          );
        }
      }
    }

    // Skill gaps integrity
    const gapIds = new Set<string>();
    for (const gap of ws.learningPlan.skillGaps) {
      assert(!gapIds.has(gap.id), `${prefix} duplicate skill gap ID "${gap.id}".`);
      gapIds.add(gap.id);
      assert(
        gap.currentLevel >= 0 && gap.currentLevel <= 100 && gap.targetLevel >= 0 && gap.targetLevel <= 100,
        `${prefix} skill gap "${gap.id}" levels must be within 0..100.`
      );
      assert(
        ['Beginner', 'Intermediate', 'Advanced'].includes(gap.tier),
        `${prefix} skill gap "${gap.id}" has invalid tier "${gap.tier}".`
      );
      assert(
        ['High', 'Medium', 'Foundational'].includes(gap.priority),
        `${prefix} skill gap "${gap.id}" has invalid priority "${gap.priority}".`
      );
    }

    // Assessment questions integrity
    const questionIds = new Set<string>();
    for (const q of ws.learningPlan.assessmentQuestions) {
      assert(!questionIds.has(q.id), `${prefix} duplicate assessment question ID "${q.id}".`);
      questionIds.add(q.id);
      assert(q.options.length >= 2, `${prefix} question "${q.id}" must have at least 2 options.`);
      assert(
        Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < q.options.length,
        `${prefix} question "${q.id}" has invalid correctIndex ${q.correctIndex}.`
      );
    }

    // Projects integrity
    const projectIds = new Set<string>();
    for (const proj of ws.projects) {
      assert(VALID_ID_REGEX.test(proj.id), `${prefix} project ID "${proj.id}" is invalid.`);
      assert(!projectIds.has(proj.id), `${prefix} duplicate project ID "${proj.id}".`);
      projectIds.add(proj.id);
      assert(
        ['Beginner', 'Intermediate', 'Advanced'].includes(proj.difficulty),
        `${prefix} project "${proj.id}" has invalid difficulty "${proj.difficulty}".`
      );
      assert(
        ['idea', 'in_progress', 'completed'].includes(proj.status),
        `${prefix} project "${proj.id}" has invalid status "${proj.status}".`
      );
      for (const idx of proj.completedMilestones) {
        assert(
          Number.isInteger(idx) && idx >= 0 && idx < proj.milestones.length,
          `${prefix} project "${proj.id}" has out-of-bounds completedMilestone index ${idx}.`
        );
      }
      if (proj.githubUrl) {
        try {
          const parsed = new URL(proj.githubUrl);
          assert(
            parsed.protocol === 'http:' || parsed.protocol === 'https:',
            `${prefix} project "${proj.id}" githubUrl must use http or https.`
          );
        } catch {
          assert(false, `${prefix} project "${proj.id}" has invalid githubUrl "${proj.githubUrl}".`);
        }
      }
    }

    // Saved opportunities referential integrity
    for (const [key, saved] of Object.entries(ws.savedOpportunities)) {
      assert(
        key === saved.opportunityId,
        `${prefix} savedOpportunities key "${key}" does not match opportunityId "${saved.opportunityId}".`
      );
      assert(
        validOpportunityIds.has(saved.opportunityId),
        `${prefix} savedOpportunities references unknown opportunity "${saved.opportunityId}".`
      );
    }
  }
}

function validateFirebaseBlueprintAndRules(): void {
  const blueprintPath = path.join(ROOT, 'firebase-blueprint.json');
  const rulesPath = path.join(ROOT, 'firestore.rules');

  assert(fs.existsSync(blueprintPath), 'firebase-blueprint.json is missing.');
  assert(fs.existsSync(rulesPath), 'firestore.rules is missing.');
  if (!fs.existsSync(blueprintPath) || !fs.existsSync(rulesPath)) return;

  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8')) as {
    entities?: Record<string, { required?: string[]; properties?: Record<string, unknown> }>;
    firestore?: Record<string, { schema?: { $ref?: string } }>;
  };
  const rulesText = fs.readFileSync(rulesPath, 'utf8');

  assert(Boolean(blueprint.entities && blueprint.firestore), 'firebase-blueprint.json must define entities and firestore collections.');
  assert(rulesText.includes('allow read, write: if false;'), 'firestore.rules must include a global default-deny catch-all.');

  const expectedMatches = [
    'match /users/{userId}',
    'match /roadmaps/{roadmapId}',
    'match /projects/{projectId}',
    'match /opportunities/{oppId}',
    'match /checkins/{checkinId}',
  ];
  for (const matcher of expectedMatches) {
    assert(rulesText.includes(matcher), `firestore.rules is missing expected block: ${matcher}`);
  }

  for (const [entityName, entity] of Object.entries(blueprint.entities ?? {})) {
    const props = Object.keys(entity.properties ?? {});
    for (const reqField of entity.required ?? []) {
      assert(
        props.includes(reqField),
        `firebase-blueprint.json entity "${entityName}" requires undefined property "${reqField}".`
      );
    }
  }
}

const opportunityIds = validateOpportunities();
validateWorkspaces(opportunityIds);
validateFirebaseBlueprintAndRules();

if (errors.length > 0) {
  console.error(`Data validation failed with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Data validation passed: ${SAMPLE_OPPORTUNITIES.length} sample opportunities, 3 student personas, roadmaps, skill gaps, projects, and Firestore schema blueprint verified.`
);
