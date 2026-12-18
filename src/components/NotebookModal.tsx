import { useMemo, useState } from 'react';
import { Bookmark, Download, FileJson, Search, Trash2, X } from 'lucide-react';
import { canonicalHeadwordKey } from '@/core/dictionary';
import { exportNotebookToAnkiTsv, exportNotebookToJson } from '@/core/importers';
import type { UiStrings } from '@/core/i18n';
import type { DictionaryEntry, NotebookItem } from '@/core/types';

export interface NotebookModalProps {
  readonly open: boolean;
  readonly entries: readonly DictionaryEntry[];
  readonly notebook: readonly NotebookItem[];
  readonly strings: UiStrings;
  readonly onClose: () => void;
  readonly onSelectWord: (headword: string) => void;
  readonly onRemoveWord: (headword: string) => void;
  readonly onUpdateNote: (headword: string, note: string) => void;
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function NotebookModal({
  open,
  entries,
  notebook,
  strings,
  onClose,
  onSelectWord,
  onRemoveWord,
  onUpdateNote,
}: NotebookModalProps) {
  const [filter, setFilter] = useState('');

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return notebook;
    return notebook.filter((item) =>
      `${item.headword} ${item.note} ${item.tags.join(' ')}`
        .toLowerCase()
        .includes(q),
    );
  }, [notebook, filter]);

  if (!open) return null;

  const handleExportAnki = () => {
    const tsv = exportNotebookToAnkiTsv(entries, notebook);
    triggerDownload(
      'goldendict-ng-vocabulary-anki.tsv',
      tsv,
      'text/tab-separated-values;charset=utf-8',
    );
  };

  const handleExportJson = () => {
    const json = exportNotebookToJson(entries, notebook);
    triggerDownload(
      'goldendict-ng-vocabulary.json',
      json,
      'application/json;charset=utf-8',
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={strings.notebookTitle}
    >
      <div className="gd-surface flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl">
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--gd-border)' }}
        >
          <div className="flex items-center gap-2">
            <Bookmark className="h-5 w-5" style={{ color: 'var(--gd-gold)' }} />
            <h2 className="text-base font-bold">{strings.notebookTitle}</h2>
            <span
              className="gd-mono rounded-full px-2 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--gd-gold-soft)',
                color: 'var(--gd-gold-ink)',
              }}
            >
              {notebook.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.close}
            className="rounded-lg p-1.5 hover:opacity-80 cursor-pointer"
            style={{ color: 'var(--gd-text-soft)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Export bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3"
          style={{
            backgroundColor: 'var(--gd-surface-subtle)',
            borderColor: 'var(--gd-border)',
          }}
        >
          <div className="relative min-w-[200px] flex-1">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
              style={{ color: 'var(--gd-text-soft)' }}
            />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter saved words or notes…"
              className="gd-input w-full py-1.5 pl-8 pr-3 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={notebook.length === 0}
              onClick={handleExportAnki}
              className="gd-btn-gold inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{strings.exportAnkiTsv}</span>
            </button>
            <button
              type="button"
              disabled={notebook.length === 0}
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--gd-surface)',
                borderColor: 'var(--gd-border-strong)',
                color: 'var(--gd-text)',
              }}
            >
              <FileJson className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
              <span>{strings.exportJson}</span>
            </button>
          </div>
        </div>

        {/* List */}
        <div className="gd-scrollbar flex-1 space-y-2.5 overflow-y-auto p-5">
          {filtered.length === 0 ? (
            <p
              className="py-10 text-center text-sm"
              style={{ color: 'var(--gd-text-soft)' }}
            >
              {strings.notebookEmpty}
            </p>
          ) : (
            filtered.map((item) => {
              const matched = entries.filter(
                (e) => canonicalHeadwordKey(e.headword) === item.canonicalKey,
              );
              const primary = matched[0];
              const phonetic = matched.find((e) => e.phonetic)?.phonetic;
              return (
                <div
                  key={item.canonicalKey}
                  className="rounded-xl border p-3.5"
                  style={{
                    backgroundColor: 'var(--gd-surface)',
                    borderColor: 'var(--gd-border)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectWord(item.headword);
                        onClose();
                      }}
                      className="text-left hover:underline cursor-pointer"
                    >
                      <span className="gd-serif text-base font-bold">{item.headword}</span>
                      {phonetic && (
                        <span
                          className="gd-mono ml-2 text-xs"
                          style={{ color: 'var(--gd-text-soft)' }}
                        >
                          {phonetic}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveWord(item.headword)}
                      aria-label={`${strings.removeLabel} ${item.headword}`}
                      className="rounded p-1 hover:opacity-80 cursor-pointer"
                      style={{ color: 'var(--gd-text-soft)' }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {primary?.senses[0] && (
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: 'var(--gd-text-muted)' }}
                    >
                      {primary.senses[0].definitionEn}
                      {primary.senses[0].definitionZh
                        ? ` — ${primary.senses[0].definitionZh}`
                        : ''}
                    </p>
                  )}

                  <input
                    type="text"
                    value={item.note}
                    onChange={(e) => onUpdateNote(item.headword, e.target.value)}
                    placeholder={strings.personalNotePlaceholder}
                    className="gd-input mt-2 w-full px-2.5 py-1 text-xs"
                  />
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
