# Study — Inside Abhinav's 132 Projects

A beginner-friendly investigation site for **every public repository** of
[Abhinav-Prabhakar](https://github.com/Abhinav-Prabhakar) — all **132** of them.

Each project gets its own screen:

1. **In one line** — what it is, in everyday language.
2. **What you actually do with it** — the plain-English version, no jargon.
3. **How it works, step by step.**
4. **Under the hood** — the real languages, frameworks and tools found inside that
   repo's own files (README, file tree, `package.json` / `pyproject.toml` /
   `Cargo.toml` / `go.mod`, language breakdown), each explained in one line.
5. **Project facts** — dates, size, file count, stars, licence, plus links to the
   live demo (when one exists) and the GitHub code.

Plus: a curated **Start here** row of 12 friendliest first looks, search + filters
(by category, language, live demo, sort), a 22-term plain-English tech glossary,
a "patterns across all 132" section, and a complete A–Z index as proof of coverage.

Projects are labelled honestly by scale — Major app → Medium project → Small /
Tiny experiment → Learning exercise → Fork / packaging — and thin-evidence repos
(empty READMEs, spec-only folders, scaffold-only prototypes) say so instead of
inventing features.

## How it was built

- GitHub API data for all 132 repos: descriptions, languages, file trees, key
  build files and READMEs (checked 10 December 2026).
- All 77 live-demo links checked on 10 Dec 2026: 76 responded; the site shows
  each demo's status honestly.
- The site itself is plain HTML/CSS/JS in `docs/` (`index.html`, `styles.css`,
  `app.js`, `data.js`) — no build step, no dependencies.

## Viewing it

GitHub Pages serves the `docs/` folder from the `main` branch
(Settings → Pages → Deploy from branch → `main` / `/docs`):

<https://science-wizard.github.io/Study/>

Or open `docs/index.html` locally in any browser.
