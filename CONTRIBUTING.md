# Contributing to ZeroDay Dossier

Thanks for your interest in **ZeroDay Dossier · Nuclear Core v2.0** 🙌
Contributions of every size are welcome — new challenges and streams, data, UI polish, docs, or bug fixes.

- 🌐 **Live demo:** https://sandeep332005.github.io/ZeroDay-Dossier/
- 🐛 **Found a bug / have an idea?** [Open an issue](https://github.com/Sandeep332005/ZeroDay-Dossier/issues/new/choose)

---

## 🧰 Prerequisites

- [Bun](https://bun.sh) ≥ 1.1 (recommended) **or** Node ≥ 20 with `npm`
- A modern browser

## 🚀 Local setup

```bash
git clone https://github.com/Sandeep332005/ZeroDay-Dossier.git
cd ZeroDay-Dossier
bun install            # or: npm install
bun run dev            # http://localhost:3000
```

Before opening a PR:

```bash
bun run lint           # tsc --noEmit (type-check, no emit)
bun run build          # production build must succeed
```

No environment variables are required — the app is fully static.

---

## 🧭 Project layout

| Path | What lives there |
| :-- | :-- |
| `src/App.tsx` | Module router + global state (registrations, solves, drafts) |
| `src/components/` | Header, Footer, module views, drawers, modals |
| `src/data/` | `SEED_EVENTS`, stream definitions, challenges, baseline metrics |
| `src/types/` | Shared domain types (`CtfEvent`, `PlatformChallenge`, …) |
| `src/utils/` | `eventLogic` (filter/sort/stats) + tests |

## 🎯 Adding a challenge or event

1. Add typed data to the relevant file in `src/data/` (match the interfaces in `src/types/`).
2. Give challenges honest metadata — `difficulty`, `points`, `passRate`, `parSeconds`, `expectedFlag`, and a `traceTitle` for the signed trace log.
3. Keep flags in the agreed format and never commit real secrets or exploit payloads against third parties.
4. Run `bun run lint` and `bun run build`, then open a PR.

## 🎨 Style & conventions

- **TypeScript, strict.** No `any` unless truly unavoidable; prefer the shared types.
- **Small, focused components.** One concern per file; co-locate module-specific UI.
- **Tailwind v4** utility classes; reuse the editorial tokens (`paper`, `ink`, `vermilion`, the serif/mono fonts) instead of hard-coded colors.
- **Accessibility:** keyboard-reachable controls, meaningful `alt` text, sufficient contrast.
- Keep PRs scoped — one logical change per PR is easiest to review.

## 🔀 Pull request flow

1. Fork and branch: `git checkout -b feat/short-description`
2. Make your change; run lint + build.
3. Write a clear PR title and fill in the PR template.
4. Link any related issue (`Closes #123`).

Maintainers may request changes — that's a normal part of review, not a rejection. 💛

## 📜 License & conduct

By contributing you agree your work is licensed under the repository's [MIT License](LICENSE).
Please be respectful and constructive in all issues, PRs, and discussions — assume good faith and keep it welcoming for newcomers.

Happy hacking (the ethical kind). 🚩
