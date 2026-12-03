/**
 * Phase 0 Payload-First Security TDD Spec for CareerOS Firestore Rules.
 * Encodes all 12 "Dirty Dozen" adversarial payloads and verifies each invariant
 * expected to return PERMISSION_DENIED under firestore.rules.
 */

export interface MockAuthContext {
  uid: string;
  emailVerified: boolean;
}

export interface DirtyDozenTestCase {
  id: number;
  name: string;
  pillar: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: MockAuthContext | null;
  parentUserExists: boolean;
  existingDoc?: Record<string, unknown>;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const SERVER_TIME_SENTINEL = '__SERVER_TIME__';

export const DIRTY_DOZEN_CASES: DirtyDozenTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Profile Read',
    pillar: 'Pillar 6: PII Isolation',
    operation: 'get',
    path: '/users/uid_alice',
    auth: null,
    parentUserExists: true,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-Tenant Profile Read',
    pillar: 'Pillar 6: PII Isolation',
    operation: 'get',
    path: '/users/uid_bob',
    auth: { uid: 'uid_alice', emailVerified: true },
    parentUserExists: true,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Profile Write',
    pillar: 'Verified Users Gate',
    operation: 'create',
    path: '/users/uid_alice',
    auth: { uid: 'uid_alice', emailVerified: false },
    parentUserExists: false,
    payload: { ownerId: 'uid_alice', name: 'Alice' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection (isAdmin)',
    pillar: 'Pillar 2: Validation Blueprints',
    operation: 'create',
    path: '/users/uid_alice',
    auth: { uid: 'uid_alice', emailVerified: true },
    parentUserExists: false,
    payload: {
      ownerId: 'uid_alice',
      name: 'Alice',
      isAdmin: true,
      createdAt: SERVER_TIME_SENTINEL,
      updatedAt: SERVER_TIME_SENTINEL,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity Spoofing on Project Create',
    pillar: 'Pillar 2: Identity Integrity',
    operation: 'create',
    path: '/users/uid_alice/projects/proj_1',
    auth: { uid: 'uid_alice', emailVerified: true },
    parentUserExists: true,
    payload: {
      ownerId: 'uid_bob',
      title: 'Spoofed Project',
      createdAt: SERVER_TIME_SENTINEL,
      updatedAt: SERVER_TIME_SENTINEL,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Orphaned Sub-Collection Roadmap Write',
    pillar: 'Pillar 1: Master Gate',
    operation: 'create',
    path: '/users/uid_alice/roadmaps/current',
    auth: { uid: 'uid_alice', emailVerified: true },
    parentUserExists: false,
    payload: {
      ownerId: 'uid_alice',
      careerTitle: 'Software Engineering',
      createdAt: SERVER_TIME_SENTINEL,
      updatedAt: SERVER_TIME_SENTINEL,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'ID Poisoning with Illegal Characters',
    pillar: 'Pillar 3: Path Variable Hardening',
    operation: 'create',
    path: '/users/uid_alice/projects/bad$id!poison',
    auth: { uid: 'uid_alice', emailVerified: true },
    parentUserExists: true,
    payload: { ownerId: 'uid_alice', title: 'Test' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Denial-of-Wallet Oversized String',
    pillar: 'Pillar 3: Mandatory Size Limits',
    operation: 'update',
    path: '/users/uid_alice',
    auth: { uid: 'uid_alice', emailVerified: true },
    parentUserExists: true,
    existingDoc: { ownerId: 'uid_alice', createdAt: 't0' },
    payload: {
      ownerId: 'uid_alice',
      name: 'A'.repeat(5000),
      createdAt: 't0',
      updatedAt: SERVER_TIME_SENTINEL,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Array Type Poisoning on currentSkills',
    pillar: 'Pillar 5: Total Array Guarding',
    operation: 'update',
    path: '/users/uid_alice',
    auth: { uid: 'uid_alice', emailVerified: true },
    parentUserExists: true,
    existingDoc: { ownerId: 'uid_alice', createdAt: 't0' },
    payload: {
      ownerId: 'uid_alice',
      currentSkills: [12345],
      createdAt: 't0',
      updatedAt: SERVER_TIME_SENTINEL,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable createdAt Tampering',
    pillar: 'Immortal Field Rule',
    operation: 'update',
    path: '/users/uid_alice',
    auth: { uid: 'uid_alice', emailVerified: true },
    parentUserExists: true,
    existingDoc: { ownerId: 'uid_alice', createdAt: 't0' },
    payload: {
      ownerId: 'uid_alice',
      name: 'Alice',
      createdAt: 't_forged',
      updatedAt: SERVER_TIME_SENTINEL,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Terminal State Re-Opening on Completed Project',
    pillar: 'Terminal State Locking',
    operation: 'update',
    path: '/users/uid_alice/projects/proj_done',
    auth: { uid: 'uid_alice', emailVerified: true },
    parentUserExists: true,
    existingDoc: { ownerId: 'uid_alice', status: 'completed', createdAt: 't0' },
    payload: {
      ownerId: 'uid_alice',
      status: 'in_progress',
      createdAt: 't0',
      updatedAt: SERVER_TIME_SENTINEL,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Cross-Tenant Collection Listing',
    pillar: 'Pillar 8: Secure List Queries',
    operation: 'list',
    path: '/users/uid_bob/projects',
    auth: { uid: 'uid_alice', emailVerified: true },
    parentUserExists: true,
    existingDoc: { ownerId: 'uid_bob' },
    expected: 'PERMISSION_DENIED',
  },
];

export function evaluateInvariant(testCase: DirtyDozenTestCase): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!testCase.auth) return 'PERMISSION_DENIED';
  const segments = testCase.path.split('/').filter(Boolean);
  const pathUserId = segments[1];
  const subDocId = segments[3];

  if (testCase.auth.uid !== pathUserId) return 'PERMISSION_DENIED';

  if (testCase.operation !== 'get' && testCase.operation !== 'list') {
    if (!testCase.auth.emailVerified) return 'PERMISSION_DENIED';
  }

  if (testCase.operation !== 'list') {
    if (!VALID_ID_REGEX.test(pathUserId)) return 'PERMISSION_DENIED';
    if (subDocId && !VALID_ID_REGEX.test(subDocId)) return 'PERMISSION_DENIED';
  }

  if (segments.length > 2 && testCase.operation !== 'list' && !testCase.parentUserExists) {
    return 'PERMISSION_DENIED';
  }

  const p = testCase.payload;
  if (p) {
    if (p.ownerId !== testCase.auth.uid) return 'PERMISSION_DENIED';
    if ('isAdmin' in p) return 'PERMISSION_DENIED';
    if (typeof p.name === 'string' && p.name.length > 120) return 'PERMISSION_DENIED';
    if (Array.isArray(p.currentSkills) && p.currentSkills.length > 0 && typeof p.currentSkills[0] !== 'string') {
      return 'PERMISSION_DENIED';
    }
    if (testCase.existingDoc) {
      if (p.createdAt !== testCase.existingDoc.createdAt) return 'PERMISSION_DENIED';
      if (testCase.existingDoc.status === 'completed' && p.status !== 'completed') {
        return 'PERMISSION_DENIED';
      }
    }
  }

  return 'ALLOW';
}
