import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  CATEGORY_STATS,
  EVOLUTION_LOOPS,
  INCIDENT_CAMPAIGNS,
  LEADERBOARD_ENTRIES,
  PIPELINE_AGENTS,
  PLATFORM_BASELINE_METRICS,
  PLATFORM_CHALLENGES,
  STREAM_DEFINITIONS,
} from '../data/platformData';
import type {
  AppModule,
  CtfEvent,
  CtfStream,
  LeaderboardTab,
  PlatformChallenge,
} from '../types/events';
import { sortLeaderboardEntries } from '../utils/eventLogic';

interface OverviewModuleProps {
  events: CtfEvent[];
  solvedCount: number;
  eagleCount: number;
  onSelectModule: (mod: AppModule, streamFilter?: CtfStream) => void;
  onInspectChallenge: (challenge: PlatformChallenge) => void;
  onInspectEvent: (event: CtfEvent) => void;
  onOpenHostModal: () => void;
}

const STREAM_BAR_COLOR: Record<CtfStream, string> = {
  RED: 'bg-vermilion',
  BLUE: 'bg-sage',
  PURPLE: 'bg-ink',
  OT: 'bg-vermilion',
};

const HOME_LEADERBOARD_TABS: { id: LeaderboardTab; label: string }[] = [
  { id: 'eagles', label: 'EAGLES' },
  { id: 'top_players', label: 'TOP PLAYERS' },
  { id: 'rising_stars', label: 'RISING STARS' },
  { id: 'top_streaks', label: 'TOP STREAKS' },
];

function computeUtcResetLabel(): string {
  const now = new Date();
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0
  );
  const diffMins = Math.max(1, Math.floor((nextMidnight - now.getTime()) / 60000));
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

export const OverviewModule: React.FC<OverviewModuleProps> = ({
  events,
  solvedCount,
  eagleCount,
  onSelectModule,
  onInspectChallenge,
  onInspectEvent,
  onOpenHostModal,
}) => {
  const [homeLbTab, setHomeLbTab] = useState<LeaderboardTab>('eagles');
  const [utcReset, setUtcReset] = useState<string>(() => computeUtcResetLabel());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setUtcReset(computeUtcResetLabel());
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const dailyMission =
    PLATFORM_CHALLENGES.find((c) => c.isDailyMission) ?? PLATFORM_CHALLENGES[0];

  // 6 fresh pipeline challenges matching homepage 3x2 grid
  const freshPipelineCards = useMemo(() => {
    const targetIds = [
      'chal-wavelength-portal',
      'chal-consignment-envelope',
      'chal-cadastral-drift',
      'chal-coldlogix-dispatcher',
      'chal-vandalia-geothermal',
      'chal-sage-grid-escrow',
    ];
    return targetIds
      .map((id) => PLATFORM_CHALLENGES.find((c) => c.id === id))
      .filter((c): c is PlatformChallenge => Boolean(c));
  }, []);

  const liveCategoryBars = useMemo(
    () => CATEGORY_STATS.filter((cat) => cat.liveCount !== null),
    []
  );
  const maxCategoryCount = Math.max(
    ...liveCategoryBars.map((cat) => cat.liveCount ?? 0),
    1
  );

  const previewLeaderboard = useMemo(
    () => sortLeaderboardEntries(LEADERBOARD_ENTRIES, homeLbTab).slice(0, 5),
    [homeLbTab]
  );

  const featuredEvents = events.slice(0, 3);

  return (
    <div className="space-y-16">
      {/* 01. Hero Split + reactor.run Terminal */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-ink items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-vermilion mb-2">
              Red · Blue · Purple · OT · Live
            </p>
            <h1 className="font-headline text-4xl sm:text-5xl font-bold tracking-tight text-balance mb-4">
              Learn today.{' '}
              <span className="text-vermilion">Secure tomorrow.</span>
            </h1>
            <p className="font-serif text-lg text-ink-muted max-w-2xl leading-relaxed">
              ZeroDay Dossier generates, calibrates, and evolves CTF challenges for you — across 45 categories, from web and pwn to DFIR, threat hunting, smart contracts, and OT/ICS defense. ELO-matched across 16 axes, not to a static syllabus.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectModule('challenges')}
                className="inline-flex items-center gap-2 bg-ink text-paper border border-ink px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors cursor-pointer"
              >
                Start Hacking
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSelectModule('challenges')}
                className="inline-flex items-center gap-2 bg-paper-alt text-ink border border-ink px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider hover:bg-paper transition-colors cursor-pointer"
              >
                Browse Challenges
              </button>
              <button
                type="button"
                onClick={() => onSelectModule('events')}
                className="inline-flex items-center gap-2 bg-paper text-ink border border-ink px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider hover:bg-paper-alt transition-colors cursor-pointer"
              >
                Hosted CTFs
              </button>
            </div>

            <div className="font-mono text-xs text-ink-muted">
              Nuclear Core Pipeline · Fresh Nightly · Real Sandboxes · 16-Axis ELO
            </div>
          </div>
        </div>

        <article className="lg:col-span-5 bg-paper-alt border border-ink p-6 flex flex-col justify-between">
          <div>
            <header className="flex items-center justify-between pb-3 mb-4 border-b border-rule">
              <span className="font-mono text-xs font-semibold text-ink">
                REACTOR.RUN · NIGHTLY
              </span>
              <span className="px-2 py-0.5 bg-sage-soft text-sage border border-sage font-mono text-[10px] font-semibold uppercase">
                v2 VERIFIED
              </span>
            </header>

            <div className="font-mono text-xs space-y-2 text-ink leading-relaxed">
              <p className="text-ink-muted">$ reactor generate --stream purple</p>
              <p>→ designer drafting · category: web+dfir</p>
              <p>→ static analysis · 0 lint failures</p>
              <p className="text-sage font-medium">
                ✓ validator · flag reachable · par 00:42:00
              </p>
              <p>→ calibrator · target ELO 1724</p>
              <p className="text-sage font-medium">
                ✓ deploy · docker:sig-7c2d1... ready
              </p>
              <p className="pt-2 border-t border-rule text-ink-muted">
                category: <span className="text-vermilion">web</span> + <span className="text-sage">dfir</span>
                <br />
                flag format: <span className="text-sage font-medium">ZD&#123;...&#125;</span>
              </p>
              <p className="pt-2 border-t border-rule text-ink-muted">
                $ reactor submit --url https:// ...
                <br />
                <span className="text-ink">→ reconstructing breach as multi-stage scenario</span>
              </p>
            </div>
          </div>

          <footer className="mt-5 pt-3 border-t border-rule flex items-center justify-between font-mono text-[11px]">
            <span className="text-ink-muted">9 Specialist Agents</span>
            <button
              type="button"
              onClick={() => onSelectModule('pipeline')}
              className="text-ink hover:text-vermilion font-medium uppercase tracking-wider cursor-pointer"
            >
              Inspect Pipeline →
            </button>
          </footer>
        </article>
      </section>

      {/* 02. 4-Column Platform KPI Strip */}
      <section
        aria-label="Platform metrics"
        className="grid grid-cols-2 lg:grid-cols-4 border border-ink bg-paper divide-y lg:divide-y-0 lg:divide-x divide-ink"
      >
        <div className="p-6">
          <div className="font-headline text-3xl font-bold tabular-nums text-ink">
            {PLATFORM_BASELINE_METRICS.challengesLive}
          </div>
          <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Challenges Live
          </div>
        </div>
        <div className="p-6">
          <div className="font-headline text-3xl font-bold tabular-nums text-ink">
            {PLATFORM_BASELINE_METRICS.categoriesCount}
          </div>
          <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Categories · 16 Axes
          </div>
        </div>
        <div className="p-6">
          <div className="font-headline text-3xl font-bold tabular-nums text-ink">
            {(PLATFORM_BASELINE_METRICS.flagsCaptured + solvedCount).toLocaleString()}
          </div>
          <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Flags Captured
          </div>
        </div>
        <div className="p-6">
          <div className="font-headline text-3xl font-bold tabular-nums text-ink">
            {PLATFORM_BASELINE_METRICS.playersTraining.toLocaleString()}
          </div>
          <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Players Training · {eagleCount} Eagles
          </div>
        </div>
      </section>

      {/* 03. The Model Council (9 Agents 3x3 Grid) */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div>
          <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
            The Nuclear Core Model Council
          </span>
          <h2 className="font-headline text-3xl font-bold tracking-tight mt-1">
            Nuclear Core v2.0 is the moat.
          </h2>
          <p className="mt-2 font-serif text-base text-ink-muted max-w-3xl leading-relaxed">
            Specialist models design, critique, repair, and calibrate through SAGE — then the v2 release lane hands the exact revision to an independent solver, an independent quality gate, and operator review.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border border-ink bg-paper divide-y md:divide-y-0 md:divide-x divide-rule">
          {PIPELINE_AGENTS.map((agent, idx) => (
            <div
              key={agent.code}
              className={`p-5 ${idx >= 3 ? 'border-t border-rule' : ''}`}
            >
              <div className="font-mono text-[11px] uppercase tracking-wider text-vermilion font-semibold">
                {agent.code}
              </div>
              <h3 className="font-headline text-lg font-bold text-ink mt-1">
                {agent.name}
              </h3>
              <p className="mt-1.5 font-serif text-sm text-ink-muted leading-relaxed">
                {agent.description}
              </p>
            </div>
          ))}
        </div>

        <div className="font-mono text-xs text-ink-muted flex flex-wrap items-center justify-between gap-3">
          <span>
            Every new scenario proves intended exploit paths before entering the player pool.
          </span>
          <button
            type="button"
            onClick={() => onSelectModule('pipeline')}
            className="text-vermilion font-semibold hover:underline cursor-pointer"
          >
            See the full pipeline →
          </button>
        </div>
      </section>

      {/* 04. Pick Your Stream (4 Streams) */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              Pick Your Stream
            </span>
            <h2 className="font-headline text-3xl font-bold mt-1">
              Red, Blue, Purple, OT. Pick your stream.
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-muted">
            One platform · Same ELO · Same skill vector
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {STREAM_DEFINITIONS.map((stream) => (
            <article
              key={stream.id}
              className="bg-paper border border-ink p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
                  <span className="text-vermilion font-semibold">
                    {stream.id === 'OT' ? 'OT · ICS Floor' : stream.label}
                  </span>
                  <span className="text-ink-muted whitespace-nowrap shrink-0 tabular-nums">
                    {stream.liveCountLabel}
                  </span>
                </div>
                <h3 className="font-headline text-lg font-bold text-ink mt-1.5">
                  {stream.headline}
                </h3>
                <p className="mt-2 font-serif text-sm text-ink-muted leading-relaxed">
                  {stream.description}
                </p>
                <div className="mt-4 pt-3 border-t border-rule font-mono text-[11px] text-ink-muted">
                  {stream.tags.join(' · ')}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectModule('challenges', stream.id)}
                className="mt-5 pt-3 border-t border-rule flex items-center justify-between font-mono text-xs uppercase tracking-wider text-ink hover:text-vermilion transition-colors cursor-pointer"
              >
                <span>Explore {stream.id} Stream</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* 05. The Nightly Loop (5 Loops + evolution.log) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-rule items-stretch">
        <div className="lg:col-span-6 space-y-4">
          <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
            The Nightly Loop
          </span>
          <h2 className="font-headline text-3xl font-bold tracking-tight text-balance">
            Five overnight loops. You wake up to a smarter platform.
          </h2>
          <p className="font-serif text-base text-ink-muted leading-relaxed">
            The evolution worker runs five loops at 00:01 UTC. Challenges solved too fast get mutated, low-variance prompt templates get retired, gaps fill automatically, and drifting calibrations reset.
          </p>
          <ul className="space-y-2.5 pt-2 font-mono text-xs text-ink">
            {EVOLUTION_LOOPS.map((loop) => (
              <li key={loop.command} className="flex items-baseline gap-2.5">
                <span className="text-vermilion font-semibold shrink-0">
                  → {loop.command}
                </span>
                <span className="text-ink-muted font-serif text-sm">
                  — {loop.title} ({loop.lastRunMetric})
                </span>
              </li>
            ))}
          </ul>
        </div>

        <aside className="lg:col-span-6 bg-paper-alt border border-ink p-6 flex flex-col justify-between">
          <div>
            <header className="flex items-center justify-between pb-3 mb-4 border-b border-rule">
              <span className="font-mono text-xs font-semibold text-ink">
                EVOLUTION.LOG · LAST NIGHTLY RUN
              </span>
              <span className="px-2 py-0.5 bg-sage-soft text-sage border border-sage font-mono text-[10px] font-semibold uppercase">
                0 ROLLBACKS
              </span>
            </header>
            <div className="font-mono text-xs space-y-2 text-ink leading-relaxed tabular-nums">
              <p>
                <span className="text-sage">✓</span> 00:02:17 recalibrate{' '}
                <span className="text-ink-muted">ELO drift -0.4</span>
              </p>
              <p>
                <span className="text-vermilion">▶</span> 00:08:55 evo.mutate{' '}
                <span className="text-ink-muted">42 challenges</span>
              </p>
              <p>
                <span className="text-vermilion">▶</span> 00:15:02 prompt.evolve{' '}
                <span className="text-ink-muted">7 archetypes</span>
              </p>
              <p>
                <span className="text-sage">✓</span> 00:28:09 gap.fill{' '}
                <span className="text-ink-muted">3 drafts</span>
              </p>
              <p>
                <span className="text-sage">✓</span> 00:34:11 retire{' '}
                <span className="text-ink-muted">2 demoted · 2 archived</span>
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-rule font-mono text-xs space-y-1 tabular-nums text-ink-muted">
              <div>
                generated: <span className="text-ink font-semibold">12</span> · retired:{' '}
                <span className="text-vermilion font-semibold">4</span>
              </div>
              <div>
                validated: <span className="text-sage font-semibold">11 of 12</span> · rolled back: 0
              </div>
            </div>
          </div>
          <footer className="mt-4 pt-3 border-t border-rule flex items-center justify-between font-mono text-[11px] text-ink-muted">
            <span>next run · 00:01 UTC</span>
            <button
              type="button"
              onClick={() => onSelectModule('pipeline')}
              className="text-ink hover:text-vermilion uppercase tracking-wider cursor-pointer"
            >
              Inspect State Machine →
            </button>
          </footer>
        </aside>
      </section>

      {/* 06. Categories Proportional Fill Bars (13 Live Categories) */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              Categories
            </span>
            <h2 className="font-headline text-3xl font-bold mt-1">
              Every skill a security analyst actually uses.
            </h2>
            <p className="mt-1 font-serif text-base text-ink-muted">
              Your ELO is tracked per category. The matchmaker picks the next challenge where you&apos;re weakest.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectModule('challenges')}
            className="font-mono text-xs uppercase tracking-wider text-ink hover:text-vermilion transition-colors cursor-pointer self-start sm:self-auto shrink-0"
          >
            All 16 Skill Axes →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {liveCategoryBars.map((cat) => {
            const count = cat.liveCount ?? 0;
            const pct = Math.max(8, Math.round((count / maxCategoryCount) * 100));
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => onSelectModule('challenges', cat.stream)}
                className="text-left bg-paper border border-ink p-4 hover:bg-paper-alt transition-colors cursor-pointer"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-headline text-base font-bold text-ink">
                    {cat.name}
                  </span>
                  <span className="font-mono text-xs text-ink-muted tabular-nums">
                    {count} live
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full bg-paper-alt border border-rule overflow-hidden">
                  <div
                    className={`h-full ${STREAM_BAR_COLOR[cat.stream]}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 07. The Loop: 6 Mechanics Pillars */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div>
          <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
            The Loop
          </span>
          <h2 className="font-headline text-3xl font-bold mt-1">
            Built for the AI era of attackers — and defenders.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border border-ink bg-paper divide-y md:divide-y-0 md:divide-x divide-rule">
          {[
            {
              idx: '01',
              title: 'Nuclear Core v2 · Verified',
              body: 'The Model Council creates and challenges the revision through SAGE. It earns the badge only after live replay, an independent solver, quality review, and operator sign-off.',
            },
            {
              idx: '02',
              title: 'Incident Reconstruction (roadmap)',
              body: 'Today: hand-curated, real-world-inspired multi-stage DFIR campaigns. Automated breach-report URL ingestion is next on the pipeline roadmap.',
            },
            {
              idx: '03',
              title: 'Per-Category ELO',
              body: 'Your 16-axis challenge-type skill vector updates on every solve. Matchmaking queues the next challenge in your growth zone.',
            },
            {
              idx: '04',
              title: 'Real Isolated Sandboxes',
              body: 'Dedicated container per session with the right toolkit for the discipline. No simulations, no passive multiple choice.',
            },
            {
              idx: '05',
              title: 'Par & Eagles',
              body: 'Every challenge has an AI solver par time. Beat it and you earn an Eagle: 2× ELO progression and a mark on your par ratio.',
            },
            {
              idx: '06',
              title: 'Behavioral Telemetry',
              body: 'Keystrokes, retries, and hint reliance are captured, classified, and graded. AI-vs-human detection ships as a first-class signal.',
            },
          ].map((pillar, i) => (
            <div
              key={pillar.idx}
              className={`p-6 ${i >= 3 ? 'border-t border-rule' : ''}`}
            >
              <div className="font-mono text-xs text-vermilion font-semibold">
                {pillar.idx}
              </div>
              <h3 className="font-headline text-lg font-bold text-ink mt-1.5">
                {pillar.title}
              </h3>
              <p className="mt-2 font-serif text-sm text-ink-muted leading-relaxed">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 08. Incident Range (DFIR Campaigns Preview) */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              Incident Range
            </span>
            <h2 className="font-headline text-3xl font-bold mt-1">
              Investigate real-world-inspired breaches as a blue team.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectModule('enterprise')}
            className="font-mono text-xs uppercase tracking-wider text-vermilion font-semibold hover:underline cursor-pointer self-start sm:self-auto"
          >
            See Enterprise →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {INCIDENT_CAMPAIGNS.slice(1).map((campaign) => {
            const linked = PLATFORM_CHALLENGES.find(
              (c) => c.id === campaign.sampleBriefId
            );
            return (
              <article
                key={campaign.id}
                className="bg-paper-alt border border-ink p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-sage font-semibold">
                    {campaign.sectorLabel}
                  </span>
                  <h3 className="font-headline text-xl font-bold text-ink mt-1">
                    {campaign.title}
                  </h3>
                  <p className="mt-2 font-serif text-sm text-ink-muted leading-relaxed">
                    {campaign.description}
                  </p>
                  <ol className="mt-4 pt-3 border-t border-rule space-y-1.5 font-mono text-xs text-ink">
                    {campaign.steps.map((step, i) => (
                      <li key={i} className="flex items-baseline gap-2.5">
                        <span className="text-vermilion font-semibold">0{i + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <footer className="mt-5 pt-4 border-t border-rule flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-ink-muted">
                    {campaign.tags.join(' · ')}
                  </span>
                  {linked && (
                    <button
                      type="button"
                      onClick={() => onInspectChallenge(linked)}
                      className="bg-ink text-paper border border-ink px-4 py-2 font-mono text-xs uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors cursor-pointer"
                    >
                      Launch Range
                    </button>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* 09. Fresh Out of the Pipeline (6-Card Grid) */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              Fresh Out of the Pipeline
            </span>
            <h2 className="font-headline text-3xl font-bold mt-1">
              The latest challenges entering the player pool.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectModule('challenges')}
            className="font-mono text-xs uppercase tracking-wider text-ink hover:text-vermilion transition-colors cursor-pointer self-start sm:self-auto"
          >
            Browse All Arsenal →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {freshPipelineCards.map((chal) => (
            <article
              key={chal.id}
              className="bg-paper border border-ink p-5 flex flex-col justify-between hover:bg-paper-alt/40 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider pb-3 mb-3 border-b border-rule">
                  <span className="text-ink-muted font-semibold">
                    {chal.category} · {chal.stream}
                  </span>
                  <span className="px-2 py-0.5 bg-sage-soft text-sage border border-sage font-semibold">
                    {chal.difficulty}
                  </span>
                </div>
                <h3 className="font-headline text-lg font-bold text-ink">
                  {chal.title}
                </h3>
                <p className="mt-2 font-serif text-sm text-ink-muted line-clamp-2 leading-relaxed">
                  {chal.summary}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-rule flex items-center justify-between font-mono text-xs">
                <span className="text-ink-muted tabular-nums">
                  {chal.solvesCount} {chal.solvesCount === 1 ? 'solve' : 'solves'}
                </span>
                <button
                  type="button"
                  onClick={() => onInspectChallenge(chal)}
                  className="text-vermilion font-semibold hover:underline cursor-pointer"
                >
                  View →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 10. Daily Mission ("One challenge. Everyone on the platform.") */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div>
          <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
            Daily Mission
          </span>
          <h2 className="font-headline text-3xl font-bold mt-1">
            One challenge. Everyone on the platform.
          </h2>
          <p className="mt-1 font-serif text-base text-ink-muted">
            Selected at 00:00 UTC. Solve it before midnight. Beat the par, take your Eagle.
          </p>
        </div>

        <article className="bg-paper-alt border-2 border-ink p-6 md:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs uppercase tracking-wider">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2 py-0.5 bg-vermilion text-paper font-semibold">
                LIVE · DAILY MISSION
              </span>
              <span className="text-ink font-semibold">{dailyMission.difficulty}</span>
              <span className="text-ink-muted">{dailyMission.category}</span>
            </div>
            <span className="text-ink-muted tabular-nums">resets {utcReset}</span>
          </div>

          <div>
            <h3 className="font-headline text-2xl font-bold text-ink">
              {dailyMission.title}
            </h3>
            <p className="mt-2 font-serif text-base text-ink-muted leading-relaxed max-w-4xl">
              {dailyMission.summary}
            </p>
          </div>

          <div className="pt-4 border-t border-rule flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
            <span className="text-ink-muted tabular-nums">
              {dailyMission.solvesCount} solves today · AI Par {dailyMission.parTimeLabel}
            </span>
            <button
              type="button"
              onClick={() => onInspectChallenge(dailyMission)}
              className="inline-flex items-center gap-1.5 bg-ink text-paper border border-ink px-4 py-2 uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors cursor-pointer"
            >
              Open Mission
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </article>
      </section>

      {/* 11. Humans vs Nuclear Core Live Leaderboard Preview */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              Live · From the Community
            </span>
            <h2 className="font-headline text-3xl font-bold mt-1">
              Humans vs Nuclear Core.
            </h2>
            <p className="mt-1 font-serif text-base text-ink-muted max-w-2xl">
              Every challenge has an AI par time. Beat that par, and you&apos;ve got an Eagle. Here&apos;s who&apos;s running the platform this week.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectModule('leaderboard')}
            className="font-mono text-xs uppercase tracking-wider text-ink hover:text-vermilion cursor-pointer self-start sm:self-auto"
          >
            See Full Leaderboard →
          </button>
        </div>

        <div className="border border-ink bg-paper">
          <div
            role="tablist"
            aria-label="Homepage community rankings"
            className="grid grid-cols-2 sm:grid-cols-4 border-b border-ink divide-y sm:divide-y-0 sm:divide-x divide-ink"
          >
            {HOME_LEADERBOARD_TABS.map((t) => {
              const selected = homeLbTab === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setHomeLbTab(t.id)}
                  className={`py-3 px-4 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                    selected
                      ? 'bg-ink text-paper font-semibold'
                      : 'bg-paper-alt text-ink hover:bg-paper'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-rule bg-paper-alt font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  <th scope="col" className="py-2.5 px-4">#</th>
                  <th scope="col" className="py-2.5 px-4">Player</th>
                  <th scope="col" className="py-2.5 px-4 text-right">Eagles · Best Δ</th>
                  <th scope="col" className="py-2.5 px-4 text-right">ELO</th>
                  <th scope="col" className="py-2.5 px-4 text-right">7D Gain</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule font-mono text-xs tabular-nums">
                {previewLeaderboard.map((entry, idx) => (
                  <tr key={entry.handle} className="hover:bg-paper-alt/60">
                    <td className="py-3 px-4 text-ink-muted">{String(idx + 1).padStart(2, '0')}</td>
                    <td className="py-3 px-4 font-headline font-bold text-ink">
                      {entry.handle}{' '}
                      <span className="font-mono text-[10px] font-normal text-ink-muted ml-1">
                        · {entry.entityType}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-vermilion font-semibold">{entry.eagles}</span>
                      <span className="text-ink-muted"> · {entry.bestDelta}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-ink">{entry.elo.toLocaleString()}</td>
                    <td className="py-3 px-4 text-right text-sage">+{entry.delta7d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 12. Hosted Competitions & Final CTA */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-ink-muted uppercase tracking-wider">
              Hosted CTFs
            </span>
            <h2 className="font-headline text-2xl font-bold mt-1">
              Upcoming &amp; Recent Hosted Competitions
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectModule('events')}
            className="font-mono text-xs uppercase tracking-wider text-ink hover:text-vermilion transition-colors cursor-pointer self-start sm:self-auto"
          >
            All {events.length} Hosted CTFs →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredEvents.map((ev) => (
            <article
              key={ev.id}
              className="bg-paper border border-ink p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider pb-3 mb-3 border-b border-rule">
                  <span className="text-vermilion font-semibold">
                    {ev.stream} · {ev.access === 'OPEN' ? 'OPEN' : 'INVITE ONLY'}
                  </span>
                  <span className="text-ink-muted">{ev.status}</span>
                </div>
                <h3 className="font-headline text-lg font-bold text-ink">
                  {ev.title}
                </h3>
                <p className="mt-1.5 font-mono text-xs text-ink-muted tabular-nums">
                  {ev.hostedBy} · {ev.dateLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onInspectEvent(ev)}
                className="mt-5 pt-3 border-t border-rule flex items-center justify-between font-mono text-xs uppercase tracking-wider text-ink hover:text-vermilion transition-colors cursor-pointer"
              >
                <span>Open Event Dossier</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </div>

        <div className="bg-paper-alt border-2 border-ink p-8 text-center space-y-4">
          <div className="font-mono text-xs uppercase tracking-widest text-vermilion font-semibold">
            Your Move
          </div>
          <h2 className="font-headline text-3xl sm:text-4xl font-bold text-ink">
            Prove your worth.
          </h2>
          <p className="font-serif text-base text-ink-muted">
            Free for practitioners. Enterprise pricing transparent in Portal &amp; Pricing.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onSelectModule('challenges')}
              className="bg-ink text-paper border border-ink px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors cursor-pointer"
            >
              Start Hacking →
            </button>
            <button
              type="button"
              onClick={() => onSelectModule('enterprise')}
              className="bg-paper text-ink border border-ink px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider hover:bg-paper-alt transition-colors cursor-pointer"
            >
              See Pricing
            </button>
            <button
              type="button"
              onClick={onOpenHostModal}
              className="bg-paper text-ink border border-ink px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors cursor-pointer"
            >
              Host a CTF
            </button>
          </div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted pt-2">
            NO CREDIT CARD · ELO-MATCHED · FRESH CHALLENGES EVERY NIGHT
          </div>
        </div>
      </section>
    </div>
  );
};
