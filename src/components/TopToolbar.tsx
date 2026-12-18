import {
  Bookmark,
  BookOpen,
  Languages,
  Monitor,
  Moon,
  Search,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import type { UiStrings } from '@/core/i18n';
import type { SearchMode, ThemePreference, UiLocale } from '@/core/types';
import { GoldenDictLogo } from './GoldenDictLogo';

export interface TopToolbarProps {
  readonly query: string;
  readonly searchMode: SearchMode;
  readonly entryCount: number;
  readonly notebookCount: number;
  readonly uiLocale: UiLocale;
  readonly theme: ThemePreference;
  readonly strings: UiStrings;
  readonly onQueryChange: (next: string) => void;
  readonly onSearchModeChange: (mode: SearchMode) => void;
  readonly onOpenImport: () => void;
  readonly onOpenNotebook: () => void;
  readonly onToggleLocale: () => void;
  readonly onCycleTheme: () => void;
  readonly onOpenAiDrawer: () => void;
}

export function TopToolbar({
  query,
  searchMode,
  entryCount,
  notebookCount,
  uiLocale,
  theme,
  strings,
  onQueryChange,
  onSearchModeChange,
  onOpenImport,
  onOpenNotebook,
  onToggleLocale,
  onCycleTheme,
  onOpenAiDrawer,
}: TopToolbarProps) {
  const modeOptions: { id: SearchMode; label: string }[] = [
    { id: 'prefix', label: strings.searchPrefix },
    { id: 'substring', label: strings.searchSubstring },
    { id: 'fulltext', label: strings.searchFulltext },
  ];

  const themeIcon =
    theme === 'light' ? (
      <Sun className="w-4 h-4" />
    ) : theme === 'dark' ? (
      <Moon className="w-4 h-4" />
    ) : (
      <Monitor className="w-4 h-4" />
    );

  const themeLabel =
    theme === 'light'
      ? strings.themeLight
      : theme === 'dark'
        ? strings.themeDark
        : strings.themeAuto;

  return (
    <header
      className="sticky top-0 z-20 border-b px-4 py-2.5 backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--gd-surface) 92%, transparent)',
        borderColor: 'var(--gd-border)',
      }}
    >
      <div className="mx-auto flex max-w-[1480px] flex-wrap items-center gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5 pr-1">
          <GoldenDictLogo className="w-8 h-8 shrink-0" />
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-bold tracking-tight">GoldenDict-ng</span>
              <span
                data-testid="gd-entry-count"
                className="gd-mono inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: 'var(--gd-gold-soft)',
                  color: 'var(--gd-gold-ink)',
                }}
                title={`${entryCount} ${strings.entriesIndexed}`}
              >
                <BookOpen className="w-3 h-3" />
                {entryCount}
              </span>
            </div>
            <p
              className="hidden text-[11px] sm:block"
              style={{ color: 'var(--gd-text-soft)' }}
            >
              {strings.appTagline}
            </p>
          </div>
        </div>

        {/* Search bar + mode selector */}
        <div className="flex min-w-[260px] flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--gd-text-soft)' }}
            />
            <input
              data-testid="gd-search-input"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={strings.searchPlaceholder}
              aria-label={strings.searchPlaceholder}
              className="gd-input w-full py-2 pl-9 pr-8 text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 hover:opacity-80"
                style={{ color: 'var(--gd-text-soft)' }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Search mode"
            className="hidden items-center rounded-lg border p-0.5 md:flex"
            style={{
              backgroundColor: 'var(--gd-surface-subtle)',
              borderColor: 'var(--gd-border)',
            }}
          >
            {modeOptions.map((opt) => {
              const active = searchMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSearchModeChange(opt.id)}
                  aria-pressed={active}
                  className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--gd-surface)',
                          color: 'var(--gd-gold-ink)',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                        }
                      : { color: 'var(--gd-text-muted)' }
                  }
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Utility actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--gd-surface)',
              borderColor: 'var(--gd-border-strong)',
              color: 'var(--gd-text)',
            }}
            title={strings.importDict}
          >
            <Upload className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
            <span className="hidden lg:inline">{strings.importDict}</span>
          </button>

          <button
            type="button"
            onClick={onOpenNotebook}
            className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--gd-surface)',
              borderColor: 'var(--gd-border-strong)',
              color: 'var(--gd-text)',
            }}
            title={strings.notebook}
          >
            <Bookmark className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
            <span className="hidden lg:inline">{strings.notebook}</span>
            <span
              className="gd-mono rounded px-1 text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--gd-surface-subtle)',
                color: 'var(--gd-text-muted)',
              }}
            >
              {notebookCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleLocale}
            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--gd-surface)',
              borderColor: 'var(--gd-border-strong)',
              color: 'var(--gd-text)',
            }}
            title="Switch EN / 中文"
            aria-label="Toggle language EN / 中文"
          >
            <Languages className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
            <span>{uiLocale === 'en' ? '中文' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={onCycleTheme}
            className="inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--gd-surface)',
              borderColor: 'var(--gd-border-strong)',
              color: 'var(--gd-text-muted)',
            }}
            title={`Theme: ${themeLabel}`}
            aria-label={`Theme: ${themeLabel}`}
          >
            {themeIcon}
          </button>

          <button
            data-testid="gd-open-ai-btn"
            type="button"
            onClick={onOpenAiDrawer}
            className="gd-btn-gold inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{strings.aiTutorBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
