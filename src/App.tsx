import { useEffect, useMemo, useRef, useState } from 'react';
import { AiLexiconDrawer } from '@/components/AiLexiconDrawer';
import { ArticlePane } from '@/components/ArticlePane';
import { DictionarySidebar, type SidebarTab } from '@/components/DictionarySidebar';
import { ImportModal } from '@/components/ImportModal';
import { NotebookModal } from '@/components/NotebookModal';
import { TopToolbar } from '@/components/TopToolbar';
import {
  canonicalHeadwordKey,
  getEntriesForHeadword,
  resolveWordClickTarget,
  searchDictionaries,
} from '@/core/dictionary';
import { getUiStrings } from '@/core/i18n';
import {
  enableAllDictionaries,
  loadWorkspaceState,
  mergeImportedDictionary,
  recordLookupHistory,
  saveAiEntryToWorkspace,
  saveWorkspaceState,
  setWorkspaceLocale,
  setWorkspaceTheme,
  toggleDictionaryEnabled,
  toggleNotebookWord,
  updateNotebookNote,
} from '@/core/storage';
import type {
  DictionaryEntry,
  DictionarySource,
  GoldenDictWorkspaceState,
  SearchMode,
  ThemePreference,
} from '@/core/types';
import { attachLexiconIntegrationProvider } from '@/nimi/lexicon-provider';
import { attachPassiveNimiLifecycle } from '@/nimi/runtime';

export function App() {
  const [workspace, setWorkspace] = useState<GoldenDictWorkspaceState>(() =>
    loadWorkspaceState(),
  );
  const [query, setQuery] = useState('');
  const [searchMode, setSearchMode] = useState<SearchMode>('prefix');
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('matches');
  const [selectedHeadword, setSelectedHeadword] = useState<string>('ephemeral');
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiInitialQuery, setAiInitialQuery] = useState('');

  const workspaceRef = useRef(workspace);
  workspaceRef.current = workspace;

  // Persist workspace to localStorage on every local mutation
  useEffect(() => {
    saveWorkspaceState(workspace);
  }, [workspace]);

  // Apply theme preference cleanly (surface_tone: auto by default)
  useEffect(() => {
    const root = document.documentElement;
    if (workspace.theme === 'auto') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', workspace.theme);
    }
  }, [workspace.theme]);

  // Passive Nimi lifecycle & cross-app lexicon integration provider (zero startup prompts)
  useEffect(() => {
    const detachLifecycle = attachPassiveNimiLifecycle();
    const detachIntegration = attachLexiconIntegrationProvider({
      store: {
        readState: () => workspaceRef.current,
      },
    });
    return () => {
      detachIntegration();
      detachLifecycle();
    };
  }, []);

  const strings = useMemo(
    () => getUiStrings(workspace.uiLocale),
    [workspace.uiLocale],
  );

  const hits = useMemo(
    () =>
      searchDictionaries(workspace.entries, workspace.dictionaries, query, {
        mode: searchMode,
      }),
    [workspace.entries, workspace.dictionaries, query, searchMode],
  );

  // Resolve active headword & hit: prefer exact current selection when visible, otherwise top search hit
  const activeHit = useMemo(() => {
    if (hits.length === 0) return null;
    if (query.trim()) {
      const selectedKey = canonicalHeadwordKey(selectedHeadword);
      const exactInHits = hits.find((h) => h.canonicalKey === selectedKey);
      return exactInHits ?? hits[0]!;
    }
    const selectedKey = canonicalHeadwordKey(selectedHeadword);
    return hits.find((h) => h.canonicalKey === selectedKey) ?? hits[0]!;
  }, [hits, query, selectedHeadword]);

  const effectiveHeadword = activeHit?.headword ?? selectedHeadword;

  const entriesForHeadword = useMemo(() => {
    if (!activeHit && query.trim()) return [];
    return getEntriesForHeadword(
      workspace.entries,
      workspace.dictionaries,
      effectiveHeadword,
      true,
    );
  }, [activeHit, query, workspace.entries, workspace.dictionaries, effectiveHeadword]);

  const activeNotebookItem = useMemo(() => {
    const key = canonicalHeadwordKey(effectiveHeadword);
    return workspace.notebook.find((n) => n.canonicalKey === key) ?? null;
  }, [workspace.notebook, effectiveHeadword]);

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setSidebarTab('matches');
    if (nextQuery.trim()) {
      const previewHits = searchDictionaries(
        workspace.entries,
        workspace.dictionaries,
        nextQuery,
        { mode: searchMode, limit: 1 },
      );
      if (previewHits[0]) {
        setSelectedHeadword(previewHits[0].headword);
      }
    }
  };

  const handleSelectHeadword = (headword: string) => {
    setSelectedHeadword(headword);
    setWorkspace((prev) => recordLookupHistory(prev, headword, query || headword));
  };

  const handleJumpToWord = (rawWord: string) => {
    const resolved = resolveWordClickTarget(rawWord, workspace.entries);
    if (resolved) {
      setQuery('');
      setSidebarTab('matches');
      setSelectedHeadword(resolved);
      setWorkspace((prev) => recordLookupHistory(prev, resolved, rawWord));
    } else {
      setQuery(rawWord);
      setSidebarTab('matches');
    }
  };

  const handleToggleDictionary = (dictionaryId: string) => {
    setWorkspace((prev) => toggleDictionaryEnabled(prev, dictionaryId));
  };

  const handleEnableAllDictionaries = () => {
    setWorkspace((prev) => enableAllDictionaries(prev));
  };

  const handleToggleBookmark = (headword: string, tags: readonly string[]) => {
    setWorkspace((prev) => toggleNotebookWord(prev, headword, tags));
  };

  const handleUpdateNote = (headword: string, note: string) => {
    setWorkspace((prev) => updateNotebookNote(prev, headword, note));
  };

  const handleClearHistory = () => {
    setWorkspace((prev) => ({ ...prev, history: [] }));
  };

  const handleToggleLocale = () => {
    setWorkspace((prev) =>
      setWorkspaceLocale(prev, prev.uiLocale === 'en' ? 'zh' : 'en'),
    );
  };

  const handleCycleTheme = () => {
    const order: ThemePreference[] = ['auto', 'light', 'dark'];
    setWorkspace((prev) => {
      const next = order[(order.indexOf(prev.theme) + 1) % order.length]!;
      return setWorkspaceTheme(prev, next);
    });
  };

  const handleImportComplete = (
    source: DictionarySource,
    importedEntries: readonly DictionaryEntry[],
  ) => {
    setWorkspace((prev) => mergeImportedDictionary(prev, source, importedEntries));
    if (importedEntries[0]) {
      setQuery('');
      setSelectedHeadword(importedEntries[0].headword);
      setSidebarTab('matches');
    }
  };

  const handleOpenAiDrawer = (prefillTerm: string = '') => {
    setAiInitialQuery(prefillTerm);
    setAiDrawerOpen(true);
  };

  const handleSaveAiEntry = (entry: DictionaryEntry, note?: string) => {
    setWorkspace((prev) => saveAiEntryToWorkspace(prev, entry, note));
    setQuery('');
    setSelectedHeadword(entry.headword);
    setSidebarTab('matches');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <TopToolbar
        query={query}
        searchMode={searchMode}
        entryCount={workspace.entries.length}
        notebookCount={workspace.notebook.length}
        uiLocale={workspace.uiLocale}
        theme={workspace.theme}
        strings={strings}
        onQueryChange={handleQueryChange}
        onSearchModeChange={setSearchMode}
        onOpenImport={() => setImportOpen(true)}
        onOpenNotebook={() => setNotebookOpen(true)}
        onToggleLocale={handleToggleLocale}
        onCycleTheme={handleCycleTheme}
        onOpenAiDrawer={() => handleOpenAiDrawer('')}
      />

      <div className="mx-auto flex w-full max-w-[1480px] flex-1 flex-col lg:flex-row">
        <DictionarySidebar
          activeTab={sidebarTab}
          hits={hits}
          selectedHeadword={effectiveHeadword}
          dictionaries={workspace.dictionaries}
          allEntries={workspace.entries}
          notebook={workspace.notebook}
          history={workspace.history}
          uiLocale={workspace.uiLocale}
          strings={strings}
          onTabChange={setSidebarTab}
          onSelectHeadword={handleSelectHeadword}
          onToggleDictionary={handleToggleDictionary}
          onEnableAllDictionaries={handleEnableAllDictionaries}
          onClearHistory={handleClearHistory}
        />

        <ArticlePane
          query={query}
          activeHit={activeHit}
          entriesForHeadword={entriesForHeadword}
          allEntries={workspace.entries}
          dictionaries={workspace.dictionaries}
          notebookItem={activeNotebookItem}
          uiLocale={workspace.uiLocale}
          strings={strings}
          onJumpToWord={handleJumpToWord}
          onToggleBookmark={handleToggleBookmark}
          onUpdateNote={handleUpdateNote}
          onAskAiTutor={(term) => handleOpenAiDrawer(term)}
        />
      </div>

      <NotebookModal
        open={notebookOpen}
        entries={workspace.entries}
        notebook={workspace.notebook}
        strings={strings}
        onClose={() => setNotebookOpen(false)}
        onSelectWord={(hw) => {
          setQuery('');
          handleSelectHeadword(hw);
        }}
        onRemoveWord={(hw) => handleToggleBookmark(hw, [])}
        onUpdateNote={handleUpdateNote}
      />

      <ImportModal
        open={importOpen}
        existingDictionaryCount={workspace.dictionaries.length}
        strings={strings}
        onClose={() => setImportOpen(false)}
        onImportComplete={handleImportComplete}
      />

      <AiLexiconDrawer
        open={aiDrawerOpen}
        initialQuery={aiInitialQuery}
        uiLocale={workspace.uiLocale}
        strings={strings}
        onClose={() => setAiDrawerOpen(false)}
        onSaveEntry={handleSaveAiEntry}
      />
    </div>
  );
}
