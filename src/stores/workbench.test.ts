import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ToolMeta } from '../shared/types';
import { DraftStorage } from '../shared/storage/drafts';
import { PREFERENCES_KEY, restorePreferences } from '../shared/storage/preferences';
import { Workbench } from './workbench.svelte';

const caseId = 'case-converter';
const otherId = 'other-tool';
const memoryId = 'private-tool';
const caseTool = { id: caseId, persistence: 'local', initial: () => ({ input: 'example', options: {} }) } as const;
const tools: Pick<ToolMeta, 'id' | 'persistence' | 'initial'>[] = [
  caseTool, { ...caseTool, id: otherId }, { ...caseTool, id: memoryId, persistence: 'memory' },
];
const states: Workbench[] = [];
let prefs: Map<string, string>;

async function launch() {
  const state = new Workbench(tools);
  states.push(state);
  await state.init();
  return state;
}

beforeEach(() => {
  prefs = new Map();
  vi.stubGlobal('indexedDB', new IDBFactory());
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', new EventTarget());
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => prefs.get(key) ?? null,
    setItem: (key: string, value: string) => prefs.set(key, value),
    removeItem: (key: string) => prefs.delete(key),
  });
});

afterEach(() => {
  for (const state of states.splice(0)) state.dispose();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('workspace storage', () => {
  it('repairs partial or malformed preferences and preserves intentionally closed tabs', () => {
    const ids = new Set([caseId, otherId]);
    expect(restorePreferences('{', ids).active).toBe(caseId);
    expect(restorePreferences('{"tabs":[]}', ids).active).toBeNull();
    const stored = JSON.stringify({
      tabs: [otherId, 'removed', otherId], active: 'gone', favorites: 'broken',
      sidebarWidth: 9999, theme: 'sunrise',
    });
    expect(restorePreferences(stored, ids)).toMatchObject({
      tabs: [otherId], active: otherId, favorites: [], sidebarWidth: 460, theme: 'system',
    });
  });

  it('debounces each tool independently and restores only inputs and options', async () => {
    const state = await launch();
    const put = vi.spyOn(DraftStorage.prototype, 'put');
    state.update(caseId, { input: 'first', options: {} });
    state.update(caseId, { input: 'local input', options: { mode: 'custom' } });
    state.update(otherId, { input: 'another', options: {} });
    state.setTheme('dark');
    expect(put).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(put).toHaveBeenCalledTimes(2));
    expect(prefs.get(PREFERENCES_KEY)).not.toContain('local input');
    const next = await launch();
    expect(next.active).toBe(caseId);
    expect(next.data[caseId]).toEqual({ input: 'local input', options: { ...caseTool.initial().options, mode: 'custom' } });
    expect(next.data[otherId].input).toBe('another');
  });

  it('flushes pending edits on tab close and browser pagehide', async () => {
    const state = await launch();
    state.open(otherId);
    state.update(otherId, { input: 'closed immediately', options: {} });
    state.close(otherId);
    state.update(caseId, { input: 'reloaded immediately', options: {} });
    window.dispatchEvent(new Event('pagehide'));
    const next = await launch();
    expect(next.tabs).toEqual([caseId]);
    expect(next.data[otherId].input).toBe('closed immediately');
    expect(next.data[caseId].input).toBe('reloaded immediately');
  });

  it('commits on tool switch, window blur and navigation before the debounce expires', async () => {
    const state = await launch();
    const put = vi.spyOn(DraftStorage.prototype, 'put');
    state.update(caseId, { input: 'switched', options: {} });
    state.open(otherId);
    expect(put).toHaveBeenCalledTimes(1);
    state.update(otherId, { input: 'blurred', options: {} });
    window.dispatchEvent(new Event('blur'));
    expect(put).toHaveBeenCalledTimes(2);
    state.update(otherId, { input: 'reloaded', options: { direction: 'decode' } });
    window.dispatchEvent(new Event('beforeunload'));
    window.dispatchEvent(new Event('pagehide'));
    expect(put).toHaveBeenCalledTimes(3);
    const next = await launch();
    expect(next.data[caseId].input).toBe('switched');
    expect(next.data[otherId]).toEqual({ input: 'reloaded', options: { direction: 'decode' } });
  });

  it('removes an old draft when auto-save is disabled and saves current text on re-enable', async () => {
    const state = await launch();
    state.update(caseId, { input: 'old draft', options: {} });
    window.dispatchEvent(new Event('pagehide'));
    state.setAutosave(caseId, false);
    state.update(caseId, { input: 'current session only', options: {} });
    expect(state.saveStatus).toBe('Auto-save off');
    const next = await launch();
    expect(next.isAutosave(caseId)).toBe(false);
    expect(next.data[caseId].input).toBe(caseTool.initial().input);
    state.setAutosave(caseId, true);
    window.dispatchEvent(new Event('pagehide'));
    expect((await launch()).data[caseId].input).toBe('current session only');
  });

  it('keeps a memory-only tool ephemeral even when enabling auto-save is attempted', async () => {
    const state = await launch();
    const put = vi.spyOn(DraftStorage.prototype, 'put');
    state.open(memoryId);
    state.setAutosave(memoryId, true);
    state.update(memoryId, { input: 'ephemeral', options: {} });
    state.close(memoryId);
    state.open(memoryId);
    expect(state.data[memoryId].input).toBe('ephemeral');
    expect(state.saveStatus).toBe('Auto-save off');
    window.dispatchEvent(new Event('pagehide'));
    expect(put).not.toHaveBeenCalled();
    expect((await launch()).data[memoryId].input).toBe(caseTool.initial().input);
  });

  it('resets pending and committed drafts and removes only app-owned settings', async () => {
    const state = await launch();
    prefs.set('another-app', 'keep');
    state.update(otherId, { input: 'keep until full reset', options: {} });
    state.update(caseId, { input: 'old committed input', options: {} });
    window.dispatchEvent(new Event('pagehide'));
    state.update(caseId, { input: 'old pending input', options: {} });
    await state.resetTool(caseId);
    let next = await launch();
    expect(next.data[caseId]).toEqual(caseTool.initial());
    expect(next.data[otherId].input).toBe('keep until full reset');
    state.toggleFavorite(otherId);
    state.setTheme('dark');
    state.update(otherId, { input: 'another pending edit', options: {} });
    await state.resetAll();
    window.dispatchEvent(new Event('pagehide'));
    expect(prefs).toEqual(new Map([['another-app', 'keep']]));
    next = await launch();
    expect(next.data[otherId]).toEqual(caseTool.initial());
    expect(next.theme).toBe('system');
    expect(next.favorites).toEqual([]);
  });

  it('reports quota failures, keeps unsaved input and retries after editing', async () => {
    const state = await launch();
    vi.spyOn(DraftStorage.prototype, 'put').mockRejectedValueOnce(new DOMException('Limit reached', 'QuotaExceededError'));
    state.update(caseId, { input: 'unsaved', options: {} });
    window.dispatchEvent(new Event('pagehide'));
    await vi.waitFor(() => expect(state.saveStatus).toBe('Storage full'));
    expect(state.data[caseId].input).toBe('unsaved');
    state.update(caseId, { input: 'retry', options: {} });
    window.dispatchEvent(new Event('pagehide'));
    await vi.waitFor(() => expect(state.saveStatus).toBe('Saved locally'));
    expect((await launch()).data[caseId].input).toBe('retry');
  });

  it('ignores an older save failure after a newer edit has been saved', async () => {
    const state = await launch();
    let rejectOld!: (reason: Error) => void;
    const older = new Promise<void>((_, reject) => { rejectOld = reject; });
    vi.spyOn(DraftStorage.prototype, 'put').mockReturnValueOnce(older);
    state.update(caseId, { input: 'old', options: {} });
    window.dispatchEvent(new Event('pagehide'));
    state.update(caseId, { input: 'latest', options: {} });
    window.dispatchEvent(new Event('pagehide'));
    await vi.waitFor(() => expect(state.saveStatus).toBe('Saved locally'));
    rejectOld(new Error('Previous save failed'));
    await older.catch(() => {});
    expect(state.saveStatus).toBe('Saved locally');
    expect((await launch()).data[caseId].input).toBe('latest');
  });

  it('stays usable when browser storage is unavailable', async () => {
    vi.stubGlobal('indexedDB', undefined);
    vi.stubGlobal('localStorage', undefined);
    const state = await launch();
    expect(state.ready).toBe(true);
    expect(state.saveStatus).toBe('Storage unavailable');
    state.open(otherId);
    state.update(otherId, { input: 'session text', options: {} });
    expect(state.active).toBe(otherId);
    expect(state.data[otherId].input).toBe('session text');
  });
});
