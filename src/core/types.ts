export type DictionaryCategory =
  | 'academic'
  | 'bilingual'
  | 'etymology'
  | 'technical'
  | 'idioms'
  | 'ai'
  | 'custom';

export interface DictionarySource {
  readonly id: string;
  readonly name: string;
  readonly nameZh: string;
  readonly shortCode: string;
  readonly description: string;
  readonly descriptionZh: string;
  readonly category: DictionaryCategory;
  readonly accentColor: string;
  readonly enabled: boolean;
  readonly order: number;
  readonly builtin: boolean;
}

export interface LexicalExample {
  readonly en: string;
  readonly zh?: string;
}

export interface LexicalSense {
  readonly order: number;
  readonly definitionEn: string;
  readonly definitionZh?: string;
  readonly register?: string;
  readonly examples: readonly LexicalExample[];
}

export interface EtymologyNode {
  readonly stage: string;
  readonly form: string;
  readonly gloss: string;
}

export interface EtymologyInfo {
  readonly summary: string;
  readonly summaryZh?: string;
  readonly roots: readonly EtymologyNode[];
}

export interface NuanceContrast {
  readonly word: string;
  readonly nuanceEn: string;
  readonly nuanceZh?: string;
  readonly register?: string;
}

export interface DictionaryEntry {
  readonly id: string;
  readonly dictionaryId: string;
  readonly headword: string;
  readonly language: 'en' | 'zh' | 'ja' | 'multi';
  readonly phonetic?: string;
  readonly phoneticUk?: string;
  readonly partOfSpeech: string;
  readonly aliases?: readonly string[];
  readonly senses: readonly LexicalSense[];
  readonly synonyms: readonly string[];
  readonly antonyms: readonly string[];
  readonly wordFamily: readonly string[];
  readonly etymology?: EtymologyInfo;
  readonly nuances?: readonly NuanceContrast[];
  readonly tags: readonly string[];
  readonly createdAt: string;
  readonly origin: 'builtin' | 'imported' | 'ai';
}

export type SearchMode = 'prefix' | 'substring' | 'fulltext';

export interface LemmatizationResult {
  readonly original: string;
  readonly normalized: string;
  readonly lemma: string;
  readonly candidates: readonly string[];
  readonly wasLemmatized: boolean;
}

export interface AggregatedLookupHit {
  readonly headword: string;
  readonly canonicalKey: string;
  readonly language: 'en' | 'zh' | 'ja' | 'multi';
  readonly phonetic?: string;
  readonly primaryPos: string;
  readonly snippetEn: string;
  readonly snippetZh?: string;
  readonly dictionaryIds: readonly string[];
  readonly entries: readonly DictionaryEntry[];
  readonly score: number;
  readonly matchedViaLemma?: string;
  readonly matchedAlias?: string;
  readonly matchType: 'exact' | 'lemma' | 'alias' | 'prefix' | 'substring' | 'fulltext';
}

export interface NotebookItem {
  readonly headword: string;
  readonly canonicalKey: string;
  readonly note: string;
  readonly tags: readonly string[];
  readonly savedAt: string;
}

export interface HistoryItem {
  readonly headword: string;
  readonly query: string;
  readonly lookedUpAt: string;
}

export type UiLocale = 'en' | 'zh';
export type ThemePreference = 'auto' | 'light' | 'dark';

export interface GoldenDictWorkspaceState {
  readonly schemaVersion: 1;
  readonly dictionaries: readonly DictionarySource[];
  readonly entries: readonly DictionaryEntry[];
  readonly notebook: readonly NotebookItem[];
  readonly history: readonly HistoryItem[];
  readonly uiLocale: UiLocale;
  readonly theme: ThemePreference;
}
