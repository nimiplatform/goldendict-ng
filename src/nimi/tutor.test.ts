import { describe, expect, it, vi } from 'vitest';
import {
  aiAnalysisToDictionaryEntry,
  analyzeLexiconTermWithAi,
  LEXICON_TUTOR_SLOT_ID,
  parseAiLexiconResponse,
  TUTOR_MAX_TOKENS,
} from './tutor';

const SAMPLE_AI_JSON = JSON.stringify({
  headword: 'perspicacious',
  ipa: '/ˌpɜːr.spɪˈkeɪ.ʃəs/',
  partOfSpeech: 'adj.',
  definitionEn: 'Having keen, penetrating insight into subtle distinctions.',
  definitionZh: '洞察力敏锐的；眼光锐利的。',
  etymology: {
    summary: 'From Latin perspicāx (per- "through" + specere "to look").',
    summaryZh: '源自拉丁语 perspicāx（穿透观察）。',
    roots: [
      { stage: 'Latin Prefix', form: 'per-', gloss: 'through' },
      { stage: 'Latin Root', form: 'specere', gloss: 'to look' },
    ],
  },
  nuanceComparisons: [
    {
      word: 'astute',
      nuanceEn: 'Shrewd practical judgment in negotiations or strategy.',
      nuanceZh: '侧重谈判与策略中的精明判断。',
      register: 'formal',
    },
    {
      word: 'perceptive',
      nuanceEn: 'Everyday warm word for noticing subtle social cues.',
      nuanceZh: '日常用词，善于察觉细微线索。',
      register: 'neutral',
    },
  ],
  examples: [
    {
      en: 'Her perspicacious critique caught the flaw in seconds.',
      zh: '她敏锐的点评在几秒内就发现了漏洞。',
    },
    {
      en: 'A perspicacious editor balances clarity with nuance.',
      zh: '洞察敏锐的编辑能在清晰与微妙之间取得平衡。',
    },
  ],
  synonyms: ['astute', 'perceptive', 'discerning'],
  antonyms: ['obtuse'],
  wordFamily: ['perspicacity', 'perspicaciously'],
});

describe('AI Lexicon & Nuance Tutor', () => {
  it('parses fenced and lenient JSON lexical entries cleanly and converts them to DictionaryEntry', () => {
    const fenced = `Here is your entry:\n\`\`\`json\n${SAMPLE_AI_JSON}\n\`\`\``;
    const parsed = parseAiLexiconResponse(fenced, 'perspicacious');
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.analysis.headword).toBe('perspicacious');
    expect(parsed.analysis.ipa).toBe('/ˌpɜːr.spɪˈkeɪ.ʃəs/');
    expect(parsed.analysis.definitionZh).toContain('洞察力敏锐的');
    expect(parsed.analysis.etymologyRoots).toHaveLength(2);
    expect(parsed.analysis.nuanceComparisons).toHaveLength(2);
    expect(parsed.analysis.examples).toHaveLength(2);

    const entry = aiAnalysisToDictionaryEntry(parsed.analysis);
    expect(entry.dictionaryId).toBe('dict-ai-lexicon');
    expect(entry.origin).toBe('ai');
    expect(entry.senses[0]?.examples).toHaveLength(2);
    expect(entry.etymology?.roots).toHaveLength(2);
    expect(entry.nuances).toHaveLength(2);
  });

  it('rejects missing JSON blocks and malformed payloads cleanly', () => {
    const missing = parseAiLexiconResponse('Just prose without structured output.');
    expect(missing.ok).toBe(false);

    const broken = parseAiLexiconResponse('```json\n{"headword": "oops"\n```');
    expect(broken.ok).toBe(false);

    const incomplete = parseAiLexiconResponse('{"headword": "onlyword"}');
    expect(incomplete.ok).toBe(false);
  });

  it('gates AI analysis with requireNimiRuntime(lexicon_tutor) and streams with maxTokens 2048', async () => {
    const streamTurn = vi.fn().mockResolvedValue({
      cancel: vi.fn().mockResolvedValue(undefined),
      async *[Symbol.asyncIterator]() {
        yield { type: 'delta', text: '```json\n' };
        yield { type: 'delta', text: SAMPLE_AI_JSON };
        yield { type: 'delta', text: '\n```' };
        yield { type: 'completed' };
      },
    });

    const controller = new AbortController();
    const requireRuntimeFn = vi.fn().mockResolvedValue({
      ok: true,
      scope: {
        signal: controller.signal,
        client: { ai: { text: { streamTurn } } },
      },
    });

    const deltas: string[] = [];
    const outcome = await analyzeLexiconTermWithAi({
      query: 'perspicacious',
      uiLocale: 'en',
      onDelta: (d) => deltas.push(d),
      requireRuntimeFn: requireRuntimeFn as never,
    });

    expect(requireRuntimeFn).toHaveBeenCalledWith({
      feature: 'AI Lexicon Tutor',
      slotId: LEXICON_TUTOR_SLOT_ID,
    });
    expect(streamTurn).toHaveBeenCalledTimes(1);
    const turnArg = streamTurn.mock.calls[0]?.[0] as {
      selection: { slotId: string };
      maxTokens: number;
    };
    expect(turnArg.selection.slotId).toBe('lexicon_tutor');
    expect(turnArg.maxTokens).toBe(TUTOR_MAX_TOKENS);
    expect(TUTOR_MAX_TOKENS).toBe(2048);

    expect(deltas.length).toBe(3);
    expect(outcome.status).toBe('completed');
    if (outcome.status === 'completed') {
      expect(outcome.data.headword).toBe('perspicacious');
    }
  });
});
