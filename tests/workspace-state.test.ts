import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getDefaultWorkspace, getPresetPersonas } from '../src/data/presets';
import { fetchProfileSummary, sendAgentMessage } from '../src/services/aiClient';
import {
  clearLocalWorkspace,
  loadLocalWorkspace,
  saveLocalWorkspace,
} from '../src/services/persistence';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  public throwOnGet = false;
  public throwOnSet = false;

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    if (this.throwOnGet) throw new Error('Storage access denied');
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    if (this.throwOnSet) throw new Error('QuotaExceededError');
    this.store.set(key, value);
  }
}

describe('CareerOS guest workspace initialization & persistence fallbacks', () => {
  let memoryStorage: MemoryStorage;

  beforeEach(() => {
    memoryStorage = new MemoryStorage();
    vi.stubGlobal('window', { localStorage: memoryStorage });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('initializes default guest workspace and all 3 sample personas cleanly', () => {
    const defaultWs = getDefaultWorkspace();
    expect(defaultWs.profile.name).toBeTruthy();
    expect(defaultWs.roadmap.phases.length).toBeGreaterThanOrEqual(4);
    expect(defaultWs.projects.length).toBeGreaterThan(0);
    expect(defaultWs.learningPlan.skillGaps.length).toBeGreaterThan(0);

    const personas = getPresetPersonas();
    expect(personas).toHaveLength(3);
    for (const persona of personas) {
      const built = persona.build();
      expect(built.profile.name).toBe(persona.label);
      expect(built.profile.selectedCareer).toBeTruthy();
      expect(built.roadmap.phases.length).toBeGreaterThan(0);
    }
  });

  it('persists, reloads, and clears guest workspace state in localStorage', () => {
    const ws = getDefaultWorkspace();
    ws.profile.selectedCareer = 'Cloud Engineering';
    saveLocalWorkspace(ws);

    const loaded = loadLocalWorkspace();
    expect(loaded).not.toBeNull();
    expect(loaded?.profile.selectedCareer).toBe('Cloud Engineering');

    clearLocalWorkspace();
    expect(loadLocalWorkspace()).toBeNull();
  });

  it('recovers gracefully when storage is empty, corrupted JSON, or missing required fields', () => {
    // Empty storage
    expect(loadLocalWorkspace()).toBeNull();

    // Corrupted JSON
    memoryStorage.setItem('careeros_workspace_v1', '{invalid-json:::');
    expect(loadLocalWorkspace()).toBeNull();

    // Partial/invalid schema lacking roadmap.phases
    memoryStorage.setItem(
      'careeros_workspace_v1',
      JSON.stringify({ profile: { name: 'Broken Student' }, roadmap: {} })
    );
    expect(loadLocalWorkspace()).toBeNull();

    // Fallback to default guest workspace works cleanly
    const recovered = loadLocalWorkspace() || getDefaultWorkspace();
    expect(recovered.profile.name).toBe('Aarav Sharma');
  });

  it('does not crash when localStorage throws security or quota errors', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    memoryStorage.throwOnGet = true;
    expect(loadLocalWorkspace()).toBeNull();

    memoryStorage.throwOnSet = true;
    expect(() => saveLocalWorkspace(getDefaultWorkspace())).not.toThrow();
    expect(warnSpy).toHaveBeenCalled();
  });

  it('handles aiClient offline mocked fetch responses and structured HTTP errors', async () => {
    const ws = getDefaultWorkspace();

    const okFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        headline: 'Strong Systems & AI Trajectory',
        summary: 'Ready for internship-level ML backend roles.',
        topStrengths: ['Python', 'TypeScript'],
        focusAreas: ['Distributed Systems'],
        readinessNote: 'Keep shipping milestone tasks weekly.',
      }),
    });
    vi.stubGlobal('fetch', okFetch);

    const summary = await fetchProfileSummary(ws.profile);
    expect(summary.headline).toBe('Strong Systems & AI Trajectory');
    expect(okFetch).toHaveBeenCalledWith(
      '/api/ai/profile-summary',
      expect.objectContaining({ method: 'POST' })
    );

    const failFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ error: 'AI service temporarily unavailable.' }),
    });
    vi.stubGlobal('fetch', failFetch);

    await expect(
      sendAgentMessage({
        message: 'What should I work on next?',
        history: [],
        context: { selectedCareer: ws.profile.selectedCareer },
      })
    ).rejects.toThrow('AI service temporarily unavailable.');

    const malformedErrorFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    });
    vi.stubGlobal('fetch', malformedErrorFetch);

    await expect(
      sendAgentMessage({
        message: 'Check fallback error',
        history: [],
        context: {},
      })
    ).rejects.toThrow('Request failed with status 500');
  });
});

