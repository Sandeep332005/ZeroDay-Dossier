import React from 'react';
import type { CtfEvent } from '../types/events';

interface EventTableProps {
  events: CtfEvent[];
  solvedIds: string[];
  onInspect: (event: CtfEvent) => void;
}

const STREAM_BADGE: Record<CtfEvent['stream'], string> = {
  RED: 'bg-vermilion-soft text-vermilion border-vermilion',
  BLUE: 'bg-sage-soft text-sage border-sage',
  PURPLE: 'bg-paper-alt text-ink border-ink',
  OT: 'bg-paper-alt text-vermilion border-ink',
};

export const EventTable: React.FC<EventTableProps> = ({
  events,
  solvedIds,
  onInspect,
}) => {
  return (
    <div className="w-full overflow-x-auto border border-ink bg-paper">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b-2 border-ink bg-paper-alt">
            <th
              scope="col"
              className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted"
            >
              Brief ID
            </th>
            <th
              scope="col"
              className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted"
            >
              Event &amp; Host
            </th>
            <th
              scope="col"
              className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted"
            >
              Dates
            </th>
            <th
              scope="col"
              className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted"
            >
              Stream
            </th>
            <th
              scope="col"
              className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted"
            >
              Access &amp; Gate
            </th>
            <th
              scope="col"
              className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted text-right"
            >
              Pass Rate
            </th>
            <th
              scope="col"
              className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-ink-muted text-right"
            >
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-rule font-mono text-xs tabular-nums">
          {events.map((event) => {
            const solved = solvedIds.includes(event.brief.id);
            return (
              <tr
                key={event.id}
                data-testid="event-table-row"
                className="hover:bg-paper-alt transition-colors"
              >
                <td className="py-3.5 px-4 text-ink-muted whitespace-nowrap">
                  {event.brief.id}
                </td>
                <td className="py-3.5 px-4">
                  <div className="font-serif text-sm font-medium text-ink">
                    {event.title}
                  </div>
                  <div className="text-[11px] text-ink-muted mt-0.5">
                    {event.hostedBy} · {event.status}
                  </div>
                </td>
                <td className="py-3.5 px-4 text-ink whitespace-nowrap">
                  {event.dateLabel}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-0.5 border text-[10px] font-semibold uppercase ${STREAM_BADGE[event.stream]}`}
                  >
                    {event.stream}
                  </span>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className={solved ? 'text-sage font-medium' : 'text-ink-muted'}>
                    {event.access === 'OPEN' ? 'Open' : 'Invite Only'} ·{' '}
                    {solved ? 'VERIFIED' : event.nuclearGate}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right text-ink whitespace-nowrap">
                  {event.passRate}
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onInspect(event)}
                    aria-label={`Inspect dossier for ${event.title}`}
                    className="bg-paper text-ink border border-ink px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                  >
                    Inspect
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
