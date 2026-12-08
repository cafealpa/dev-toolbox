import type { ToolData, ToolMeta } from '../shared/types';
import { DraftStorage } from '../shared/storage/drafts';
import {
  clampWidth, defaultPreferences, PREFERENCES_KEY, restorePreferences,
  type Preferences, type Theme,
} from '../shared/storage/preferences';

const SAVE_DELAY_MS = 300;
type StoredTool = Pick<ToolMeta, 'id' | 'persistence' | 'initial'>;
type StorageFailure = 'Storage full' | 'Storage unavailable';
type DraftStatus = 'Saving…' | 'Saved locally' | StorageFailure;

function failureMessage(error: unknown): StorageFailure {
  return typeof error === 'object' && error !== null && 'name' in error && error.name === 'QuotaExceededError'
    ? 'Storage full' : 'Storage unavailable';
}

export class Workbench {
  tabs = $state<string[]>([]);
  active = $state<string | null>(null);
  favorites = $state<string[]>([]);
  recent = $state<string[]>([]);
  theme = $state<Theme>('system');
  sidebarWidth = $state(252);
  sidebarCollapsed = $state(false);
  ready = $state(false);
  data = $state<Record<string, ToolData>>({});
  resetEpoch = $state<Record<string, number>>({});

  private autosaveDisabled = $state<string[]>([]);
  private preferencesError = $state<StorageFailure | null>(null);
  private statuses = $state<Record<string, DraftStatus>>({});
  private readonly registry: Map<string, StoredTool>;
  private readonly ids: Set<string>;
  private readonly drafts = new DraftStorage();
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly revisions = new Map<string, number>();
  private initialization?: Promise<void>;

  constructor(tools: StoredTool[]) {
    this.registry = new Map(tools.map(tool => [tool.id, tool]));
    this.ids = new Set(this.registry.keys());
    this.applyPreferences(defaultPreferences(this.ids));
    for (const tool of tools) this.data[tool.id] = tool.initial();
  }

  get saveStatus(): string {
    if (!this.ready) return 'Loading…';
    if (this.preferencesError) return this.preferencesError;
    const id = this.active;
    if (!id) return 'Saved locally';
    const status = this.statuses[id];
    if (status === 'Storage full' || status === 'Storage unavailable') return status;
    if (!this.isAutosave(id)) return 'Auto-save off';
    return status ?? 'Saved locally';
  }

  private applyPreferences(value: Preferences): void {
    this.tabs = value.tabs;
    this.active = value.active;
    this.favorites = value.favorites;
    this.recent = value.recent;
    this.theme = value.theme;
    this.sidebarWidth = value.sidebarWidth;
    this.sidebarCollapsed = value.sidebarVisibility === 'closed';
    this.autosaveDisabled = value.autosaveDisabled;
  }

  private savePreferences(): void {
    const value: Preferences = {
      tabs: this.tabs, active: this.active, favorites: this.favorites, recent: this.recent,
      theme: this.theme, sidebarWidth: this.sidebarWidth, sidebarVisibility: this.sidebarCollapsed ? 'closed' : 'open',
      autosaveDisabled: this.autosaveDisabled,
    };
    try {
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(value));
      this.preferencesError = null;
    } catch (error) {
      this.preferencesError = failureMessage(error);
    }
  }

  init(): Promise<void> {
    return this.initialization ??= this.restore();
  }

  private async restore(): Promise<void> {
    try {
      this.applyPreferences(restorePreferences(localStorage.getItem(PREFERENCES_KEY), this.ids));
    } catch (error) {
      this.preferencesError = failureMessage(error);
    }
    window.addEventListener('pagehide', this.flushPending);
    window.addEventListener('blur', this.flushPending);
    document.addEventListener('visibilitychange', this.visibilityChanged);
    const ids = [...this.ids].filter(id => this.isAutosave(id));
    try {
      const records = await this.drafts.read(ids);
      for (const [id, draft] of records) {
        if (!this.revisions.has(id)) {
          this.data[id] = { input: draft.input, options: { ...this.data[id].options, ...draft.options } };
        }
      }
    } catch (error) {
      for (const id of ids) {
        if (!this.revisions.has(id)) this.statuses[id] = failureMessage(error);
      }
    } finally {
      this.ready = true;
    }
  }

  private visibilityChanged = (): void => {
    if (document.visibilityState === 'hidden') this.flushPending();
  };

  private flushPending = (): void => {
    for (const id of this.timers.keys()) this.flush(id);
  };

  dispose(): void {
    this.flushPending();
    window.removeEventListener('pagehide', this.flushPending);
    window.removeEventListener('blur', this.flushPending);
    document.removeEventListener('visibilitychange', this.visibilityChanged);
    // IndexedDB lets active transactions finish after close() is requested.
    if (this.ready) this.drafts.close();
    else void this.initialization?.then(() => this.drafts.close());
  }

  open(id: string): void {
    if (!this.ids.has(id)) return;
    if (this.active && this.active !== id) this.flush(this.active);
    if (!this.tabs.includes(id)) this.tabs.push(id);
    this.active = id;
    this.recent = [id, ...this.recent.filter(entry => entry !== id)].slice(0, 20);
    this.savePreferences();
  }

  close(id: string): void {
    const index = this.tabs.indexOf(id);
    if (index < 0) return;
    this.flush(id);
    this.tabs.splice(index, 1);
    if (id === this.active) this.active = this.tabs[Math.min(index, this.tabs.length - 1)] ?? null;
    this.savePreferences();
  }

  toggleFavorite(id: string): void {
    if (!this.ids.has(id)) return;
    this.favorites = this.favorites.includes(id)
      ? this.favorites.filter(entry => entry !== id) : [...this.favorites, id];
    this.savePreferences();
  }

  setTheme(theme: Theme): void {
    this.theme = theme;
    this.savePreferences();
  }

  setSidebarWidth(width: number): void {
    if (!Number.isFinite(width)) return;
    this.sidebarWidth = clampWidth(width);
    this.savePreferences();
  }

  setSidebarCollapsed(collapsed: boolean): void {
    this.sidebarCollapsed = collapsed;
    this.savePreferences();
  }

  isAutosave(id: string): boolean {
    return this.registry.get(id)?.persistence === 'local' && !this.autosaveDisabled.includes(id);
  }

  private cancelTimer(id: string): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    if (!this.timers.size) window.removeEventListener('beforeunload', this.flushPending);
  }

  private revise(id: string): number {
    this.cancelTimer(id);
    const next = (this.revisions.get(id) ?? 0) + 1;
    this.revisions.set(id, next);
    return next;
  }

  private async track(id: string, action: Promise<void>): Promise<boolean> {
    const revision = this.revisions.get(id);
    this.statuses[id] = 'Saving…';
    try {
      await action;
      if (this.revisions.get(id) === revision) this.statuses[id] = 'Saved locally';
      return true;
    } catch (error) {
      if (this.revisions.get(id) === revision) this.statuses[id] = failureMessage(error);
      return false;
    }
  }

  private flush(id: string): void {
    if (!this.timers.has(id)) return;
    this.cancelTimer(id);
    const { input, options } = this.data[id];
    // Svelte proxies cannot be structured-cloned into IndexedDB.
    void this.track(id, this.drafts.put(id, { input, options: { ...options } }));
  }

  update(id: string, data: ToolData): void {
    if (!this.ids.has(id)) return;
    const autosave = this.isAutosave(id);
    if (autosave || !this.ready) this.revise(id);
    this.data[id] = data;
    if (autosave) {
      this.statuses[id] = 'Saving…';
      this.timers.set(id, setTimeout(() => this.flush(id), SAVE_DELAY_MS));
      window.addEventListener('beforeunload', this.flushPending);
    }
  }

  setAutosave(id: string, enabled: boolean): void {
    if (this.registry.get(id)?.persistence !== 'local' || enabled === this.isAutosave(id)) return;
    this.autosaveDisabled = enabled
      ? this.autosaveDisabled.filter(entry => entry !== id) : [...this.autosaveDisabled, id];
    this.savePreferences();
    if (enabled) this.update(id, this.data[id]);
    else {
      this.revise(id);
      void this.track(id, this.drafts.remove(id));
    }
  }

  async resetTool(id: string): Promise<void> {
    const tool = this.registry.get(id);
    if (!tool) return;
    this.revise(id);
    this.resetEpoch[id] = (this.resetEpoch[id] ?? 0) + 1;
    this.data[id] = tool.initial();
    if (tool.persistence === 'local' && !await this.track(id, this.drafts.remove(id))) {
      throw new Error('Could not clear the saved draft.');
    }
  }

  async resetAll(): Promise<void> {
    for (const [id, tool] of this.registry) {
      this.revise(id);
      this.resetEpoch[id] = (this.resetEpoch[id] ?? 0) + 1;
      this.data[id] = tool.initial();
    }
    this.applyPreferences(defaultPreferences(this.ids));
    this.statuses = {};
    try {
      localStorage.removeItem(PREFERENCES_KEY);
      this.preferencesError = null;
    } catch (error) {
      this.preferencesError = failureMessage(error);
    }
    try {
      await this.drafts.clear();
    } catch (error) {
      this.preferencesError = failureMessage(error);
      throw new Error('Could not clear saved drafts.');
    }
    if (this.preferencesError) throw new Error('Could not clear saved preferences.');
  }
}
