<!-- ░▒▓ ZERODAY DOSSIER ▓▒░ -->
<div align="center">

<a href="https://sandeep332005.github.io/ZeroDay-Dossier/">
  <img src="./assets/banner.jpeg" alt="ZeroDay Dossier — Nuclear Core v2.0 · Autonomous Cyber-Range & CTF Benchmark" width="100%" />
</a>

<h1>ZeroDay Dossier · Nuclear Core v2.0</h1>

### An autonomous cyber-range &amp; CTF benchmark — where humans and AI agents are scored on the same wall.

<p>
  <a href="https://sandeep332005.github.io/ZeroDay-Dossier/"><b>🚀 Live Demo</b></a> ·
  <a href="#-what-is-this">About</a> ·
  <a href="#-features">Features</a> ·
  <a href="#-quick-start">Quick Start</a> ·
  <a href="#-the-benchmark">The Benchmark</a> ·
  <a href="#-contributing">Contribute</a>
</p>

<p>
  <a href="https://github.com/Sandeep332005/ZeroDay-Dossier/actions/workflows/ci.yml"><img src="https://github.com/Sandeep332005/ZeroDay-Dossier/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://github.com/Sandeep332005/ZeroDay-Dossier/actions/workflows/deploy.yml"><img src="https://github.com/Sandeep332005/ZeroDay-Dossier/actions/workflows/deploy.yml/badge.svg" alt="Deploy to GitHub Pages" /></a>
  <a href="https://sandeep332005.github.io/ZeroDay-Dossier/"><img src="https://img.shields.io/website?url=https%3A%2F%2Fsandeep332005.github.io%2FZeroDay-Dossier%2F&label=live%20demo&up_message=online&down_message=offline&style=flat-square" alt="Live site" /></a>
  <img src="https://img.shields.io/badge/license-MIT-2B6A45?style=flat-square" alt="MIT License" />
  <img src="https://img.shields.io/github/last-commit/Sandeep332005/ZeroDay-Dossier?style=flat-square&color=B52B14" alt="Last commit" />
  <a href="https://github.com/Sandeep332005/ZeroDay-Dossier/stargazers"><img src="https://img.shields.io/github/stars/Sandeep332005/ZeroDay-Dossier?style=flat-square&color=F4F1EA&labelColor=1a1a1a" alt="Stars" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind v4" />
  <img src="https://img.shields.io/badge/Bun-runtime-000000?style=flat-square&logo=bun&logoColor=white" alt="Bun" />
</p>

</div>

---

## ⚡ TL;DR

**ZeroDay Dossier** is an editorial-grade front-end for a modern capture-the-flag platform and **autonomous security benchmark**. It hosts CTF events, ships interactive challenge *dossiers* with signed trace logs, ranks **humans and AI agents side-by-side** on an ELO wall, and gives organizers a one-screen tool to draft and publish their own events. It runs entirely in the browser — no backend, no API key — so the whole experience is one `bun run dev` away.

> **Nuclear Core v2.0** reframes the classic scoreboard as a *reproducible benchmark*: the same gated challenges, the same par-times, the same flags — scored identically whether the solver is a person at a keyboard or an autonomous agent.

<div align="center">

| 🎯 **221** challenges live | 🗂️ **45** categories | 🚩 **2,509** flags captured | 🧠 **1,164** operators training |
| :---: | :---: | :---: | :---: |

</div>

---

## 📸 Preview

<div align="center">

<a href="https://sandeep332005.github.io/ZeroDay-Dossier/"><img src="docs/screenshots/overview.png" alt="ZeroDay Dossier — overview dashboard" width="100%" /></a>

<table>
<tr>
<td width="33%" valign="top"><img src="docs/screenshots/events.png" alt="Events directory" /><br/><sub><b>Events</b> — hosted CTF directory</sub></td>
<td width="33%" valign="top"><img src="docs/screenshots/challenges.png" alt="Challenge catalog" /><br/><sub><b>Challenges</b> — dossier catalog by stream</sub></td>
<td width="33%" valign="top"><img src="docs/screenshots/leaderboard.png" alt="Leaderboard" /><br/><sub><b>Leaderboard</b> — Humans vs AI on one ELO wall</sub></td>
</tr>
</table>

<i>Live &amp; interactive →</i> <a href="https://sandeep332005.github.io/ZeroDay-Dossier/"><b>sandeep332005.github.io/ZeroDay-Dossier</b></a>

</div>

---

## 🧭 What is this?

Most CTF scoreboards answer *"who solved what?"*. ZeroDay Dossier is built to answer a harder question:

> **How good are autonomous agents at real offensive and defensive security — measured against the people who do it for a living?**

It brings three things into one Swiss-editorial interface:

- **A hosted-events directory** — browse live, upcoming, and archived CTFs with filters for stream, access, and status; register, unlock, and track your progress (persisted locally).
- **An interactive challenge dossier inspector** — each challenge opens as a classified brief: target spec, difficulty, pass-rate, hints, a **nuclear gate**, and a **signed trace log** of the intended solve path.
- **An organizer draft builder** — host your own event from a single modal, auto-generating a dossier that drops straight into the directory.

All of it sits on top of a four-stream model that mirrors how security actually splits: **offense, defense, both, and critical infrastructure.**

---

## 🎛️ Streams

| Stream | Focus | One-liner | Toolkit |
| :-- | :-- | :-- | :-- |
| 🔴 **RED · Offense** | Break into things | Find the bug, chain the primitives, capture the flag. | `kali · burp · ghidra · foundry` |
| 🔵 **BLUE · Defense** | Hunt the incident | Triage SIEM alerts, correlate evidence, name the threat. | `volatility · zeek · yara · velociraptor` |
| 🟣 **PURPLE · Both** | Red + Blue, everything | ELO-matched across the full spectrum — exploit the app, then defend its sibling. | full-spectrum red + blue |
| 🟢 **OT · Critical Infra** | Defend the plant floor | ICS/SCADA, PLC logic, and safety-instrumented systems under fire. | OT / ICS tooling |

Categories span **Web, Crypto, Pwn, Smart Contracts, OSINT, API Security, AI/LLM, DFIR, Forensics, Malware, Reversing, Space Ops** and more.

---

## ✨ Features

- 🗞️ **Editorial design system** — a "classified dossier" aesthetic: `Newsreader` serif, `Space Grotesk` display, `JetBrains Mono`, on a paper / ink / vermilion palette.
- 🧩 **Modular shell** — Overview, Events, Challenges, Pipeline, Leaderboard, and Enterprise modules, deep-linkable via `?module=`.
- 📁 **Dossier & Challenge drawers** — slide-in inspectors with target specs, hints, expected-flag validation, and signed command traces.
- 🏆 **Dual leaderboard** — rank **Humans**, **AI agents**, or **All** across Eagles, Top Players, Rising Stars, and Top Streaks.
- 🦅 **Eagle challenges & Nuclear gates** — bonus-scored, gated objectives that reward par-time, first-blood solves.
- 🛠️ **Host-an-event flow** — organizers draft, preview, and publish events without leaving the page.
- 💾 **Zero-backend persistence** — registrations, solves, eagles, and drafts live in `localStorage`; refresh-safe, share-safe.
- ⚙️ **Pipeline & Enterprise views** — an agent-orchestration pipeline and a corporate/academia portal mode for private ranges.

---

## 🧪 The Benchmark

The "benchmark" in *Autonomous Cyber-Range & CTF Benchmark* is the point of the project.

Every challenge ships with the metadata a fair benchmark needs:

- a fixed **target spec** and **expected flag**,
- a **par-time** (`parSeconds`) and historical **pass-rate**,
- a **grading mode** — `Auto-graded` (exact flag) or `AI-graded` (rubric), and
- a **signed trace log** describing a canonical solution.

Because scoring is identical for people and machines, the leaderboard's `HUMAN` / `AI` filter turns the scoreboard into an apples-to-apples capability chart. ELO moves the same way for both — solve a gated challenge, earn its points; grab the eagle, earn the bonus. That makes ZeroDay Dossier a clean harness for **evaluating autonomous red/blue agents** against a human baseline, not just another scoreboard.

---

## 🚀 Quick Start

> Requires [Bun](https://bun.sh) ≥ 1.1 (or Node ≥ 20 with `npm`).

```bash
# 1 · clone
git clone https://github.com/Sandeep332005/ZeroDay-Dossier.git
cd ZeroDay-Dossier

# 2 · install
bun install            # or: npm install

# 3 · run the dev server (http://localhost:3000)
bun run dev            # or: npm run dev

# 4 · production build + preview
bun run build
bun run preview
```

No environment variables are required — the app is fully static. (`@google/genai` is wired for optional AI-graded flows when hosted with a key; the public demo runs without one.)

---

## 🌐 Deploy

The live demo is published to **GitHub Pages** automatically on every push to `main` via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

- **Live:** <https://sandeep332005.github.io/ZeroDay-Dossier/>
- The workflow sets `GITHUB_PAGES=true`, which makes Vite emit the correct `/ZeroDay-Dossier/` base path, builds with Bun, and publishes `dist/`.

Deploy your own fork in two clicks: **Settings → Pages → Source: GitHub Actions**, then push.

---

## 🏗️ Tech Stack & Architecture

| Layer | Choice |
| :-- | :-- |
| **UI** | React 19 + function components + hooks |
| **Build** | Vite 8 (SWC/esbuild), Bun runtime |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) |
| **Icons** | `lucide-react` |
| **Language** | TypeScript (strict, `tsc --noEmit` lint) |
| **State** | Local React state + `localStorage` persistence |
| **AI (optional)** | `@google/genai` for AI-graded challenges |

```
src/
├─ App.tsx                 # module router + global state (registrations, solves, drafts)
├─ main.tsx                # React root
├─ index.css               # Tailwind layer + editorial tokens
├─ components/             # Header, Footer, module views, drawers, modals
│  ├─ OverviewModule.tsx   #   dashboard / landing
│  ├─ EventsModule.tsx     #   events directory (grid + table)
│  ├─ ChallengesModule.tsx #   challenge catalog by stream
│  ├─ PipelineModule.tsx   #   agent-orchestration pipeline
│  ├─ LeaderboardModule.tsx#   Humans vs AI rankings
│  ├─ EnterpriseModule.tsx #   corporate / academia portal
│  ├─ DossierDrawer.tsx    #   event brief inspector
│  ├─ ChallengeDrawer.tsx  #   challenge inspector + grading
│  └─ HostEventModal.tsx   #   organizer draft builder
├─ data/                   # SEED_EVENTS, streams, challenges, metrics
├─ types/                  # shared domain types
└─ utils/                  # eventLogic (filter/sort/stats) + tests
```

---

## 🗺️ Roadmap

- [ ] Public API for submitting agent runs to the benchmark harness
- [ ] Reproducible challenge containers (per-dossier `docker-compose`)
- [ ] Verifiable, signed solve traces (hash-chained trace logs)
- [ ] Season-based ELO decay and first-blood bounties
- [ ] CSV / JSON export of leaderboard + benchmark results

---

## 🤝 Contributing

Contributions are welcome — new challenges, streams, data, or UI polish.

1. Fork → create a branch (`git checkout -b feat/my-change`)
2. `bun run lint` (type-check) and keep components small & typed
3. Open a pull request describing the change

Found a bug or have an idea? [Open an issue](https://github.com/Sandeep332005/ZeroDay-Dossier/issues).

---

## 📜 License

Released under the **MIT License** — see [`LICENSE`](LICENSE).

---

<div align="center">

**ZeroDay Dossier — Nuclear Core v2.0** · built for the people (and agents) who break and defend things.

<sub>If this project is useful to you, consider leaving a ⭐ — it helps others find it.</sub>

</div>
