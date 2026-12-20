import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppModule } from '../types/events';

interface HeaderProps {
  activeModule: AppModule;
  onSelectModule: (module: AppModule) => void;
  onOpenHostModal: () => void;
}

const NAV_ITEMS: { id: AppModule; label: string }[] = [
  { id: 'events', label: 'Events' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'deepctf', label: 'DeepCTF' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'leaderboard', label: 'Leaderboard' },
  { id: 'enterprise', label: 'Enterprise' },
];

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  onSelectModule,
  onOpenHostModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (mod: AppModule) => {
    onSelectModule(mod);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single-element brand wordmark (clicking returns to Overview) */}
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          aria-label="ZeroDay Dossier — Return to Overview"
          className="font-headline text-xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
        >
          ZERODAY DOSSIER
        </button>

        {/* Zone 2: Concise single-line module navigation (6 items) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 font-mono text-xs uppercase tracking-wider"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion ${
                  isActive
                    ? 'border-vermilion text-vermilion font-semibold'
                    : 'border-transparent text-ink hover:text-vermilion'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenHostModal}
            className="bg-ink text-paper border border-ink px-4 py-2 font-mono text-xs font-medium uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion cursor-pointer"
          >
            Host a CTF
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden items-center justify-center w-10 h-10 bg-paper text-ink border border-ink hover:bg-paper-alt transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-rule bg-paper-alt px-6 py-4 flex flex-col gap-2 font-mono text-xs uppercase tracking-wider"
        >
          <button
            type="button"
            onClick={() => handleSelect('overview')}
            className={`py-2 text-left transition-colors cursor-pointer ${
              activeModule === 'overview' ? 'text-vermilion font-semibold' : 'text-ink hover:text-vermilion'
            }`}
          >
            Overview
          </button>
          {NAV_ITEMS.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`py-2 text-left transition-colors cursor-pointer ${
                  isActive ? 'text-vermilion font-semibold' : 'text-ink hover:text-vermilion'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
