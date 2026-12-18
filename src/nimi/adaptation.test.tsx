import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { GOLDENDICT_STORAGE_KEY } from '@/core/storage';

const requireNimiRuntimeMock = vi.fn();

vi.mock('@nimiplatform/app-shell', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@nimiplatform/app-shell')>();
  return {
    ...actual,
    requireNimiRuntime: (...args: unknown[]) => requireNimiRuntimeMock(...args),
  };
});

import { App } from '@/App';

describe('GoldenDict-ng Nimi v2 Non-Intrusive UI, Lookup, AI Save & Lifecycle Retention', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.body.innerHTML = '';
    requireNimiRuntimeMock.mockReset();
  });

  it('mounts cleanly in guest-preview with 36 preloaded entries, zero model-pill outside drawer, and zero startup requireNimiRuntime calls', () => {
    render(<App />);

    expect(screen.getByTestId('gd-search-input')).toBeInTheDocument();
    expect(screen.getByTestId('gd-entry-count')).toHaveTextContent('36');
    expect(screen.getByTestId('gd-open-ai-btn')).toBeInTheDocument();

    // Non-intrusive: model pill must NOT exist outside the on-demand AI drawer
    expect(document.querySelector('nimi-model-pill')).toBeNull();
    expect(requireNimiRuntimeMock).not.toHaveBeenCalled();
  });

  it('supports instant lemmatized lookup, dictionary toggles, clickable word cross-references, and bilingual UI toggle', () => {
    render(<App />);

    const searchInput = screen.getByTestId('gd-search-input');

    // Morphological lemmatization: running -> run
    fireEvent.change(searchInput, { target: { value: 'running' } });
    expect(screen.getByText(/Morphological lemma: "running" → "run"/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'run' })).toBeInTheDocument();

    // Toggle off Oxford dictionary and verify source count drops from 3 to 2
    const oxfordToggle = screen.getByLabelText(/Toggle Oxford-Style Academic English/i);
    fireEvent.click(oxfordToggle);
    expect(screen.getByText('2 sources')).toBeInTheDocument();
    fireEvent.click(oxfordToggle);
    expect(screen.getByText('3 sources')).toBeInTheDocument();

    // Jump back to ephemeral and click cross-referenced word "transient" inside definition
    fireEvent.change(searchInput, { target: { value: 'ephemeral' } });
    const linkedTransient = screen.getAllByRole('button', { name: 'transient' })[0]!;
    fireEvent.click(linkedTransient);
    expect(screen.getByRole('heading', { level: 1, name: 'transient' })).toBeInTheDocument();

    // Bilingual EN / 中文 toggle
    fireEvent.click(screen.getByRole('button', { name: /Toggle language/i }));
    expect(screen.getByText('AI 词源导师')).toBeInTheDocument();
  });

  it('opens AI Lexicon Tutor drawer with exclusive lexicon_tutor pill and saves rich entry to local dictionary & notebook', async () => {
    const aiPayload = JSON.stringify({
      headword: 'perspicacious',
      ipa: '/ˌpɜːr.spɪˈkeɪ.ʃəs/',
      partOfSpeech: 'adj.',
      definitionEn: 'Having sharp, penetrating mental vision and discernment.',
      definitionZh: '洞察力敏锐的；眼光锐利的。',
      etymology: {
        summary: 'From Latin perspicāx (per- "through" + specere "to look").',
        roots: [
          { stage: 'Latin', form: 'per-', gloss: 'through' },
          { stage: 'Latin', form: 'specere', gloss: 'to look' },
        ],
      },
      nuanceComparisons: [
        {
          word: 'astute',
          nuanceEn: 'Emphasizes practical shrewdness in strategy.',
          nuanceZh: '侧重实用精明。',
          register: 'formal',
        },
      ],
      examples: [
        {
          en: 'Her perspicacious diagnosis solved the subtle bug.',
          zh: '她敏锐的诊断解决了这个隐蔽的缺陷。',
        },
        {
          en: 'A perspicacious reader notices shifts in tone immediately.',
          zh: '洞察力敏锐的读者立刻就能察觉语气变化。',
        },
      ],
      synonyms: ['astute', 'perceptive'],
      antonyms: ['obtuse'],
      wordFamily: ['perspicacity'],
    });

    const controller = new AbortController();
    requireNimiRuntimeMock.mockResolvedValue({
      ok: true,
      scope: {
        signal: controller.signal,
        client: {
          ai: {
            text: {
              streamTurn: vi.fn().mockResolvedValue({
                cancel: vi.fn().mockResolvedValue(undefined),
                async *[Symbol.asyncIterator]() {
                  yield { type: 'delta', text: `\`\`\`json\n${aiPayload}\n\`\`\`` };
                  yield { type: 'completed' };
                },
              }),
            },
          },
        },
      },
    });

    render(<App />);
    expect(screen.getByTestId('gd-entry-count')).toHaveTextContent('36');

    fireEvent.click(screen.getByTestId('gd-open-ai-btn'));
    const drawer = screen.getByTestId('gd-ai-drawer');
    expect(drawer).toBeInTheDocument();

    const pill = drawer.querySelector('nimi-model-pill');
    expect(pill).not.toBeNull();
    expect(pill?.getAttribute('slot-id')).toBe('lexicon_tutor');

    fireEvent.click(screen.getByTestId('gd-ai-sample-btn'));
    expect((screen.getByTestId('gd-ai-input') as HTMLTextAreaElement).value).toContain(
      'perspicacious',
    );

    fireEvent.click(screen.getByTestId('gd-ai-generate-btn'));
    const saveBtn = await screen.findByTestId('gd-ai-save-btn');
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.queryByTestId('gd-ai-drawer')).not.toBeInTheDocument();
    });

    // 36 seed entries + 1 saved AI entry = 37
    expect(screen.getByTestId('gd-entry-count')).toHaveTextContent('37');
    expect(screen.getByRole('heading', { level: 1, name: 'perspicacious' })).toBeInTheDocument();
    expect(screen.getByText(/Saved in Notebook/i)).toBeInTheDocument();
  });

  it('displays gd-ai-error cleanly when AI returns non-JSON output', async () => {
    const controller = new AbortController();
    requireNimiRuntimeMock.mockResolvedValue({
      ok: true,
      scope: {
        signal: controller.signal,
        client: {
          ai: {
            text: {
              streamTurn: vi.fn().mockResolvedValue({
                cancel: vi.fn().mockResolvedValue(undefined),
                async *[Symbol.asyncIterator]() {
                  yield { type: 'delta', text: 'Unstructured plain response.' };
                  yield { type: 'completed' };
                },
              }),
            },
          },
        },
      },
    });

    render(<App />);
    fireEvent.click(screen.getByTestId('gd-open-ai-btn'));
    fireEvent.click(screen.getByTestId('gd-ai-sample-btn'));
    fireEvent.click(screen.getByTestId('gd-ai-generate-btn'));

    const err = await screen.findByTestId('gd-ai-error');
    expect(err).toBeInTheDocument();
    expect(err).toHaveTextContent(/JSON/i);
  });

  it('retains all local dictionaries, custom imported entries, and vocabulary notebook items on transient disconnect (retained: true)', () => {
    const shell = document.createElement('nimi-shell');
    shell.setAttribute('app-id', 'io.github.nimiplatform.goldendict-ng');
    document.body.appendChild(shell);

    render(<App />);

    // Import a custom TSV dictionary locally
    fireEvent.click(screen.getByTitle('Import'));
    fireEvent.click(screen.getByRole('button', { name: '.tsv' }));
    fireEvent.click(screen.getByRole('button', { name: /Import 2 Entries/i }));

    expect(screen.getByTestId('gd-entry-count')).toHaveTextContent('38');
    expect(screen.getByRole('heading', { level: 1, name: 'sonder' })).toBeInTheDocument();

    // Bookmark the custom imported entry into Vocabulary Notebook
    fireEvent.click(screen.getByRole('button', { name: /Save Word/i }));
    expect(screen.getByText(/Saved in Notebook/i)).toBeInTheDocument();

    // Dispatch transient disconnect event from sibling <nimi-shell>
    shell.dispatchEvent(
      new CustomEvent('nimi:scope-change', {
        detail: {
          scope: null,
          viewKey: 'transient',
          retained: true,
          reason: 'transient-disconnect',
        },
      }),
    );

    // Everything remains intact in UI and localStorage
    expect(screen.getByTestId('gd-entry-count')).toHaveTextContent('38');
    expect(screen.getByRole('heading', { level: 1, name: 'sonder' })).toBeInTheDocument();
    const persisted = window.localStorage.getItem(GOLDENDICT_STORAGE_KEY) ?? '';
    expect(persisted).toContain('sonder');
    expect(persisted).toContain('ephemeral');
    expect(persisted).toContain('推敲');
  });

  it('omits action when calling requireLexiconIntegrationRuntime for cross-app integration', async () => {
    const { requireLexiconIntegrationRuntime } = await import('./lexicon-provider');
    requireNimiRuntimeMock.mockResolvedValue({
      ok: false,
      reason: 'disconnected',
      reasonCode: 'NIMI_CONNECTION_REQUIRED',
      prompted: false,
    });

    await requireLexiconIntegrationRuntime({ silent: true });
    expect(requireNimiRuntimeMock).toHaveBeenCalledTimes(1);
    const passed = requireNimiRuntimeMock.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(passed.feature).toBe('GoldenDict-ng Lexicon Integration');
    expect(passed.silent).toBe(true);
    expect('action' in passed).toBe(false);
  });
});
