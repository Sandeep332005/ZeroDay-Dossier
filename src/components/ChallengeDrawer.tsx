import React, { useEffect, useState } from 'react';
import { X, Check, Award, Lightbulb } from 'lucide-react';
import type { FlagValidationResult, PlatformChallenge } from '../types/events';
import { evaluateParTimeAndEagle, validateAndVerifyFlag } from '../utils/eventLogic';

interface ChallengeDrawerProps {
  challenge: PlatformChallenge | null;
  isSolved: boolean;
  hasEagle: boolean;
  onClose: () => void;
  onSolveChallenge: (challengeId: string, earnedEagle: boolean) => void;
}

export const ChallengeDrawer: React.FC<ChallengeDrawerProps> = ({
  challenge,
  isSolved,
  hasEagle,
  onClose,
  onSolveChallenge,
}) => {
  const [flagInput, setFlagInput] = useState('');
  const [flagResult, setFlagResult] = useState<FlagValidationResult | null>(null);
  const [revealedHints, setRevealedHints] = useState(0);
  const [openedAtMs, setOpenedAtMs] = useState<number>(Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!challenge) {
      return;
    }
    setFlagInput(isSolved ? challenge.expectedFlag : '');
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
    setRevealedHints(0);
    const now = Date.now();
    setOpenedAtMs(now);
    setElapsedSeconds(0);
  }, [challenge, isSolved]);

  useEffect(() => {
    if (!challenge || isSolved) {
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.max(1, Math.floor((Date.now() - openedAtMs) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [challenge, isSolved, openedAtMs]);

  useEffect(() => {
    if (!challenge) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [challenge, onClose]);

  if (!challenge) {
    return null;
  }

  const parEval = evaluateParTimeAndEagle(
    Math.max(1, elapsedSeconds),
    challenge.parSeconds
  );

  const handleFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateAndVerifyFlag(flagInput, challenge.expectedFlag);
    setFlagResult(res);
    if (res.isCorrect) {
      onSolveChallenge(challenge.id, parEval.beatPar);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="challenge-drawer-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <aside className="relative z-10 w-full max-w-2xl bg-paper border-l-2 border-ink h-full overflow-y-auto flex flex-col justify-between">
        <div className="p-6 md:p-8 space-y-6">
          <header className="flex items-start justify-between gap-4 pb-5 border-b-2 border-ink">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-vermilion font-semibold">
                {challenge.code} · {challenge.stream} STREAM · {challenge.category}
              </div>
              <h2
                id="challenge-drawer-title"
                className="font-headline text-2xl font-bold tracking-tight text-ink mt-1 text-balance"
              >
                {challenge.title}
              </h2>
              <p className="font-mono text-xs text-ink-muted mt-1 uppercase">
                Difficulty: {challenge.difficulty} · Target ELO {challenge.eloBand}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close challenge drawer"
              className="inline-flex items-center justify-center w-10 h-10 bg-paper text-ink border border-ink hover:bg-paper-alt transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </header>

          {/* Par-Time & Eagle Strip */}
          <dl className="grid grid-cols-3 gap-4 p-4 bg-paper-alt border border-ink font-mono text-xs tabular-nums">
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-ink-muted">AI Solver Par</dt>
              <dd className="font-semibold text-ink mt-0.5">{challenge.parTimeLabel}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-ink-muted">Session Clock</dt>
              <dd className="font-semibold text-ink mt-0.5">
                {String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:
                {String(elapsedSeconds % 60).padStart(2, '0')}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-wider text-ink-muted">Eagle Status</dt>
              <dd className={`font-semibold mt-0.5 ${hasEagle || parEval.beatPar ? 'text-sage' : 'text-ink-muted'}`}>
                {hasEagle ? 'Eagle Earned (2×)' : parEval.beatPar ? 'On Pace (2× ELO)' : 'Standard (1×)'}
              </dd>
            </div>
          </dl>

          {/* Brief */}
          <section className="space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Challenge Brief
            </h3>
            <p className="font-serif text-base text-ink-muted leading-relaxed">
              {challenge.summary}
            </p>
            <div className="font-mono text-xs text-ink bg-paper-alt border border-rule px-3.5 py-2">
              SANDBOX: {challenge.targetSpec}
            </div>
          </section>

          {/* Agent 08: 3 Progressive Hints */}
          <section className="border border-ink bg-paper p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                <Lightbulb className="w-4 h-4 text-vermilion" />
                Agent 08 · Progressive Hints ({revealedHints}/3)
              </div>
              {revealedHints < 3 && (
                <button
                  type="button"
                  onClick={() => setRevealedHints((n) => Math.min(3, n + 1))}
                  className="px-3 py-1.5 border border-ink bg-paper-alt font-mono text-[11px] uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                >
                  Reveal Hint {revealedHints + 1}
                </button>
              )}
            </div>

            {revealedHints === 0 ? (
              <p className="font-serif text-sm text-ink-muted">
                Progressive hints are tailored to your skill vector. Reveal a hint only if you get stuck.
              </p>
            ) : (
              <ol className="space-y-2 pt-2 border-t border-rule font-serif text-sm text-ink">
                {challenge.hints.slice(0, revealedHints).map((hint, idx) => (
                  <li key={idx} className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs text-vermilion font-semibold">
                      0{idx + 1}.
                    </span>
                    <span>{hint}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* LEDGER // SIGNED TRACE Panel */}
          <article className="bg-paper-alt border border-ink p-5">
            <header className="flex items-center justify-between pb-3 mb-4 border-b border-rule">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  LEDGER · SIGNED TRACE
                </span>
                <h4 className="font-headline text-base font-bold text-ink">
                  {challenge.traceTitle}
                </h4>
              </div>
              <span className="px-2 py-0.5 bg-sage-soft text-sage border border-sage font-mono text-[11px] font-semibold uppercase">
                {isSolved ? 'SOLVED' : 'v2 VERIFIED'}
              </span>
            </header>
            <div className="font-mono text-xs space-y-2 text-ink leading-relaxed">
              {challenge.traceLogs.map((entry, idx) => (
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
              <span>HASH: {challenge.traceHash}</span>
              <span className="tabular-nums">{challenge.traceMetrics}</span>
            </footer>
          </article>

          {/* Flag Submission */}
          <section className="bg-paper border border-ink p-5">
            <form onSubmit={handleFlagSubmit}>
              <label htmlFor="challenge-flag-input" className="block">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-2">
                  Capture Flag Submission
                </span>
                <div className="flex gap-2">
                  <input
                    id="challenge-flag-input"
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
                {challenge.sampleFlagHint}
              </p>

              {flagResult && (
                <div
                  role="status"
                  className={`mt-2 font-mono text-[11px] flex items-center gap-1.5 ${
                    flagResult.isCorrect ? 'text-sage font-medium' : 'text-vermilion'
                  }`}
                >
                  {flagResult.isCorrect && (
                    hasEagle ? <Award className="w-3.5 h-3.5 shrink-0" /> : <Check className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{flagResult.message}</span>
                </div>
              )}
            </form>
          </section>
        </div>

        <footer className="border-t border-rule bg-paper-alt px-6 py-4 flex items-center justify-between font-mono text-xs">
          <span className="text-ink-muted">Nuclear Core v2.0 · Isolated Sandbox</span>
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
