import { canonicalHeadwordKey } from './dictionary';
import type {
  DictionaryEntry,
  DictionarySource,
  LexicalExample,
  LexicalSense,
  NotebookItem,
} from './types';

export type ImportDictionaryFormat = 'auto' | 'dsl' | 'tsv' | 'json';

export interface ParsedDictionaryImport {
  readonly format: 'dsl' | 'tsv' | 'json';
  readonly dictionaryName: string;
  readonly entries: readonly DictionaryEntry[];
  readonly warnings: readonly string[];
}

export const SAMPLE_DSL_SNIPPET = `#NAME "Custom Philology & Literature (DSL)"
#INDEX_LANGUAGE "English"
#CONTENTS_LANGUAGE "English"

apricity
\t[p]n.[/p] /əˈprɪs.ɪ.ti/
\t[m1][trn]The warmth of the sun in winter; a rare poetic revival from 17th-century English dictionaries.[/trn][/m]
\t[m2][ex]Stepping onto the terrace, she lingered in the quiet apricity of January noon.[/ex][/m]

vellichor
\t[p]n.[/p] /ˈvɛl.ɪ.kɔːr/
\t[m1][trn]The wistful aura of secondhand bookshops filled with thousands of aged paper volumes.[/trn][/m]
\t[m2][ex]Each narrow aisle carried the unmistakable vellichor of annotated editions.[/ex][/m]`;

export const SAMPLE_TSV_SNIPPET = `headword\tphonetic\tpos\tdefinition\tchinese\texample
sonder\t/ˈsɒn.dər/\tn.\tThe realization that every passerby lives a life as vivid and complex as your own.\t众生感；意识到每个路人都拥有同样丰富人生的顿悟。\tWatching commuters from the bridge, he felt a sudden wave of sonder.
petrichor\t/ˈpɛt.rɪ.kɔːr/\tn.\tThe pleasant earthy scent produced when rain falls on dry warm soil.\t潮土油；久旱逢雨时泥土散发的清新气息。\tAfter weeks of August heat, the first thunderstorm released unmistakable petrichor.`;

export const SAMPLE_JSON_SNIPPET = JSON.stringify(
  {
    name: 'Custom Systems Terms (JSON)',
    entries: [
      {
        headword: 'backpressure',
        phonetic: '/ˈbæk.prɛʃ.ər/',
        partOfSpeech: 'n. (Systems)',
        definitionEn:
          'A flow-control mechanism allowing a slower downstream consumer to signal upstream producers to throttle emission rate.',
        definitionZh: '背压：流式系统中下游消费者通知上游生产者降低发送速率的流量控制机制。',
        exampleEn: 'Bounded queues propagate backpressure cleanly before memory saturates.',
        exampleZh: '有界队列能够在内存饱和前优雅地向上游传导背压。',
        synonyms: ['flow-control', 'throttling'],
        tags: ['systems', 'streaming'],
      },
    ],
  },
  null,
  2,
);

function detectLanguage(headword: string): 'en' | 'zh' | 'ja' | 'multi' {
  if (/[\u3040-\u30ff]/u.test(headword)) return 'ja';
  if (/[\u4e00-\u9fff]/u.test(headword)) return 'zh';
  return 'en';
}

function makeShortCode(name: string): string {
  const letters = name
    .replace(/[^A-Za-z0-9\u4e00-\u9fff]+/gu, ' ')
    .trim()
    .split(/\s+/u)
    .filter(Boolean);
  if (letters.length === 0) return 'USR';
  if (letters.length === 1) return letters[0]!.slice(0, 4).toUpperCase();
  return letters
    .slice(0, 3)
    .map((w) => w[0]!)
    .join('')
    .toUpperCase();
}

export function createImportedDictionarySource(
  name: string,
  order: number,
  id?: string,
): DictionarySource {
  const cleanName = name.trim() || 'Custom Imported Dictionary';
  const slug = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, '-')
    .replace(/^-|-$/gu, '')
    .slice(0, 28);
  return {
    id: id ?? `dict-custom-${slug || 'user'}-${Date.now().toString(36)}`,
    name: cleanName,
    nameZh: cleanName,
    shortCode: makeShortCode(cleanName),
    description: `User-imported local dictionary (${cleanName}).`,
    descriptionZh: `用户本地导入词典（${cleanName}）。`,
    category: 'custom',
    accentColor: '#d97706',
    enabled: true,
    order,
    builtin: false,
  };
}

function stripDslMarkup(text: string): string {
  return text
    .replace(/\\(\[|\])/gu, '$1')
    .replace(/\[\/?[a-z0-9*]+(?:\s+[^\]]*)?\]/giu, '')
    .replace(/\s+/gu, ' ')
    .trim();
}

/**
 * Parses ABBYY Lingvo `.dsl` format into GoldenDict-ng DictionaryEntry records.
 */
export function parseDslDictionary(
  content: string,
  dictionaryId: string,
  fallbackName: string = 'Imported DSL Dictionary',
  nowIso: string = new Date().toISOString(),
): ParsedDictionaryImport {
  const lines = content.replace(/^\uFEFF/u, '').split(/\r?\n/u);
  let dictName = fallbackName;
  const warnings: string[] = [];

  interface RawDslCard {
    headwords: string[];
    bodyLines: string[];
  }
  const cards: RawDslCard[] = [];
  let current: RawDslCard | null = null;

  for (const rawLine of lines) {
    if (!rawLine.trim()) {
      if (current && current.bodyLines.length > 0) {
        cards.push(current);
        current = null;
      }
      continue;
    }

    if (rawLine.startsWith('#')) {
      const nameMatch = /^#NAME\s+"([^"]+)"/iu.exec(rawLine.trim());
      if (nameMatch?.[1]) {
        dictName = nameMatch[1].trim();
      }
      continue;
    }

    const isIndented = /^[\t ]+/u.test(rawLine);
    if (!isIndented) {
      if (current && current.bodyLines.length > 0) {
        cards.push(current);
        current = null;
      }
      const hw = stripDslMarkup(rawLine);
      if (!hw) continue;
      if (!current) {
        current = { headwords: [hw], bodyLines: [] };
      } else {
        current.headwords.push(hw);
      }
    } else if (current) {
      current.bodyLines.push(rawLine.trim());
    }
  }
  if (current && current.bodyLines.length > 0) {
    cards.push(current);
  }

  const entries: DictionaryEntry[] = [];
  let idx = 0;
  for (const card of cards) {
    const primaryHeadword = card.headwords[0];
    if (!primaryHeadword) continue;

    let phonetic: string | undefined;
    let pos = 'term';
    const senses: LexicalSense[] = [];
    const pendingExamples: LexicalExample[] = [];
    const refs: string[] = [];

    for (const line of card.bodyLines) {
      const posMatch = /\[p\](.*?)\[\/p\]/iu.exec(line);
      if (posMatch?.[1]) {
        pos = stripDslMarkup(posMatch[1]) || pos;
      }
      const lineWithoutPos = line.replace(/\[p\].*?\[\/p\]/giu, '');
      const ipaMatch = /\/[^/\n[\]]{2,48}\//u.exec(stripDslMarkup(lineWithoutPos));
      if (ipaMatch && !phonetic) {
        phonetic = ipaMatch[0];
      }

      const refRegex = /\[ref\](.*?)\[\/ref\]/giu;
      let refMatch: RegExpExecArray | null;
      while ((refMatch = refRegex.exec(line)) !== null) {
        const cleanRef = stripDslMarkup(refMatch[1] ?? '');
        if (cleanRef && !refs.includes(cleanRef)) refs.push(cleanRef);
      }

      if (/\[ex\]/iu.test(line)) {
        const exText = stripDslMarkup(line);
        if (exText) {
          if (senses.length > 0) {
            const last = senses[senses.length - 1]!;
            senses[senses.length - 1] = {
              ...last,
              examples: [...last.examples, { en: exText }],
            };
          } else {
            pendingExamples.push({ en: exText });
          }
        }
        continue;
      }

      const cleanedLine = stripDslMarkup(lineWithoutPos)
        .replace(/\/[^/\n[\]]{2,48}\//gu, '')
        .trim();
      if (cleanedLine) {
        senses.push({
          order: senses.length + 1,
          definitionEn: cleanedLine,
          examples: [],
        });
      }
    }

    if (senses.length === 0) {
      warnings.push(`Skipped DSL entry "${primaryHeadword}" because no definition text was found.`);
      continue;
    }

    if (pendingExamples.length > 0) {
      senses[0] = {
        ...senses[0]!,
        examples: [...pendingExamples, ...senses[0]!.examples],
      };
    }

    idx += 1;
    entries.push({
      id: `${dictionaryId}-dsl-${idx}-${canonicalHeadwordKey(primaryHeadword).replace(/\s+/gu, '_')}`,
      dictionaryId,
      headword: primaryHeadword,
      language: detectLanguage(primaryHeadword),
      phonetic,
      partOfSpeech: pos,
      aliases: card.headwords.slice(1),
      senses,
      synonyms: refs,
      antonyms: [],
      wordFamily: [],
      tags: ['imported', 'dsl'],
      createdAt: nowIso,
      origin: 'imported',
    });
  }

  return {
    format: 'dsl',
    dictionaryName: dictName,
    entries,
    warnings,
  };
}

/**
 * Parses StarDict tabfile (`.tsv`: `headword\tdefinition` or extended 3-6 columns).
 */
export function parseTsvDictionary(
  content: string,
  dictionaryId: string,
  fallbackName: string = 'Imported TSV Dictionary',
  nowIso: string = new Date().toISOString(),
): ParsedDictionaryImport {
  const lines = content
    .replace(/^\uFEFF/u, '')
    .split(/\r?\n/u)
    .filter((l) => l.trim().length > 0 && !l.trim().startsWith('#'));

  const entries: DictionaryEntry[] = [];
  const warnings: string[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const cols = lines[i]!.split('\t').map((c) => c.trim());
    if (cols.length < 2) {
      warnings.push(`Line ${i + 1} skipped: expected tab-separated columns.`);
      continue;
    }

    // Skip standard header row if present
    if (
      i === 0 &&
      /^(headword|word|term|front)$/iu.test(cols[0]!) &&
      /^(phonetic|ipa|definition|meaning|back|pos)$/iu.test(cols[1]!)
    ) {
      continue;
    }

    const headword = cols[0]!;
    if (!headword) continue;

    let phonetic: string | undefined;
    let pos = 'term';
    let defEn = '';
    let defZh: string | undefined;
    let exampleEn: string | undefined;

    if (cols.length === 2) {
      // Standard StarDict tabfile: headword \t definition (supports \n escapes)
      defEn = cols[1]!.replace(/\\n/gu, '\n');
    } else if (cols.length === 3) {
      pos = cols[1] || 'term';
      defEn = cols[2]!.replace(/\\n/gu, '\n');
    } else {
      phonetic = cols[1] || undefined;
      pos = cols[2] || 'term';
      defEn = (cols[3] ?? '').replace(/\\n/gu, '\n');
      defZh = cols[4] ? cols[4].replace(/\\n/gu, '\n') : undefined;
      exampleEn = cols[5] ? cols[5].replace(/\\n/gu, '\n') : undefined;
    }

    if (!defEn && !defZh) {
      warnings.push(`Line ${i + 1} ("${headword}") skipped: empty definition.`);
      continue;
    }

    const senses: LexicalSense[] = defEn
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, sIdx) => ({
        order: sIdx + 1,
        definitionEn: line,
        definitionZh: sIdx === 0 ? defZh : undefined,
        examples: sIdx === 0 && exampleEn ? [{ en: exampleEn }] : [],
      }));

    if (senses.length === 0 && defZh) {
      senses.push({
        order: 1,
        definitionEn: defZh,
        definitionZh: defZh,
        examples: exampleEn ? [{ en: exampleEn }] : [],
      });
    }

    entries.push({
      id: `${dictionaryId}-tsv-${entries.length + 1}-${canonicalHeadwordKey(headword).replace(/\s+/gu, '_')}`,
      dictionaryId,
      headword,
      language: detectLanguage(headword),
      phonetic,
      partOfSpeech: pos,
      senses,
      synonyms: [],
      antonyms: [],
      wordFamily: [],
      tags: ['imported', 'tsv'],
      createdAt: nowIso,
      origin: 'imported',
    });
  }

  return {
    format: 'tsv',
    dictionaryName: fallbackName,
    entries,
    warnings,
  };
}

/**
 * Parses GoldenDict-ng JSON glossary format (array of entries or `{ name, entries }`).
 */
export function parseJsonDictionary(
  content: string,
  dictionaryId: string,
  fallbackName: string = 'Imported JSON Dictionary',
  nowIso: string = new Date().toISOString(),
): ParsedDictionaryImport {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content.replace(/^\uFEFF/u, ''));
  } catch {
    throw new Error('Invalid JSON syntax. Please check braces, quotes, and commas.');
  }

  let dictName = fallbackName;
  let rawItems: unknown[] = [];

  if (Array.isArray(parsed)) {
    rawItems = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (typeof obj.name === 'string' && obj.name.trim()) {
      dictName = obj.name.trim();
    }
    if (Array.isArray(obj.entries)) {
      rawItems = obj.entries;
    } else if (Array.isArray(obj.items)) {
      rawItems = obj.items;
    }
  }

  const entries: DictionaryEntry[] = [];
  const warnings: string[] = [];

  for (let i = 0; i < rawItems.length; i += 1) {
    const raw = rawItems[i];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const item = raw as Record<string, unknown>;
    const headword =
      typeof item.headword === 'string'
        ? item.headword.trim()
        : typeof item.word === 'string'
          ? item.word.trim()
          : '';
    if (!headword) {
      warnings.push(`JSON item #${i + 1} skipped: missing headword.`);
      continue;
    }

    const senses: LexicalSense[] = [];
    if (Array.isArray(item.senses)) {
      for (const s of item.senses) {
        if (!s || typeof s !== 'object') continue;
        const so = s as Record<string, unknown>;
        const defEn =
          typeof so.definitionEn === 'string'
            ? so.definitionEn.trim()
            : typeof so.definition === 'string'
              ? so.definition.trim()
              : '';
        const defZh =
          typeof so.definitionZh === 'string' ? so.definitionZh.trim() : undefined;
        if (!defEn && !defZh) continue;
        const examples: LexicalExample[] = Array.isArray(so.examples)
          ? so.examples
              .filter((ex): ex is Record<string, unknown> => Boolean(ex && typeof ex === 'object'))
              .map((ex) => ({
                en: typeof ex.en === 'string' ? ex.en.trim() : '',
                zh: typeof ex.zh === 'string' ? ex.zh.trim() : undefined,
              }))
              .filter((ex) => ex.en.length > 0)
          : [];
        senses.push({
          order: senses.length + 1,
          definitionEn: defEn || defZh || '',
          definitionZh: defZh,
          register: typeof so.register === 'string' ? so.register.trim() : undefined,
          examples,
        });
      }
    } else {
      const defEn =
        typeof item.definitionEn === 'string'
          ? item.definitionEn.trim()
          : typeof item.definition === 'string'
            ? item.definition.trim()
            : '';
      const defZh =
        typeof item.definitionZh === 'string' ? item.definitionZh.trim() : undefined;
      const exEn =
        typeof item.exampleEn === 'string'
          ? item.exampleEn.trim()
          : typeof item.example === 'string'
            ? item.example.trim()
            : '';
      const exZh =
        typeof item.exampleZh === 'string' ? item.exampleZh.trim() : undefined;

      if (defEn || defZh) {
        senses.push({
          order: 1,
          definitionEn: defEn || defZh || '',
          definitionZh: defZh,
          examples: exEn ? [{ en: exEn, zh: exZh }] : [],
        });
      }
    }

    if (senses.length === 0) {
      warnings.push(`JSON entry "${headword}" skipped: no senses or definitions provided.`);
      continue;
    }

    const stringList = (val: unknown): string[] =>
      Array.isArray(val)
        ? val.filter((v): v is string => typeof v === 'string' && v.trim().length > 0).map((v) => v.trim())
        : [];

    entries.push({
      id: `${dictionaryId}-json-${entries.length + 1}-${canonicalHeadwordKey(headword).replace(/\s+/gu, '_')}`,
      dictionaryId,
      headword,
      language: detectLanguage(headword),
      phonetic:
        typeof item.phonetic === 'string'
          ? item.phonetic.trim()
          : typeof item.ipa === 'string'
            ? item.ipa.trim()
            : undefined,
      partOfSpeech:
        typeof item.partOfSpeech === 'string' && item.partOfSpeech.trim()
          ? item.partOfSpeech.trim()
          : typeof item.pos === 'string' && item.pos.trim()
            ? item.pos.trim()
            : 'term',
      aliases: stringList(item.aliases),
      senses,
      synonyms: stringList(item.synonyms),
      antonyms: stringList(item.antonyms),
      wordFamily: stringList(item.wordFamily),
      tags: ['imported', 'json', ...stringList(item.tags)],
      createdAt: nowIso,
      origin: 'imported',
    });
  }

  return {
    format: 'json',
    dictionaryName: dictName,
    entries,
    warnings,
  };
}

export function detectImportFormat(
  content: string,
  filename?: string,
): 'dsl' | 'tsv' | 'json' {
  const lowerName = (filename ?? '').toLowerCase();
  if (lowerName.endsWith('.json')) return 'json';
  if (lowerName.endsWith('.dsl')) return 'dsl';
  if (lowerName.endsWith('.tsv') || lowerName.endsWith('.tab') || lowerName.endsWith('.txt')) {
    // Check if content looks like JSON or DSL before defaulting to TSV
    const trimmed = content.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) return 'json';
    if (trimmed.startsWith('#NAME') || /\[m\d\]|\[trn\]/iu.test(trimmed)) return 'dsl';
    return 'tsv';
  }

  const trimmed = content.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) return 'json';
  if (
    /^#NAME\b/im.test(trimmed) ||
    /\[m\d\]|\[trn\]|\[ex\]/iu.test(trimmed)
  ) {
    return 'dsl';
  }
  return 'tsv';
}

export function importCustomDictionary(
  format: ImportDictionaryFormat,
  content: string,
  dictionaryId: string,
  customName?: string,
  filename?: string,
): ParsedDictionaryImport {
  const resolvedFormat =
    format === 'auto' ? detectImportFormat(content, filename) : format;
  const fallbackName = customName?.trim() || `Imported ${resolvedFormat.toUpperCase()} Dictionary`;

  if (resolvedFormat === 'dsl') {
    const parsed = parseDslDictionary(content, dictionaryId, fallbackName);
    return {
      ...parsed,
      dictionaryName: customName?.trim() || parsed.dictionaryName,
    };
  }
  if (resolvedFormat === 'json') {
    const parsed = parseJsonDictionary(content, dictionaryId, fallbackName);
    return {
      ...parsed,
      dictionaryName: customName?.trim() || parsed.dictionaryName,
    };
  }
  return parseTsvDictionary(content, dictionaryId, fallbackName);
}

function sanitizeTsvCell(value: string): string {
  return value.replace(/\t/gu, ' ').replace(/\r?\n/gu, '<br>').trim();
}

/**
 * Exports the user's Vocabulary Notebook into an Anki-ready 3-column TSV
 * (`Front\tBack\tTags`) with IPA phonetics, bilingual definitions, examples, and personal notes.
 */
export function exportNotebookToAnkiTsv(
  entries: readonly DictionaryEntry[],
  notebook: readonly NotebookItem[],
): string {
  const rows: string[] = [];

  for (const item of notebook) {
    const matched = entries.filter(
      (e) => canonicalHeadwordKey(e.headword) === item.canonicalKey,
    );
    const primary = matched[0];
    const phonetic = matched.find((e) => e.phonetic)?.phonetic ?? '';
    const front = phonetic ? `${item.headword} ${phonetic}` : item.headword;

    const backSegments: string[] = [];
    if (primary) {
      backSegments.push(`[${primary.partOfSpeech}]`);
      for (const sense of primary.senses.slice(0, 2)) {
        const line = sense.definitionZh
          ? `${sense.order}. ${sense.definitionEn} — ${sense.definitionZh}`
          : `${sense.order}. ${sense.definitionEn}`;
        backSegments.push(line);
        const firstEx = sense.examples[0];
        if (firstEx) {
          backSegments.push(`Ex: ${firstEx.en}`);
        }
      }
      const bilingualExtra = matched.find(
        (e) => e.id !== primary.id && e.senses[0]?.definitionZh,
      );
      if (bilingualExtra?.senses[0]?.definitionZh && !primary.senses[0]?.definitionZh) {
        backSegments.push(`ZH: ${bilingualExtra.senses[0].definitionZh}`);
      }
    }
    if (item.note.trim()) {
      backSegments.push(`Note: ${item.note.trim()}`);
    }

    const tags = Array.from(
      new Set([
        'goldendict-ng',
        ...item.tags.map((t) => t.replace(/\s+/gu, '-')),
        ...(primary?.tags.slice(0, 2).map((t) => t.replace(/\s+/gu, '-')) ?? []),
      ]),
    ).join(' ');

    rows.push(
      [
        sanitizeTsvCell(front),
        sanitizeTsvCell(backSegments.join('\n') || item.headword),
        sanitizeTsvCell(tags),
      ].join('\t'),
    );
  }

  return rows.join('\n');
}

/**
 * Exports the Vocabulary Notebook and its full lexical entries as portable JSON.
 */
export function exportNotebookToJson(
  entries: readonly DictionaryEntry[],
  notebook: readonly NotebookItem[],
): string {
  const savedKeys = new Set(notebook.map((n) => n.canonicalKey));
  const payload = {
    schema: 'goldendict-ng.notebook.v1',
    exportedAt: new Date().toISOString(),
    count: notebook.length,
    items: notebook.map((item) => {
      const matched = entries.filter(
        (e) => canonicalHeadwordKey(e.headword) === item.canonicalKey,
      );
      return {
        headword: item.headword,
        note: item.note,
        tags: item.tags,
        savedAt: item.savedAt,
        entries: matched,
      };
    }),
    entries: entries.filter((e) => savedKeys.has(canonicalHeadwordKey(e.headword))),
  };
  return JSON.stringify(payload, null, 2);
}
