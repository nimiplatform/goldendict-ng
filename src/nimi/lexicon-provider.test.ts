import { describe, expect, it, vi } from 'vitest';
import type { NimiAppIntegrationProvider } from '@nimiplatform/sdk/app';
import { createInitialWorkspaceState } from '@/core/seedData';
import {
  dispatchLexiconIntegrationOperation,
  executeLexiconListSaved,
  executeLexiconLookup,
  GOLDENDICT_INTEGRATION_ID,
  GOLDENDICT_INTEGRATION_OPERATIONS,
  LEXICON_LIST_SAVED_OP,
  LEXICON_LOOKUP_OP,
  serveLexiconIntegrationScope,
} from './lexicon-provider';

describe('GoldenDict-ng Cross-App Integration Provider (goldendict_ng.lexicon.v1)', () => {
  it('declares strict NimiIntegrationProviderOperation descriptors with retryPolicy none and supportsCancel false', () => {
    expect(GOLDENDICT_INTEGRATION_ID).toBe(
      'io.github.nimiplatform.goldendict_ng.lexicon.v1',
    );
    expect(GOLDENDICT_INTEGRATION_OPERATIONS).toHaveLength(2);
    expect(GOLDENDICT_INTEGRATION_OPERATIONS.map((o) => o.name)).toEqual([
      LEXICON_LOOKUP_OP,
      LEXICON_LIST_SAVED_OP,
    ]);
    for (const op of GOLDENDICT_INTEGRATION_OPERATIONS) {
      expect(op.retryPolicy).toBe('none');
      expect(op.supportsCancel).toBe(false);
      expect(op.effect).toBe('read');
      expect(() => JSON.parse(op.inputSchemaJson)).not.toThrow();
      expect(() => JSON.parse(op.outputSchemaJson)).not.toThrow();
    }
  });

  it('executes lexicon.lookup with lemmatization and lexicon.list_saved with filtering', () => {
    const state = createInitialWorkspaceState();

    const lookup = executeLexiconLookup(state, { query: 'matrices' });
    expect(lookup.totalMatches).toBeGreaterThanOrEqual(1);
    expect(lookup.matches[0]?.headword).toBe('matrix');
    expect(lookup.matches[0]?.matchedViaLemma).toBe('matrix');
    expect(lookup.matches[0]?.articles).toHaveLength(3);

    const savedAll = executeLexiconListSaved(state, {});
    expect(savedAll.totalSaved).toBe(3);
    expect(savedAll.items.map((i) => i.headword)).toContain('ephemeral');

    const savedFiltered = executeLexiconListSaved(state, { search: '推敲' });
    expect(savedFiltered.returnedSaved).toBe(1);
    expect(savedFiltered.items[0]?.headword).toBe('推敲');
  });

  it('registers, polls, completes calls, handles invalid operations, and unregisters on abort', async () => {
    const state = createInitialWorkspaceState();
    const controller = new AbortController();

    let pollCount = 0;
    const registerProvider = vi.fn().mockResolvedValue({
      targetRef: 'target-gd-1',
    });
    const unregisterProvider = vi.fn().mockResolvedValue(undefined);
    const completeProvider = vi.fn().mockResolvedValue(undefined);
    const pollProvider = vi.fn().mockImplementation(async () => {
      pollCount += 1;
      if (pollCount === 1) {
        return {
          calls: [
            {
              callId: 'call-1',
              targetRef: 'target-gd-1',
              operation: LEXICON_LOOKUP_OP,
              inputJson: JSON.stringify({ query: 'running' }),
            },
            {
              callId: 'call-2',
              targetRef: 'target-gd-1',
              operation: LEXICON_LIST_SAVED_OP,
              inputJson: JSON.stringify({ limit: 5 }),
            },
            {
              callId: 'call-3',
              targetRef: 'target-gd-1',
              operation: 'lexicon.unknown',
              inputJson: '{}',
            },
          ],
        };
      }
      controller.abort();
      return { calls: [] };
    });

    const provider = {
      registerProvider,
      unregisterProvider,
      pollProvider,
      completeProvider,
    } as unknown as NimiAppIntegrationProvider;

    await serveLexiconIntegrationScope(
      provider,
      { readState: () => state },
      controller.signal,
    );

    expect(registerProvider).toHaveBeenCalledTimes(1);
    expect(completeProvider).toHaveBeenCalledTimes(3);

    const call1 = completeProvider.mock.calls[0]?.[0] as {
      callId: string;
      resultJson: string;
      errorCode: string;
    };
    expect(call1.errorCode).toBe('');
    const parsedLookup = JSON.parse(call1.resultJson) as {
      matches: { headword: string }[];
    };
    expect(parsedLookup.matches[0]?.headword).toBe('run');

    const call2 = completeProvider.mock.calls[1]?.[0] as {
      resultJson: string;
      errorCode: string;
    };
    expect(call2.errorCode).toBe('');
    const parsedSaved = JSON.parse(call2.resultJson) as { totalSaved: number };
    expect(parsedSaved.totalSaved).toBe(3);

    const call3 = completeProvider.mock.calls[2]?.[0] as {
      errorCode: string;
    };
    expect(call3.errorCode).toBe('GOLDENDICT_UNSUPPORTED_OPERATION');
    expect(unregisterProvider).toHaveBeenCalledWith({ targetRef: 'target-gd-1' });
  });

  it('rejects empty query in lexicon.lookup', () => {
    const state = createInitialWorkspaceState();
    expect(() =>
      dispatchLexiconIntegrationOperation(
        { readState: () => state },
        LEXICON_LOOKUP_OP,
        JSON.stringify({ query: '   ' }),
      ),
    ).toThrow('GOLDENDICT_INVALID_INPUT');
  });
});
