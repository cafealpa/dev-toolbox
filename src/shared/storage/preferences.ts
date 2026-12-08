export const PREFERENCES_KEY = 'dev-toolbox:workspace:v1';
export const MIN_SIDEBAR_WIDTH = 180;
export const MAX_SIDEBAR_WIDTH = 460;

export type Theme = 'system' | 'light' | 'dark';

export interface Preferences {
  tabs: string[];
  active: string | null;
  favorites: string[];
  recent: string[];
  theme: Theme;
  sidebarWidth: number;
  sidebarVisibility: 'open' | 'closed';
  autosaveDisabled: string[];
}

export function defaultPreferences(ids: ReadonlySet<string>): Preferences {
  const first = ids.has('case-converter') ? 'case-converter' : [...ids][0];
  return {
    tabs: first ? [first] : [],
    active: first ?? null,
    favorites: [],
    recent: first ? [first] : [],
    theme: 'system',
    sidebarWidth: 252,
    sidebarVisibility: 'open',
    autosaveDisabled: [],
  };
}

export function clampWidth(width: number): number {
  return Math.max(MIN_SIDEBAR_WIDTH, Math.min(MAX_SIDEBAR_WIDTH, Math.round(width)));
}

export function restorePreferences(raw: string | null, ids: ReadonlySet<string>): Preferences {
  const defaults = defaultPreferences(ids);
  if (!raw) return defaults;

  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return defaults;
  }
  if (typeof input !== 'object' || !input || Array.isArray(input)) return defaults;

  const stored = input as Record<string, unknown>;
  function knownIds(list: unknown, fallback: string[] = []): string[] {
    return Array.isArray(list)
      ? [...new Set(list.filter((id): id is string => typeof id === 'string' && ids.has(id)))]
      : fallback;
  }
  const tabs = knownIds(stored.tabs, defaults.tabs);
  return {
    tabs,
    active: typeof stored.active === 'string' && tabs.includes(stored.active)
      ? stored.active : tabs[0] ?? null,
    favorites: knownIds(stored.favorites),
    recent: knownIds(stored.recent, defaults.recent),
    theme: stored.theme === 'light' || stored.theme === 'dark' ? stored.theme : 'system',
    sidebarWidth: typeof stored.sidebarWidth === 'number' && Number.isFinite(stored.sidebarWidth)
      ? clampWidth(stored.sidebarWidth) : defaults.sidebarWidth,
    // Older profiles persisted a collapsed flag even when the user had never touched the panel.
    sidebarVisibility: stored.sidebarVisibility === 'closed' ? 'closed' : defaults.sidebarVisibility,
    autosaveDisabled: knownIds(stored.autosaveDisabled),
  };
}
