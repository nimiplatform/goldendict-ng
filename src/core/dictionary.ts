import type {
  AggregatedLookupHit,
  DictionaryEntry,
  DictionarySource,
  LemmatizationResult,
  SearchMode,
} from './types';

/**
 * Irregular English morphology lookup table (verbs, Latin/Greek plurals, adjectives, derivations).
 */
const IRREGULAR_LEMMAS: Readonly<Record<string, string>> = Object.freeze({
  // Irregular verbs
  running: 'run',
  ran: 'run',
  runs: 'run',
  went: 'go',
  gone: 'go',
  going: 'go',
  goes: 'go',
  wrote: 'write',
  written: 'write',
  writing: 'write',
  took: 'take',
  taken: 'take',
  taking: 'take',
  gave: 'give',
  given: 'give',
  giving: 'give',
  saw: 'see',
  seen: 'see',
  seeing: 'see',
  spoke: 'speak',
  spoken: 'speak',
  speaking: 'speak',
  broke: 'break',
  broken: 'break',
  breaking: 'break',
  chose: 'choose',
  chosen: 'choose',
  drove: 'drive',
  driven: 'drive',
  fell: 'fall',
  fallen: 'fall',
  knew: 'know',
  known: 'know',
  began: 'begin',
  begun: 'begin',
  beginning: 'begin',
  built: 'build',
  bought: 'buy',
  caught: 'catch',
  taught: 'teach',
  thought: 'think',
  brought: 'bring',
  fought: 'fight',
  sought: 'seek',
  found: 'find',
  held: 'hold',
  kept: 'keep',
  left: 'leave',
  lost: 'lose',
  made: 'make',
  meant: 'mean',
  met: 'meet',
  paid: 'pay',
  said: 'say',
  sent: 'send',
  sat: 'sit',
  slept: 'sleep',
  spent: 'spend',
  stood: 'stand',
  told: 'tell',
  understood: 'understand',
  won: 'win',
  was: 'be',
  were: 'be',
  been: 'be',
  being: 'be',
  am: 'be',
  is: 'be',
  are: 'be',
  had: 'have',
  has: 'have',
  having: 'have',
  did: 'do',
  done: 'do',
  doing: 'do',
  does: 'do',

  // Latin / Greek / irregular plurals & morphological pairs
  matrices: 'matrix',
  matrixes: 'matrix',
  indices: 'index',
  indexes: 'index',
  vertices: 'vertex',
  appendices: 'appendix',
  codices: 'codex',
  analyses: 'analysis',
  crises: 'crisis',
  theses: 'thesis',
  hypotheses: 'hypothesis',
  syntheses: 'synthesis',
  axes: 'axis',
  bases: 'basis',
  diagnoses: 'diagnosis',
  phenomena: 'phenomenon',
  criteria: 'criterion',
  data: 'datum',
  strata: 'stratum',
  media: 'medium',
  curricula: 'curriculum',
  memoranda: 'memorandum',
  foci: 'focus',
  radii: 'radius',
  stimuli: 'stimulus',
  alumni: 'alumnus',
  syllabi: 'syllabus',
  formulae: 'formula',
  antennae: 'antenna',
  children: 'child',
  mice: 'mouse',
  geese: 'goose',
  teeth: 'tooth',
  feet: 'foot',
  men: 'man',
  women: 'woman',
  people: 'person',
  leaves: 'leaf',
  knives: 'knife',
  lives: 'life',
  wolves: 'wolf',
  halves: 'half',

  // Common academic derivations
  ephemera: 'ephemeral',
  ephemerality: 'ephemeral',
  ephemerally: 'ephemeral',
  serendipitous: 'serendipity',
  serendipitously: 'serendipity',
  algorithmic: 'algorithm',
  algorithmically: 'algorithm',
  pragmatically: 'pragmatic',
  pragmatism: 'pragmatic',
  heuristically: 'heuristic',
  paradigmatic: 'paradigm',
  idempotency: 'idempotent',
  idempotence: 'idempotent',
  entropic: 'entropy',
  latencies: 'latency',
  transience: 'transient',
  transiently: 'transient',
  perennially: 'perennial',

  // Irregular comparatives
  better: 'good',
  best: 'good',
  worse: 'bad',
  worst: 'bad',
  further: 'far',
  furthest: 'far',
});

const CJK_REGEX = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/u;

export function canonicalHeadwordKey(headword: string): string {
  const trimmed = headword.trim().replace(/\s+/gu, ' ');
  return CJK_REGEX.test(trimmed) ? trimmed : trimmed.toLowerCase();
}

function isConsonant(ch: string): boolean {
  return /^[bcdfghjklmnpqrstvwxyz]$/u.test(ch);
}

/**
 * Generates ordered morphological lemma candidates for a query term.
 * When `knownKeys` is provided, picks the first candidate present in the dictionary index.
 */
export function lemmatizeWord(
  rawQuery: string,
  knownKeys?: ReadonlySet<string>,
): LemmatizationResult {
  const original = rawQuery.trim();
  const normalized = canonicalHeadwordKey(original);

  if (!normalized || CJK_REGEX.test(normalized) || normalized.includes(' ')) {
    return {
      original,
      normalized,
      lemma: normalized,
      candidates: normalized ? [normalized] : [],
      wasLemmatized: false,
    };
  }

  // If the word itself is already a known headword, prefer exact form
  if (knownKeys?.has(normalized)) {
    return {
      original,
      normalized,
      lemma: normalized,
      candidates: [normalized],
      wasLemmatized: false,
    };
  }

  const candidates: string[] = [];
  const push = (word: string) => {
    const clean = word.trim().toLowerCase();
    if (clean.length >= 2 && clean !== normalized && !candidates.includes(clean)) {
      candidates.push(clean);
    }
  };

  // 1. Irregular table match
  const irregular = IRREGULAR_LEMMAS[normalized];
  if (irregular) {
    push(irregular);
  }

  // 2. Suffix morphology rules (ordered by linguistic specificity)
  if (normalized.endsWith('ies') && normalized.length > 4) {
    push(`${normalized.slice(0, -3)}y`);
  }
  if (normalized.endsWith('ied') && normalized.length > 4) {
    push(`${normalized.slice(0, -3)}y`);
  }
  if (normalized.endsWith('ier') && normalized.length > 4) {
    push(`${normalized.slice(0, -3)}y`);
  }
  if (normalized.endsWith('iest') && normalized.length > 5) {
    push(`${normalized.slice(0, -4)}y`);
  }
  if (normalized.endsWith('ves') && normalized.length > 4) {
    push(`${normalized.slice(0, -3)}f`);
    push(`${normalized.slice(0, -3)}fe`);
  }

  // -ing rules (running -> run, making -> make, walking -> walk)
  if (normalized.endsWith('ing') && normalized.length > 5) {
    const stem = normalized.slice(0, -3);
    if (
      stem.length >= 3 &&
      stem[stem.length - 1] === stem[stem.length - 2] &&
      isConsonant(stem[stem.length - 1]!)
    ) {
      push(stem.slice(0, -1));
    }
    push(stem);
    push(`${stem}e`);
  }

  // -ed rules (stopped -> stop, cached -> cache, indexed -> index)
  if (normalized.endsWith('ed') && normalized.length > 4) {
    const stem = normalized.slice(0, -2);
    if (
      stem.length >= 3 &&
      stem[stem.length - 1] === stem[stem.length - 2] &&
      isConsonant(stem[stem.length - 1]!)
    ) {
      push(stem.slice(0, -1));
    }
    push(stem);
    push(`${stem}e`);
  }

  // Adverbial -ically / -ally / -ly
  if (normalized.endsWith('ically') && normalized.length > 7) {
    push(normalized.slice(0, -4)); // pragmatically -> pragmatic
  }
  if (normalized.endsWith('ally') && normalized.length > 5) {
    push(normalized.slice(0, -2)); // ephemerally -> ephemeral
  }
  if (normalized.endsWith('ly') && normalized.length > 4) {
    push(normalized.slice(0, -2));
    if (normalized.endsWith('ily')) {
      push(`${normalized.slice(0, -3)}y`);
    }
  }

  // Plural / 3rd-person singular -es / -s
  if (
    normalized.endsWith('ches') ||
    normalized.endsWith('shes') ||
    normalized.endsWith('xes') ||
    normalized.endsWith('zes') ||
    normalized.endsWith('ses')
  ) {
    push(normalized.slice(0, -2));
  }
  if (normalized.endsWith('es') && normalized.length > 4) {
    push(normalized.slice(0, -1));
    push(normalized.slice(0, -2));
  }
  if (
    normalized.endsWith('s') &&
    !normalized.endsWith('ss') &&
    !normalized.endsWith('us') &&
    !normalized.endsWith('is') &&
    normalized.length > 3
  ) {
    push(normalized.slice(0, -1));
  }

  // Comparative / superlative -er / -est
  if (normalized.endsWith('er') && normalized.length > 4) {
    const stem = normalized.slice(0, -2);
    if (
      stem.length >= 3 &&
      stem[stem.length - 1] === stem[stem.length - 2] &&
      isConsonant(stem[stem.length - 1]!)
    ) {
      push(stem.slice(0, -1));
    }
    push(stem);
    push(`${stem}e`);
  }
  if (normalized.endsWith('est') && normalized.length > 5) {
    const stem = normalized.slice(0, -3);
    if (
      stem.length >= 3 &&
      stem[stem.length - 1] === stem[stem.length - 2] &&
      isConsonant(stem[stem.length - 1]!)
    ) {
      push(stem.slice(0, -1));
    }
    push(stem);
    push(`${stem}e`);
  }

  // Nominalizations -ness / -ity
  if (normalized.endsWith('ness') && normalized.length > 6) {
    push(normalized.slice(0, -4));
  }
  if (normalized.endsWith('ity') && normalized.length > 5) {
    push(normalized.slice(0, -3));
    push(`${normalized.slice(0, -3)}e`);
  }

  let selectedLemma = normalized;
  let wasLemmatized = false;

  if (knownKeys) {
    const matchedKnown = candidates.find((c) => knownKeys.has(c));
    if (matchedKnown) {
      selectedLemma = matchedKnown;
      wasLemmatized = matchedKnown !== normalized;
    } else if (irregular) {
      selectedLemma = irregular;
      wasLemmatized = irregular !== normalized;
    }
  } else if (candidates.length > 0) {
    selectedLemma = candidates[0]!;
    wasLemmatized = selectedLemma !== normalized;
  }

  return {
    original,
    normalized,
    lemma: selectedLemma,
    candidates: [normalized, ...candidates],
    wasLemmatized,
  };
}

export interface SearchDictionariesOptions {
  readonly mode?: SearchMode;
  readonly enabledDictionaryIds?: ReadonlySet<string>;
  readonly limit?: number;
}

function buildEntryFullText(entry: DictionaryEntry): string {
  const parts: string[] = [
    entry.headword,
    entry.phonetic ?? '',
    entry.partOfSpeech,
    ...(entry.aliases ?? []),
    ...entry.synonyms,
    ...entry.antonyms,
    ...entry.wordFamily,
    ...entry.tags,
  ];
  for (const sense of entry.senses) {
    parts.push(sense.definitionEn);
    if (sense.definitionZh) parts.push(sense.definitionZh);
    for (const ex of sense.examples) {
      parts.push(ex.en);
      if (ex.zh) parts.push(ex.zh);
    }
  }
  if (entry.etymology) {
    parts.push(entry.etymology.summary);
    if (entry.etymology.summaryZh) parts.push(entry.etymology.summaryZh);
    for (const r of entry.etymology.roots) {
      parts.push(r.stage, r.form, r.gloss);
    }
  }
  if (entry.nuances) {
    for (const n of entry.nuances) {
      parts.push(n.word, n.nuanceEn, n.nuanceZh ?? '');
    }
  }
  return parts.join(' ').toLowerCase();
}

export function getEnabledDictionaryIdSet(
  dictionaries: readonly DictionarySource[],
): Set<string> {
  return new Set(dictionaries.filter((d) => d.enabled).map((d) => d.id));
}

export function buildDictionaryOrderMap(
  dictionaries: readonly DictionarySource[],
): Map<string, number> {
  return new Map(dictionaries.map((d) => [d.id, d.order]));
}

/**
 * Multi-dictionary aggregated lookup supporting prefix, substring, full-text,
 * and morphological lemmatization across enabled dictionary sources.
 */
export function searchDictionaries(
  entries: readonly DictionaryEntry[],
  dictionaries: readonly DictionarySource[],
  rawQuery: string,
  options: SearchDictionariesOptions = {},
): AggregatedLookupHit[] {
  const mode: SearchMode = options.mode ?? 'prefix';
  const enabledIds =
    options.enabledDictionaryIds ?? getEnabledDictionaryIdSet(dictionaries);
  const orderMap = buildDictionaryOrderMap(dictionaries);

  // Filter to active dictionaries
  const activeEntries = entries.filter((e) => enabledIds.has(e.dictionaryId));

  // Group all active entries by canonical headword
  const grouped = new Map<string, DictionaryEntry[]>();
  for (const entry of activeEntries) {
    const key = canonicalHeadwordKey(entry.headword);
    const list = grouped.get(key);
    if (list) {
      list.push(entry);
    } else {
      grouped.set(key, [entry]);
    }
  }

  for (const list of grouped.values()) {
    list.sort(
      (a, b) =>
        (orderMap.get(a.dictionaryId) ?? 99) - (orderMap.get(b.dictionaryId) ?? 99),
    );
  }

  const trimmedQuery = rawQuery.trim();
  const knownKeys = new Set(grouped.keys());

  const makeHit = (
    canonicalKey: string,
    groupEntries: readonly DictionaryEntry[],
    score: number,
    matchType: AggregatedLookupHit['matchType'],
    matchedViaLemma?: string,
    matchedAlias?: string,
  ): AggregatedLookupHit => {
    const primary = groupEntries[0]!;
    const firstSense = primary.senses[0];
    const bilingualEntry = groupEntries.find(
      (e) => e.senses[0]?.definitionZh,
    );
    return {
      headword: primary.headword,
      canonicalKey,
      language: primary.language,
      phonetic:
        groupEntries.find((e) => e.phonetic)?.phonetic ?? primary.phonetic,
      primaryPos: primary.partOfSpeech,
      snippetEn: firstSense?.definitionEn ?? '',
      snippetZh:
        firstSense?.definitionZh ?? bilingualEntry?.senses[0]?.definitionZh,
      dictionaryIds: Array.from(new Set(groupEntries.map((e) => e.dictionaryId))),
      entries: groupEntries,
      score,
      matchedViaLemma,
      matchedAlias,
      matchType,
    };
  };

  // Empty query returns all aggregated headwords sorted alphabetically (English then CJK)
  if (!trimmedQuery) {
    const allHits = [...grouped.entries()].map(([key, list]) =>
      makeHit(key, list, 10, 'prefix'),
    );
    allHits.sort((a, b) => a.headword.localeCompare(b.headword, 'en'));
    return options.limit ? allHits.slice(0, options.limit) : allHits;
  }

  const queryLower = trimmedQuery.toLowerCase();
  const queryCanonical = canonicalHeadwordKey(trimmedQuery);
  const lemmaInfo = lemmatizeWord(trimmedQuery, knownKeys);

  const hits: AggregatedLookupHit[] = [];

  for (const [canonicalKey, groupEntries] of grouped.entries()) {
    const headwordLower = groupEntries[0]!.headword.toLowerCase();
    const aliases = groupEntries.flatMap((e) => e.aliases ?? []);

    // Exact match
    if (canonicalKey === queryCanonical || headwordLower === queryLower) {
      hits.push(makeHit(canonicalKey, groupEntries, 100, 'exact'));
      continue;
    }

    // Morphological lemmatization exact match (e.g. running -> run, matrices -> matrix)
    if (
      lemmaInfo.wasLemmatized &&
      (canonicalKey === lemmaInfo.lemma ||
        lemmaInfo.candidates.includes(canonicalKey))
    ) {
      hits.push(
        makeHit(
          canonicalKey,
          groupEntries,
          96,
          'lemma',
          lemmaInfo.lemma,
        ),
      );
      continue;
    }

    // Exact alias match (e.g. wabi-sabi -> 侘寂, tuiqiao -> 推敲)
    const exactAlias = aliases.find((a) => a.toLowerCase() === queryLower);
    if (exactAlias) {
      hits.push(
        makeHit(canonicalKey, groupEntries, 92, 'alias', undefined, exactAlias),
      );
      continue;
    }

    if (mode === 'prefix') {
      if (
        headwordLower.startsWith(queryLower) ||
        canonicalKey.startsWith(queryCanonical)
      ) {
        hits.push(makeHit(canonicalKey, groupEntries, 82, 'prefix'));
        continue;
      }
      if (
        lemmaInfo.wasLemmatized &&
        headwordLower.startsWith(lemmaInfo.lemma)
      ) {
        hits.push(
          makeHit(canonicalKey, groupEntries, 78, 'lemma', lemmaInfo.lemma),
        );
        continue;
      }
      const prefixAlias = aliases.find((a) =>
        a.toLowerCase().startsWith(queryLower),
      );
      if (prefixAlias) {
        hits.push(
          makeHit(canonicalKey, groupEntries, 74, 'alias', undefined, prefixAlias),
        );
        continue;
      }
    } else if (mode === 'substring') {
      if (
        headwordLower.includes(queryLower) ||
        canonicalKey.includes(queryCanonical)
      ) {
        const startsBonus = headwordLower.startsWith(queryLower) ? 10 : 0;
        hits.push(makeHit(canonicalKey, groupEntries, 72 + startsBonus, 'substring'));
        continue;
      }
      const subAlias = aliases.find((a) => a.toLowerCase().includes(queryLower));
      if (subAlias) {
        hits.push(
          makeHit(canonicalKey, groupEntries, 68, 'alias', undefined, subAlias),
        );
        continue;
      }
    } else {
      // Full-text mode searches definitions, examples, etymologies, synonyms, tags
      const matchesHeadword =
        headwordLower.includes(queryLower) ||
        canonicalKey.includes(queryCanonical);
      const matchesBody = groupEntries.some((e) => {
        const corpus = buildEntryFullText(e);
        return (
          corpus.includes(queryLower) ||
          (lemmaInfo.wasLemmatized && corpus.includes(lemmaInfo.lemma))
        );
      });
      if (matchesHeadword || matchesBody) {
        hits.push(
          makeHit(
            canonicalKey,
            groupEntries,
            matchesHeadword ? 80 : 60,
            'fulltext',
            lemmaInfo.wasLemmatized && !matchesHeadword ? lemmaInfo.lemma : undefined,
          ),
        );
      }
    }
  }

  hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.dictionaryIds.length !== a.dictionaryIds.length) {
      return b.dictionaryIds.length - a.dictionaryIds.length;
    }
    return a.headword.localeCompare(b.headword, 'en');
  });

  return options.limit ? hits.slice(0, options.limit) : hits;
}

/**
 * Resolves a clicked word inside a definition or chip to a canonical headword
 * in the active dictionaries (via exact match, morphological lemma, or alias).
 */
export function resolveWordClickTarget(
  rawWord: string,
  entries: readonly DictionaryEntry[],
  enabledDictionaryIds?: ReadonlySet<string>,
): string | null {
  const cleaned = rawWord
    .trim()
    .replace(/^[("'“‘「『【]+|[)"'”’」』】.,;:!?]+$/gu, '');
  if (!cleaned) return null;

  const active = enabledDictionaryIds
    ? entries.filter((e) => enabledDictionaryIds.has(e.dictionaryId))
    : entries;

  const keyToHeadword = new Map<string, string>();
  const aliasToHeadword = new Map<string, string>();
  for (const e of active) {
    const key = canonicalHeadwordKey(e.headword);
    if (!keyToHeadword.has(key)) {
      keyToHeadword.set(key, e.headword);
    }
    for (const alias of e.aliases ?? []) {
      const aliasKey = canonicalHeadwordKey(alias);
      if (!aliasToHeadword.has(aliasKey)) {
        aliasToHeadword.set(aliasKey, e.headword);
      }
    }
  }

  const targetKey = canonicalHeadwordKey(cleaned);
  if (keyToHeadword.has(targetKey)) {
    return keyToHeadword.get(targetKey)!;
  }

  const lemma = lemmatizeWord(cleaned, new Set(keyToHeadword.keys()));
  if (keyToHeadword.has(lemma.lemma)) {
    return keyToHeadword.get(lemma.lemma)!;
  }
  for (const cand of lemma.candidates) {
    if (keyToHeadword.has(cand)) {
      return keyToHeadword.get(cand)!;
    }
  }

  if (aliasToHeadword.has(targetKey)) {
    return aliasToHeadword.get(targetKey)!;
  }

  return null;
}

export interface DefinitionToken {
  readonly text: string;
  readonly targetHeadword: string | null;
}

/**
 * Splits a definition string into tokens, tagging Latin words and CJK headwords
 * that resolve directly to another entry in the local dictionary.
 */
export function tokenizeDefinitionForLinks(
  text: string,
  entries: readonly DictionaryEntry[],
  currentHeadword: string,
  enabledDictionaryIds?: ReadonlySet<string>,
): DefinitionToken[] {
  const currentKey = canonicalHeadwordKey(currentHeadword);
  const active = enabledDictionaryIds
    ? entries.filter((e) => enabledDictionaryIds.has(e.dictionaryId))
    : entries;

  const knownKeys = new Set<string>();
  const keyToHeadword = new Map<string, string>();
  const cjkHeadwords: string[] = [];

  for (const e of active) {
    const key = canonicalHeadwordKey(e.headword);
    knownKeys.add(key);
    if (!keyToHeadword.has(key)) {
      keyToHeadword.set(key, e.headword);
      if (CJK_REGEX.test(e.headword) && key !== currentKey) {
        cjkHeadwords.push(e.headword);
      }
    }
  }

  // Tokenize Latin words and known CJK headwords
  const cjkPattern =
    cjkHeadwords.length > 0
      ? `${cjkHeadwords
          .sort((a, b) => b.length - a.length)
          .map((w) => w.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&'))
          .join('|')}|`
      : '';
  const regex = new RegExp(`(${cjkPattern}[A-Za-z][A-Za-z'-]{2,})`, 'gu');

  const tokens: DefinitionToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        text: text.slice(lastIndex, match.index),
        targetHeadword: null,
      });
    }
    const word = match[0];
    const wordKey = canonicalHeadwordKey(word);
    let target: string | null = null;
    if (wordKey !== currentKey) {
      if (keyToHeadword.has(wordKey)) {
        target = keyToHeadword.get(wordKey)!;
      } else {
        const lem = lemmatizeWord(word, knownKeys);
        if (lem.lemma !== currentKey && keyToHeadword.has(lem.lemma)) {
          target = keyToHeadword.get(lem.lemma)!;
        }
      }
    }
    tokens.push({ text: word, targetHeadword: target });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({
      text: text.slice(lastIndex),
      targetHeadword: null,
    });
  }

  return tokens;
}

export function getEntriesForHeadword(
  entries: readonly DictionaryEntry[],
  dictionaries: readonly DictionarySource[],
  headword: string,
  enabledOnly: boolean = true,
): DictionaryEntry[] {
  const key = canonicalHeadwordKey(headword);
  const enabledIds = enabledOnly ? getEnabledDictionaryIdSet(dictionaries) : null;
  const orderMap = buildDictionaryOrderMap(dictionaries);

  return entries
    .filter((e) => {
      if (canonicalHeadwordKey(e.headword) !== key) return false;
      if (enabledIds && !enabledIds.has(e.dictionaryId)) return false;
      return true;
    })
    .sort(
      (a, b) =>
        (orderMap.get(a.dictionaryId) ?? 99) - (orderMap.get(b.dictionaryId) ?? 99),
    );
}
