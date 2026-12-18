import React from 'react';
import { LayoutGrid, Table2, Search, ArrowRight, RotateCcw } from 'lucide-react';
import type { CtfEvent, CtfStream, EventFilters, ViewMode } from '../types/events';
import { EventCard } from './EventCard';
import { EventTable } from './EventTable';

interface EventsModuleProps {
  allEvents: CtfEvent[];
  filteredEvents: CtfEvent[];
  filters: EventFilters;
  viewMode: ViewMode;
  stats: {
    totalEvents: number;
    openCount: number;
    inviteOnlyCount: number;
    registeredCount: number;
    solvedCount: number;
    totalEloGain: number;
  };
  registeredIds: string[];
  solvedIds: string[];
  unlockedIds: string[];
  onChangeFilters: (next: EventFilters) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onInspectEvent: (event: CtfEvent) => void;
  onToggleRegister: (eventId: string) => void;
  onOpenHostModal: () => void;
  onSelectPipeline?: () => void;
}

export const EventsModule: React.FC<EventsModuleProps> = ({
  allEvents,
  filteredEvents,
  filters,
  viewMode,
  stats,
  registeredIds,
  solvedIds,
  unlockedIds,
  onChangeFilters,
  onChangeViewMode,
  onInspectEvent,
  onToggleRegister,
  onOpenHostModal,
  onSelectPipeline,
}) => {
  const resetFilters = () => {
    onChangeFilters({
      query: '',
      accessFilter: 'ALL',
      statusFilter: 'ALL',
      streamFilter: 'ALL',
    });
  };

  return (
    <div className="space-y-14">
      {/* Events Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-ink items-stretch">
        <div className="lg:col-span-8 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-vermilion mb-2">
              Hosted CTFs · Season IV
            </p>
            <h1 className="font-headline text-4xl sm:text-5xl font-bold tracking-tight text-balance mb-4">
              Upcoming + recent CTFs hosted on ZeroDay Dossier.
            </h1>
            <p className="font-serif text-lg text-ink-muted max-w-2xl leading-relaxed">
              Conferences, universities, and security teams run their CTFs on our platform. Some are open to every player; others are invite-only. Browse live schedules, inspect challenge dossiers, and verify signed traces below.
            </p>
          </div>
        </div>

        <aside className="lg:col-span-4 bg-paper-alt border border-ink p-5 flex flex-col justify-between">
          <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-3">
            Platform Ledger Summary
          </div>
          <dl className="space-y-2.5 font-mono text-xs tabular-nums">
            <div className="flex justify-between border-b border-rule pb-1.5">
              <dt className="text-ink-muted">Hosted Events</dt>
              <dd className="font-medium text-ink">{stats.totalEvents} Events</dd>
            </div>
            <div className="flex justify-between border-b border-rule pb-1.5">
              <dt className="text-ink-muted">Open / Invite Only</dt>
              <dd className="font-medium text-ink">
                {stats.openCount} Open · {stats.inviteOnlyCount} Invite
              </dd>
            </div>
            <div className="flex justify-between border-b border-rule pb-1.5">
              <dt className="text-ink-muted">Your Registrations</dt>
              <dd className="font-medium text-ink">{stats.registeredCount} Active</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Verified Briefs</dt>
              <dd className="font-medium text-sage">
                {stats.solvedCount} Solved · ELO +{stats.totalEloGain}
              </dd>
            </div>
          </dl>
        </aside>
      </section>

      {/* Competition Index */}
      <section id="events" className="space-y-6 pb-12 border-b border-rule">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-ink-muted uppercase tracking-wider">
              01. Competition Index
            </span>
            <h2 className="font-headline text-2xl font-bold mt-1">
              Hosted Events &amp; Challenge Dossiers
            </h2>
          </div>

          <div className="inline-flex border border-ink bg-paper self-start sm:self-auto">
            <button
              type="button"
              onClick={() => onChangeViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-2 px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-ink text-paper'
                  : 'bg-paper text-ink hover:bg-paper-alt'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Dossier Grid
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('table')}
              aria-pressed={viewMode === 'table'}
              className={`inline-flex items-center gap-2 px-3.5 py-2 font-mono text-xs uppercase tracking-wider border-l border-ink transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-ink text-paper'
                  : 'bg-paper text-ink hover:bg-paper-alt'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              Archive Table
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-paper border border-ink p-4 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5 relative flex items-center">
              <label htmlFor="event-search-input" className="sr-only">
                Search hosted CTF events
              </label>
              <Search className="w-4 h-4 text-ink-muted absolute left-3 pointer-events-none" />
              <input
                id="event-search-input"
                type="search"
                value={filters.query}
                onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
                placeholder="Filter by event, host, stream, or brief ID..."
                className="w-full bg-paper-alt border border-ink pl-10 pr-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted/70 focus:outline-none focus:bg-paper focus:border-vermilion focus:ring-1 focus:ring-vermilion"
              />
            </div>

            <div className="lg:col-span-7 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeFilters({ ...filters, accessFilter: 'ALL', statusFilter: 'ALL' })
                }
                className={`px-3 py-2 border font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  filters.accessFilter === 'ALL' && filters.statusFilter === 'ALL'
                    ? 'bg-ink text-paper border-ink'
                    : 'bg-paper text-ink border-ink hover:bg-paper-alt'
                }`}
              >
                All Events ({allEvents.length})
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    accessFilter: filters.accessFilter === 'OPEN' ? 'ALL' : 'OPEN',
                  })
                }
                className={`px-3 py-2 border font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  filters.accessFilter === 'OPEN'
                    ? 'bg-ink text-paper border-ink'
                    : 'bg-paper text-ink border-ink hover:bg-paper-alt'
                }`}
              >
                Open Access
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    accessFilter:
                      filters.accessFilter === 'INVITE_ONLY' ? 'ALL' : 'INVITE_ONLY',
                  })
                }
                className={`px-3 py-2 border font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  filters.accessFilter === 'INVITE_ONLY'
                    ? 'bg-ink text-paper border-ink'
                    : 'bg-paper text-ink border-ink hover:bg-paper-alt'
                }`}
              >
                Invite Only
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    statusFilter: filters.statusFilter === 'ACTIVE' ? 'ALL' : 'ACTIVE',
                  })
                }
                className={`px-3 py-2 border font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  filters.statusFilter === 'ACTIVE'
                    ? 'bg-ink text-paper border-ink'
                    : 'bg-paper text-ink border-ink hover:bg-paper-alt'
                }`}
              >
                Live &amp; Upcoming
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    statusFilter: filters.statusFilter === 'ENDED' ? 'ALL' : 'ENDED',
                  })
                }
                className={`px-3 py-2 border font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  filters.statusFilter === 'ENDED'
                    ? 'bg-ink text-paper border-ink'
                    : 'bg-paper text-ink border-ink hover:bg-paper-alt'
                }`}
              >
                Ended
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-rule flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mr-1">
                Stream:
              </span>
              {(['ALL', 'RED', 'BLUE', 'PURPLE', 'OT'] as const).map((stream) => (
                <button
                  key={stream}
                  type="button"
                  onClick={() =>
                    onChangeFilters({ ...filters, streamFilter: stream as 'ALL' | CtfStream })
                  }
                  className={`px-2.5 py-1 border font-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                    filters.streamFilter === stream
                      ? 'bg-vermilion text-paper border-vermilion'
                      : 'bg-paper-alt text-ink border-rule hover:border-ink'
                  }`}
                >
                  {stream === 'ALL' ? 'All Streams' : `${stream} Stream`}
                </button>
              ))}
            </div>

            <span className="font-mono text-xs text-ink-muted tabular-nums">
              Showing {filteredEvents.length} of {allEvents.length} competitions
            </span>
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="bg-paper-alt border border-ink p-10 text-center space-y-4">
            <p className="font-headline text-xl font-bold text-ink">
              No hosted CTFs match the active filters.
            </p>
            <p className="font-serif text-sm text-ink-muted max-w-md mx-auto">
              Clear your search query or reset access and stream filters to view all upcoming and archived competitions.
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
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                isRegistered={registeredIds.includes(event.id)}
                isSolved={solvedIds.includes(event.brief.id)}
                isUnlocked={unlockedIds.includes(event.id)}
                onInspect={onInspectEvent}
                onToggleRegister={onToggleRegister}
              />
            ))}
          </div>
        ) : (
          <EventTable
            events={filteredEvents}
            solvedIds={solvedIds}
            onInspect={onInspectEvent}
          />
        )}
      </section>

      {/* Run Your CTF CTA Banner */}
      <section
        id="organisers"
        className="bg-paper-alt border border-ink p-8 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-8 space-y-3">
          <span className="font-mono text-xs uppercase tracking-widest text-vermilion font-semibold">
            RUN YOUR CTF ON THIS PLATFORM
          </span>
          <h2 className="font-headline text-3xl font-bold tracking-tight text-ink text-balance">
            Want us to run yours?
          </h2>
          <p className="font-serif text-base text-ink-muted max-w-2xl leading-relaxed">
            Custom branding, your own subdomain, organiser dashboards, CSV-managed player lists, and a challenge catalog calibrated to your audience. Talk to us — we&apos;ll have a draft event in your account within a day.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenHostModal}
              className="inline-flex items-center gap-2 bg-ink text-paper border border-ink px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get in touch
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {onSelectPipeline && (
              <button
                type="button"
                onClick={onSelectPipeline}
                className="inline-flex items-center gap-2 bg-paper text-ink border border-ink px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider hover:bg-paper-alt transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                How it works
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-paper border border-ink p-5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-3">
            Included Organiser Kit
          </div>
          <ul className="space-y-2.5 font-mono text-xs text-ink">
            <li className="border-b border-rule pb-2">
              01. Dedicated <span className="text-vermilion">*.zeroday.ctf</span> subdomain
            </li>
            <li className="border-b border-rule pb-2">
              02. CSV-managed invite rosters &amp; access codes
            </li>
            <li className="border-b border-rule pb-2">
              03. Calibrated Red, Blue, Purple &amp; OT packs
            </li>
            <li>04. Live Nuclear Gate isolation &amp; signed traces</li>
          </ul>
        </div>
      </section>
    </div>
  );
};
