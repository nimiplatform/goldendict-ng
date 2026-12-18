import { describe, expect, it } from 'vitest';
import {
  lemmatizeWord,
  resolveWordClickTarget,
  searchDictionaries,
  tokenizeDefinitionForLinks,
} from './dictionary';
import { BUILTIN_DICTIONARIES, SEED_ENTRIES } from './seedData';

describe('Multi-Dictionary Aggregated Lookup & Morphological Lemmatization', () => {
  it('preloads exactly 36 rich curated multilingual entries across 5 dictionaries', () => {
    expect(BUILTIN_DICTIONARIES).toHaveLength(5);
    expect(SEED_ENTRIES).toHaveLength(36);

    const dictIds = new Set(SEED_ENTRIES.map((e) => e.dictionaryId));
    expect(dictIds.size).toBe(5);
  });

  it('lemmatizes English inflections and irregular plurals accurately while passing through base forms & CJK', () => {
    const known = new Set(['run', 'matrix', 'ephemeral', 'pragmatic', 'latency', 'algorithm', '推敲', '侘寂']);

    const running = lemmatizeWord('running', known);
    expect(running.lemma).toBe('run');
    expect(running.wasLemmatized).toBe(true);

    const matrices = lemmatizeWord('matrices', known);
    expect(matrices.lemma).toBe('matrix');
    expect(matrices.wasLemmatized).toBe(true);

    const ephemeral = lemmatizeWord('ephemeral', known);
    expect(ephemeral.lemma).toBe('ephemeral');
    expect(ephemeral.wasLemmatized).toBe(false);

    const pragmatically = lemmatizeWord('pragmatically', known);
    expect(pragmatically.lemma).toBe('pragmatic');
    expect(pragmatically.wasLemmatized).toBe(true);

    const latencies = lemmatizeWord('latencies', known);
    expect(latencies.lemma).toBe('latency');
    expect(latencies.wasLemmatized).toBe(true);

    const cjk = lemmatizeWord('推敲', known);
    expect(cjk.lemma).toBe('推敲');
    expect(cjk.wasLemmatized).toBe(false);
  });

  it('aggregates multiple dictionaries for lemmatized queries and respects source toggles', () => {
    const runHits = searchDictionaries(SEED_ENTRIES, BUILTIN_DICTIONARIES, 'running', {
      mode: 'prefix',
    });
    expect(runHits[0]?.headword).toBe('run');
    expect(runHits[0]?.matchedViaLemma).toBe('run');
    expect(runHits[0]?.entries).toHaveLength(3);
    expect(runHits[0]?.dictionaryIds).toEqual([
      'dict-oxford',
      'dict-bilingual',
      'dict-idioms',
    ]);

    const matrixHits = searchDictionaries(SEED_ENTRIES, BUILTIN_DICTIONARIES, 'matrices', {
      mode: 'prefix',
    });
    expect(matrixHits[0]?.headword).toBe('matrix');
    expect(matrixHits[0]?.matchedViaLemma).toBe('matrix');
    expect(matrixHits[0]?.entries).toHaveLength(3);

    // Disable Etymology & Roots dictionary and confirm ephemeral drops from 3 to 2 articles
    const withoutEtymology = BUILTIN_DICTIONARIES.map((d) =>
      d.id === 'dict-etymology' ? { ...d, enabled: false } : d,
    );
    const ephHits = searchDictionaries(SEED_ENTRIES, withoutEtymology, 'ephemeral');
    expect(ephHits).toHaveLength(1);
    expect(ephHits[0]?.entries).toHaveLength(2);
    expect(ephHits[0]?.dictionaryIds).not.toContain('dict-etymology');
  });

  it('supports substring, full-text, and multilingual CJK / romaji alias lookup', () => {
    const subHits = searchDictionaries(SEED_ENTRIES, BUILTIN_DICTIONARIES, 'dipit', {
      mode: 'substring',
    });
    expect(subHits[0]?.headword).toBe('serendipity');

    const fullHits = searchDictionaries(SEED_ENTRIES, BUILTIN_DICTIONARIES, 'Archimedes', {
      mode: 'fulltext',
    });
    expect(fullHits[0]?.headword).toBe('heuristic');

    const jpAliasHits = searchDictionaries(SEED_ENTRIES, BUILTIN_DICTIONARIES, 'wabi-sabi', {
      mode: 'prefix',
    });
    expect(jpAliasHits[0]?.headword).toBe('侘寂');

    const zhHits = searchDictionaries(SEED_ENTRIES, BUILTIN_DICTIONARIES, '推敲', {
      mode: 'prefix',
    });
    expect(zhHits[0]?.headword).toBe('推敲');
    expect(zhHits[0]?.entries).toHaveLength(2);
  });

  it('resolves clickable cross-references inside definitions via exact and lemmatized matching', () => {
    expect(resolveWordClickTarget('transient', SEED_ENTRIES)).toBe('transient');
    expect(resolveWordClickTarget('matrices.', SEED_ENTRIES)).toBe('matrix');
    expect(resolveWordClickTarget('running,', SEED_ENTRIES)).toBe('run');

    const tokens = tokenizeDefinitionForLinks(
      'Lasting for a short time; transient rather than perennial.',
      SEED_ENTRIES,
      'ephemeral',
    );
    const linkedWords = tokens
      .filter((t) => t.targetHeadword !== null)
      .map((t) => t.targetHeadword);
    expect(linkedWords).toContain('transient');
    expect(linkedWords).toContain('perennial');
  });
});
