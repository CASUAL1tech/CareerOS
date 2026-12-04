import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import type { CareerWorkspaceState } from '../types/career';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from './firebase';

const LOCAL_STORAGE_KEY = 'careeros_workspace_v1';

/** Loads and validates the guest CareerOS workspace from browser localStorage, returning null if empty or corrupted. */
export function loadLocalWorkspace(): CareerWorkspaceState | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CareerWorkspaceState;
    if (!parsed?.profile?.name || !parsed?.roadmap?.phases) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/** Saves the active CareerOS workspace to browser localStorage with graceful quota/error handling. */
export function saveLocalWorkspace(state: CareerWorkspaceState): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Unable to save CareerOS workspace to localStorage:', err);
  }
}

/** Removes any persisted local guest workspace from browser localStorage. */
export function clearLocalWorkspace(): void {
  try {
    window.localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

function clampString(value: string | undefined, maxLen: number): string {
  return (value ?? '').slice(0, maxLen);
}

function clampStringArray(values: string[] | undefined, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(values)) return [];
  return values.slice(0, maxItems).map((v) => clampString(String(v), maxItemLen));
}

function sanitizeId(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
  return cleaned || `id_${Date.now()}`;
}

/**
 * Persists the authenticated user's CareerOS state across schema-validated Firestore paths:
 * - /users/{uid} (profile & career summary)
 * - /users/{uid}/roadmaps/current (active roadmap)
 * - /users/{uid}/projects/{projectId} (saved/active projects)
 * - /users/{uid}/opportunities/{oppId} (saved opportunities)
 * - /users/{uid}/checkins/{msgId} (recent agent messages)
 */
export async function saveWorkspaceToFirestore(
  uid: string,
  state: CareerWorkspaceState
): Promise<void> {
  if (!isFirebaseConfigured || !uid) return;

  const userPath = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    const existingSnap = await getDoc(userRef);

    const profilePayload = {
      ownerId: uid,
      name: clampString(state.profile.name, 120),
      avatarUrl: clampString(state.profile.avatarUrl, 300),
      educationLevel: clampString(state.profile.educationLevel, 100),
      academicYear: clampString(state.profile.academicYear, 80),
      college: clampString(state.profile.college, 160),
      branch: clampString(state.profile.branch, 160),
      selectedCareer: clampString(state.profile.selectedCareer, 120),
      weeklyHours: Math.max(1, Math.min(60, Math.round(state.profile.weeklyHours || 10))),
      learningStyle: clampString(state.profile.learningStyle, 140),
      currentSkills: clampStringArray(state.profile.currentSkills, 25, 60),
      favoriteSubjects: clampStringArray(state.profile.favoriteSubjects, 15, 80),
      technicalInterests: clampStringArray(state.profile.technicalInterests, 15, 80),
      nonTechnicalInterests: clampStringArray(state.profile.nonTechnicalInterests, 15, 80),
      strengths: clampStringArray(state.profile.strengths, 15, 100),
      improvementAreas: clampStringArray(state.profile.improvementAreas, 15, 100),
      targetCareerPaths: clampStringArray(state.profile.targetCareerPaths, 10, 80),
      readinessEstimate: Math.max(0, Math.min(100, Math.round(state.profileSummary.readinessEstimate || 50))),
      updatedAt: serverTimestamp(),
      ...(existingSnap.exists()
        ? { createdAt: existingSnap.data().createdAt }
        : { createdAt: serverTimestamp() }),
    };

    await setDoc(userRef, profilePayload, { merge: false });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  // Persist current roadmap document
  const roadmapPath = `users/${uid}/roadmaps/current`;
  try {
    const roadmapRef = doc(db, 'users', uid, 'roadmaps', 'current');
    const existingRoadmap = await getDoc(roadmapRef);
    const totalMilestones = state.roadmap.phases.reduce((acc, p) => acc + p.milestones.length, 0);
    const completedMilestones = state.roadmap.phases.reduce(
      (acc, p) => acc + p.milestones.filter((m) => m.completed).length,
      0
    );

    await setDoc(roadmapRef, {
      ownerId: uid,
      careerTitle: clampString(state.roadmap.careerTitle, 120),
      overview: clampString(state.roadmap.overview, 1000),
      phaseCount: Math.min(10, state.roadmap.phases.length),
      completedMilestones,
      totalMilestones,
      phases: state.roadmap.phases.slice(0, 8).map((p) => ({
        id: sanitizeId(p.id),
        phaseName: clampString(p.phaseName, 80),
        timeframe: clampString(p.timeframe, 60),
        focusSummary: clampString(p.focusSummary, 300),
        milestones: p.milestones.slice(0, 8).map((m) => ({
          id: sanitizeId(m.id),
          title: clampString(m.title, 160),
          objective: clampString(m.objective, 400),
          expectedOutcome: clampString(m.expectedOutcome, 400),
          requiredSkills: clampStringArray(m.requiredSkills, 10, 60),
          recommendedResources: clampStringArray(m.recommendedResources, 8, 200),
          practicalTasks: clampStringArray(m.practicalTasks, 10, 240),
          completedTaskIndexes: m.completedTaskIndexes.slice(0, 10),
          completed: Boolean(m.completed),
        })),
      })),
      updatedAt: serverTimestamp(),
      ...(existingRoadmap.exists()
        ? { createdAt: existingRoadmap.data().createdAt }
        : { createdAt: serverTimestamp() }),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, roadmapPath);
  }

  // Persist up to 10 saved/active projects
  const projectsToSync = state.projects.slice(0, 10);
  for (const proj of projectsToSync) {
    const safeId = sanitizeId(proj.id);
    const projPath = `users/${uid}/projects/${safeId}`;
    try {
      const projRef = doc(db, 'users', uid, 'projects', safeId);
      const existingProj = await getDoc(projRef);
      await setDoc(projRef, {
        ownerId: uid,
        title: clampString(proj.title, 160),
        description: clampString(proj.description, 1000),
        difficulty: proj.difficulty,
        status: proj.status,
        saved: Boolean(proj.saved),
        selected: Boolean(proj.selected),
        estimatedEffort: clampString(proj.estimatedEffort, 80),
        portfolioValue: clampString(proj.portfolioValue, 500),
        githubUrl: clampString(proj.githubUrl, 300),
        technologies: clampStringArray(proj.technologies, 12, 60),
        skillsGained: clampStringArray(proj.skillsGained, 12, 60),
        milestones: clampStringArray(proj.milestones, 12, 240),
        completedMilestones: proj.completedMilestones.slice(0, 12),
        updatedAt: serverTimestamp(),
        ...(existingProj.exists()
          ? { createdAt: existingProj.data().createdAt }
          : { createdAt: serverTimestamp() }),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, projPath);
    }
  }

  // Persist saved opportunities
  const savedOpps = Object.values(state.savedOpportunities).slice(0, 20);
  for (const opp of savedOpps) {
    const safeOppId = sanitizeId(opp.opportunityId);
    const oppPath = `users/${uid}/opportunities/${safeOppId}`;
    try {
      const oppRef = doc(db, 'users', uid, 'opportunities', safeOppId);
      const existingOpp = await getDoc(oppRef);
      await setDoc(oppRef, {
        ownerId: uid,
        opportunityId: safeOppId,
        status: opp.status,
        notes: clampString(opp.notes, 600),
        updatedAt: serverTimestamp(),
        ...(existingOpp.exists()
          ? { createdAt: existingOpp.data().createdAt }
          : { createdAt: serverTimestamp() }),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, oppPath);
    }
  }

  // Persist latest 12 agent check-in messages
  const recentMsgs = state.agentMessages.slice(-12);
  for (const msg of recentMsgs) {
    const safeMsgId = sanitizeId(msg.id);
    const msgPath = `users/${uid}/checkins/${safeMsgId}`;
    try {
      const msgRef = doc(db, 'users', uid, 'checkins', safeMsgId);
      const existingMsg = await getDoc(msgRef);
      if (!existingMsg.exists()) {
        await setDoc(msgRef, {
          ownerId: uid,
          role: msg.role,
          content: clampString(msg.content, 4000),
          clientTimestamp: clampString(msg.timestamp, 60),
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, msgPath);
    }
  }
}

/** Loads the authenticated user's synced workspace from Cloud Firestore, merging with fallback defaults. */
export async function loadWorkspaceFromFirestore(
  uid: string,
  fallbackBase: CareerWorkspaceState
): Promise<CareerWorkspaceState | null> {
  if (!isFirebaseConfigured || !uid) return null;

  const userPath = `users/${uid}`;
  try {
    const userSnap = await getDoc(doc(db, 'users', uid));
    if (!userSnap.exists()) return null;
    const u = userSnap.data();

    const merged: CareerWorkspaceState = {
      ...fallbackBase,
      profile: {
        ...fallbackBase.profile,
        id: uid,
        name: typeof u.name === 'string' ? u.name : fallbackBase.profile.name,
        avatarUrl: typeof u.avatarUrl === 'string' && u.avatarUrl ? u.avatarUrl : fallbackBase.profile.avatarUrl,
        educationLevel: typeof u.educationLevel === 'string' ? u.educationLevel : fallbackBase.profile.educationLevel,
        academicYear: typeof u.academicYear === 'string' ? u.academicYear : fallbackBase.profile.academicYear,
        college: typeof u.college === 'string' ? u.college : fallbackBase.profile.college,
        branch: typeof u.branch === 'string' ? u.branch : fallbackBase.profile.branch,
        selectedCareer: typeof u.selectedCareer === 'string' ? u.selectedCareer : fallbackBase.profile.selectedCareer,
        weeklyHours: typeof u.weeklyHours === 'number' ? u.weeklyHours : fallbackBase.profile.weeklyHours,
        learningStyle: typeof u.learningStyle === 'string' ? u.learningStyle : fallbackBase.profile.learningStyle,
        currentSkills: Array.isArray(u.currentSkills) ? u.currentSkills : fallbackBase.profile.currentSkills,
        favoriteSubjects: Array.isArray(u.favoriteSubjects) ? u.favoriteSubjects : fallbackBase.profile.favoriteSubjects,
        technicalInterests: Array.isArray(u.technicalInterests) ? u.technicalInterests : fallbackBase.profile.technicalInterests,
        nonTechnicalInterests: Array.isArray(u.nonTechnicalInterests) ? u.nonTechnicalInterests : fallbackBase.profile.nonTechnicalInterests,
        strengths: Array.isArray(u.strengths) ? u.strengths : fallbackBase.profile.strengths,
        improvementAreas: Array.isArray(u.improvementAreas) ? u.improvementAreas : fallbackBase.profile.improvementAreas,
        targetCareerPaths: Array.isArray(u.targetCareerPaths) ? u.targetCareerPaths : fallbackBase.profile.targetCareerPaths,
      },
      profileSummary: {
        ...fallbackBase.profileSummary,
        readinessEstimate:
          typeof u.readinessEstimate === 'number'
            ? u.readinessEstimate
            : fallbackBase.profileSummary.readinessEstimate,
      },
    };

    // Load roadmap
    const roadmapSnap = await getDoc(doc(db, 'users', uid, 'roadmaps', 'current'));
    if (roadmapSnap.exists()) {
      const r = roadmapSnap.data();
      if (Array.isArray(r.phases) && r.phases.length > 0) {
        merged.roadmap = {
          id: 'current',
          careerTitle: String(r.careerTitle || merged.profile.selectedCareer),
          overview: String(r.overview || ''),
          phases: r.phases,
          generatedAt: new Date().toISOString(),
        };
      }
    }

    // Load projects (owner-filtered query for Secure List compliance)
    const projectsQ = query(
      collection(db, 'users', uid, 'projects'),
      where('ownerId', '==', uid)
    );
    const projectsSnap = await getDocs(projectsQ);
    if (!projectsSnap.empty) {
      merged.projects = projectsSnap.docs.map((d) => {
        const p = d.data();
        return {
          id: d.id,
          title: String(p.title || ''),
          description: String(p.description || ''),
          difficulty: (p.difficulty || 'Intermediate') as 'Beginner' | 'Intermediate' | 'Advanced',
          technologies: Array.isArray(p.technologies) ? p.technologies : [],
          skillsGained: Array.isArray(p.skillsGained) ? p.skillsGained : [],
          estimatedEffort: String(p.estimatedEffort || ''),
          portfolioValue: String(p.portfolioValue || ''),
          milestones: Array.isArray(p.milestones) ? p.milestones : [],
          completedMilestones: Array.isArray(p.completedMilestones) ? p.completedMilestones : [],
          saved: Boolean(p.saved),
          selected: Boolean(p.selected),
          status: (p.status || 'idea') as 'idea' | 'in_progress' | 'completed',
          githubUrl: String(p.githubUrl || ''),
        };
      });
    }

    // Load saved opportunities
    const oppsQ = query(
      collection(db, 'users', uid, 'opportunities'),
      where('ownerId', '==', uid)
    );
    const oppsSnap = await getDocs(oppsQ);
    if (!oppsSnap.empty) {
      const oppMap: CareerWorkspaceState['savedOpportunities'] = {};
      for (const d of oppsSnap.docs) {
        const o = d.data();
        oppMap[d.id] = {
          opportunityId: String(o.opportunityId || d.id),
          status: o.status || 'Saved',
          notes: String(o.notes || ''),
          savedAt: new Date().toISOString(),
        };
      }
      merged.savedOpportunities = oppMap;
    }

    // Load agent checkins
    const checkinsQ = query(
      collection(db, 'users', uid, 'checkins'),
      where('ownerId', '==', uid)
    );
    const checkinsSnap = await getDocs(checkinsQ);
    if (!checkinsSnap.empty) {
      const msgs = checkinsSnap.docs
        .map((d) => {
          const m = d.data();
          return {
            id: d.id,
            role: (m.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
            content: String(m.content || ''),
            timestamp: String(m.clientTimestamp || new Date().toISOString()),
          };
        })
        .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
      if (msgs.length > 0) {
        merged.agentMessages = msgs;
      }
    }

    return merged;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }
}
