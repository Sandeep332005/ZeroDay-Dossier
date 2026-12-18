import React from 'react';
import type { AppModule, CtfStream } from '../types/events';

interface FooterProps {
  onSelectModule: (mod: AppModule, streamFilter?: CtfStream) => void;
  onOpenHostModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectModule,
  onOpenHostModal,
}) => {
  const go = (mod: AppModule, stream?: CtfStream) => {
    onSelectModule(mod, stream);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t-2 border-ink bg-paper-alt mt-16">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-rule">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => go('overview')}
              className="font-headline text-xl font-bold tracking-tight text-ink cursor-pointer"
            >
              ZERODAY DOSSIER
            </button>
            <p className="mt-3 font-serif text-sm text-ink-muted max-w-sm leading-relaxed">
              Train your analysts on incidents that don&apos;t exist yet. Nuclear Core v2.0 challenge generation, Incident Range campaigns, and hosted CTF competitions.
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-3">
              Platform
            </h4>
            <ul className="space-y-2 font-mono text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => go('overview')}
                  className="text-ink hover:text-vermilion transition-colors cursor-pointer"
                >
                  Overview
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('challenges')}
                  className="text-ink hover:text-vermilion transition-colors cursor-pointer"
                >
                  Challenges
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('pipeline')}
                  className="text-ink hover:text-vermilion transition-colors cursor-pointer"
                >
                  Nuclear Core
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('leaderboard')}
                  className="text-ink hover:text-vermilion transition-colors cursor-pointer"
                >
                  Leaderboard
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-3">
              Streams
            </h4>
            <ul className="space-y-2 font-mono text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => go('challenges', 'RED')}
                  className="text-ink hover:text-vermilion transition-colors cursor-pointer"
                >
                  Red · Offense
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('challenges', 'BLUE')}
                  className="text-ink hover:text-vermilion transition-colors cursor-pointer"
                >
                  Blue · Defense
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('challenges', 'PURPLE')}
                  className="text-ink hover:text-vermilion transition-colors cursor-pointer"
                >
                  Purple · Hybrid
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('challenges', 'OT')}
                  className="text-ink hover:text-vermilion transition-colors cursor-pointer"
                >
                  OT · ICS Floor
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-3">
              Hosted &amp; Enterprise
            </h4>
            <ul className="space-y-2 font-mono text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => go('events')}
                  className="text-ink hover:text-vermilion transition-colors cursor-pointer"
                >
                  Upcoming &amp; Recent Events
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenHostModal}
                  className="text-ink hover:text-vermilion transition-colors text-left cursor-pointer"
                >
                  Host a CTF Draft
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('enterprise')}
                  className="text-ink hover:text-vermilion transition-colors cursor-pointer"
                >
                  Pricing &amp; Portal Modes
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('enterprise')}
                  className="text-ink hover:text-vermilion transition-colors cursor-pointer"
                >
                  FAQ Knowledge Base
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] text-ink-muted uppercase tracking-wider">
          <span>© 2026 ZeroDay Dossier · Season IV</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => go('events')}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              Events
            </button>
            <button
              type="button"
              onClick={() => go('challenges')}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              Challenges
            </button>
            <button
              type="button"
              onClick={() => go('enterprise')}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              Enterprise &amp; FAQ
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
