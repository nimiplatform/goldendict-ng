import { Bookmark, Clock, Layers, ListFilter, Trash2 } from 'lucide-react';
import { canonicalHeadwordKey } from '@/core/dictionary';
import type { UiStrings } from '@/core/i18n';
import type {
  AggregatedLookupHit,
  DictionaryEntry,
  DictionarySource,
  HistoryItem,
  NotebookItem,
  UiLocale,
} from '@/core/types';

export type SidebarTab = 'matches' | 'history' | 'notebook';

export interface DictionarySidebarProps {
  readonly activeTab: SidebarTab;
  readonly hits: readonly AggregatedLookupHit[];
  readonly selectedHeadword: string | null;
  readonly dictionaries: readonly DictionarySource[];
  readonly allEntries: readonly DictionaryEntry[];
  readonly notebook: readonly NotebookItem[];
  readonly history: readonly HistoryItem[];
  readonly uiLocale: UiLocale;
  readonly strings: UiStrings;
  readonly onTabChange: (tab: SidebarTab) => void;
  readonly onSelectHeadword: (headword: string) => void;
  readonly onToggleDictionary: (dictionaryId: string) => void;
  readonly onEnableAllDictionaries: () => void;
  readonly onClearHistory: () => void;
}

export function DictionarySidebar({
  activeTab,
  hits,
  selectedHeadword,
  dictionaries,
  allEntries,
  notebook,
  history,
  uiLocale,
  strings,
  onTabChange,
  onSelectHeadword,
  onToggleDictionary,
  onEnableAllDictionaries,
  onClearHistory,
}: DictionarySidebarProps) {
  const selectedKey = selectedHeadword ? canonicalHeadwordKey(selectedHeadword) : null;
  const notebookKeys = new Set(notebook.map((n) => n.canonicalKey));

  const countByDict = new Map<string, number>();
  for (const e of allEntries) {
    countByDict.set(e.dictionaryId, (countByDict.get(e.dictionaryId) ?? 0) + 1);
  }

  const enabledCount = dictionaries.filter((d) => d.enabled).length;

  return (
    <aside
      className="flex w-full shrink-0 flex-col border-b lg:w-[320px] lg:border-b-0 lg:border-r"
      style={{
        backgroundColor: 'var(--gd-surface)',
        borderColor: 'var(--gd-border)',
      }}
    >
      {/* Sidebar tabs */}
      <div
        className="flex items-center border-b px-2 pt-2"
        style={{ borderColor: 'var(--gd-border)' }}
      >
        {(
          [
            {
              id: 'matches' as const,
              label: strings.tabMatches,
              count: hits.length,
              icon: <ListFilter className="h-3.5 w-3.5" />,
            },
            {
              id: 'history' as const,
              label: strings.tabHistory,
              count: history.length,
              icon: <Clock className="h-3.5 w-3.5" />,
            },
            {
              id: 'notebook' as const,
              label: strings.tabNotebook,
              count: notebook.length,
              icon: <Bookmark className="h-3.5 w-3.5" />,
            },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className="flex flex-1 items-center justify-center gap-1.5 border-b-2 pb-2 pt-1 text-xs font-semibold transition-colors cursor-pointer"
              style={
                active
                  ? {
                      borderColor: 'var(--gd-gold)',
                      color: 'var(--gd-gold-ink)',
                    }
                  : {
                      borderColor: 'transparent',
                      color: 'var(--gd-text-soft)',
                    }
              }
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span
                className="gd-mono rounded px-1 text-[10px]"
                style={{
                  backgroundColor: active
                    ? 'var(--gd-gold-soft)'
                    : 'var(--gd-surface-subtle)',
                }}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scrollable headword / history / notebook list */}
      <div className="gd-scrollbar max-h-[340px] flex-1 overflow-y-auto p-2 lg:max-h-none">
        {activeTab === 'matches' && (
          <div className="space-y-1" role="listbox" aria-label={strings.tabMatches}>
            {hits.length === 0 ? (
              <div
                className="rounded-lg px-3 py-6 text-center text-xs"
                style={{ color: 'var(--gd-text-soft)' }}
              >
                {strings.noMatchesTitle}
              </div>
            ) : (
              hits.map((hit) => {
                const isSelected = selectedKey === hit.canonicalKey;
                const isBookmarked = notebookKeys.has(hit.canonicalKey);
                return (
                  <button
                    key={hit.canonicalKey}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => onSelectHeadword(hit.headword)}
                    className="w-full rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer"
                    style={
                      isSelected
                        ? {
                            backgroundColor: 'var(--gd-gold-soft)',
                            borderColor: 'var(--gd-gold)',
                          }
                        : {
                            backgroundColor: 'transparent',
                            borderColor: 'transparent',
                          }
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="gd-serif truncate text-[15px] font-bold">
                        {hit.headword}
                      </span>
                      <div className="flex shrink-0 items-center gap-1">
                        {isBookmarked && (
                          <Bookmark
                            className="h-3 w-3 fill-current"
                            style={{ color: 'var(--gd-gold)' }}
                          />
                        )}
                        <span
                          className="gd-mono rounded px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: isSelected
                              ? 'var(--gd-surface)'
                              : 'var(--gd-surface-subtle)',
                            color: 'var(--gd-text-muted)',
                          }}
                        >
                          {hit.dictionaryIds.length}
                        </span>
                      </div>
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                      {hit.phonetic && (
                        <span
                          className="gd-mono truncate"
                          style={{ color: 'var(--gd-text-soft)' }}
                        >
                          {hit.phonetic}
                        </span>
                      )}
                      {hit.matchedViaLemma && (
                        <span
                          className="rounded px-1.5 py-0.2 font-medium"
                          style={{
                            backgroundColor: 'var(--gd-surface-subtle)',
                            color: 'var(--gd-gold-ink)',
                          }}
                        >
                          → {hit.matchedViaLemma}
                        </span>
                      )}
                    </div>

                    <p
                      className="mt-1 line-clamp-1 text-xs"
                      style={{ color: 'var(--gd-text-muted)' }}
                    >
                      {uiLocale === 'zh' && hit.snippetZh
                        ? hit.snippetZh
                        : hit.snippetEn}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-1">
            {history.length > 0 && (
              <div className="mb-1 flex justify-end px-1">
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="inline-flex items-center gap-1 text-[11px] font-medium hover:underline cursor-pointer"
                  style={{ color: 'var(--gd-text-soft)' }}
                >
                  <Trash2 className="h-3 w-3" />
                  {strings.clearHistory}
                </button>
              </div>
            )}
            {history.length === 0 ? (
              <p
                className="px-3 py-6 text-center text-xs"
                style={{ color: 'var(--gd-text-soft)' }}
              >
                {strings.historyEmpty}
              </p>
            ) : (
              history.map((item) => {
                const isSelected = selectedKey === canonicalHeadwordKey(item.headword);
                return (
                  <button
                    key={`${item.headword}-${item.lookedUpAt}`}
                    type="button"
                    onClick={() => onSelectHeadword(item.headword)}
                    className="flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer"
                    style={
                      isSelected
                        ? {
                            backgroundColor: 'var(--gd-gold-soft)',
                            borderColor: 'var(--gd-gold)',
                          }
                        : {
                            backgroundColor: 'transparent',
                            borderColor: 'transparent',
                          }
                    }
                  >
                    <div>
                      <div className="gd-serif text-sm font-bold">{item.headword}</div>
                      {item.query.toLowerCase() !== item.headword.toLowerCase() && (
                        <div style={{ color: 'var(--gd-text-soft)' }}>
                          query: “{item.query}”
                        </div>
                      )}
                    </div>
                    <Clock className="h-3.5 w-3.5" style={{ color: 'var(--gd-text-soft)' }} />
                  </button>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'notebook' && (
          <div className="space-y-1">
            {notebook.length === 0 ? (
              <p
                className="px-3 py-6 text-center text-xs"
                style={{ color: 'var(--gd-text-soft)' }}
              >
                {strings.notebookEmpty}
              </p>
            ) : (
              notebook.map((item) => {
                const isSelected = selectedKey === item.canonicalKey;
                return (
                  <button
                    key={item.canonicalKey}
                    type="button"
                    onClick={() => onSelectHeadword(item.headword)}
                    className="w-full rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer"
                    style={
                      isSelected
                        ? {
                            backgroundColor: 'var(--gd-gold-soft)',
                            borderColor: 'var(--gd-gold)',
                          }
                        : {
                            backgroundColor: 'transparent',
                            borderColor: 'transparent',
                          }
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span className="gd-serif text-sm font-bold">{item.headword}</span>
                      <Bookmark
                        className="h-3 w-3 fill-current"
                        style={{ color: 'var(--gd-gold)' }}
                      />
                    </div>
                    {item.note && (
                      <p
                        className="mt-0.5 line-clamp-2 text-[11px]"
                        style={{ color: 'var(--gd-text-muted)' }}
                      >
                        {item.note}
                      </p>
                    )}
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Dictionary Sources toggle panel */}
      <div
        className="border-t p-3"
        style={{
          backgroundColor: 'var(--gd-surface-subtle)',
          borderColor: 'var(--gd-border)',
        }}
      >
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
            <Layers className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
            <span>{strings.dictionariesTitle}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px]" style={{ color: 'var(--gd-text-soft)' }}>
              {strings.activeSourcesCount(enabledCount, dictionaries.length)}
            </span>
            {enabledCount < dictionaries.length && (
              <button
                type="button"
                onClick={onEnableAllDictionaries}
                className="text-[11px] font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--gd-gold-ink)' }}
              >
                {strings.enableAll}
              </button>
            )}
          </div>
        </div>

        <div className="gd-scrollbar max-h-[190px] space-y-1.5 overflow-y-auto pr-0.5">
          {dictionaries.map((dict) => {
            const count = countByDict.get(dict.id) ?? 0;
            const label = uiLocale === 'zh' ? dict.nameZh : dict.name;
            return (
              <label
                key={dict.id}
                className="flex items-center justify-between gap-2 rounded-md border px-2 py-1.5 text-xs transition-opacity cursor-pointer"
                style={{
                  backgroundColor: 'var(--gd-surface)',
                  borderColor: dict.enabled ? 'var(--gd-border-strong)' : 'var(--gd-border)',
                  opacity: dict.enabled ? 1 : 0.55,
                }}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <input
                    type="checkbox"
                    checked={dict.enabled}
                    onChange={() => onToggleDictionary(dict.id)}
                    aria-label={`Toggle ${dict.name}`}
                    className="h-3.5 w-3.5 accent-amber-600 cursor-pointer"
                  />
                  <span
                    className="gd-mono shrink-0 rounded px-1 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: dict.accentColor }}
                  >
                    {dict.shortCode}
                  </span>
                  <span className="truncate font-medium" title={label}>
                    {label}
                  </span>
                </div>
                <span
                  className="gd-mono shrink-0 text-[11px]"
                  style={{ color: 'var(--gd-text-soft)' }}
                >
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
