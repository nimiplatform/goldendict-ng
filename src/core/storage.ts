import { canonicalHeadwordKey } from './dictionary';
import { AI_DICTIONARY_SOURCE, createInitialWorkspaceState } from './seedData';
import type {
  DictionaryEntry,
  DictionarySource,
  GoldenDictWorkspaceState,
  NotebookItem,
  ThemePreference,
  UiLocale,
} from './types';

export const GOLDENDICT_STORAGE_KEY = 'goldendict_ng_nimi_workspace_v1';

export function loadWorkspaceState(): GoldenDictWorkspaceState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialWorkspaceState();
  }

  try {
    const raw = window.localStorage.getItem(GOLDENDICT_STORAGE_KEY);
    if (!raw) return createInitialWorkspaceState();

    const parsed = JSON.parse(raw) as Partial<GoldenDictWorkspaceState> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.dictionaries) ||
      !Array.isArray(parsed.entries) ||
      parsed.dictionaries.length === 0
    ) {
      return createInitialWorkspaceState();
    }

    return {
      schemaVersion: 1,
      dictionaries: parsed.dictionaries as DictionarySource[],
      entries: parsed.entries as DictionaryEntry[],
      notebook: Array.isArray(parsed.notebook) ? (parsed.notebook as NotebookItem[]) : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      uiLocale: parsed.uiLocale === 'zh' ? 'zh' : 'en',
      theme:
        parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'auto'
          ? parsed.theme
          : 'auto',
    };
  } catch {
    return createInitialWorkspaceState();
  }
}

export function saveWorkspaceState(state: GoldenDictWorkspaceState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(GOLDENDICT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly in restricted environments.
  }
}

export function toggleDictionaryEnabled(
  state: GoldenDictWorkspaceState,
  dictionaryId: string,
): GoldenDictWorkspaceState {
  return {
    ...state,
    dictionaries: state.dictionaries.map((d) =>
      d.id === dictionaryId ? { ...d, enabled: !d.enabled } : d,
    ),
  };
}

export function enableAllDictionaries(
  state: GoldenDictWorkspaceState,
): GoldenDictWorkspaceState {
  return {
    ...state,
    dictionaries: state.dictionaries.map((d) => ({ ...d, enabled: true })),
  };
}

export function recordLookupHistory(
  state: GoldenDictWorkspaceState,
  headword: string,
  query: string,
  nowIso: string = new Date().toISOString(),
): GoldenDictWorkspaceState {
  const key = canonicalHeadwordKey(headword);
  const deduped = state.history.filter(
    (h) => canonicalHeadwordKey(h.headword) !== key,
  );
  return {
    ...state,
    history: [
      { headword, query: query.trim() || headword, lookedUpAt: nowIso },
      ...deduped,
    ].slice(0, 60),
  };
}

export function toggleNotebookWord(
  state: GoldenDictWorkspaceState,
  headword: string,
  defaultTags: readonly string[] = [],
  nowIso: string = new Date().toISOString(),
): GoldenDictWorkspaceState {
  const key = canonicalHeadwordKey(headword);
  const exists = state.notebook.some((n) => n.canonicalKey === key);
  if (exists) {
    return {
      ...state,
      notebook: state.notebook.filter((n) => n.canonicalKey !== key),
    };
  }
  return {
    ...state,
    notebook: [
      {
        headword,
        canonicalKey: key,
        note: '',
        tags: Array.from(new Set(defaultTags)).slice(0, 6),
        savedAt: nowIso,
      },
      ...state.notebook,
    ],
  };
}

export function updateNotebookNote(
  state: GoldenDictWorkspaceState,
  headword: string,
  note: string,
): GoldenDictWorkspaceState {
  const key = canonicalHeadwordKey(headword);
  return {
    ...state,
    notebook: state.notebook.map((n) =>
      n.canonicalKey === key ? { ...n, note } : n,
    ),
  };
}

/**
 * Inserts a new dictionary entry (e.g. from AI Lexicon Tutor) into local storage,
 * ensuring the target dictionary source exists & is enabled, and bookmarks the headword
 * into the Personal Vocabulary Notebook.
 */
export function saveAiEntryToWorkspace(
  state: GoldenDictWorkspaceState,
  entry: DictionaryEntry,
  note?: string,
  nowIso: string = new Date().toISOString(),
): GoldenDictWorkspaceState {
  const hasAiDict = state.dictionaries.some((d) => d.id === entry.dictionaryId);
  const nextDictionaries: DictionarySource[] = hasAiDict
    ? state.dictionaries.map((d) =>
        d.id === entry.dictionaryId ? { ...d, enabled: true } : d,
      )
    : [
        ...state.dictionaries,
        {
          ...AI_DICTIONARY_SOURCE,
          id: entry.dictionaryId,
          order: state.dictionaries.length + 1,
          enabled: true,
        },
      ];

  const key = canonicalHeadwordKey(entry.headword);
  const existingNotebook = state.notebook.find((n) => n.canonicalKey === key);
  const nextNotebook: NotebookItem[] = existingNotebook
    ? state.notebook.map((n) =>
        n.canonicalKey === key
          ? {
              ...n,
              note: note?.trim() ? note.trim() : n.note,
              tags: Array.from(new Set([...n.tags, 'ai-lexicon'])),
            }
          : n,
      )
    : [
        {
          headword: entry.headword,
          canonicalKey: key,
          note: note?.trim() ?? '',
          tags: Array.from(new Set([...entry.tags.slice(0, 4), 'ai-lexicon'])),
          savedAt: nowIso,
        },
        ...state.notebook,
      ];

  return recordLookupHistory(
    {
      ...state,
      dictionaries: nextDictionaries,
      entries: [entry, ...state.entries],
      notebook: nextNotebook,
    },
    entry.headword,
    entry.headword,
    nowIso,
  );
}

/**
 * Merges a custom imported dictionary source and its entries idempotently by
 * (dictionaryId + canonicalHeadwordKey).
 */
export function mergeImportedDictionary(
  state: GoldenDictWorkspaceState,
  source: DictionarySource,
  importedEntries: readonly DictionaryEntry[],
): GoldenDictWorkspaceState {
  const existingDict = state.dictionaries.find(
    (d) =>
      d.id === source.id ||
      d.name.toLowerCase() === source.name.toLowerCase(),
  );
  const targetDictId = existingDict?.id ?? source.id;
  const nextDictionaries = existingDict
    ? state.dictionaries.map((d) =>
        d.id === targetDictId ? { ...d, enabled: true } : d,
      )
    : [...state.dictionaries, { ...source, order: state.dictionaries.length + 1 }];

  const normalizedImported = importedEntries.map((e) => ({
    ...e,
    dictionaryId: targetDictId,
  }));

  const importedKeys = new Set(
    normalizedImported.map((e) => `${targetDictId}::${canonicalHeadwordKey(e.headword)}`),
  );

  const retainedExisting = state.entries.filter(
    (e) => !importedKeys.has(`${e.dictionaryId}::${canonicalHeadwordKey(e.headword)}`),
  );

  return {
    ...state,
    dictionaries: nextDictionaries,
    entries: [...normalizedImported, ...retainedExisting],
  };
}

export function setWorkspaceLocale(
  state: GoldenDictWorkspaceState,
  uiLocale: UiLocale,
): GoldenDictWorkspaceState {
  return { ...state, uiLocale };
}

export function setWorkspaceTheme(
  state: GoldenDictWorkspaceState,
  theme: ThemePreference,
): GoldenDictWorkspaceState {
  return { ...state, theme };
}
