import { describe, expect, it } from 'vitest';
import {
  exportNotebookToAnkiTsv,
  exportNotebookToJson,
  importCustomDictionary,
  parseDslDictionary,
  parseJsonDictionary,
  parseTsvDictionary,
  SAMPLE_DSL_SNIPPET,
  SAMPLE_JSON_SNIPPET,
  SAMPLE_TSV_SNIPPET,
} from './importers';
import { SEED_ENTRIES, SEED_NOTEBOOK } from './seedData';

describe('Custom Dictionary Importers (DSL / StarDict-TSV / JSON) & Notebook Exporters', () => {
  it('parses ABBYY Lingvo .dsl format with metadata, IPA, POS, senses, and examples', () => {
    const parsed = parseDslDictionary(SAMPLE_DSL_SNIPPET, 'dict-dsl-test');
    expect(parsed.format).toBe('dsl');
    expect(parsed.dictionaryName).toBe('Custom Philology & Literature (DSL)');
    expect(parsed.entries).toHaveLength(2);
    expect(parsed.entries[0]?.headword).toBe('apricity');
    expect(parsed.entries[0]?.phonetic).toBe('/əˈprɪs.ɪ.ti/');
    expect(parsed.entries[0]?.partOfSpeech).toBe('n.');
    expect(parsed.entries[0]?.senses[0]?.definitionEn).toContain('warmth of the sun in winter');
    expect(parsed.entries[0]?.senses[0]?.examples[0]?.en).toContain('apricity');
  });

  it('parses StarDict 2-column and extended 6-column TSV tabfiles', () => {
    const extended = parseTsvDictionary(SAMPLE_TSV_SNIPPET, 'dict-tsv-test', 'Aesthetic Words');
    expect(extended.entries).toHaveLength(2);
    expect(extended.entries[0]?.headword).toBe('sonder');
    expect(extended.entries[0]?.phonetic).toBe('/ˈsɒn.dər/');
    expect(extended.entries[0]?.senses[0]?.definitionZh).toContain('众生感');
    expect(extended.entries[0]?.senses[0]?.examples[0]?.en).toContain('sonder');

    const simple = parseTsvDictionary(
      'quorum\tMinimum votes required to commit.\\nUsed in Raft consensus.',
      'dict-tsv-2',
    );
    expect(simple.entries).toHaveLength(1);
    expect(simple.entries[0]?.senses).toHaveLength(2);
  });

  it('parses GoldenDict JSON format and auto-detects formats cleanly', () => {
    const parsed = importCustomDictionary('auto', SAMPLE_JSON_SNIPPET, 'dict-json-test');
    expect(parsed.format).toBe('json');
    expect(parsed.dictionaryName).toBe('Custom Systems Terms (JSON)');
    expect(parsed.entries).toHaveLength(1);
    expect(parsed.entries[0]?.headword).toBe('backpressure');
    expect(parsed.entries[0]?.synonyms).toContain('flow-control');

    expect(() => parseJsonDictionary('{ broken json', 'dict-bad')).toThrow(/Invalid JSON/i);
  });

  it('exports Vocabulary Notebook to Anki-ready TSV and portable JSON', () => {
    const tsv = exportNotebookToAnkiTsv(SEED_ENTRIES, SEED_NOTEBOOK);
    const lines = tsv.split('\n');
    expect(lines).toHaveLength(SEED_NOTEBOOK.length);

    const firstCols = lines[0]!.split('\t');
    expect(firstCols).toHaveLength(3);
    expect(firstCols[0]).toContain('ephemeral');
    expect(firstCols[0]).toContain('/ɪˈfɛm.ər.əl/');
    expect(firstCols[1]).toContain('Note:');
    expect(firstCols[2]).toContain('goldendict-ng');

    const jsonText = exportNotebookToJson(SEED_ENTRIES, SEED_NOTEBOOK);
    const parsed = JSON.parse(jsonText) as {
      schema: string;
      count: number;
      items: { headword: string }[];
    };
    expect(parsed.schema).toBe('goldendict-ng.notebook.v1');
    expect(parsed.count).toBe(SEED_NOTEBOOK.length);
    expect(parsed.items.map((i) => i.headword)).toEqual(['ephemeral', '推敲', '侘寂']);
  });
});
