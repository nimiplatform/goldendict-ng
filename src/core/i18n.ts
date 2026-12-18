import type { UiLocale } from './types';

export interface UiStrings {
  readonly appTagline: string;
  readonly searchPlaceholder: string;
  readonly searchPrefix: string;
  readonly searchSubstring: string;
  readonly searchFulltext: string;
  readonly entriesIndexed: string;
  readonly importDict: string;
  readonly notebook: string;
  readonly aiTutorBtn: string;
  readonly themeAuto: string;
  readonly themeLight: string;
  readonly themeDark: string;
  readonly tabMatches: string;
  readonly tabHistory: string;
  readonly tabNotebook: string;
  readonly dictionariesTitle: string;
  readonly enableAll: string;
  readonly activeSourcesCount: (active: number, total: number) => string;
  readonly noMatchesTitle: string;
  readonly noMatchesHint: string;
  readonly askAiAboutQuery: (query: string) => string;
  readonly lemmatizedBanner: (query: string, lemma: string) => string;
  readonly aliasMatchedBanner: (query: string, alias: string) => string;
  readonly pronounceBtn: string;
  readonly savedInNotebook: string;
  readonly saveToNotebook: string;
  readonly nuanceWithAi: string;
  readonly sensesHeading: string;
  readonly etymologyTreeHeading: string;
  readonly nuanceContrastsHeading: string;
  readonly synonymsLabel: string;
  readonly antonymsLabel: string;
  readonly wordFamilyLabel: string;
  readonly clickWordHint: string;
  readonly personalNoteLabel: string;
  readonly personalNotePlaceholder: string;
  readonly historyEmpty: string;
  readonly clearHistory: string;
  readonly notebookEmpty: string;
  readonly notebookTitle: string;
  readonly exportAnkiTsv: string;
  readonly exportJson: string;
  readonly close: string;
  readonly importTitle: string;
  readonly importSubtitle: string;
  readonly importSourceNameLabel: string;
  readonly importFormatLabel: string;
  readonly importPasteLabel: string;
  readonly importUploadFile: string;
  readonly importLoadSample: string;
  readonly importConfirmBtn: (count: number) => string;
  readonly aiDrawerTitle: string;
  readonly aiDrawerSubtitle: string;
  readonly aiInputLabel: string;
  readonly aiInputPlaceholder: string;
  readonly aiSampleBtn: string;
  readonly aiAnalyzeBtn: string;
  readonly aiStopBtn: string;
  readonly aiSaveBtn: string;
  readonly aiStreamingHint: string;
  readonly aiNotice: string;
  readonly aiExamplesHeading: string;
  readonly aiNoHistoryYet: string;
  readonly removeLabel: string;
  readonly jumpToDicts: string;
  readonly sourcesLabel: string;
}

const EN_STRINGS: UiStrings = {
  appTagline: 'Multi-Dictionary Studio',
  searchPlaceholder: 'Look up words, lemmas (running, matrices), 中文 or 日本語…',
  searchPrefix: 'Prefix',
  searchSubstring: 'Substring',
  searchFulltext: 'Full-text',
  entriesIndexed: 'entries',
  importDict: 'Import',
  notebook: 'Notebook',
  aiTutorBtn: 'AI Lexicon Tutor',
  themeAuto: 'Auto',
  themeLight: 'Light',
  themeDark: 'Dark',
  tabMatches: 'Headwords',
  tabHistory: 'History',
  tabNotebook: 'Saved',
  dictionariesTitle: 'Dictionaries',
  enableAll: 'All on',
  activeSourcesCount: (active, total) => `${active}/${total} active`,
  noMatchesTitle: 'No matching entries in enabled dictionaries',
  noMatchesHint: 'Try switching to Full-text search, enabling more dictionaries, or consulting the AI Lexicon Tutor.',
  askAiAboutQuery: (q) => `Analyze "${q}" with AI Tutor`,
  lemmatizedBanner: (q, lemma) => `Morphological lemma: "${q}" → "${lemma}"`,
  aliasMatchedBanner: (q, alias) => `Matched alias "${alias}" for "${q}"`,
  pronounceBtn: 'Pronounce',
  savedInNotebook: 'Saved in Notebook',
  saveToNotebook: 'Save Word',
  nuanceWithAi: 'Nuance & Etymology',
  sensesHeading: 'Definitions & Examples',
  etymologyTreeHeading: 'Etymology Tree',
  nuanceContrastsHeading: 'Synonym Nuance Contrasts',
  synonymsLabel: 'Synonyms',
  antonymsLabel: 'Antonyms',
  wordFamilyLabel: 'Word Family',
  clickWordHint: 'Tip: Click any highlighted word inside definitions to jump directly to its entry.',
  personalNoteLabel: 'Vocabulary Notebook Note',
  personalNotePlaceholder: 'Add a personal usage cue, mnemonic, or context note…',
  historyEmpty: 'No lookups yet. Select any word to build your lookup trail.',
  clearHistory: 'Clear',
  notebookEmpty: 'Your Vocabulary Notebook is empty. Bookmark any entry or save an AI analysis.',
  notebookTitle: 'Vocabulary Notebook',
  exportAnkiTsv: 'Export Anki TSV',
  exportJson: 'Export JSON',
  close: 'Close',
  importTitle: 'Import Custom Dictionary',
  importSubtitle: 'Load ABBYY Lingvo .dsl, StarDict .tsv tabfiles, or GoldenDict .json glossaries locally.',
  importSourceNameLabel: 'Dictionary Name',
  importFormatLabel: 'Format',
  importPasteLabel: 'Dictionary Source Text',
  importUploadFile: 'Choose File (.dsl / .tsv / .json)',
  importLoadSample: 'Load Sample',
  importConfirmBtn: (count) => `Import ${count} ${count === 1 ? 'Entry' : 'Entries'}`,
  aiDrawerTitle: 'AI Lexicon & Nuance Tutor',
  aiDrawerSubtitle: 'Deep bilingual definitions, etymology roots, synonym contrasts & contextual examples',
  aiInputLabel: 'Word, idiom, or nuance comparison',
  aiInputPlaceholder: 'e.g. perspicacious, or "ephemeral vs transient vs evanescent"',
  aiSampleBtn: 'Load Sample',
  aiAnalyzeBtn: 'Analyze Term',
  aiStopBtn: 'Stop',
  aiSaveBtn: 'Save Entry to Local Dictionary',
  aiStreamingHint: 'Streaming lexical analysis from your selected Nimi model…',
  aiNotice: 'AI-generated lexical insights come from your selected Nimi model. Review before saving.',
  aiExamplesHeading: 'Contextual Examples',
  aiNoHistoryYet: 'Ready to inspect any English, Chinese, Japanese, or technical term.',
  removeLabel: 'Remove',
  jumpToDicts: 'Sources:',
  sourcesLabel: 'sources',
};

const ZH_STRINGS: UiStrings = {
  appTagline: '多词典聚合查阅',
  searchPlaceholder: '检索词条、词形还原 (running, matrices)、中文或日语词头…',
  searchPrefix: '前缀',
  searchSubstring: '子串',
  searchFulltext: '全文',
  entriesIndexed: '词条',
  importDict: '导入词典',
  notebook: '生词本',
  aiTutorBtn: 'AI 词源导师',
  themeAuto: '自动',
  themeLight: '浅色',
  themeDark: '深色',
  tabMatches: '词头',
  tabHistory: '历史',
  tabNotebook: '收藏',
  dictionariesTitle: '词典源',
  enableAll: '全部开启',
  activeSourcesCount: (active, total) => `已启用 ${active}/${total}`,
  noMatchesTitle: '当前已启用词典中未找到匹配词条',
  noMatchesHint: '可切换为「全文」检索、启用更多词典源，或调用 AI 词源导师解析该词条。',
  askAiAboutQuery: (q) => `使用 AI 导师深度解析「${q}」`,
  lemmatizedBanner: (q, lemma) => `词形还原匹配：「${q}」→「${lemma}」`,
  aliasMatchedBanner: (q, alias) => `通过别名/读音「${alias}」匹配「${q}」`,
  pronounceBtn: '朗读发音',
  savedInNotebook: '已收藏至生词本',
  saveToNotebook: '收藏生词',
  nuanceWithAi: 'AI 语境辨析',
  sensesHeading: '释义与双语例句',
  etymologyTreeHeading: '词源演进树',
  nuanceContrastsHeading: '近义词细微辨析',
  synonymsLabel: '近义词',
  antonymsLabel: '反义词',
  wordFamilyLabel: '同根词族',
  clickWordHint: '提示：点击释义中的高亮词或同根词即可直接跳转至对应词条。',
  personalNoteLabel: '生词本笔记',
  personalNotePlaceholder: '记录个人记忆线索、搭配提示或出处笔记…',
  historyEmpty: '暂无查词记录，点击任意词条开始浏览。',
  clearHistory: '清空',
  notebookEmpty: '生词本暂无收藏词条。点击词条右上角星标或保存 AI 解析结果即可添加。',
  notebookTitle: '个人生词本',
  exportAnkiTsv: '导出 Anki TSV',
  exportJson: '导出 JSON',
  close: '关闭',
  importTitle: '导入自定义词典',
  importSubtitle: '在本地解析 ABBYY Lingvo .dsl、StarDict .tsv 制表符词表或 .json 词典。',
  importSourceNameLabel: '词典名称',
  importFormatLabel: '词典格式',
  importPasteLabel: '词典源文本',
  importUploadFile: '选择本地文件 (.dsl / .tsv / .json)',
  importLoadSample: '载入示例',
  importConfirmBtn: (count) => `导入 ${count} 条词条`,
  aiDrawerTitle: 'AI 词源与语境辨析导师',
  aiDrawerSubtitle: '生成音标、双语释义、词根演进、近义词辨析与地道例句，一键存入本地词典',
  aiInputLabel: '输入词语、习语或近义词对比',
  aiInputPlaceholder: '例如：perspicacious，或 "ephemeral vs transient vs evanescent"',
  aiSampleBtn: '填入示例词',
  aiAnalyzeBtn: '深度解析',
  aiStopBtn: '停止生成',
  aiSaveBtn: '一键存入本地词典与生词本',
  aiStreamingHint: '正在通过所选 Nimi 模型流式生成词条解析…',
  aiNotice: 'AI 词源与辨析内容由你所选的 Nimi 模型生成，保存前请核对专业释义。',
  aiExamplesHeading: '语境例句',
  aiNoHistoryYet: '支持英文、中文、日文与专业技术术语的词源和语境解析。',
  removeLabel: '移除',
  jumpToDicts: '词典跳转：',
  sourcesLabel: '部词典',
};

export function getUiStrings(locale: UiLocale): UiStrings {
  return locale === 'zh' ? ZH_STRINGS : EN_STRINGS;
}
