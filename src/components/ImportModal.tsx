import { useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileUp, Upload, X } from 'lucide-react';
import {
  createImportedDictionarySource,
  importCustomDictionary,
  SAMPLE_DSL_SNIPPET,
  SAMPLE_JSON_SNIPPET,
  SAMPLE_TSV_SNIPPET,
  type ImportDictionaryFormat,
} from '@/core/importers';
import type { UiStrings } from '@/core/i18n';
import type { DictionaryEntry, DictionarySource } from '@/core/types';

export interface ImportModalProps {
  readonly open: boolean;
  readonly existingDictionaryCount: number;
  readonly strings: UiStrings;
  readonly onClose: () => void;
  readonly onImportComplete: (
    source: DictionarySource,
    entries: readonly DictionaryEntry[],
  ) => void;
}

export function ImportModal({
  open,
  existingDictionaryCount,
  strings,
  onClose,
  onImportComplete,
}: ImportModalProps) {
  const [format, setFormat] = useState<ImportDictionaryFormat>('auto');
  const [dictName, setDictName] = useState('');
  const [rawContent, setRawContent] = useState('');
  const [filename, setFilename] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const preview = useMemo(() => {
    if (!rawContent.trim()) return null;
    try {
      const parsed = importCustomDictionary(
        format,
        rawContent,
        'preview-dict',
        dictName || undefined,
        filename,
      );
      return { ok: true as const, parsed };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }, [format, rawContent, dictName, filename]);

  if (!open) return null;

  const handleLoadSample = (target: 'dsl' | 'tsv' | 'json') => {
    setErrorMsg(null);
    setFilename(undefined);
    setFormat(target);
    if (target === 'dsl') {
      setDictName('Custom Philology & Literature (DSL)');
      setRawContent(SAMPLE_DSL_SNIPPET);
    } else if (target === 'tsv') {
      setDictName('StarDict Aesthetic Words (TSV)');
      setRawContent(SAMPLE_TSV_SNIPPET);
    } else {
      setDictName('Custom Systems Terms (JSON)');
      setRawContent(SAMPLE_JSON_SNIPPET);
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setFilename(file.name);
    if (!dictName.trim()) {
      setDictName(file.name.replace(/\.(dsl|tsv|tab|json|txt)$/iu, ''));
    }
    const text = await file.text();
    setRawContent(text);
  };

  const handleConfirm = () => {
    if (!rawContent.trim()) {
      setErrorMsg('Please paste dictionary text or upload a .dsl, .tsv, or .json file.');
      return;
    }
    try {
      const tempParsed = importCustomDictionary(
        format,
        rawContent,
        'temp',
        dictName || undefined,
        filename,
      );
      if (tempParsed.entries.length === 0) {
        setErrorMsg('No valid dictionary entries were detected in the input.');
        return;
      }
      const source = createImportedDictionarySource(
        dictName.trim() || tempParsed.dictionaryName,
        existingDictionaryCount + 1,
      );
      const finalParsed = importCustomDictionary(
        format,
        rawContent,
        source.id,
        source.name,
        filename,
      );
      onImportComplete(source, finalParsed.entries);
      setRawContent('');
      setDictName('');
      setFilename(undefined);
      setErrorMsg(null);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={strings.importTitle}
    >
      <div className="gd-surface flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl">
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--gd-border)' }}
        >
          <div>
            <div className="flex items-center gap-2">
              <Upload className="h-5 w-5" style={{ color: 'var(--gd-gold)' }} />
              <h2 className="text-base font-bold">{strings.importTitle}</h2>
            </div>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--gd-text-soft)' }}>
              {strings.importSubtitle}
            </p>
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

        {/* Body */}
        <div className="gd-scrollbar flex-1 space-y-4 overflow-y-auto p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {strings.importSourceNameLabel}
              </label>
              <input
                type="text"
                value={dictName}
                onChange={(e) => setDictName(e.target.value)}
                placeholder="My Custom Glossary"
                className="gd-input w-full px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {strings.importFormatLabel}
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as ImportDictionaryFormat)}
                className="gd-input w-full px-3 py-1.5 text-xs"
              >
                <option value="auto">Auto-detect (.dsl / .tsv / .json)</option>
                <option value="dsl">ABBYY Lingvo (.dsl)</option>
                <option value="tsv">StarDict Tabfile (.tsv)</option>
                <option value="json">GoldenDict JSON (.json)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".dsl,.tsv,.tab,.json,.txt"
              onChange={(e) => void handleFileChange(e.target.files?.[0])}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--gd-surface-subtle)',
                borderColor: 'var(--gd-border-strong)',
              }}
            >
              <FileUp className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
              <span>{strings.importUploadFile}</span>
            </button>

            <span className="text-xs" style={{ color: 'var(--gd-text-soft)' }}>
              {strings.importLoadSample}:
            </span>
            {(['dsl', 'tsv', 'json'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => handleLoadSample(fmt)}
                className="gd-mono rounded-md border px-2 py-1 text-[11px] font-semibold uppercase cursor-pointer"
                style={{
                  backgroundColor: 'var(--gd-surface)',
                  borderColor: 'var(--gd-border-strong)',
                  color: 'var(--gd-gold-ink)',
                }}
              >
                .{fmt}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">
              {strings.importPasteLabel}
            </label>
            <textarea
              rows={8}
              value={rawContent}
              onChange={(e) => {
                setRawContent(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="Paste .dsl, tab-separated .tsv, or .json glossary content…"
              className="gd-input gd-mono w-full p-3 text-xs leading-relaxed"
            />
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {preview && !preview.ok && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{preview.error}</span>
            </div>
          )}

          {preview && preview.ok && (
            <div
              className="rounded-xl border p-3 text-xs"
              style={{
                backgroundColor: 'var(--gd-surface-subtle)',
                borderColor: 'var(--gd-border)',
              }}
            >
              <div className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  Detected {preview.parsed.format.toUpperCase()} — {preview.parsed.entries.length}{' '}
                  entries ready ({preview.parsed.dictionaryName})
                </span>
              </div>
              {preview.parsed.entries.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {preview.parsed.entries.slice(0, 8).map((e) => (
                    <span
                      key={e.id}
                      className="rounded border px-2 py-0.5 font-medium"
                      style={{
                        backgroundColor: 'var(--gd-surface)',
                        borderColor: 'var(--gd-border-strong)',
                      }}
                    >
                      {e.headword}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-end gap-2 border-t px-5 py-3"
          style={{ borderColor: 'var(--gd-border)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--gd-surface)',
              borderColor: 'var(--gd-border-strong)',
            }}
          >
            {strings.close}
          </button>
          <button
            type="button"
            disabled={!preview || !preview.ok || preview.parsed.entries.length === 0}
            onClick={handleConfirm}
            className="gd-btn-gold rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer"
          >
            {strings.importConfirmBtn(
              preview && preview.ok ? preview.parsed.entries.length : 0,
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
