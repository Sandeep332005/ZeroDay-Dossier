import React, { useMemo, useState } from 'react';
import { Search, Check, Award, ArrowUpRight, RotateCcw } from 'lucide-react';
import {
  CATEGORY_STATS,
  INCIDENT_CAMPAIGNS,
  PLATFORM_CHALLENGES,
  STREAM_DEFINITIONS,
} from '../data/platformData';
import type {
  ChallengeFilters,
  ChallengeSortOption,
  CtfStream,
  PlatformChallenge,
} from '../types/events';
import { computeCategoryEloMap, filterChallenges } from '../utils/eventLogic';

interface ChallengesModuleProps {
  solvedChallengeIds: string[];
  eagleChallengeIds: string[];
  initialStreamFilter?: 'ALL' | CtfStream;
  onInspectChallenge: (challenge: PlatformChallenge) => void;
}

const STREAM_BADGE: Record<CtfStream, string> = {
  RED: 'bg-vermilion-soft text-vermilion border-vermilion',
  BLUE: 'bg-sage-soft text-sage border-sage',
  PURPLE: 'bg-paper-alt text-ink border-ink',
  OT: 'bg-paper-alt text-vermilion border-ink',
};

export const ChallengesModule: React.FC<ChallengesModuleProps> = ({
  solvedChallengeIds,
  eagleChallengeIds,
  initialStreamFilter = 'ALL',
  onInspectChallenge,
}) => {
  const [filters, setFilters] = useState<ChallengeFilters>({
    query: '',
    stream: initialStreamFilter,
    difficulty: 'ALL',
    category: 'ALL',
    sortBy: 'relevance',
  });

  const dailyMission = useMemo(
    () => PLATFORM_CHALLENGES.find((c) => c.isDailyMission) ?? PLATFORM_CHALLENGES[0],
    []
  );

  const solvedChallenges = useMemo(
    () => PLATFORM_CHALLENGES.filter((c) => solvedChallengeIds.includes(c.id)),
    [solvedChallengeIds]
  );

  const categoryStats = useMemo(
    () => computeCategoryEloMap(CATEGORY_STATS, solvedChallenges),
    [solvedChallenges]
  );

  const filteredChallenges = useMemo(
    () => filterChallenges(PLATFORM_CHALLENGES, filters),
    [filters]
  );

  const activeStreamInfo = useMemo(
    () => STREAM_DEFINITIONS.find((s) => s.id === filters.stream) ?? null,
    [filters.stream]
  );

  const resetFilters = () => {
    setFilters({
      query: '',
      stream: 'ALL',
      difficulty: 'ALL',
      category: 'ALL',
      sortBy: 'relevance',
    });
  };

  return (
    <div className="space-y-14">
      {/* Daily Mission Spotlight */}
      <section className="bg-paper-alt border-2 border-ink p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider">
            <span className="px-2 py-0.5 bg-vermilion text-paper font-semibold">
              DAILY MISSION
            </span>
            <span className="text-ink-muted">
              {dailyMission.difficulty} · {dailyMission.category} · AI Par {dailyMission.parTimeLabel}
            </span>
          </div>
          <h2 className="font-headline text-3xl font-bold tracking-tight text-ink text-balance">
            {dailyMission.title}
          </h2>
          <p className="font-serif text-base text-ink-muted leading-relaxed max-w-2xl">
            {dailyMission.summary}
          </p>
          <p className="font-mono text-[11px] text-ink-muted">
            Weekday schedule: Mon/Wed/Fri Medium · Tue/Thu Easy · Sat Hard · Sun Weekly Spotlight (1.5× XP)
          </p>
        </div>

        <div className="lg:col-span-4 bg-paper border border-ink p-5 flex flex-col justify-between gap-4">
          <dl className="space-y-2 font-mono text-xs tabular-nums">
            <div className="flex justify-between border-b border-rule pb-1.5">
              <dt className="text-ink-muted">Target ELO Band</dt>
              <dd className="font-semibold text-ink">{dailyMission.eloBand}</dd>
            </div>
            <div className="flex justify-between border-b border-rule pb-1.5">
              <dt className="text-ink-muted">Eagle Par Bonus</dt>
              <dd className="font-semibold text-sage">2× ELO (&le; {dailyMission.parTimeLabel})</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Your Status</dt>
              <dd className="font-semibold text-ink">
                {eagleChallengeIds.includes(dailyMission.id)
                  ? 'Eagle Earned'
                  : solvedChallengeIds.includes(dailyMission.id)
                  ? 'Solved'
                  : 'Ready'}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => onInspectChallenge(dailyMission)}
            className="w-full inline-flex items-center justify-center gap-2 bg-ink text-paper border border-ink px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors cursor-pointer"
          >
            Inspect Daily Mission
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Per-Category 16-Axis Skill Vector Matrix */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="font-mono text-xs text-ink-muted uppercase tracking-wider">
              01. 16-Axis Skill Vector · K-32 ELO
            </span>
            <h2 className="font-headline text-2xl font-bold mt-1">
              Every discipline a security practitioner actually works.
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-muted">
            Click any category tile to filter the arsenal
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
          {categoryStats.map((cat) => {
            const active = filters.category === cat.name;
            const deltaPositive = cat.delta30d >= 0;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    category: prev.category === cat.name ? 'ALL' : cat.name,
                  }))
                }
                aria-pressed={active}
                className={`text-left p-4 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-ink text-paper border-ink'
                    : 'bg-paper border-ink hover:bg-paper-alt'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider">
                  <span className={active ? 'text-paper/80' : 'text-ink-muted'}>
                    {cat.liveCount !== null ? `${cat.liveCount} live` : 'On demand'}
                  </span>
                  <span
                    className={`tabular-nums ${
                      active
                        ? 'text-paper'
                        : deltaPositive
                        ? 'text-sage font-medium'
                        : 'text-vermilion'
                    }`}
                  >
                    {deltaPositive ? `+${cat.delta30d}` : cat.delta30d} 30d
                  </span>
                </div>
                <div className="font-headline text-base font-bold mt-1">{cat.name}</div>
                <div
                  className={`font-mono text-[11px] tabular-nums mt-1.5 flex items-center justify-between ${
                    active ? 'text-paper/90' : 'text-ink-muted'
                  }`}
                >
                  <span>{cat.stream}</span>
                  <span className={active ? 'text-paper font-semibold' : 'text-ink font-semibold'}>
                    ELO {cat.baseElo}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filterable Challenge Pool */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-ink-muted uppercase tracking-wider">
              02. The Arsenal · Red · Blue · Purple · OT
            </span>
            <h2 className="font-headline text-2xl font-bold mt-1">
              Challenges built to be worked end-to-end
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            Showing {filteredChallenges.length} of {PLATFORM_CHALLENGES.length} curated briefs (221 live across pool)
          </span>
        </div>

        {/* Stream Toolkit Callout when filtered by stream */}
        {activeStreamInfo && (
          <div className="bg-paper-alt border border-ink px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="font-mono text-xs text-ink">
              <span className="font-semibold uppercase text-vermilion">
                {activeStreamInfo.label}
              </span>
              <span className="text-ink-muted mx-2">·</span>
              <span>{activeStreamInfo.challengeTypesCount} challenge types</span>
              <span className="text-ink-muted mx-2">·</span>
              <span>{activeStreamInfo.liveCountLabel}</span>
            </div>
            <div className="font-mono text-xs text-ink-muted">
              Toolkit: <span className="text-ink font-medium">{activeStreamInfo.toolkit}</span>
            </div>
          </div>
        )}

        <div className="bg-paper border border-ink p-4 space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5 relative flex items-center">
              <label htmlFor="challenge-search" className="sr-only">
                Search challenge briefs
              </label>
              <Search className="w-4 h-4 text-ink-muted absolute left-3 pointer-events-none" />
              <input
                id="challenge-search"
                type="search"
                value={filters.query}
                onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                placeholder="Search by code, title, tag (#sqli, #rsa, #zeek)..."
                className="w-full bg-paper-alt border border-ink pl-10 pr-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted/70 focus:outline-none focus:bg-paper focus:border-vermilion focus:ring-1 focus:ring-vermilion"
              />
            </div>

            <div className="lg:col-span-5 flex flex-wrap items-center gap-2">
              {(['ALL', 'RED', 'BLUE', 'PURPLE', 'OT'] as const).map((stream) => (
                <button
                  key={stream}
                  type="button"
                  onClick={() => setFilters({ ...filters, stream })}
                  className={`px-3 py-2 border font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filters.stream === stream
                      ? 'bg-ink text-paper border-ink'
                      : 'bg-paper text-ink border-ink hover:bg-paper-alt'
                  }`}
                >
                  {stream === 'ALL' ? 'All Streams' : stream}
                </button>
              ))}
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="challenge-sort" className="sr-only">
                Sort challenges
              </label>
              <select
                id="challenge-sort"
                value={filters.sortBy ?? 'relevance'}
                onChange={(e) =>
                  setFilters({ ...filters, sortBy: e.target.value as ChallengeSortOption })
                }
                className="w-full bg-paper-alt border border-ink px-3 py-2.5 font-mono text-xs text-ink focus:outline-none focus:border-vermilion cursor-pointer"
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="newest">Sort: Newest first</option>
                <option value="most_solved">Sort: Most solved</option>
                <option value="hardest">Sort: Hardest first</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-rule flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mr-1">
                Difficulty:
              </span>
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'HARD_EXPERT', label: 'Hard & Expert' },
                  { id: 'easy', label: 'Easy' },
                  { id: 'medium', label: 'Medium' },
                  { id: 'hard', label: 'Hard' },
                  { id: 'expert', label: 'Expert' },
                ] as const
              ).map((diff) => (
                <button
                  key={diff.id}
                  type="button"
                  onClick={() => setFilters({ ...filters, difficulty: diff.id })}
                  className={`px-2.5 py-1.5 border font-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filters.difficulty === diff.id
                      ? 'bg-vermilion text-paper border-vermilion'
                      : 'bg-paper-alt text-ink border-rule hover:border-ink'
                  }`}
                >
                  {diff.label}
                </button>
              ))}
            </div>

            {filters.category !== 'ALL' && (
              <button
                type="button"
                onClick={() => setFilters({ ...filters, category: 'ALL' })}
                className="font-mono text-xs text-vermilion hover:underline cursor-pointer"
              >
                Clear category: {filters.category} ×
              </button>
            )}
          </div>
        </div>

        {filteredChallenges.length === 0 ? (
          <div className="bg-paper-alt border border-ink p-10 text-center space-y-4">
            <p className="font-headline text-xl font-bold text-ink">
              No challenge briefs match the current filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 bg-ink text-paper border border-ink px-5 py-2.5 font-mono text-xs uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChallenges.map((chal) => {
              const solved = solvedChallengeIds.includes(chal.id);
              const eagle = eagleChallengeIds.includes(chal.id);
              return (
                <article
                  key={chal.id}
                  data-testid="challenge-card"
                  className="bg-paper border border-ink p-6 flex flex-col justify-between hover:bg-paper-alt/40 transition-colors"
                >
                  <div>
                    <header className="flex items-start justify-between gap-3 pb-3 mb-4 border-b border-rule">
                      <div>
                        <span
                          className={`inline-block px-2 py-0.5 border font-mono text-[10px] font-semibold uppercase tracking-wider ${STREAM_BADGE[chal.stream]}`}
                        >
                          {chal.stream} · {chal.category}
                        </span>
                        <div className="mt-1.5 font-mono text-[11px] text-ink-muted uppercase tabular-nums">
                          {chal.code} · {chal.difficulty} · {chal.gradingMode}
                        </div>
                      </div>
                      {chal.isV2Verified && (
                        <span className="px-2 py-0.5 bg-sage-soft text-sage border border-sage font-mono text-[10px] font-semibold uppercase shrink-0">
                          v2 VERIFIED
                        </span>
                      )}
                    </header>

                    <h3 className="font-headline text-xl font-bold text-ink text-balance">
                      {chal.title}
                    </h3>
                    <p className="mt-2 font-serif text-sm text-ink-muted leading-relaxed">
                      {chal.summary}
                    </p>
                    <p className="mt-3 font-mono text-[11px] text-ink-muted">
                      {chal.tags.map((t) => `#${t}`).join(' · ')}
                    </p>
                  </div>

                  <footer className="mt-5 pt-4 border-t border-rule flex items-center justify-between gap-3">
                    <div className="font-mono text-[11px] tabular-nums">
                      {eagle ? (
                        <span className="inline-flex items-center gap-1 text-vermilion font-semibold">
                          <Award className="w-3.5 h-3.5 shrink-0" />
                          Eagle (2×)
                        </span>
                      ) : solved ? (
                        <span className="inline-flex items-center gap-1 text-sage font-medium">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          Verified
                        </span>
                      ) : (
                        <span className="text-ink-muted">
                          {chal.solvesCount} {chal.solvesCount === 1 ? 'solve' : 'solves'} · {chal.solveRatePercent}% rate
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectChallenge(chal)}
                      aria-label={`Open challenge ${chal.title}`}
                      className="inline-flex items-center gap-1.5 bg-ink text-paper border border-ink px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Incident Range: Blue-Team Multi-Stage Campaigns */}
      <section className="space-y-6">
        <div>
          <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
            03. Incident Range · Multi-Stage DFIR Campaigns
          </span>
          <h2 className="font-headline text-2xl font-bold mt-1">
            Investigate real-world-inspired breaches end to end.
          </h2>
          <p className="mt-2 font-serif text-base text-ink-muted max-w-3xl leading-relaxed">
            Per-user deterministic variants rotate hostnames, actor names, and wallet addresses so shared writeups cannot bypass the investigation. Graded across Question Bank and MITRE ATT&amp;CK Ticket Triage (F1 scoring).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {INCIDENT_CAMPAIGNS.map((campaign) => {
            const linkedChallenge = PLATFORM_CHALLENGES.find(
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
                  <p className="mt-1 font-mono text-[11px] text-ink-muted">
                    {campaign.stagesCount} stages · {campaign.gradingMode}
                  </p>
                  <p className="mt-3 font-serif text-sm text-ink-muted leading-relaxed">
                    {campaign.description}
                  </p>

                  <ol className="mt-5 space-y-2 border-t border-rule pt-4 font-mono text-xs text-ink">
                    {campaign.steps.map((step, i) => (
                      <li key={i} className="flex items-baseline gap-3">
                        <span className="text-vermilion font-semibold">
                          0{i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <footer className="mt-6 pt-4 border-t border-rule flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-ink-muted">
                    {campaign.tags.join(' · ')}
                  </span>
                  {linkedChallenge && (
                    <button
                      type="button"
                      onClick={() => onInspectChallenge(linkedChallenge)}
                      className="bg-ink text-paper border border-ink px-4 py-2 font-mono text-xs uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
    </div>
  );
};
