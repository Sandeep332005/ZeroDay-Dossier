import React, { useEffect, useState } from 'react';
import { X, Check, Lock, Terminal, Copy } from 'lucide-react';
import type { CtfEvent, FlagValidationResult } from '../types/events';
import { validateAndVerifyFlag, verifyInviteCode } from '../utils/eventLogic';

interface DossierDrawerProps {
  event: CtfEvent | null;
  isRegistered: boolean;
  isSolved: boolean;
  isUnlocked: boolean;
  onClose: () => void;
  onToggleRegister: (eventId: string) => void;
  onSolveBrief: (briefId: string) => void;
  onUnlockEvent: (eventId: string) => void;
}

export const DossierDrawer: React.FC<DossierDrawerProps> = ({
  event,
  isRegistered,
  isSolved,
  isUnlocked,
  onClose,
  onToggleRegister,
  onSolveBrief,
  onUnlockEvent,
}) => {
  const [flagInput, setFlagInput] = useState('');
  const [flagResult, setFlagResult] = useState<FlagValidationResult | null>(null);
  const [inviteInput, setInviteInput] = useState('');
  const [inviteFeedback, setInviteFeedback] = useState<string | null>(null);
  const [copiedSubdomain, setCopiedSubdomain] = useState(false);

  useEffect(() => {
    if (!event) {
      return;
    }
    setFlagInput(isSolved ? event.brief.expectedFlag : '');
    setFlagResult(
      isSolved
        ? {
            validFormat: true,
            isCorrect: true,
            status: 'verified',
            message: '[OK] Signed flag verified against Nuclear Core ledger.',
          }
        : null
    );
    setInviteInput('');
    setInviteFeedback(null);
    setCopiedSubdomain(false);
  }, [event, isSolved]);

  useEffect(() => {
    if (!event) {
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [event, onClose]);

  if (!event) {
    return null;
  }

  const requiresInviteUnlock = event.access === 'INVITE_ONLY' && !isUnlocked;

  const handleFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateAndVerifyFlag(flagInput, event.brief.expectedFlag);
    setFlagResult(res);
    if (res.isCorrect) {
      onSolveBrief(event.brief.id);
    }
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyInviteCode(inviteInput, event.inviteCode)) {
      onUnlockEvent(event.id);
      setInviteFeedback('[OK] Invite code accepted. Full brief unlocked.');
    } else {
      setInviteFeedback('[ERR] Invalid invite code. Contact the organiser for access.');
    }
  };

  const handleCopySubdomain = async () => {
    try {
      await navigator.clipboard.writeText(`https://${event.subdomain}`);
      setCopiedSubdomain(true);
      setTimeout(() => setCopiedSubdomain(false), 1800);
    } catch {
      setCopiedSubdomain(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-drawer-title"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-2xl bg-paper border-l-2 border-ink h-full overflow-y-auto flex flex-col justify-between">
        <div className="p-6 md:p-8 space-y-6">
          {/* Top bar */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b-2 border-ink">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-vermilion font-semibold">
                {event.brief.id} · {event.stream} STREAM · {event.brief.points} PTS
              </div>
              <h2
                id="dossier-drawer-title"
                className="font-headline text-2xl font-bold tracking-tight text-ink mt-1 text-balance"
              >
                {event.title}
              </h2>
              <p className="font-serif text-sm text-ink-muted mt-1">
                Hosted by {event.hostedBy} · {event.dateLabel}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close dossier drawer"
              className="inline-flex items-center justify-center w-10 h-10 bg-paper text-ink border border-ink hover:bg-paper-alt transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Operational Metadata Strip */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-paper-alt border border-ink font-mono text-xs">
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-ink-muted">Status</dt>
              <dd className="font-semibold text-ink mt-0.5">{event.status}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-ink-muted">Access</dt>
              <dd className="font-semibold text-ink mt-0.5">
                {event.access === 'OPEN' ? 'Open Access' : isUnlocked ? 'Unlocked' : 'Invite Only'}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-ink-muted">Pass Rate</dt>
              <dd className="font-semibold text-ink tabular-nums mt-0.5">{event.passRate}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-ink-muted">Nuclear Gate</dt>
              <dd className="font-semibold text-sage mt-0.5">{event.nuclearGate}</dd>
            </div>
          </dl>

          {/* Subdomain & Registration bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-rule">
            <div className="flex items-center gap-2 font-mono text-xs">
              <Terminal className="w-4 h-4 text-ink-muted shrink-0" />
              <span className="text-ink">{event.subdomain}</span>
              <button
                type="button"
                onClick={handleCopySubdomain}
                aria-label="Copy event subdomain"
                className="inline-flex items-center gap-1 px-2 py-1 border border-rule bg-paper-alt text-ink-muted hover:text-ink hover:border-ink transition-colors text-[10px] uppercase cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                {copiedSubdomain ? 'Copied' : 'Copy'}
              </button>
            </div>

            {event.access === 'OPEN' && event.status !== 'ENDED' && (
              <button
                type="button"
                onClick={() => onToggleRegister(event.id)}
                className={`px-4 py-2 border font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                  isRegistered
                    ? 'bg-sage-soft text-sage border-sage hover:bg-paper'
                    : 'bg-ink text-paper border-ink hover:bg-vermilion hover:border-vermilion'
                }`}
              >
                {isRegistered ? 'Registered for Event' : 'Register Seat'}
              </button>
            )}
          </div>

          {/* Invite-only access gate */}
          {requiresInviteUnlock && (
            <section className="bg-paper-alt border border-ink p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                  <Lock className="w-4 h-4 text-vermilion" />
                  Invite-Only Competition
                </div>
                <span className="font-mono text-[11px] text-ink-muted">
                  Organiser: {event.organizerEmail}
                </span>
              </div>
              <p className="font-serif text-sm text-ink-muted">
                This event requires an organiser-issued invite code for full competitor entry. For archive inspection, enter your code below (sample code:{' '}
                <code className="font-mono text-xs text-ink bg-paper px-1.5 py-0.5 border border-rule">
                  {event.inviteCode}
                </code>
                ).
              </p>
              <form onSubmit={handleInviteSubmit} className="flex gap-2">
                <label htmlFor="invite-code-input" className="sr-only">
                  Invite code
                </label>
                <input
                  id="invite-code-input"
                  type="text"
                  value={inviteInput}
                  onChange={(e) => setInviteInput(e.target.value)}
                  placeholder="Enter invite code..."
                  className="flex-1 bg-paper border border-ink px-3.5 py-2 font-mono text-xs text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-vermilion focus:ring-1 focus:ring-vermilion"
                />
                <button
                  type="submit"
                  className="bg-ink text-paper border border-ink px-4 py-2 font-mono text-xs uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors cursor-pointer"
                >
                  Unlock
                </button>
              </form>
              {inviteFeedback && (
                <p
                  className={`font-mono text-[11px] ${
                    inviteFeedback.startsWith('[OK]') ? 'text-sage' : 'text-vermilion'
                  }`}
                >
                  {inviteFeedback}
                </p>
              )}
            </section>
          )}

          {/* Featured Challenge Brief */}
          <section className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Featured Challenge Dossier
            </div>
            <h3 className="font-headline text-xl font-bold text-ink">
              {event.brief.title}
            </h3>
            <p className="font-serif text-base text-ink-muted leading-relaxed">
              {event.brief.summary}
            </p>
            <div className="font-mono text-xs text-ink bg-paper-alt border border-rule px-3.5 py-2">
              TARGET: {event.brief.targetSpec}
            </div>
          </section>

          {/* LEDGER // SIGNED TRACE Panel (Component Kit Section 04) */}
          <article className="bg-paper-alt border border-ink p-5">
            <header className="flex items-center justify-between pb-3 mb-4 border-b border-rule">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  LEDGER // SIGNED TRACE
                </span>
                <h4 className="font-headline text-base font-bold text-ink">
                  {event.brief.traceTitle}
                </h4>
              </div>
              <span className="px-2 py-0.5 bg-sage-soft text-sage border border-sage font-mono text-[11px] font-semibold uppercase">
                {isSolved ? 'SOLVED' : 'VERIFIED'}
              </span>
            </header>
            <div className="font-mono text-xs space-y-2 text-ink leading-relaxed">
              {event.brief.traceLogs.map((entry, idx) => (
                <p key={idx}>
                  <span className="text-ink-muted">[{entry.timestamp}]</span>{' '}
                  {entry.command}{' '}
                  {entry.highlight && (
                    <span className="text-vermilion font-medium">{entry.highlight}</span>
                  )}
                </p>
              ))}
            </div>
            <footer className="mt-4 pt-3 border-t border-rule flex items-center justify-between font-mono text-[11px] text-ink-muted">
              <span>HASH: {event.brief.traceHash}</span>
              <span className="tabular-nums">{event.brief.traceMetrics}</span>
            </footer>
          </article>

          {/* Capture Flag Submission (Component Kit Section 03) */}
          <section className="bg-paper border border-ink p-5">
            <form onSubmit={handleFlagSubmit}>
              <label htmlFor="dossier-flag-input" className="block">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-2">
                  Capture Flag Submission
                </span>
                <div className="flex gap-2">
                  <input
                    id="dossier-flag-input"
                    type="text"
                    value={flagInput}
                    onChange={(e) => setFlagInput(e.target.value)}
                    placeholder="ZD{token_payload}"
                    className="flex-1 bg-paper border border-ink px-3.5 py-2.5 font-mono text-xs text-ink focus:outline-none focus:border-vermilion focus:ring-1 focus:ring-vermilion"
                  />
                  <button
                    type="submit"
                    className="bg-ink text-paper border border-ink px-5 py-2.5 font-mono text-xs uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Verify
                  </button>
                </div>
              </label>

              <p className="font-mono text-[11px] text-ink-muted mt-2">
                {event.brief.sampleFlagHint}
              </p>

              {flagResult && (
                <div
                  role="status"
                  className={`mt-2 font-mono text-[11px] flex items-center gap-1.5 ${
                    flagResult.isCorrect ? 'text-sage font-medium' : 'text-vermilion'
                  }`}
                >
                  {flagResult.isCorrect && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{flagResult.message}</span>
                </div>
              )}
            </form>
          </section>
        </div>

        <footer className="border-t border-rule bg-paper-alt px-6 py-4 flex items-center justify-between font-mono text-xs">
          <span className="text-ink-muted">Organiser contact: {event.organizerEmail}</span>
          <button
            type="button"
            onClick={onClose}
            className="bg-paper text-ink border border-ink px-4 py-2 uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors cursor-pointer"
          >
            Done
          </button>
        </footer>
      </aside>
    </div>
  );
};
