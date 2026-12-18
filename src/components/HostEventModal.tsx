import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { CtfEvent, CtfStream, DraftEventInput, EventAccess } from '../types/events';
import {
  buildDraftCtfEvent,
  parseCsvPlayerCount,
  sanitizeSubdomain,
  validateDraftEventInput,
} from '../utils/eventLogic';

interface HostEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateDraft: (event: CtfEvent) => void;
}

const INITIAL_FORM: DraftEventInput = {
  title: '',
  hostedBy: '',
  organizerEmail: '',
  subdomain: '',
  tagline: '',
  startDate: '2027-02-14',
  endDate: '2027-02-16',
  access: 'INVITE_ONLY',
  stream: 'PURPLE',
  expectedPlayers: 120,
  csvRosterText: 'handle,email\nalice,alice@team.org\nbob,bob@team.org',
};

export const HostEventModal: React.FC<HostEventModalProps> = ({
  isOpen,
  onClose,
  onCreateDraft,
}) => {
  const [form, setForm] = useState<DraftEventInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const cleanSubdomain = sanitizeSubdomain(form.subdomain || 'your-ctf');
  const csvSeats = parseCsvPlayerCount(form.csvRosterText ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateDraftEventInput(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const draft = buildDraftCtfEvent(form);
    onCreateDraft(draft);
    setForm(INITIAL_FORM);
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="host-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-2xl bg-paper border-2 border-ink max-h-[90vh] flex flex-col">
        <header className="flex items-start justify-between gap-4 p-6 border-b-2 border-ink bg-paper-alt shrink-0">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-vermilion font-semibold">
              Organiser Provisioning
            </span>
            <h2
              id="host-modal-title"
              className="font-headline text-2xl font-bold tracking-tight text-ink mt-1"
            >
              Draft Your Hosted CTF
            </h2>
            <p className="font-serif text-sm text-ink-muted mt-1">
              Configure your dedicated subdomain, CSV player roster, and calibrated challenge stream.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close host event modal"
            className="inline-flex items-center justify-center w-10 h-10 bg-paper text-ink border border-ink hover:bg-ink hover:text-paper transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0" noValidate>
          <div className="p-6 space-y-5 overflow-y-auto flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="draft-title"
                  className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-1.5"
                >
                  Event Title
                </label>
                <input
                  id="draft-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => {
                    setForm({ ...form, title: e.target.value });
                    if (errors.title) setErrors({ ...errors, title: '' });
                  }}
                  placeholder="e.g. NullCon Goa 2027 CTF"
                  className="w-full bg-paper border border-ink px-3.5 py-2.5 font-mono text-xs text-ink focus:outline-none focus:border-vermilion focus:ring-1 focus:ring-vermilion"
                />
                {errors.title && (
                  <p className="mt-1 font-mono text-[11px] text-vermilion">{errors.title}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="draft-host"
                  className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-1.5"
                >
                  Hosted By
                </label>
                <input
                  id="draft-host"
                  type="text"
                  value={form.hostedBy}
                  onChange={(e) => {
                    setForm({ ...form, hostedBy: e.target.value });
                    if (errors.hostedBy) setErrors({ ...errors, hostedBy: '' });
                  }}
                  placeholder="e.g. NullCon Security"
                  className="w-full bg-paper border border-ink px-3.5 py-2.5 font-mono text-xs text-ink focus:outline-none focus:border-vermilion focus:ring-1 focus:ring-vermilion"
                />
                {errors.hostedBy && (
                  <p className="mt-1 font-mono text-[11px] text-vermilion">{errors.hostedBy}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="draft-email"
                  className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-1.5"
                >
                  Organiser Email
                </label>
                <input
                  id="draft-email"
                  type="email"
                  value={form.organizerEmail}
                  onChange={(e) => {
                    setForm({ ...form, organizerEmail: e.target.value });
                    if (errors.organizerEmail) setErrors({ ...errors, organizerEmail: '' });
                  }}
                  placeholder="ctf@conference.org"
                  className="w-full bg-paper border border-ink px-3.5 py-2.5 font-mono text-xs text-ink focus:outline-none focus:border-vermilion focus:ring-1 focus:ring-vermilion"
                />
                {errors.organizerEmail && (
                  <p className="mt-1 font-mono text-[11px] text-vermilion">{errors.organizerEmail}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="draft-subdomain"
                  className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-1.5"
                >
                  Dedicated Subdomain Slug
                </label>
                <input
                  id="draft-subdomain"
                  type="text"
                  value={form.subdomain}
                  onChange={(e) => {
                    setForm({ ...form, subdomain: e.target.value });
                    if (errors.subdomain) setErrors({ ...errors, subdomain: '' });
                  }}
                  placeholder="nullcon-2027"
                  className="w-full bg-paper border border-ink px-3.5 py-2.5 font-mono text-xs text-ink focus:outline-none focus:border-vermilion focus:ring-1 focus:ring-vermilion"
                />
                <p className="mt-1 font-mono text-[11px] text-ink-muted">
                  Preview: {cleanSubdomain}.zeroday.ctf
                </p>
                {errors.subdomain && (
                  <p className="mt-1 font-mono text-[11px] text-vermilion">{errors.subdomain}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="draft-tagline"
                className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-1.5"
              >
                Event Tagline
              </label>
              <input
                id="draft-tagline"
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                placeholder="48 hours. What will you crack?"
                className="w-full bg-paper border border-ink px-3.5 py-2.5 font-mono text-xs text-ink focus:outline-none focus:border-vermilion focus:ring-1 focus:ring-vermilion"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="draft-start"
                  className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-1.5"
                >
                  Start Date
                </label>
                <input
                  id="draft-start"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => {
                    setForm({ ...form, startDate: e.target.value });
                    if (errors.dates) setErrors({ ...errors, dates: '' });
                  }}
                  className="w-full bg-paper border border-ink px-3 py-2.5 font-mono text-xs text-ink focus:outline-none focus:border-vermilion"
                />
              </div>

              <div>
                <label
                  htmlFor="draft-end"
                  className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-1.5"
                >
                  End Date
                </label>
                <input
                  id="draft-end"
                  type="date"
                  value={form.endDate}
                  onChange={(e) => {
                    setForm({ ...form, endDate: e.target.value });
                    if (errors.dates) setErrors({ ...errors, dates: '' });
                  }}
                  className="w-full bg-paper border border-ink px-3 py-2.5 font-mono text-xs text-ink focus:outline-none focus:border-vermilion"
                />
              </div>

              <div>
                <label
                  htmlFor="draft-players"
                  className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-1.5"
                >
                  Player Capacity
                </label>
                <input
                  id="draft-players"
                  type="number"
                  min={5}
                  value={form.expectedPlayers}
                  onChange={(e) => {
                    setForm({ ...form, expectedPlayers: Number(e.target.value) || 0 });
                    if (errors.expectedPlayers) setErrors({ ...errors, expectedPlayers: '' });
                  }}
                  className="w-full bg-paper border border-ink px-3 py-2.5 font-mono text-xs text-ink tabular-nums focus:outline-none focus:border-vermilion"
                />
              </div>
            </div>
            {(errors.dates || errors.expectedPlayers) && (
              <p className="font-mono text-[11px] text-vermilion">
                {errors.dates || errors.expectedPlayers}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-1.5">
                  Access Policy
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['INVITE_ONLY', 'OPEN'] as EventAccess[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setForm({ ...form, access: mode })}
                      className={`py-2 px-3 border font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                        form.access === mode
                          ? 'bg-ink text-paper border-ink'
                          : 'bg-paper text-ink border-ink hover:bg-paper-alt'
                      }`}
                    >
                      {mode === 'INVITE_ONLY' ? 'Invite Only' : 'Open Access'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block font-mono text-[11px] uppercase tracking-wider text-ink mb-1.5">
                  Calibrated Stream
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {(['RED', 'BLUE', 'PURPLE', 'OT'] as CtfStream[]).map((stream) => (
                    <button
                      key={stream}
                      type="button"
                      onClick={() => setForm({ ...form, stream })}
                      className={`py-2 px-2 border font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                        form.stream === stream
                          ? 'bg-ink text-paper border-ink'
                          : 'bg-paper text-ink border-ink hover:bg-paper-alt'
                      }`}
                    >
                      {stream}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="draft-csv"
                  className="font-mono text-[11px] uppercase tracking-wider text-ink"
                >
                  CSV Player Roster (Optional)
                </label>
                <span className="font-mono text-[11px] text-sage tabular-nums">
                  {csvSeats} CSV seats detected
                </span>
              </div>
              <textarea
                id="draft-csv"
                rows={3}
                value={form.csvRosterText}
                onChange={(e) => setForm({ ...form, csvRosterText: e.target.value })}
                className="w-full bg-paper-alt border border-ink px-3.5 py-2.5 font-mono text-xs text-ink focus:outline-none focus:bg-paper focus:border-vermilion"
              />
            </div>
          </div>

          <div className="p-5 border-t border-rule bg-paper-alt flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="bg-paper text-ink border border-ink px-5 py-2.5 font-mono text-xs uppercase tracking-wider hover:bg-paper-alt transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-ink text-paper border border-ink px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors cursor-pointer"
            >
              Provision Draft Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
