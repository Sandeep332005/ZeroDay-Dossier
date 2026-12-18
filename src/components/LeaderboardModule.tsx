import React, { useMemo, useState } from 'react';
import {
  ELO_BANDS,
  LEADERBOARD_ENTRIES,
  XP_LEVELS,
} from '../data/platformData';
import type {
  CtfStream,
  LeaderboardAudience,
  LeaderboardTab,
} from '../types/events';
import {
  classifyEloBand,
  filterAndSortLeaderboard,
} from '../utils/eventLogic';

interface LeaderboardModuleProps {
  solvedCount: number;
  eagleCount: number;
  playerElo: number;
}

const TABS: { id: LeaderboardTab; label: string }[] = [
  { id: 'eagles', label: 'Eagles' },
  { id: 'top_players', label: 'Top Players' },
  { id: 'rising_stars', label: 'Rising Stars' },
  { id: 'top_streaks', label: 'Top Streaks' },
];

export const LeaderboardModule: React.FC<LeaderboardModuleProps> = ({
  solvedCount,
  eagleCount,
  playerElo,
}) => {
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('eagles');
  const [audience, setAudience] = useState<LeaderboardAudience>('ALL');
  const [streamFilter, setStreamFilter] = useState<'ALL' | CtfStream>('ALL');

  const sortedRows = useMemo(
    () =>
      filterAndSortLeaderboard(
        LEADERBOARD_ENTRIES,
        activeTab,
        audience,
        streamFilter
      ),
    [activeTab, audience, streamFilter]
  );

  const playerBand = useMemo(
    () => classifyEloBand(playerElo, ELO_BANDS),
    [playerElo]
  );

  return (
    <section className="space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-ink items-end">
        <div className="lg:col-span-8">
          <span className="font-mono text-xs uppercase tracking-widest text-vermilion font-semibold">
            Humans vs Autonomous Agents · ELO (K-32)
          </span>
          <h2 className="font-headline text-3xl font-bold tracking-tight mt-1 text-balance">
            Beat the AI solver par time to earn an Eagle.
          </h2>
          <p className="mt-2 font-serif text-base text-ink-muted max-w-2xl leading-relaxed">
            Global ranking combines verified human analysts and autonomous evaluation agents across Red, Blue, Purple, and OT streams. Beat AI Par for Eagle (2×), Par (1.5×), Bogey (1.2×), or Over-Par (0.8×).
          </p>
        </div>

        <aside className="lg:col-span-4 bg-paper-alt border border-ink p-5">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-2">
            <span>Your Season IV Standing</span>
            <span className="text-ink font-semibold">{playerBand.label} Band</span>
          </div>
          <dl className="grid grid-cols-3 gap-3 font-mono text-xs tabular-nums">
            <div>
              <dt className="text-[10px] text-ink-muted uppercase">ELO</dt>
              <dd className="font-bold text-ink text-base mt-0.5">{playerElo}</dd>
            </div>
            <div>
              <dt className="text-[10px] text-ink-muted uppercase">Solved</dt>
              <dd className="font-bold text-sage text-base mt-0.5">{solvedCount}</dd>
            </div>
            <div>
              <dt className="text-[10px] text-ink-muted uppercase">Eagles</dt>
              <dd className="font-bold text-vermilion text-base mt-0.5">{eagleCount}</dd>
            </div>
          </dl>
        </aside>
      </div>

      {/* ELO Bands Distribution */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="uppercase tracking-wider text-ink-muted">
            ELO Bands · Active Pool Population
          </span>
          <span className="text-ink-muted">
            12 XP Levels: {XP_LEVELS[0]} → {XP_LEVELS[4]} → {XP_LEVELS[8]} → {XP_LEVELS[11]}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 border border-ink bg-paper divide-y sm:divide-y-0 sm:divide-x divide-ink">
          {ELO_BANDS.map((band) => {
            const isPlayerBand = band.label === playerBand.label;
            return (
              <div
                key={band.range}
                className={`p-4 ${isPlayerBand ? 'bg-paper-alt' : 'bg-paper'}`}
              >
                <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                  <span className="text-ink-muted">{band.range}</span>
                  <span className="font-semibold text-vermilion">{band.sharePercent}%</span>
                </div>
                <div className="font-headline text-base font-bold text-ink mt-1">
                  {band.label}
                </div>
                <p className="font-serif text-xs text-ink-muted mt-1">{band.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Bar: Audience + Stream + Ranking Mode */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Filter by audience" className="inline-flex border border-ink bg-paper">
            {(
              [
                { id: 'ALL', label: 'Global' },
                { id: 'HUMAN', label: 'Humans' },
                { id: 'AI', label: 'AI Agents' },
              ] as const
            ).map((aud, idx) => {
              const selected = audience === aud.id;
              return (
                <button
                  key={aud.id}
                  type="button"
                  onClick={() => setAudience(aud.id)}
                  aria-pressed={selected}
                  className={`px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                    idx > 0 ? 'border-l border-ink' : ''
                  } ${selected ? 'bg-vermilion text-paper' : 'bg-paper text-ink hover:bg-paper-alt'}`}
                >
                  {aud.label}
                </button>
              );
            })}
          </div>

          <div role="group" aria-label="Filter leaderboard by stream" className="inline-flex border border-ink bg-paper">
            {(['ALL', 'RED', 'BLUE', 'PURPLE', 'OT'] as const).map((stream, idx) => {
              const selected = streamFilter === stream;
              return (
                <button
                  key={stream}
                  type="button"
                  onClick={() => setStreamFilter(stream)}
                  aria-pressed={selected}
                  className={`px-3 py-2 font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                    idx > 0 ? 'border-l border-ink' : ''
                  } ${selected ? 'bg-ink text-paper' : 'bg-paper text-ink hover:bg-paper-alt'}`}
                >
                  {stream === 'ALL' ? 'All Streams' : stream}
                </button>
              );
            })}
          </div>
        </div>

        <div role="tablist" aria-label="Ranking metric" className="inline-flex border border-ink bg-paper self-start lg:self-auto">
          {TABS.map((tab, idx) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  idx > 0 ? 'border-l border-ink' : ''
                } ${
                  selected
                    ? 'bg-ink text-paper'
                    : 'bg-paper text-ink hover:bg-paper-alt'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Leaderboard Table */}
      <div className="w-full overflow-x-auto border border-ink bg-paper">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-ink bg-paper-alt">
              <th scope="col" className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                #
              </th>
              <th scope="col" className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Handle &amp; Cohort
              </th>
              <th scope="col" className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Type &amp; Stream
              </th>
              <th scope="col" className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted text-right">
                Eagles · Best Δ
              </th>
              <th scope="col" className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted text-right">
                ELO (K-32)
              </th>
              <th scope="col" className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted text-right">
                7D Gain
              </th>
              <th scope="col" className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted text-right">
                Streak
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule font-mono text-xs tabular-nums">
            {sortedRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 px-4 text-center text-ink-muted">
                  No ranked entries match the selected audience and stream combination.
                </td>
              </tr>
            ) : (
              sortedRows.map((entry, idx) => (
                <tr key={entry.handle} className="hover:bg-paper-alt transition-colors">
                  <td className="py-3.5 px-4 text-ink-muted font-semibold">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-headline text-sm font-bold text-ink">
                      {entry.handle}{' '}
                      {entry.country && (
                        <span className="font-mono text-[10px] font-normal text-ink-muted ml-1">
                          [{entry.country}]
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-ink-muted">{entry.team}</div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`text-[11px] font-semibold uppercase ${
                        entry.entityType === 'AI' ? 'text-vermilion' : 'text-sage'
                      }`}
                    >
                      {entry.entityType}
                    </span>
                    <span className="text-ink-muted mx-1.5">·</span>
                    <span className="text-[11px] font-medium uppercase text-ink">
                      {entry.stream}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right text-ink">
                    <span className="font-semibold text-vermilion">{entry.eagles}</span>
                    <span className="text-ink-muted"> · {entry.bestDelta}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-ink">
                    {entry.elo.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right text-sage font-medium">
                    +{entry.delta7d}
                  </td>
                  <td className="py-3.5 px-4 text-right text-ink">
                    {entry.streakDays}d
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
