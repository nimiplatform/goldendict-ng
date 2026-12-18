import {
  getNimiShell,
  requireNimiRuntime,
  waitForNimiShell,
  type NimiAppScope,
  type NimiRequireRuntimeResult,
  type NimiShellElement,
} from '@nimiplatform/app-shell';
import type {
  NimiAppIntegrationProvider,
  NimiIntegrationProviderOperation,
} from '@nimiplatform/sdk/app';
import {
  canonicalHeadwordKey,
  getEnabledDictionaryIdSet,
  searchDictionaries,
} from '@/core/dictionary';
import { loadWorkspaceState } from '@/core/storage';
import type { GoldenDictWorkspaceState, SearchMode } from '@/core/types';

export const GOLDENDICT_INTEGRATION_ID =
  'io.github.nimiplatform.goldendict_ng.lexicon.v1';
export const GOLDENDICT_INTEGRATION_DISPLAY_NAME =
  'GoldenDict-ng · Multi-Dictionary Lexicon & Vocabulary';
export const LEXICON_LOOKUP_OP = 'lexicon.lookup';
export const LEXICON_LIST_SAVED_OP = 'lexicon.list_saved';

export interface LexiconLookupInput {
  readonly query: string;
  readonly mode?: SearchMode;
  readonly dictionaryIds?: readonly string[];
  readonly limit?: number;
}

export interface LexiconLookupOutput {
  readonly query: string;
  readonly mode: SearchMode;
  readonly totalMatches: number;
  readonly matches: readonly {
    readonly headword: string;
    readonly phonetic: string | null;
    readonly partOfSpeech: string;
    readonly matchedViaLemma: string | null;
    readonly matchType: string;
    readonly dictionaryCount: number;
    readonly articles: readonly {
      readonly dictionaryId: string;
      readonly dictionaryName: string;
      readonly partOfSpeech: string;
      readonly definitionEn: string;
      readonly definitionZh: string | null;
      readonly synonyms: readonly string[];
      readonly etymologySummary: string | null;
    }[];
  }[];
}

export interface LexiconListSavedInput {
  readonly search?: string;
  readonly limit?: number;
}

export interface LexiconListSavedOutput {
  readonly totalSaved: number;
  readonly returnedSaved: number;
  readonly items: readonly {
    readonly headword: string;
    readonly phonetic: string | null;
    readonly partOfSpeech: string | null;
    readonly definitionEn: string | null;
    readonly definitionZh: string | null;
    readonly note: string;
    readonly tags: readonly string[];
    readonly savedAt: string;
  }[];
}

const LEXICON_LOOKUP_INPUT_SCHEMA = JSON.stringify({
  type: 'object',
  additionalProperties: false,
  properties: {
    query: { type: 'string', minLength: 1, maxLength: 160 },
    mode: { type: 'string', enum: ['prefix', 'substring', 'fulltext'] },
    dictionaryIds: {
      type: 'array',
      items: { type: 'string', maxLength: 80 },
      maxItems: 20,
    },
    limit: { type: 'integer', minimum: 1, maximum: 50 },
  },
  required: ['query'],
});

const LEXICON_LOOKUP_OUTPUT_SCHEMA = JSON.stringify({
  type: 'object',
  additionalProperties: false,
  properties: {
    query: { type: 'string' },
    mode: { type: 'string' },
    totalMatches: { type: 'integer' },
    matches: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          headword: { type: 'string' },
          phonetic: { type: ['string', 'null'] },
          partOfSpeech: { type: 'string' },
          matchedViaLemma: { type: ['string', 'null'] },
          matchType: { type: 'string' },
          dictionaryCount: { type: 'integer' },
          articles: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                dictionaryId: { type: 'string' },
                dictionaryName: { type: 'string' },
                partOfSpeech: { type: 'string' },
                definitionEn: { type: 'string' },
                definitionZh: { type: ['string', 'null'] },
                synonyms: { type: 'array', items: { type: 'string' } },
                etymologySummary: { type: ['string', 'null'] },
              },
              required: [
                'dictionaryId',
                'dictionaryName',
                'partOfSpeech',
                'definitionEn',
                'definitionZh',
                'synonyms',
                'etymologySummary',
              ],
            },
          },
        },
        required: [
          'headword',
          'phonetic',
          'partOfSpeech',
          'matchedViaLemma',
          'matchType',
          'dictionaryCount',
          'articles',
        ],
      },
    },
  },
  required: ['query', 'mode', 'totalMatches', 'matches'],
});

const LEXICON_LIST_SAVED_INPUT_SCHEMA = JSON.stringify({
  type: 'object',
  additionalProperties: false,
  properties: {
    search: { type: 'string', maxLength: 128 },
    limit: { type: 'integer', minimum: 1, maximum: 200 },
  },
});

const LEXICON_LIST_SAVED_OUTPUT_SCHEMA = JSON.stringify({
  type: 'object',
  additionalProperties: false,
  properties: {
    totalSaved: { type: 'integer' },
    returnedSaved: { type: 'integer' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          headword: { type: 'string' },
          phonetic: { type: ['string', 'null'] },
          partOfSpeech: { type: ['string', 'null'] },
          definitionEn: { type: ['string', 'null'] },
          definitionZh: { type: ['string', 'null'] },
          note: { type: 'string' },
          tags: { type: 'array', items: { type: 'string' } },
          savedAt: { type: 'string' },
        },
        required: [
          'headword',
          'phonetic',
          'partOfSpeech',
          'definitionEn',
          'definitionZh',
          'note',
          'tags',
          'savedAt',
        ],
      },
    },
  },
  required: ['totalSaved', 'returnedSaved', 'items'],
});

export const GOLDENDICT_INTEGRATION_OPERATIONS: readonly NimiIntegrationProviderOperation[] =
  Object.freeze([
    {
      name: LEXICON_LOOKUP_OP,
      displayName: 'Look up words across local GoldenDict-ng dictionaries',
      description:
        'Perform multi-dictionary prefix, substring, full-text, or lemmatized lookup and return aggregated bilingual definitions, phonetics, synonyms, and etymology summaries.',
      inputSchemaJson: LEXICON_LOOKUP_INPUT_SCHEMA,
      outputSchemaJson: LEXICON_LOOKUP_OUTPUT_SCHEMA,
      effect: 'read',
      supportsCancel: false,
      retryPolicy: 'none',
    },
    {
      name: LEXICON_LIST_SAVED_OP,
      displayName: 'List saved Vocabulary Notebook headwords',
      description:
        'Return bookmarked words from the user’s local GoldenDict-ng Vocabulary Notebook with phonetics, primary definitions, personal notes, and tags.',
      inputSchemaJson: LEXICON_LIST_SAVED_INPUT_SCHEMA,
      outputSchemaJson: LEXICON_LIST_SAVED_OUTPUT_SCHEMA,
      effect: 'read',
      supportsCancel: false,
      retryPolicy: 'none',
    },
  ]);

export interface GoldenDictStoreAdapter {
  readonly readState: () => GoldenDictWorkspaceState;
}

export function executeLexiconLookup(
  state: GoldenDictWorkspaceState,
  input: LexiconLookupInput,
): LexiconLookupOutput {
  const query = typeof input.query === 'string' ? input.query.trim() : '';
  if (!query) {
    throw new Error('GOLDENDICT_INVALID_INPUT');
  }

  const mode: SearchMode =
    input.mode === 'prefix' || input.mode === 'substring' || input.mode === 'fulltext'
      ? input.mode
      : 'prefix';

  const limit =
    typeof input.limit === 'number' && Number.isFinite(input.limit) && input.limit > 0
      ? Math.min(50, Math.floor(input.limit))
      : 10;

  const enabledIds =
    Array.isArray(input.dictionaryIds) && input.dictionaryIds.length > 0
      ? new Set(input.dictionaryIds.filter((id): id is string => typeof id === 'string'))
      : getEnabledDictionaryIdSet(state.dictionaries);

  const dictById = new Map(state.dictionaries.map((d) => [d.id, d]));
  const hits = searchDictionaries(state.entries, state.dictionaries, query, {
    mode,
    enabledDictionaryIds: enabledIds,
    limit,
  });

  return {
    query,
    mode,
    totalMatches: hits.length,
    matches: hits.map((hit) => ({
      headword: hit.headword,
      phonetic: hit.phonetic ?? null,
      partOfSpeech: hit.primaryPos,
      matchedViaLemma: hit.matchedViaLemma ?? null,
      matchType: hit.matchType,
      dictionaryCount: hit.dictionaryIds.length,
      articles: hit.entries.map((entry) => ({
        dictionaryId: entry.dictionaryId,
        dictionaryName: dictById.get(entry.dictionaryId)?.name ?? entry.dictionaryId,
        partOfSpeech: entry.partOfSpeech,
        definitionEn: entry.senses[0]?.definitionEn ?? '',
        definitionZh: entry.senses[0]?.definitionZh ?? null,
        synonyms: entry.synonyms,
        etymologySummary: entry.etymology?.summary ?? null,
      })),
    })),
  };
}

export function executeLexiconListSaved(
  state: GoldenDictWorkspaceState,
  input: LexiconListSavedInput = {},
): LexiconListSavedOutput {
  const needle = typeof input.search === 'string' ? input.search.trim().toLowerCase() : '';
  const limit =
    typeof input.limit === 'number' && Number.isFinite(input.limit) && input.limit > 0
      ? Math.min(200, Math.floor(input.limit))
      : 100;

  const matched = state.notebook.filter((item) => {
    if (!needle) return true;
    const hay = `${item.headword} ${item.note} ${item.tags.join(' ')}`.toLowerCase();
    return hay.includes(needle);
  });

  const sliced = matched.slice(0, limit);

  return {
    totalSaved: matched.length,
    returnedSaved: sliced.length,
    items: sliced.map((item) => {
      const entries = state.entries.filter(
        (e) => canonicalHeadwordKey(e.headword) === item.canonicalKey,
      );
      const primary = entries[0];
      const bilingual = entries.find((e) => e.senses[0]?.definitionZh);
      return {
        headword: item.headword,
        phonetic: entries.find((e) => e.phonetic)?.phonetic ?? null,
        partOfSpeech: primary?.partOfSpeech ?? null,
        definitionEn: primary?.senses[0]?.definitionEn ?? null,
        definitionZh:
          primary?.senses[0]?.definitionZh ??
          bilingual?.senses[0]?.definitionZh ??
          null,
        note: item.note,
        tags: item.tags,
        savedAt: item.savedAt,
      };
    }),
  };
}

export function dispatchLexiconIntegrationOperation(
  store: GoldenDictStoreAdapter,
  operation: string,
  inputJson: string,
): unknown {
  let parsed: unknown = {};
  if (inputJson && inputJson.trim()) {
    try {
      parsed = JSON.parse(inputJson);
    } catch {
      throw new Error('GOLDENDICT_INVALID_INPUT');
    }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('GOLDENDICT_INVALID_INPUT');
  }
  const obj = parsed as Record<string, unknown>;

  if (operation === LEXICON_LOOKUP_OP) {
    if (typeof obj.query !== 'string' || !obj.query.trim()) {
      throw new Error('GOLDENDICT_INVALID_INPUT');
    }
    return executeLexiconLookup(store.readState(), {
      query: obj.query,
      mode:
        obj.mode === 'prefix' || obj.mode === 'substring' || obj.mode === 'fulltext'
          ? obj.mode
          : undefined,
      dictionaryIds: Array.isArray(obj.dictionaryIds)
        ? (obj.dictionaryIds as string[])
        : undefined,
      limit: typeof obj.limit === 'number' ? obj.limit : undefined,
    });
  }

  if (operation === LEXICON_LIST_SAVED_OP) {
    return executeLexiconListSaved(store.readState(), {
      search: typeof obj.search === 'string' ? obj.search : undefined,
      limit: typeof obj.limit === 'number' ? obj.limit : undefined,
    });
  }

  throw new Error('GOLDENDICT_UNSUPPORTED_OPERATION');
}

/**
 * Resolves the integration provider directly from `scope.client.integration`
 * without importing runtime code from `@nimiplatform/sdk`.
 */
export function resolveLexiconIntegrationProvider(
  scope: NimiAppScope,
): NimiAppIntegrationProvider | null {
  const candidate = (
    scope.client as { integration?: Partial<NimiAppIntegrationProvider> }
  ).integration;
  if (
    candidate &&
    typeof candidate.registerProvider === 'function' &&
    typeof candidate.unregisterProvider === 'function' &&
    typeof candidate.pollProvider === 'function' &&
    typeof candidate.completeProvider === 'function'
  ) {
    return candidate as NimiAppIntegrationProvider;
  }
  return null;
}

/**
 * On-demand runtime check helper for cross-app integration, intentionally omitting `action`
 * (since `NimiRequireRuntimeAction` does not include an integration action).
 */
export async function requireLexiconIntegrationRuntime(options: {
  readonly silent?: boolean;
  readonly signal?: AbortSignal;
} = {}): Promise<NimiRequireRuntimeResult> {
  return requireNimiRuntime({
    feature: 'GoldenDict-ng Lexicon Integration',
    ...(options.silent !== undefined ? { silent: options.silent } : {}),
    ...(options.signal ? { signal: options.signal } : {}),
  });
}

export async function serveLexiconIntegrationScope(
  provider: NimiAppIntegrationProvider,
  store: GoldenDictStoreAdapter,
  signal: AbortSignal,
): Promise<void> {
  const target = await provider.registerProvider({
    integrationId: GOLDENDICT_INTEGRATION_ID,
    displayName: GOLDENDICT_INTEGRATION_DISPLAY_NAME,
    skill:
      'Look up words with morphological lemmatization across local GoldenDict-ng multi-dictionary sources and list saved Vocabulary Notebook entries.',
    operations: [...GOLDENDICT_INTEGRATION_OPERATIONS],
  });

  try {
    while (!signal.aborted) {
      let batch;
      try {
        batch = await provider.pollProvider({ waitMs: 25_000 });
      } catch {
        if (signal.aborted) break;
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }

      for (const call of batch.calls) {
        if (signal.aborted) return;
        let resultJson = '';
        let errorCode = '';
        try {
          if (call.targetRef !== target.targetRef) {
            throw new Error('GOLDENDICT_TARGET_MISMATCH');
          }
          const payload = dispatchLexiconIntegrationOperation(
            store,
            call.operation,
            call.inputJson,
          );
          resultJson = JSON.stringify(payload);
        } catch (cause) {
          resultJson = '';
          errorCode =
            cause instanceof Error && /^GOLDENDICT_[A-Z_]+$/u.test(cause.message)
              ? cause.message
              : 'GOLDENDICT_OPERATION_FAILED';
        }

        if (!signal.aborted) {
          await provider
            .completeProvider({
              callId: call.callId,
              resultJson,
              errorCode,
            })
            .catch(() => undefined);
        }
      }
    }
  } finally {
    await provider
      .unregisterProvider({ targetRef: target.targetRef })
      .catch(() => undefined);
  }
}

/**
 * Passively attaches to `<nimi-shell>` and registers `io.github.nimiplatform.goldendict_ng.lexicon.v1`
 * whenever a connected Runtime scope provides `scope.client.integration`.
 */
export function attachLexiconIntegrationProvider(
  options: {
    readonly shell?: NimiShellElement | null;
    readonly store?: GoldenDictStoreAdapter;
  } = {},
): () => void {
  const store: GoldenDictStoreAdapter = options.store ?? {
    readState: () => loadWorkspaceState(),
  };

  let disposed = false;
  let activeController: AbortController | null = null;
  let activeScopeRef: NimiAppScope | null = null;
  let boundShell: NimiShellElement | null = null;

  const stopCurrent = (): void => {
    activeController?.abort();
    activeController = null;
    activeScopeRef = null;
  };

  const startForScope = (scope: NimiAppScope | null | undefined): void => {
    if (disposed) return;
    if (!scope || scope.signal.aborted) {
      stopCurrent();
      return;
    }
    if (activeScopeRef === scope) return;
    stopCurrent();

    const provider = resolveLexiconIntegrationProvider(scope);
    if (!provider) return;

    const controller = new AbortController();
    activeController = controller;
    activeScopeRef = scope;

    const onScopeAbort = () => controller.abort();
    scope.signal.addEventListener('abort', onScopeAbort, { once: true });

    void serveLexiconIntegrationScope(provider, store, controller.signal)
      .catch(() => {
        // Provider unavailable or integration.provide not active on this session.
      })
      .finally(() => {
        scope.signal.removeEventListener('abort', onScopeAbort);
        if (activeController === controller) {
          activeController = null;
          activeScopeRef = null;
        }
      });
  };

  const onScopeChange = (event: Event): void => {
    const detail = (event as CustomEvent<{ scope?: NimiAppScope | null }>).detail;
    startForScope(detail?.scope ?? null);
  };

  const onDisconnected = (): void => {
    stopCurrent();
  };

  const onRevoked = (): void => {
    stopCurrent();
  };

  const bind = (shell: NimiShellElement): void => {
    if (disposed || boundShell === shell) return;
    boundShell = shell;
    shell.addEventListener('nimi:scope-change', onScopeChange);
    shell.addEventListener('nimi:disconnected', onDisconnected);
    shell.addEventListener('nimi:revoked', onRevoked);
    startForScope(shell.scope);
  };

  const immediate = options.shell ?? getNimiShell();
  if (immediate) {
    bind(immediate);
  } else if (typeof document !== 'undefined') {
    void waitForNimiShell({ timeoutMs: 15_000 })
      .then((shell) => bind(shell))
      .catch(() => undefined);
  }

  return () => {
    disposed = true;
    stopCurrent();
    if (boundShell) {
      boundShell.removeEventListener('nimi:scope-change', onScopeChange);
      boundShell.removeEventListener('nimi:disconnected', onDisconnected);
      boundShell.removeEventListener('nimi:revoked', onRevoked);
      boundShell = null;
    }
  };
}
