import type { QuestId, QuestProgress, StoredAppState, ThemeMode } from '../types.ts';

// The itch.io build sets its own key, because itch.io games can share one browser origin.
export const STORAGE_KEY: string =
  import.meta.env.VITE_STORAGE_KEY ?? 'code-logic-quest:v1';

const EMPTY_QUEST_PROGRESS = (): QuestProgress => ({
  completedScenarioIds: [],
  starsByScenario: {},
  badgeEarned: false,
});

export function createDefaultState(): StoredAppState {
  return {
    version: 1,
    theme: 'light',
    quests: {
      'logic-explorers': EMPTY_QUEST_PROGRESS(),
      'code-breakers': EMPTY_QUEST_PROGRESS(),
      'digital-citizenship-junior': EMPTY_QUEST_PROGRESS(),
      'digital-citizenship-senior': EMPTY_QUEST_PROGRESS(),
    },
  };
}

let memoryState: StoredAppState = createDefaultState();

function isValidTheme(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

function sanitiseQuestProgress(raw: unknown): QuestProgress {
  if (!raw || typeof raw !== 'object') {
    return EMPTY_QUEST_PROGRESS();
  }
  const obj = raw as Record<string, unknown>;
  const completedScenarioIds = Array.isArray(obj.completedScenarioIds)
    ? obj.completedScenarioIds.filter((id): id is string => typeof id === 'string')
    : [];

  const starsByScenario: Record<string, number> = {};
  if (obj.starsByScenario && typeof obj.starsByScenario === 'object') {
    for (const [k, v] of Object.entries(obj.starsByScenario as Record<string, unknown>)) {
      if (typeof v === 'number' && v >= 1 && v <= 3) {
        starsByScenario[k] = Math.round(v);
      }
    }
  }

  return {
    completedScenarioIds: Array.from(new Set(completedScenarioIds)),
    starsByScenario,
    badgeEarned: Boolean(obj.badgeEarned),
  };
}

function sanitiseState(raw: unknown): StoredAppState {
  const fallback = createDefaultState();
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }
  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1) {
    return fallback;
  }
  const questsRaw = (obj.quests && typeof obj.quests === 'object' ? obj.quests : {}) as Record<
    string,
    unknown
  >;

  return {
    version: 1,
    theme: isValidTheme(obj.theme) ? obj.theme : 'light',
    quests: {
      'logic-explorers': sanitiseQuestProgress(questsRaw['logic-explorers']),
      'code-breakers': sanitiseQuestProgress(questsRaw['code-breakers']),
      'digital-citizenship-junior': sanitiseQuestProgress(questsRaw['digital-citizenship-junior']),
      'digital-citizenship-senior': sanitiseQuestProgress(questsRaw['digital-citizenship-senior']),
    },
  };
}

export function readStoredState(): StoredAppState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return memoryState;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return memoryState;
    }
    const parsed = JSON.parse(raw) as unknown;
    const clean = sanitiseState(parsed);
    memoryState = clean;
    return clean;
  } catch {
    return memoryState;
  }
}

export function writeStoredState(updater: (current: StoredAppState) => StoredAppState): StoredAppState {
  const current = readStoredState();
  const next = updater(current);
  memoryState = next;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Storage blocked or quota exceeded inside iframe; continue using in-memory state.
  }
  return next;
}

export function clearQuestProgressInStorage(): StoredAppState {
  return writeStoredState((current) => ({
    ...createDefaultState(),
    theme: current.theme,
  }));
}

export function getQuestIds(): QuestId[] {
  return [
    'logic-explorers',
    'code-breakers',
    'digital-citizenship-junior',
    'digital-citizenship-senior',
  ];
}
