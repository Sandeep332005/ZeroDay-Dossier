import React from 'react';
import { ArrowUpRight, Lock, Check } from 'lucide-react';
import type { CtfEvent } from '../types/events';

interface EventCardProps {
  event: CtfEvent;
  isRegistered: boolean;
  isSolved: boolean;
  isUnlocked: boolean;
  onInspect: (event: CtfEvent) => void;
  onToggleRegister: (eventId: string) => void;
}

const STREAM_LABEL: Record<CtfEvent['stream'], string> = {
  RED: 'RED STREAM · OFFENSIVE',
  BLUE: 'BLUE STREAM · DEFENSIVE',
  PURPLE: 'PURPLE STREAM · HYBRID',
  OT: 'OT STREAM · INFRASTRUCTURE',
};

const STREAM_STAMP_CLASSES: Record<CtfEvent['stream'], string> = {
  RED: 'bg-vermilion-soft text-vermilion border-vermilion',
  BLUE: 'bg-sage-soft text-sage border-sage',
  PURPLE: 'bg-paper-alt text-ink border-ink',
  OT: 'bg-paper-alt text-vermilion border-ink',
};

const STATUS_CLASSES: Record<CtfEvent['status'], string> = {
  LIVE: 'bg-sage text-paper border-sage',
  UPCOMING: 'bg-ink text-paper border-ink',
  DRAFT: 'bg-vermilion-soft text-vermilion border-vermilion',
  ENDED: 'bg-paper-alt text-ink-muted border-rule',
};

export const EventCard: React.FC<EventCardProps> = ({
  event,
  isRegistered,
  isSolved,
  isUnlocked,
  onInspect,
  onToggleRegister,
}) => {
  const canDirectRegister = event.access === 'OPEN' && event.status !== 'ENDED';

  return (
    <article
      data-testid="event-card"
      className="bg-paper border border-ink p-6 flex flex-col justify-between transition-colors hover:bg-paper-alt/40"
    >
      <div>
        {/* Card header: Monogram + crisp editorial stamps */}
        <header className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-rule">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="w-11 h-11 border border-ink bg-paper-alt flex items-center justify-center font-headline text-sm font-bold tracking-tight text-ink shrink-0"
            >
              {event.monogram}
            </div>
            <div>
              <span
                className={`inline-block px-2 py-0.5 border font-mono text-[10px] font-semibold uppercase tracking-wider ${STREAM_STAMP_CLASSES[event.stream]}`}
              >
                {STREAM_LABEL[event.stream]}
              </span>
              <div className="mt-1 font-mono text-[11px] text-ink-muted">
                {event.access === 'OPEN' ? 'Open Access' : isUnlocked ? 'Invite Unlocked' : 'Invite Only'}
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">{event.challengeCount} Briefs</span>
              </div>
            </div>
          </div>

          <span
            className={`px-2 py-0.5 border font-mono text-[10px] font-semibold uppercase tracking-wider shrink-0 ${STATUS_CLASSES[event.status]}`}
          >
            {event.status}
          </span>
        </header>

        {/* Title & tagline */}
        <h3 className="font-headline text-xl font-bold tracking-tight text-ink text-balance">
          {event.title}
        </h3>
        <p className="mt-2 font-serif text-sm text-ink-muted leading-relaxed">
          {event.tagline}
        </p>

        {/* Structured definition list extracted from LevelUpCTF cards */}
        <dl className="mt-5 pt-4 border-t border-rule space-y-2 font-mono text-xs">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-muted uppercase text-[10px] tracking-wider shrink-0">
              Hosted by
            </dt>
            <dd className="text-ink font-medium text-right truncate">{event.hostedBy}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-muted uppercase text-[10px] tracking-wider shrink-0">
              Dates
            </dt>
            <dd className="text-ink tabular-nums text-right">{event.dateLabel}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-muted uppercase text-[10px] tracking-wider shrink-0">
              Nuclear Gate
            </dt>
            <dd
              className={`tabular-nums text-right font-medium ${
                event.nuclearGate.startsWith('4/4') ? 'text-sage' : 'text-ink-muted'
              }`}
            >
              {event.nuclearGate}
            </dd>
          </div>
        </dl>
      </div>

      {/* Footer actions */}
      <footer className="mt-6 pt-4 border-t border-rule flex items-center justify-between gap-3">
        <div className="font-mono text-[11px] text-ink-muted flex items-center gap-1.5 min-w-0">
          {isSolved ? (
            <span className="inline-flex items-center gap-1 text-sage font-medium whitespace-nowrap">
              <Check className="w-3.5 h-3.5 shrink-0" />
              Verified
            </span>
          ) : event.access === 'INVITE_ONLY' && !isUnlocked ? (
            <span className="inline-flex items-center gap-1 truncate">
              <Lock className="w-3 h-3 shrink-0" />
              Invite only — contact the organiser
            </span>
          ) : (
            <span className="tabular-nums truncate">{event.participantCount} seats</span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canDirectRegister && (
            <button
              type="button"
              onClick={() => onToggleRegister(event.id)}
              className={`px-3 py-2 border font-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isRegistered
                  ? 'bg-sage-soft text-sage border-sage hover:bg-paper'
                  : 'bg-paper-alt text-ink border-ink hover:bg-paper'
              }`}
            >
              {isRegistered ? 'Registered' : 'Register'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onInspect(event)}
            aria-label={`Open brief for ${event.title}`}
            className="inline-flex items-center gap-1.5 bg-ink text-paper border border-ink px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Brief
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </footer>
    </article>
  );
};
