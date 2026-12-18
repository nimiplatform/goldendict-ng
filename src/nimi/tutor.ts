import type {
  NimiLocalAppTextMessage,
  NimiLocalAppTextTurnEvent,
  NimiLocalAppTextTurnInput,
} from '@nimiplatform/sdk/app';
import { canonicalHeadwordKey } from '@/core/dictionary';
import { AI_DICTIONARY_SOURCE } from '@/core/seedData';
import type {
  DictionaryEntry,
  EtymologyNode,
  LexicalExample,
  NuanceContrast,
  UiLocale,
} from '@/core/types';
import {
  isNimiConnectionRequiredResult,
  registerActiveNimiOperation,
  requireNimiRuntime,
  type NimiRequireRuntimeBlockedResult,
  type RequireRuntimeFn,
} from './runtime';

export const LEXICON_TUTOR_SLOT_ID = 'lexicon_tutor';
export const TUTOR_MAX_TOKENS = 2048;

export const SAMPLE_TUTOR_QUERY =
  'perspicacious (nuance vs astute, perceptive, discerning)';

export interface AiLexiconAnalysis {
  readonly headword: string;
  readonly ipa: string;
  readonly partOfSpeech: string;
  readonly definitionEn: string;
  readonly definitionZh: string;
  readonly etymologySummary: string;
  readonly etymologySummaryZh?: string;
  readonly etymologyRoots: readonly EtymologyNode[];
  readonly nuanceComparisons: readonly NuanceContrast[];
  readonly examples: readonly LexicalExample[];
  readonly synonyms: readonly string[];
  readonly antonyms: readonly string[];
  readonly wordFamily: readonly string[];
}

export type LexiconTutorOutcome =
  | { readonly status: 'completed'; readonly data: AiLexiconAnalysis; readonly rawText: string }
  | { readonly status: 'cancelled'; readonly partialText: string }
  | { readonly status: 'connection-required'; readonly blocked: NimiRequireRuntimeBlockedResult }
  | { readonly status: 'failed'; readonly message: string; readonly partialText: string };

/**
 * Extracts a JSON payload from fenced ```json ... ``` blocks or balanced JSON braces.
 */
export function extractJsonFromText(rawText: string): string | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/giu;
  let match: RegExpExecArray | null;
  while ((match = fenceRegex.exec(trimmed)) !== null) {
    const candidate = match[1]?.trim();
    if (candidate && candidate.startsWith('{')) {
      return candidate;
    }
  }

  const start = trimmed.indexOf('{');
  if (start < 0) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
    } else if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return trimmed.slice(start, i + 1).trim();
      }
    }
  }

  const lastClose = trimmed.lastIndexOf('}');
  if (lastClose > start) {
    return trimmed.slice(start, lastClose + 1).trim();
  }
  return null;
}

function tryParseJsonLenient(jsonText: string): unknown {
  try {
    return JSON.parse(jsonText);
  } catch {
    const cleaned = jsonText.replace(/,\s*([}\]])/gu, '$1');
    return JSON.parse(cleaned);
  }
}

function normalizeStringArray(value: unknown, max: number = 8): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= max) break;
  }
  return out;
}

/**
 * Parses the AI Lexicon & Nuance Tutor JSON output into a typed `AiLexiconAnalysis`.
 */
export function parseAiLexiconResponse(
  rawText: string,
  fallbackQuery: string = '',
):
  | { readonly ok: true; readonly analysis: AiLexiconAnalysis }
  | { readonly ok: false; readonly error: string } {
  const jsonText = extractJsonFromText(rawText);
  if (!jsonText) {
    return {
      ok: false,
      error:
        'Could not locate a JSON lexical entry block in the AI response. Please retry.',
    };
  }

  let parsed: unknown;
  try {
    parsed = tryParseJsonLenient(jsonText);
  } catch {
    return {
      ok: false,
      error:
        'The AI response contained malformed JSON. Please retry to generate a clean lexical entry.',
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'Expected a JSON object describing the lexical entry.',
    };
  }

  const obj = parsed as Record<string, unknown>;
  const fallbackHeadword = fallbackQuery.split(/[(\-—:]/u)[0]?.trim() ?? '';
  const headword =
    typeof obj.headword === 'string' && obj.headword.trim()
      ? obj.headword.trim()
      : fallbackHeadword;

  const definitionEn =
    typeof obj.definitionEn === 'string'
      ? obj.definitionEn.trim()
      : typeof obj.definition === 'string'
        ? obj.definition.trim()
        : '';

  const definitionZh =
    typeof obj.definitionZh === 'string' ? obj.definitionZh.trim() : '';

  if (!headword || (!definitionEn && !definitionZh)) {
    return {
      ok: false,
      error:
        'AI lexical entry was missing required headword or bilingual definition fields.',
    };
  }

  const ipa =
    typeof obj.ipa === 'string' && obj.ipa.trim()
      ? obj.ipa.trim()
      : typeof obj.phonetic === 'string' && obj.phonetic.trim()
        ? obj.phonetic.trim()
        : '';

  const partOfSpeech =
    typeof obj.partOfSpeech === 'string' && obj.partOfSpeech.trim()
      ? obj.partOfSpeech.trim()
      : typeof obj.pos === 'string' && obj.pos.trim()
        ? obj.pos.trim()
        : 'term';

  // Parse etymology object or flat fields
  let etymologySummary = '';
  let etymologySummaryZh: string | undefined;
  const etymologyRoots: EtymologyNode[] = [];

  if (obj.etymology && typeof obj.etymology === 'object' && !Array.isArray(obj.etymology)) {
    const et = obj.etymology as Record<string, unknown>;
    etymologySummary =
      typeof et.summary === 'string' ? et.summary.trim() : '';
    etymologySummaryZh =
      typeof et.summaryZh === 'string' && et.summaryZh.trim()
        ? et.summaryZh.trim()
        : undefined;
    if (Array.isArray(et.roots)) {
      for (const r of et.roots) {
        if (!r || typeof r !== 'object') continue;
        const ro = r as Record<string, unknown>;
        const stage = typeof ro.stage === 'string' ? ro.stage.trim() : '';
        const form = typeof ro.form === 'string' ? ro.form.trim() : '';
        const gloss = typeof ro.gloss === 'string' ? ro.gloss.trim() : '';
        if (form || gloss) {
          etymologyRoots.push({
            stage: stage || 'Root',
            form: form || stage,
            gloss: gloss || form,
          });
        }
      }
    }
  } else if (typeof obj.etymology === 'string') {
    etymologySummary = obj.etymology.trim();
  }

  if (!etymologySummary && typeof obj.etymologySummary === 'string') {
    etymologySummary = obj.etymologySummary.trim();
  }

  // Parse nuance comparisons
  const rawNuances = Array.isArray(obj.nuanceComparisons)
    ? obj.nuanceComparisons
    : Array.isArray(obj.nuances)
      ? obj.nuances
      : [];
  const nuanceComparisons: NuanceContrast[] = [];
  for (const n of rawNuances) {
    if (!n || typeof n !== 'object') continue;
    const no = n as Record<string, unknown>;
    const word = typeof no.word === 'string' ? no.word.trim() : '';
    const nuanceEn =
      typeof no.nuanceEn === 'string'
        ? no.nuanceEn.trim()
        : typeof no.nuance === 'string'
          ? no.nuance.trim()
          : '';
    const nuanceZh =
      typeof no.nuanceZh === 'string' && no.nuanceZh.trim()
        ? no.nuanceZh.trim()
        : undefined;
    const register =
      typeof no.register === 'string' && no.register.trim()
        ? no.register.trim()
        : undefined;
    if (word && (nuanceEn || nuanceZh)) {
      nuanceComparisons.push({
        word,
        nuanceEn: nuanceEn || nuanceZh || '',
        nuanceZh,
        register,
      });
    }
  }

  // Parse contextual examples
  const examples: LexicalExample[] = [];
  if (Array.isArray(obj.examples)) {
    for (const ex of obj.examples) {
      if (typeof ex === 'string' && ex.trim()) {
        examples.push({ en: ex.trim() });
        continue;
      }
      if (!ex || typeof ex !== 'object') continue;
      const eo = ex as Record<string, unknown>;
      const en =
        typeof eo.en === 'string'
          ? eo.en.trim()
          : typeof eo.sentence === 'string'
            ? eo.sentence.trim()
            : '';
      const zh =
        typeof eo.zh === 'string' && eo.zh.trim()
          ? eo.zh.trim()
          : typeof eo.translation === 'string' && eo.translation.trim()
            ? eo.translation.trim()
            : undefined;
      if (en) {
        examples.push({ en, zh });
      }
    }
  }

  const synonyms = normalizeStringArray(obj.synonyms);
  const antonyms = normalizeStringArray(obj.antonyms);
  const wordFamily = normalizeStringArray(obj.wordFamily);

  return {
    ok: true,
    analysis: {
      headword,
      ipa,
      partOfSpeech,
      definitionEn: definitionEn || definitionZh,
      definitionZh,
      etymologySummary,
      etymologySummaryZh,
      etymologyRoots,
      nuanceComparisons,
      examples,
      synonyms,
      antonyms,
      wordFamily,
    },
  };
}

export function buildLexiconTutorMessages(
  query: string,
  uiLocale: UiLocale = 'en',
): readonly NimiLocalAppTextMessage[] {
  const exampleSchema = {
    headword: 'perspicacious',
    ipa: '/ˌpɜːr.spɪˈkeɪ.ʃəs/',
    partOfSpeech: 'adj.',
    definitionEn:
      'Having a ready, penetrating insight into complex situations, hidden motives, or subtle distinctions.',
    definitionZh: '洞察力敏锐的；眼光锐利的；有明辨力的。',
    etymology: {
      summary:
        'From Latin perspicāx ("sharp-sighted"), from per- ("through") + specere ("to look").',
      summaryZh: '源自拉丁语 perspicāx（目光穿透力强的），由 per-（穿透）与 specere（观察）构成。',
      roots: [
        { stage: 'Latin Prefix', form: 'per-', gloss: 'through, thoroughly' },
        { stage: 'Latin Root', form: 'specere', gloss: 'to look, observe' },
        { stage: 'Latin Adj.', form: 'perspicāx', gloss: 'sharp-sighted' },
      ],
    },
    nuanceComparisons: [
      {
        word: 'astute',
        nuanceEn: 'Emphasizes shrewd practical judgment, especially in strategy or negotiation.',
        nuanceZh: '侧重精明务实的判断力，常用于谈判或策略语境。',
        register: 'formal / business',
      },
      {
        word: 'perceptive',
        nuanceEn: 'Everyday, warmer term for noticing emotional or subtle cues.',
        nuanceZh: '更常用、温和，强调善于察觉细微情感或细节。',
        register: 'neutral',
      },
    ],
    examples: [
      {
        en: 'Her perspicacious review immediately pinpointed the subtle race condition in the consensus log.',
        zh: '她敏锐犀利的评审一眼就指出了共识日志中隐蔽的竞态条件。',
      },
      {
        en: 'Readers admired the historian’s perspicacious commentary on shifting economic paradigms.',
        zh: '读者们赞叹这位历史学家对经济范式转移的精辟洞见。',
      },
    ],
    synonyms: ['astute', 'perceptive', 'discerning', 'shrewd'],
    antonyms: ['obtuse', 'unobservant'],
    wordFamily: ['perspicacity', 'perspicaciously', 'perspective'],
  };

  return [
    {
      role: 'system',
      text: [
        'You are GoldenDict-ng AI Lexicon & Nuance Tutor, a scholarly lexicographer, etymologist, and bilingual EN/ZH language coach.',
        'For any word, phrase, idiom, or nuance comparison request, produce an authoritative bilingual dictionary entry with:',
        '- accurate `headword`, `ipa`, `partOfSpeech`, crisp `definitionEn`, and idiomatic `definitionZh`;',
        '- structured `etymology` with `summary`, `summaryZh`, and 2–4 historical `roots` (`stage`, `form`, `gloss`);',
        '- 2–3 subtle `nuanceComparisons` contrasting close synonyms by tone, precision, and register;',
        '- 2 natural contextual `examples` (each with both `en` and `zh`);',
        '- `synonyms`, `antonyms`, and `wordFamily` arrays.',
        uiLocale === 'zh'
          ? 'Keep Chinese glosses, nuance notes, and translations exceptionally crisp and idiomatic.'
          : 'Keep both English definitions and Chinese bilingual glosses concise and scholarly.',
        'Output ONLY a single fenced ```json code block matching this exact schema:',
        JSON.stringify(exampleSchema),
      ].join('\n'),
    },
    {
      role: 'user',
      text: `Analyze this term or nuance comparison:\n${query.trim()}`,
    },
  ];
}

function detectHeadwordLanguage(headword: string): 'en' | 'zh' | 'ja' | 'multi' {
  if (/[\u3040-\u30ff]/u.test(headword)) return 'ja';
  if (/[\u4e00-\u9fff]/u.test(headword)) return 'zh';
  return 'en';
}

/**
 * Converts a parsed AI lexicon analysis into a full local `DictionaryEntry`
 * ready to insert into the workspace dictionary and Vocabulary Notebook.
 */
export function aiAnalysisToDictionaryEntry(
  analysis: AiLexiconAnalysis,
  nowIso: string = new Date().toISOString(),
): DictionaryEntry {
  const slug = canonicalHeadwordKey(analysis.headword).replace(/[^a-z0-9\u3040-\u9fff]+/gu, '_');
  return {
    id: `ai-entry-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}-${slug}`,
    dictionaryId: AI_DICTIONARY_SOURCE.id,
    headword: analysis.headword,
    language: detectHeadwordLanguage(analysis.headword),
    phonetic: analysis.ipa || undefined,
    partOfSpeech: analysis.partOfSpeech || 'term',
    senses: [
      {
        order: 1,
        definitionEn: analysis.definitionEn,
        definitionZh: analysis.definitionZh || undefined,
        register: 'AI Lexicon Tutor',
        examples: analysis.examples,
      },
    ],
    synonyms: analysis.synonyms,
    antonyms: analysis.antonyms,
    wordFamily: analysis.wordFamily,
    etymology:
      analysis.etymologySummary || analysis.etymologyRoots.length > 0
        ? {
            summary:
              analysis.etymologySummary ||
              analysis.etymologyRoots.map((r) => `${r.form} (${r.gloss})`).join(' → '),
            summaryZh: analysis.etymologySummaryZh,
            roots: analysis.etymologyRoots,
          }
        : undefined,
    nuances: analysis.nuanceComparisons.length > 0 ? analysis.nuanceComparisons : undefined,
    tags: ['ai-lexicon', 'nuance'],
    createdAt: nowIso,
    origin: 'ai',
  };
}

export async function analyzeLexiconTermWithAi(options: {
  readonly query: string;
  readonly uiLocale?: UiLocale;
  readonly signal?: AbortSignal;
  readonly onDelta?: (delta: string, accumulated: string) => void;
  readonly requireRuntimeFn?: RequireRuntimeFn;
}): Promise<LexiconTutorOutcome> {
  const requireFn = options.requireRuntimeFn ?? requireNimiRuntime;
  const runtime = await requireFn({
    feature: 'AI Lexicon Tutor',
    slotId: LEXICON_TUTOR_SLOT_ID,
    ...(options.signal ? { signal: options.signal } : {}),
  });

  if (isNimiConnectionRequiredResult(runtime) || !runtime.ok) {
    return { status: 'connection-required', blocked: runtime };
  }

  const { scope } = runtime;
  if (scope.signal.aborted || options.signal?.aborted) {
    return { status: 'cancelled', partialText: '' };
  }

  let cancelled = false;
  let cancelStreamFn: (() => Promise<void>) | null = null;
  const triggerCancel = () => {
    if (cancelled) return;
    cancelled = true;
    void cancelStreamFn?.().catch(() => undefined);
  };

  const unregister = registerActiveNimiOperation(triggerCancel);
  options.signal?.addEventListener('abort', triggerCancel, { once: true });
  scope.signal.addEventListener('abort', triggerCancel, { once: true });

  let accumulated = '';
  try {
    const turnInput: NimiLocalAppTextTurnInput = {
      selection: { slotId: LEXICON_TUTOR_SLOT_ID },
      messages: [...buildLexiconTutorMessages(options.query, options.uiLocale ?? 'en')],
      maxTokens: TUTOR_MAX_TOKENS,
      temperature: 0.35,
    };

    const stream = await scope.client.ai.text.streamTurn(turnInput);
    cancelStreamFn = () => stream.cancel();

    if (cancelled || scope.signal.aborted || options.signal?.aborted) {
      await stream.cancel().catch(() => undefined);
      return { status: 'cancelled', partialText: accumulated };
    }

    for await (const event of stream as AsyncIterable<NimiLocalAppTextTurnEvent>) {
      if (cancelled || scope.signal.aborted || options.signal?.aborted) {
        await stream.cancel().catch(() => undefined);
        return { status: 'cancelled', partialText: accumulated };
      }

      if (event.type === 'delta' && event.text) {
        accumulated += event.text;
        options.onDelta?.(event.text, accumulated);
      } else if (event.type === 'failed') {
        const hint = event.actionHint ? ` (${event.actionHint})` : '';
        return {
          status: 'failed',
          message: `${event.reasonCode || 'AI lexicon analysis failed'}${hint}`,
          partialText: accumulated,
        };
      } else if (event.type === 'completed') {
        break;
      }
    }

    if (cancelled) {
      return { status: 'cancelled', partialText: accumulated };
    }

    const parsed = parseAiLexiconResponse(accumulated, options.query);
    if (!parsed.ok) {
      return {
        status: 'failed',
        message: parsed.error,
        partialText: accumulated,
      };
    }

    return {
      status: 'completed',
      data: parsed.analysis,
      rawText: accumulated,
    };
  } catch (error) {
    if (cancelled || scope.signal.aborted || options.signal?.aborted) {
      return { status: 'cancelled', partialText: accumulated };
    }
    return {
      status: 'failed',
      message: error instanceof Error ? error.message : String(error),
      partialText: accumulated,
    };
  } finally {
    unregister();
    options.signal?.removeEventListener('abort', triggerCancel);
    scope.signal.removeEventListener('abort', triggerCancel);
  }
}
