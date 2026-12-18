# GoldenDict-ng

Look up words, technical terms, idioms, and Chinese or Japanese headwords across multiple local dictionaries at once—ready immediately on your device with no account or remote dictionary server required.

## What you can do today

- **Search Across Multiple Dictionaries Simultaneously**: Type any word or inflected form (`running → run`, `matrices → matrix`, `ephemeral`, `推敲`, `侘寂`) to get instant prefix, substring, or full-text lookup with morphological lemmatization across five pre-loaded sources (*Oxford-Style Academic English*, *英汉双解词典 · Bilingual ZH-EN*, *Etymology & Roots*, *Technical & CS Glossary*, and *Idioms & Collocations*).
- **Toggle Dictionary Sources & Jump Between Entries**: Enable or mute individual dictionaries in the sidebar, inspect IPA phonetics, hear pronunciation with built-in Web Speech synthesis, read numbered bilingual senses and examples, explore structured etymology trees, and click any highlighted word or cognate inside a definition to jump straight to its entry.
- **Import Custom Glossaries & Build Your Vocabulary Notebook**: Import your own `.dsl` (ABBYY Lingvo DSL), `.tsv` (StarDict Tabfile), or `.json` dictionaries directly in-browser, track lookup history, bookmark headwords with personal notes, and export your Vocabulary Notebook in Anki-ready **TSV** or structured **JSON**.
- **Switch Languages & Appearance Seamlessly**: Toggle the workspace interface between **EN** and **中文**, and follow your system light/dark surface automatically or switch themes manually.
- **Consult Nimi AI on Demand (`AI Lexicon & Nuance Tutor`)**: Open the optional AI Lexicon Tutor drawer to request a deep lexical breakdown for any term or phrase—including IPA, bilingual definitions, etymology roots, subtle synonym contrasts, and two contextual examples—and save the entry straight into your local dictionary and Vocabulary Notebook in one click.
- **Share Lookups Across Nimi Apps (`io.github.nimiplatform.goldendict_ng.lexicon.v1`)**: When enabled in Nimi Home Integrations, authorized local Nimi apps can query your local dictionaries (`lexicon.lookup`) and inspect saved Vocabulary Notebook items (`lexicon.list_saved`).

## Setup and sign-in

- No sign-in or Nimi PC connection is required to search dictionaries, run morphological lemmatization, toggle dictionary sources, listen to Web Speech pronunciation, import custom DSL/TSV/JSON glossaries, or manage and export your Vocabulary Notebook.
- Connecting to Nimi PC is requested only on demand when you invoke the **AI Lexicon & Nuance Tutor** (`lexicon_tutor` text slot). Model selection is managed in Nimi Center, and cross-app integration permissions are managed under Nimi Home Integrations.

## Data and storage

- All pre-loaded entries, imported custom dictionaries, dictionary enable/disable preferences, lookup history, Vocabulary Notebook bookmarks, notes, and AI-saved entries are stored locally in your browser's `localStorage` and remain private on your device.
- This app makes no publisher external network requests and collects no telemetry.
- When you use the **AI Lexicon & Nuance Tutor**, only the term or phrase you submit is sent through your selected Nimi Runtime model.

## Limits and help

- This local-first web adaptation provides fast in-browser multi-dictionary search, morphological lemmatization, and text-based `.dsl`/`.tsv`/`.json` import; binary desktop archive formats (such as `.mdx`/`.mdd`, `.bgl`, `.zim`, or multi-gigabyte Xapian C++ indexes) and global OS clipboard-scan hotkeys are not included.
- Web Speech audio pronunciation depends on voices installed by your browser or operating system; when speech synthesis is unavailable, IPA phonetics remain visible with a non-intrusive fallback notice.
- AI-generated definitions, etymologies, and nuance comparisons are produced by your configured Nimi model—verify specialized or scholarly terminology against authoritative references before relying on it.
- Adapted under the GNU General Public License v3.0 or later (GPL-3.0-or-later) from [GoldenDict-ng](https://github.com/xiaoyifang/goldendict-ng) (originally created by Konstantin Isakov). Report Nimi adaptation issues at [nimiplatform/goldendict-ng](https://github.com/nimiplatform/goldendict-ng/issues).
