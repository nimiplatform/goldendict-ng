import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronRight,
  GitBranch,
  Scale,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  canonicalHeadwordKey,
  getEnabledDictionaryIdSet,
  tokenizeDefinitionForLinks,
} from '@/core/dictionary';
import type { UiStrings } from '@/core/i18n';
import { speakHeadword } from '@/core/speech';
import type {
  AggregatedLookupHit,
  DictionaryEntry,
  DictionarySource,
  NotebookItem,
  UiLocale,
} from '@/core/types';

export interface ArticlePaneProps {
  readonly query: string;
  readonly activeHit: AggregatedLookupHit | null;
  readonly entriesForHeadword: readonly DictionaryEntry[];
  readonly allEntries: readonly DictionaryEntry[];
  readonly dictionaries: readonly DictionarySource[];
  readonly notebookItem: NotebookItem | null;
  readonly uiLocale: UiLocale;
  readonly strings: UiStrings;
  readonly onJumpToWord: (word: string) => void;
  readonly onToggleBookmark: (headword: string, tags: readonly string[]) => void;
  readonly onUpdateNote: (headword: string, note: string) => void;
  readonly onAskAiTutor: (term: string) => void;
}

export function ArticlePane({
  query,
  activeHit,
  entriesForHeadword,
  allEntries,
  dictionaries,
  notebookItem,
  uiLocale,
  strings,
  onJumpToWord,
  onToggleBookmark,
  onUpdateNote,
  onAskAiTutor,
}: ArticlePaneProps) {
  const [collapsedDicts, setCollapsedDicts] = useState<Record<string, boolean>>({});
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const dictById = useMemo(
    () => new Map(dictionaries.map((d) => [d.id, d])),
    [dictionaries],
  );
  const enabledIds = useMemo(
    () => getEnabledDictionaryIdSet(dictionaries),
    [dictionaries],
  );

  const headword = activeHit?.headword ?? entriesForHeadword[0]?.headword ?? null;

  const handleSpeak = (accent?: 'us' | 'uk') => {
    if (!headword) return;
    const primary = entriesForHeadword[0];
    const result = speakHeadword(headword, primary?.language, accent);
    if (!result.ok) {
      setSpeechNotice(result.message);
    } else {
      setSpeechNotice(null);
    }
  };

  const toggleCollapse = (entryId: string) => {
    setCollapsedDicts((prev) => ({ ...prev, [entryId]: !prev[entryId] }));
  };

  if (!headword || entriesForHeadword.length === 0) {
    const trimmedQuery = query.trim();
    return (
      <main className="flex flex-1 flex-col items-center justify-center p-8 text-center">
        <div
          className="gd-surface max-w-md rounded-2xl p-6"
          style={{ borderColor: 'var(--gd-border)' }}
        >
          <BookOpen
            className="mx-auto h-10 w-10"
            style={{ color: 'var(--gd-gold)' }}
          />
          <h2 className="mt-3 text-base font-bold">{strings.noMatchesTitle}</h2>
          <p
            className="mt-1.5 text-sm leading-relaxed"
            style={{ color: 'var(--gd-text-muted)' }}
          >
            {strings.noMatchesHint}
          </p>
          {trimmedQuery && (
            <button
              type="button"
              onClick={() => onAskAiTutor(trimmedQuery)}
              className="gd-btn-gold mt-4 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{strings.askAiAboutQuery(trimmedQuery)}</span>
            </button>
          )}
        </div>
      </main>
    );
  }

  const primaryPhonetic =
    entriesForHeadword.find((e) => e.phonetic)?.phonetic ?? undefined;
  const ukPhonetic =
    entriesForHeadword.find((e) => e.phoneticUk)?.phoneticUk ?? undefined;
  const combinedTags = Array.from(
    new Set(entriesForHeadword.flatMap((e) => e.tags)),
  );
  const isBookmarked = Boolean(notebookItem);

  const renderLinkedText = (text: string) => {
    const tokens = tokenizeDefinitionForLinks(
      text,
      allEntries,
      headword,
      enabledIds,
    );
    return tokens.map((tok, idx) =>
      tok.targetHeadword ? (
        <button
          key={`${idx}-${tok.text}`}
          type="button"
          onClick={() => onJumpToWord(tok.targetHeadword!)}
          className="gd-word-link"
          title={`Jump to "${tok.targetHeadword}"`}
        >
          {tok.text}
        </button>
      ) : (
        <span key={`${idx}-plain`}>{tok.text}</span>
      ),
    );
  };

  return (
    <main className="gd-scrollbar flex-1 overflow-y-auto px-4 py-5 sm:px-7">
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Headword Hero Card */}
        <section className="gd-surface rounded-2xl p-5">
          {activeHit?.matchedViaLemma && query.trim() && (
            <div
              className="mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--gd-gold-soft)',
                color: 'var(--gd-gold-ink)',
              }}
            >
              <span>{strings.lemmatizedBanner(query.trim(), activeHit.matchedViaLemma)}</span>
            </div>
          )}

          {activeHit?.matchedAlias && query.trim() && !activeHit.matchedViaLemma && (
            <div
              className="mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--gd-gold-soft)',
                color: 'var(--gd-gold-ink)',
              }}
            >
              <span>{strings.aliasMatchedBanner(query.trim(), activeHit.matchedAlias)}</span>
            </div>
          )}

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="gd-serif text-3xl font-bold tracking-tight sm:text-4xl">
                  {headword}
                </h1>
                <span
                  className="gd-mono rounded-md px-2 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--gd-surface-subtle)',
                    color: 'var(--gd-text-muted)',
                  }}
                >
                  {entriesForHeadword.length} {strings.sourcesLabel}
                </span>
              </div>

              {/* Phonetics & Web Speech Pronunciation */}
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                {primaryPhonetic && (
                  <button
                    type="button"
                    onClick={() => handleSpeak('us')}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: 'var(--gd-surface-subtle)',
                      borderColor: 'var(--gd-border-strong)',
                    }}
                    title={strings.pronounceBtn}
                  >
                    <Volume2 className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
                    <span className="gd-mono">{primaryPhonetic}</span>
                  </button>
                )}

                {ukPhonetic && ukPhonetic !== primaryPhonetic && (
                  <button
                    type="button"
                    onClick={() => handleSpeak('uk')}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: 'var(--gd-surface-subtle)',
                      borderColor: 'var(--gd-border-strong)',
                    }}
                    title={`${strings.pronounceBtn} (UK)`}
                  >
                    <Volume2 className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
                    <span className="text-[10px] font-bold uppercase opacity-70">UK</span>
                    <span className="gd-mono">{ukPhonetic}</span>
                  </button>
                )}

                {!primaryPhonetic && (
                  <button
                    type="button"
                    onClick={() => handleSpeak()}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--gd-surface-subtle)',
                      borderColor: 'var(--gd-border-strong)',
                    }}
                  >
                    <Volume2 className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
                    <span>{strings.pronounceBtn}</span>
                  </button>
                )}
              </div>

              {speechNotice && (
                <p
                  role="status"
                  className="mt-2 text-xs"
                  style={{ color: 'var(--gd-text-soft)' }}
                >
                  {speechNotice}
                </p>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleBookmark(headword, combinedTags)}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                style={
                  isBookmarked
                    ? {
                        backgroundColor: 'var(--gd-gold-soft)',
                        borderColor: 'var(--gd-gold)',
                        color: 'var(--gd-gold-ink)',
                      }
                    : {
                        backgroundColor: 'var(--gd-surface)',
                        borderColor: 'var(--gd-border-strong)',
                        color: 'var(--gd-text)',
                      }
                }
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                  style={{ color: 'var(--gd-gold)' }}
                />
                <span>
                  {isBookmarked ? strings.savedInNotebook : strings.saveToNotebook}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onAskAiTutor(headword)}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--gd-surface)',
                  borderColor: 'var(--gd-border-strong)',
                  color: 'var(--gd-text)',
                }}
              >
                <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
                <span>{strings.nuanceWithAi}</span>
              </button>
            </div>
          </div>

          {/* Dictionary source jump pills */}
          <div
            className="mt-4 flex flex-wrap items-center gap-1.5 border-t pt-3 text-xs"
            style={{ borderColor: 'var(--gd-border)' }}
          >
            <span className="font-medium" style={{ color: 'var(--gd-text-soft)' }}>
              {strings.jumpToDicts}
            </span>
            {entriesForHeadword.map((entry) => {
              const dict = dictById.get(entry.dictionaryId);
              const label = dict
                ? uiLocale === 'zh'
                  ? dict.nameZh
                  : dict.name
                : entry.dictionaryId;
              return (
                <a
                  key={entry.id}
                  href={`#article-${entry.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: 'var(--gd-surface-subtle)',
                    borderColor: 'var(--gd-border)',
                    color: 'var(--gd-text)',
                    textDecoration: 'none',
                  }}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: dict?.accentColor ?? '#d97706' }}
                  />
                  <span>{label}</span>
                </a>
              );
            })}
          </div>

          {/* Personal Note Editor (visible when bookmarked) */}
          {isBookmarked && (
            <div
              className="mt-3 rounded-xl border p-3"
              style={{
                backgroundColor: 'var(--gd-surface-subtle)',
                borderColor: 'var(--gd-border)',
              }}
            >
              <label
                htmlFor="gd-notebook-note"
                className="mb-1 block text-[11px] font-bold uppercase tracking-wide"
                style={{ color: 'var(--gd-gold-ink)' }}
              >
                {strings.personalNoteLabel}
              </label>
              <input
                id="gd-notebook-note"
                type="text"
                value={notebookItem?.note ?? ''}
                onChange={(e) => onUpdateNote(headword, e.target.value)}
                placeholder={strings.personalNotePlaceholder}
                className="gd-input w-full px-3 py-1.5 text-xs"
              />
            </div>
          )}
        </section>

        {/* Cross-reference hint */}
        <p className="px-1 text-[11px]" style={{ color: 'var(--gd-text-soft)' }}>
          {strings.clickWordHint}
        </p>

        {/* Aggregated Multi-Dictionary Article Cards */}
        <div className="space-y-4">
          {entriesForHeadword.map((entry) => {
            const dict = dictById.get(entry.dictionaryId);
            const dictName = dict
              ? uiLocale === 'zh'
                ? dict.nameZh
                : dict.name
              : entry.dictionaryId;
            const accent = dict?.accentColor ?? '#d97706';
            const collapsed = Boolean(collapsedDicts[entry.id]);

            return (
              <article
                key={entry.id}
                id={`article-${entry.id}`}
                className="gd-surface overflow-hidden rounded-2xl"
              >
                {/* Dictionary header bar */}
                <button
                  type="button"
                  onClick={() => toggleCollapse(entry.id)}
                  className="flex w-full items-center justify-between gap-3 border-b px-5 py-3 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--gd-surface-subtle)',
                    borderColor: 'var(--gd-border)',
                    borderLeft: `4px solid ${accent}`,
                  }}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="gd-mono shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                      style={{ backgroundColor: accent }}
                    >
                      {dict?.shortCode ?? 'DICT'}
                    </span>
                    <span className="truncate text-sm font-bold">{dictName}</span>
                    <span
                      className="rounded-md border px-2 py-0.5 text-[11px] font-semibold italic"
                      style={{
                        backgroundColor: 'var(--gd-surface)',
                        borderColor: 'var(--gd-border-strong)',
                        color: 'var(--gd-text-muted)',
                      }}
                    >
                      {entry.partOfSpeech}
                    </span>
                  </div>
                  {collapsed ? (
                    <ChevronRight className="h-4 w-4 shrink-0" style={{ color: 'var(--gd-text-soft)' }} />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0" style={{ color: 'var(--gd-text-soft)' }} />
                  )}
                </button>

                {!collapsed && (
                  <div className="space-y-5 p-5">
                    {/* Numbered Senses */}
                    <ol className="space-y-4">
                      {entry.senses.map((sense) => (
                        <li key={sense.order} className="flex gap-3">
                          <span
                            className="gd-mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                            style={{
                              backgroundColor: 'var(--gd-gold-soft)',
                              color: 'var(--gd-gold-ink)',
                            }}
                          >
                            {sense.order}
                          </span>
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              {sense.register && (
                                <span
                                  className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                                  style={{
                                    backgroundColor: 'var(--gd-surface-subtle)',
                                    color: 'var(--gd-text-soft)',
                                  }}
                                >
                                  {sense.register}
                                </span>
                              )}
                            </div>

                            <p className="text-[15px] leading-relaxed">
                              {renderLinkedText(sense.definitionEn)}
                            </p>

                            {sense.definitionZh && (
                              <p
                                className="text-sm leading-relaxed"
                                style={{ color: 'var(--gd-text-muted)' }}
                              >
                                {renderLinkedText(sense.definitionZh)}
                              </p>
                            )}

                            {sense.examples.length > 0 && (
                              <div className="mt-2 space-y-2 border-l-2 pl-3" style={{ borderColor: 'var(--gd-border-strong)' }}>
                                {sense.examples.map((ex, exIdx) => (
                                  <div key={exIdx} className="space-y-0.5 text-[13px]">
                                    <p className="italic" style={{ color: 'var(--gd-text)' }}>
                                      “{renderLinkedText(ex.en)}”
                                    </p>
                                    {ex.zh && (
                                      <p style={{ color: 'var(--gd-text-soft)' }}>{ex.zh}</p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>

                    {/* Structured Etymology Tree */}
                    {entry.etymology && (
                      <div
                        className="rounded-xl border p-4"
                        style={{
                          backgroundColor: 'var(--gd-surface-subtle)',
                          borderColor: 'var(--gd-border)',
                        }}
                      >
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
                          <GitBranch className="h-3.5 w-3.5" style={{ color: '#7c3aed' }} />
                          <span>{strings.etymologyTreeHeading}</span>
                        </div>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--gd-text-muted)' }}>
                          {uiLocale === 'zh' && entry.etymology.summaryZh
                            ? entry.etymology.summaryZh
                            : entry.etymology.summary}
                        </p>
                        {entry.etymology.roots.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            {entry.etymology.roots.map((node, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <div
                                  className="rounded-lg border px-2.5 py-1.5 text-xs"
                                  style={{
                                    backgroundColor: 'var(--gd-surface)',
                                    borderColor: 'var(--gd-border-strong)',
                                  }}
                                >
                                  <div
                                    className="text-[10px] font-semibold uppercase"
                                    style={{ color: '#7c3aed' }}
                                  >
                                    {node.stage}
                                  </div>
                                  <div className="gd-serif font-bold">{node.form}</div>
                                  <div
                                    className="text-[11px]"
                                    style={{ color: 'var(--gd-text-soft)' }}
                                  >
                                    “{node.gloss}”
                                  </div>
                                </div>
                                {idx < entry.etymology!.roots.length - 1 && (
                                  <ArrowRight
                                    className="h-3.5 w-3.5 shrink-0"
                                    style={{ color: 'var(--gd-text-soft)' }}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Synonym Nuance Contrasts */}
                    {entry.nuances && entry.nuances.length > 0 && (
                      <div
                        className="rounded-xl border p-4"
                        style={{
                          backgroundColor: 'var(--gd-surface-subtle)',
                          borderColor: 'var(--gd-border)',
                        }}
                      >
                        <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
                          <Scale className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
                          <span>{strings.nuanceContrastsHeading}</span>
                        </div>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {entry.nuances.map((n, idx) => (
                            <div
                              key={idx}
                              className="rounded-lg border p-3 text-xs"
                              style={{
                                backgroundColor: 'var(--gd-surface)',
                                borderColor: 'var(--gd-border)',
                              }}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => onJumpToWord(n.word)}
                                  className="gd-serif text-sm font-bold hover:underline cursor-pointer"
                                  style={{ color: 'var(--gd-gold-ink)' }}
                                >
                                  {n.word}
                                </button>
                                {n.register && (
                                  <span
                                    className="rounded px-1.5 py-0.5 text-[10px]"
                                    style={{
                                      backgroundColor: 'var(--gd-surface-subtle)',
                                      color: 'var(--gd-text-soft)',
                                    }}
                                  >
                                    {n.register}
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 leading-relaxed">{n.nuanceEn}</p>
                              {n.nuanceZh && (
                                <p
                                  className="mt-1 leading-relaxed"
                                  style={{ color: 'var(--gd-text-soft)' }}
                                >
                                  {n.nuanceZh}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Synonyms / Antonyms / Word Family clickable chips */}
                    {(entry.synonyms.length > 0 ||
                      entry.antonyms.length > 0 ||
                      entry.wordFamily.length > 0) && (
                      <div
                        className="flex flex-wrap gap-x-6 gap-y-2 border-t pt-3 text-xs"
                        style={{ borderColor: 'var(--gd-border)' }}
                      >
                        {entry.synonyms.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold" style={{ color: 'var(--gd-text-soft)' }}>
                              {strings.synonymsLabel}:
                            </span>
                            {entry.synonyms.map((word) => {
                              const exists = allEntries.some(
                                (e) => canonicalHeadwordKey(e.headword) === canonicalHeadwordKey(word),
                              );
                              return (
                                <button
                                  key={word}
                                  type="button"
                                  onClick={() => onJumpToWord(word)}
                                  className="rounded-full border px-2.5 py-0.5 font-medium transition-colors cursor-pointer"
                                  style={{
                                    backgroundColor: exists
                                      ? 'var(--gd-gold-soft)'
                                      : 'var(--gd-surface-subtle)',
                                    borderColor: exists
                                      ? 'var(--gd-gold)'
                                      : 'var(--gd-border)',
                                    color: exists ? 'var(--gd-gold-ink)' : 'var(--gd-text-muted)',
                                  }}
                                >
                                  {word}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {entry.antonyms.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold" style={{ color: 'var(--gd-text-soft)' }}>
                              {strings.antonymsLabel}:
                            </span>
                            {entry.antonyms.map((word) => (
                              <button
                                key={word}
                                type="button"
                                onClick={() => onJumpToWord(word)}
                                className="rounded-full border px-2.5 py-0.5 font-medium transition-colors cursor-pointer"
                                style={{
                                  backgroundColor: 'var(--gd-surface-subtle)',
                                  borderColor: 'var(--gd-border)',
                                  color: 'var(--gd-text-muted)',
                                }}
                              >
                                {word}
                              </button>
                            ))}
                          </div>
                        )}

                        {entry.wordFamily.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold" style={{ color: 'var(--gd-text-soft)' }}>
                              {strings.wordFamilyLabel}:
                            </span>
                            {entry.wordFamily.map((word) => (
                              <button
                                key={word}
                                type="button"
                                onClick={() => onJumpToWord(word)}
                                className="rounded-md border px-2 py-0.5 font-medium transition-colors cursor-pointer"
                                style={{
                                  backgroundColor: 'var(--gd-surface)',
                                  borderColor: 'var(--gd-border-strong)',
                                  color: 'var(--gd-text)',
                                }}
                              >
                                {word}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
