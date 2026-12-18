import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookmarkPlus,
  GitBranch,
  Loader2,
  Scale,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import type { UiStrings } from '@/core/i18n';
import type { DictionaryEntry, UiLocale } from '@/core/types';
import {
  aiAnalysisToDictionaryEntry,
  analyzeLexiconTermWithAi,
  LEXICON_TUTOR_SLOT_ID,
  SAMPLE_TUTOR_QUERY,
  type AiLexiconAnalysis,
} from '@/nimi/tutor';

export interface AiLexiconDrawerProps {
  readonly open: boolean;
  readonly initialQuery?: string;
  readonly uiLocale: UiLocale;
  readonly strings: UiStrings;
  readonly onClose: () => void;
  readonly onSaveEntry: (entry: DictionaryEntry, note?: string) => void;
}

export function AiLexiconDrawer({
  open,
  initialQuery = '',
  uiLocale,
  strings,
  onClose,
  onSaveEntry,
}: AiLexiconDrawerProps) {
  const [termInput, setTermInput] = useState(initialQuery);
  const [streaming, setStreaming] = useState(false);
  const [streamPreview, setStreamPreview] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AiLexiconAnalysis | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open && initialQuery.trim()) {
      setTermInput(initialQuery.trim());
    }
  }, [open, initialQuery]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  if (!open) return null;

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  };

  const handleLoadSample = () => {
    setTermInput(SAMPLE_TUTOR_QUERY);
    setErrorMsg(null);
  };

  const handleAnalyze = async () => {
    const query = termInput.trim();
    if (!query || streaming) return;

    setErrorMsg(null);
    setResult(null);
    setStreamPreview('');
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const outcome = await analyzeLexiconTermWithAi({
      query,
      uiLocale,
      signal: controller.signal,
      onDelta: (_delta, accumulated) => {
        setStreamPreview(accumulated);
      },
    });

    if (abortRef.current === controller) {
      abortRef.current = null;
    }
    setStreaming(false);

    if (outcome.status === 'completed') {
      setResult(outcome.data);
      setStreamPreview('');
    } else if (outcome.status === 'connection-required') {
      setErrorMsg(
        outcome.blocked.reason === 'slot-unconfigured' ||
          outcome.blocked.reason === 'slot-blocked'
          ? 'Select an available model in the lexicon_tutor slot pill or Nimi Center to run the AI Lexicon Tutor.'
          : 'Connect to Nimi PC in Nimi Center to run the AI Lexicon & Nuance Tutor. Your local dictionaries remain ready offline.',
      );
    } else if (outcome.status === 'failed') {
      setErrorMsg(outcome.message);
    }
  };

  const handleSaveToLocal = () => {
    if (!result) return;
    const entry = aiAnalysisToDictionaryEntry(result);
    const noteSummary =
      result.nuanceComparisons.length > 0
        ? `Nuance vs ${result.nuanceComparisons.map((n) => n.word).join(', ')}`
        : result.etymologySummary;
    onSaveEntry(entry, noteSummary);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={strings.aiDrawerTitle}
    >
      <div
        data-testid="gd-ai-drawer"
        className="gd-surface flex h-full w-full max-w-xl flex-col overflow-hidden border-l shadow-2xl"
        style={{ borderColor: 'var(--gd-border)' }}
      >
        {/* Drawer Header */}
        <div
          className="flex items-start justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: 'var(--gd-border)' }}
        >
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" style={{ color: 'var(--gd-gold)' }} />
              <h2 className="text-base font-bold">{strings.aiDrawerTitle}</h2>
            </div>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--gd-text-soft)' }}>
              {strings.aiDrawerSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              handleStop();
              onClose();
            }}
            aria-label={strings.close}
            className="rounded-lg p-1.5 hover:opacity-80 cursor-pointer"
            style={{ color: 'var(--gd-text-soft)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Exclusive slot picker inside the on-demand AI drawer */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2.5"
          style={{
            backgroundColor: 'var(--gd-surface-subtle)',
            borderColor: 'var(--gd-border)',
          }}
        >
          <span className="text-xs font-medium" style={{ color: 'var(--gd-text-muted)' }}>
            Model Slot · <code className="gd-mono text-[11px]">{LEXICON_TUTOR_SLOT_ID}</code>
          </span>
          <nimi-model-pill slot-id={LEXICON_TUTOR_SLOT_ID}></nimi-model-pill>
        </div>

        {/* Main Scrollable Content */}
        <div className="gd-scrollbar flex-1 space-y-4 overflow-y-auto p-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="gd-ai-term-input"
                className="text-xs font-semibold"
              >
                {strings.aiInputLabel}
              </label>
              <button
                data-testid="gd-ai-sample-btn"
                type="button"
                onClick={handleLoadSample}
                className="text-xs font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--gd-gold-ink)' }}
              >
                {strings.aiSampleBtn}
              </button>
            </div>

            <textarea
              id="gd-ai-term-input"
              data-testid="gd-ai-input"
              rows={3}
              value={termInput}
              onChange={(e) => {
                setTermInput(e.target.value);
                setErrorMsg(null);
              }}
              placeholder={strings.aiInputPlaceholder}
              className="gd-input w-full p-3 text-sm leading-relaxed"
            />

            <div className="flex items-center gap-2">
              {!streaming ? (
                <button
                  data-testid="gd-ai-generate-btn"
                  type="button"
                  disabled={!termInput.trim()}
                  onClick={() => void handleAnalyze()}
                  className="gd-btn-gold inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{strings.aiAnalyzeBtn}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStop}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-700 dark:text-red-300 cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>{strings.aiStopBtn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Error Display */}
          {errorMsg && (
            <div
              data-testid="gd-ai-error"
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Live Streaming Preview */}
          {streaming && (
            <div
              className="rounded-xl border p-4 text-xs"
              style={{
                backgroundColor: 'var(--gd-surface-subtle)',
                borderColor: 'var(--gd-border)',
              }}
            >
              <div className="mb-2 flex items-center gap-2 font-semibold">
                <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--gd-gold)' }} />
                <span>{strings.aiStreamingHint}</span>
              </div>
              {streamPreview && (
                <pre className="gd-mono max-h-48 overflow-auto whitespace-pre-wrap text-[11px] opacity-80">
                  {streamPreview}
                </pre>
              )}
            </div>
          )}

          {/* Structured Lexical Analysis Card */}
          {result && (
            <div
              className="space-y-4 rounded-2xl border p-4"
              style={{
                backgroundColor: 'var(--gd-surface-subtle)',
                borderColor: 'var(--gd-gold)',
              }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--gd-border)' }}>
                <div className="flex flex-wrap items-baseline gap-2">
                  <h3 className="gd-serif text-2xl font-bold">{result.headword}</h3>
                  {result.ipa && (
                    <span className="gd-mono text-xs" style={{ color: 'var(--gd-text-soft)' }}>
                      {result.ipa}
                    </span>
                  )}
                  <span
                    className="rounded px-2 py-0.5 text-[11px] font-semibold italic"
                    style={{
                      backgroundColor: 'var(--gd-surface)',
                      color: 'var(--gd-gold-ink)',
                    }}
                  >
                    {result.partOfSpeech}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-sm font-medium leading-relaxed">{result.definitionEn}</p>
                {result.definitionZh && (
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--gd-text-muted)' }}>
                    {result.definitionZh}
                  </p>
                )}
              </div>

              {(result.etymologySummary || result.etymologyRoots.length > 0) && (
                <div
                  className="rounded-xl border p-3 text-xs"
                  style={{
                    backgroundColor: 'var(--gd-surface)',
                    borderColor: 'var(--gd-border)',
                  }}
                >
                  <div className="mb-1.5 flex items-center gap-1.5 font-bold uppercase tracking-wide">
                    <GitBranch className="h-3.5 w-3.5" style={{ color: '#7c3aed' }} />
                    <span>{strings.etymologyTreeHeading}</span>
                  </div>
                  <p style={{ color: 'var(--gd-text-muted)' }}>
                    {uiLocale === 'zh' && result.etymologySummaryZh
                      ? result.etymologySummaryZh
                      : result.etymologySummary}
                  </p>
                  {result.etymologyRoots.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {result.etymologyRoots.map((root, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <span
                            className="rounded border px-2 py-0.5"
                            style={{
                              backgroundColor: 'var(--gd-surface-subtle)',
                              borderColor: 'var(--gd-border)',
                            }}
                          >
                            <strong>{root.form}</strong> ({root.gloss})
                          </span>
                          {i < result.etymologyRoots.length - 1 && (
                            <ArrowRight className="h-3 w-3 opacity-60" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {result.nuanceComparisons.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
                    <Scale className="h-3.5 w-3.5" style={{ color: 'var(--gd-gold)' }} />
                    <span>{strings.nuanceContrastsHeading}</span>
                  </div>
                  <div className="space-y-2">
                    {result.nuanceComparisons.map((n, i) => (
                      <div
                        key={i}
                        className="rounded-lg border p-2.5 text-xs"
                        style={{
                          backgroundColor: 'var(--gd-surface)',
                          borderColor: 'var(--gd-border)',
                        }}
                      >
                        <div className="font-bold" style={{ color: 'var(--gd-gold-ink)' }}>
                          {n.word}
                          {n.register ? ` · ${n.register}` : ''}
                        </div>
                        <p className="mt-0.5">{n.nuanceEn}</p>
                        {n.nuanceZh && (
                          <p className="mt-0.5" style={{ color: 'var(--gd-text-soft)' }}>
                            {n.nuanceZh}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.examples.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wide">
                    {strings.aiExamplesHeading}
                  </div>
                  {result.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-lg border-l-2 pl-3 text-xs"
                      style={{ borderColor: 'var(--gd-gold)' }}
                    >
                      <p className="italic">“{ex.en}”</p>
                      {ex.zh && (
                        <p className="mt-0.5" style={{ color: 'var(--gd-text-soft)' }}>
                          {ex.zh}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <button
                data-testid="gd-ai-save-btn"
                type="button"
                onClick={handleSaveToLocal}
                className="gd-btn-gold flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
              >
                <BookmarkPlus className="h-4 w-4" />
                <span>{strings.aiSaveBtn}</span>
              </button>
            </div>
          )}

          {!result && !streaming && !errorMsg && (
            <p className="text-xs leading-relaxed" style={{ color: 'var(--gd-text-soft)' }}>
              {strings.aiNoHistoryYet}
            </p>
          )}
        </div>

        {/* Footer AI Transparency Notice (matching safety_profile.ai.interaction_notice: present) */}
        <div
          className="border-t px-5 py-2.5 text-[11px]"
          style={{
            backgroundColor: 'var(--gd-surface-subtle)',
            borderColor: 'var(--gd-border)',
            color: 'var(--gd-text-soft)',
          }}
        >
          {strings.aiNotice}
        </div>
      </div>
    </div>
  );
}
