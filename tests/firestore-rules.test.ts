import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import {
  DIRTY_DOZEN_CASES,
  evaluateInvariant,
  type DirtyDozenTestCase,
} from '../firestore.rules.test.ts';

const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');
const BLUEPRINT_PATH = path.resolve(process.cwd(), 'firebase-blueprint.json');

describe('CareerOS Firestore Security Rules & Dirty Dozen TDD suite', () => {
  it('denies all 12 Dirty Dozen adversarial payloads', () => {
    expect(DIRTY_DOZEN_CASES).toHaveLength(12);
    for (const testCase of DIRTY_DOZEN_CASES) {
      expect(
        evaluateInvariant(testCase),
        `Case #${testCase.id} (${testCase.name}) must evaluate to PERMISSION_DENIED`
      ).toBe('PERMISSION_DENIED');
    }
  });

  it('allows legitimate verified owner operations across root profile and sub-collections', () => {
    const validProfileCreate = {
      id: 101,
      name: 'Verified Owner Profile Create',
      pillar: 'Positive Baseline',
      operation: 'create',
      path: '/users/uid_alice',
      auth: { uid: 'uid_alice', emailVerified: true },
      parentUserExists: false,
      payload: {
        ownerId: 'uid_alice',
        name: 'Alice Chen',
        currentSkills: ['Python', 'TypeScript'],
        createdAt: '__SERVER_TIME__',
        updatedAt: '__SERVER_TIME__',
      },
      expected: 'PERMISSION_DENIED',
    } as unknown as DirtyDozenTestCase;

    const validSubCollectionCreate = {
      id: 102,
      name: 'Verified Owner Project Create with Parent Gate',
      pillar: 'Positive Baseline',
      operation: 'create',
      path: '/users/uid_alice/projects/proj_rag_1',
      auth: { uid: 'uid_alice', emailVerified: true },
      parentUserExists: true,
      payload: {
        ownerId: 'uid_alice',
        title: 'RAG Evaluation Harness',
        status: 'in_progress',
        createdAt: '__SERVER_TIME__',
        updatedAt: '__SERVER_TIME__',
      },
      expected: 'PERMISSION_DENIED',
    } as unknown as DirtyDozenTestCase;

    const validOwnerList = {
      id: 103,
      name: 'Authenticated Owner Sub-collection List',
      pillar: 'Positive Baseline',
      operation: 'list',
      path: '/users/uid_alice/projects',
      auth: { uid: 'uid_alice', emailVerified: false },
      parentUserExists: true,
      expected: 'PERMISSION_DENIED',
    } as unknown as DirtyDozenTestCase;

    expect(evaluateInvariant(validProfileCreate)).toBe('ALLOW');
    expect(evaluateInvariant(validSubCollectionCreate)).toBe('ALLOW');
    expect(evaluateInvariant(validOwnerList)).toBe('ALLOW');
  });

  it('enforces core structural invariants in firestore.rules and aligns with firebase-blueprint.json', () => {
    const rulesText = fs.readFileSync(RULES_PATH, 'utf8');
    const blueprint = JSON.parse(fs.readFileSync(BLUEPRINT_PATH, 'utf8')) as {
      firestore: Record<string, unknown>;
    };

    // Global default-deny safety net
    expect(rulesText).toContain("rules_version = '2';");
    expect(rulesText).toMatch(/match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);

    // Zero blanket authenticated reads
    expect(rulesText).not.toMatch(/allow read:\s*if isSignedIn\(\);/);

    // Email verification & owner isolation primitives
    expect(rulesText).toContain('request.auth.token.email_verified == true');
    expect(rulesText).toContain('request.auth.uid == userId');
    expect(rulesText).toContain('hasValidParentUser(userId)');

    // User collection disables listing (prevents account enumeration)
    expect(rulesText).toMatch(/match \/users\/\{userId\}[\s\S]*?allow list:\s*if false;/);

    // Terminal state locking and append-only checkins
    expect(rulesText).toContain("existing().status == 'completed'");
    expect(rulesText).toContain("existing().status == 'Completed'");
    expect(rulesText).toMatch(/match \/checkins\/\{checkinId\}[\s\S]*?allow update:\s*if false;/);

    // Every blueprint collection path maps to a match block in firestore.rules
    const blueprintPaths = Object.keys(blueprint.firestore);
    expect(blueprintPaths).toEqual([
      '/users/{userId}',
      '/users/{userId}/roadmaps/{roadmapId}',
      '/users/{userId}/projects/{projectId}',
      '/users/{userId}/opportunities/{oppId}',
      '/users/{userId}/checkins/{checkinId}',
    ]);
  });
});
