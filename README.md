> **Independent Nimi adaptation** of [xiaoyifang/goldendict-ng](https://github.com/xiaoyifang/goldendict-ng)
>
> Nimi maintains this unofficial fork. No upstream endorsement is implied. [Report issues with this version to Nimi](https://github.com/nimiplatform/nimi/issues).
>
> Upstream maintainers are welcome to take over the integration. We honor requests to remove it even when the license allows continued use. [Adaptation policy](https://github.com/nimiplatform/nimi/blob/main/OPEN_SOURCE_ADAPTATIONS.md) · [ecosystem@nimi.ai](mailto:ecosystem@nimi.ai)

# GoldenDict-ng (Nimi App)

Local-first multi-dictionary reference studio adapted from [GoldenDict-ng](https://github.com/xiaoyifang/goldendict-ng) for Nimi (`managed-web` + `web`).

## Highlights

- **Multi-Dictionary Aggregated Lookup**: Prefix, substring, full-text, and morphological lemmatization (`running → run`, `matrices → matrix`, CJK headwords) across five curated toggleable sources (36 pre-loaded multilingual entries).
- **Rich Reference Reader**: IPA phonetics, Web Speech pronunciation with clean fallback, numbered bilingual senses, clickable cross-references inside definitions, word families, synonyms/antonyms, and visual etymology trees.
- **Custom Import & Vocabulary Notebook**: Import `.dsl`, `.tsv`, and `.json` glossaries; bookmark headwords with personal notes; export Anki-ready `.tsv` or `.json`.
- **Nimi v2 Non-Intrusive Integration**:
  - Guest-preview local-first startup with zero permanent Nimi status bars or banners.
  - On-demand **AI Lexicon & Nuance Tutor** drawer (`lexicon_tutor` slot) with 1-click local save.
  - Cross-app integration provider `io.github.nimiplatform.goldendict_ng.lexicon.v1` (`lexicon.lookup`, `lexicon.list_saved`).

## Development

```bash
pnpm install
pnpm exec nimi-app sync
pnpm run dev:web
pnpm test
pnpm run build
pnpm run build:web
pnpm exec nimi-app check --json
pnpm exec nimi-app pack --target desktop-universal --json
```

## License

Licensed under the **GNU General Public License v3.0 or later (GPL-3.0-or-later)**. See [LICENSE](./LICENSE) and [LICENSE.txt](./LICENSE.txt). Original GoldenDict copyright © 2008–2012 Konstantin Isakov; GoldenDict-ng maintained by xiaoyifang and contributors.
