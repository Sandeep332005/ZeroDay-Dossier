import React, { useCallback, useEffect, useState } from 'react';
import { DEEPCTF_API, DEEP_CHAINS, stageTier, type DeepTier } from '../data/deepctf';

interface StageRow {
  stage: string;
  kind: 'key' | 'grade';
  title: string;
  unlocked: boolean;
  solved: boolean;
  burned: boolean;
  queriesUsed?: number;
  queryBudget?: number;
  artifacts?: string[];
  hasOracle?: boolean;
  submitCap?: number;
  wrongSubmits?: number;
  gradeAttempts?: number;
  gradesUsed?: number;
  intel?: string;
  spec?: string;
}

interface Session {
  handle: string;
  token: string;
}

interface LogLine {
  ok: boolean;
  text: string;
}

const SESSION_KEY = 'zd_deepctf_session_v1';
const STAGES_PER_CHAIN = 5;

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

function loadSession(): Session | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    const s = raw ? JSON.parse(raw) : null;
    return s && typeof s.handle === 'string' && typeof s.token === 'string' ? s : null;
  } catch {
    return null;
  }
}

async function call(route: string, body: Record<string, unknown>): Promise<any> {
  let res: Response;
  try {
    res = await fetch(`${DEEPCTF_API}${route}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('The range is unreachable right now. Try again shortly.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : `Server error (${res.status}).`);
  }
  return data;
}

function readBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',', 2)[1] ?? '');
    r.onerror = () => reject(new Error('Could not read the file.'));
    r.readAsDataURL(file);
  });
}

async function downloadArtifact(s: Session, chain: string, stage: string, name: string) {
  const q = new URLSearchParams({ handle: s.handle, token: s.token, chain, stage, name });
  const res = await fetch(`${DEEPCTF_API}/artifact?${q.toString()}`);
  if (!res.ok) {
    const d = await res.json().catch(() => ({}));
    throw new Error(typeof d.error === 'string' ? d.error : `Download failed (${res.status}).`);
  }
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = `${stage}_${name}`;
  a.click();
  URL.revokeObjectURL(url);
}

const TIER_LABEL: Record<DeepTier, string> = { medium: 'MEDIUM', hard: 'HARD', expert: 'EXPERT' };

const Panel: React.FC<{
  chainId: string;
  index: number;
  row: StageRow;
  session: Session;
  onClose: () => void;
  onChanged: () => void;
}> = ({ chainId, index, row, session, onClose, onChanged }) => {
  const meta = DEEP_CHAINS.find((c) => c.id === chainId)!;
  const { tier, points } = stageTier(chainId, index);
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<LogLine[]>([]);
  const [payload, setPayload] = useState('{}');
  const [reply, setReply] = useState<LogLine | null>(null);
  const push = (l: LogLine) => setLog((prev) => [l, ...prev].slice(0, 6));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    setBusy(true);
    try {
      const r = await call('/submit', { ...session, chain: chainId, stage: row.stage, answer: answer.trim() });
      push(r.correct ? { ok: true, text: `captured ${r.flag}` } : { ok: false, text: r.message ?? 'Wrong.' });
      if (r.correct) setAnswer('');
      onChanged();
    } catch (err) {
      push({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!/\.(json|npy)$/.test(file.name)) {
      push({ ok: false, text: 'Upload a .json or .npy file.' });
      return;
    }
    setBusy(true);
    try {
      const b64 = await readBase64(file);
      const r = await call('/grade', { ...session, chain: chainId, stage: row.stage, name: file.name, b64 });
      push(r.pass ? { ok: true, text: `captured ${r.flag}` } : { ok: false, text: r.error ?? 'Not accepted.' });
      onChanged();
    } catch (err) {
      push({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    let parsed: unknown;
    try {
      parsed = JSON.parse(payload);
    } catch {
      setReply({ ok: false, text: 'Payload is not valid JSON.' });
      return;
    }
    setBusy(true);
    try {
      const r = await call('/query', { ...session, chain: chainId, stage: row.stage, payload: parsed });
      setReply({ ok: true, text: JSON.stringify(r.answer, null, 2) });
      onChanged();
    } catch (err) {
      setReply({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const fetchFile = async (name: string) => {
    try {
      await downloadArtifact(session, chainId, row.stage, name);
    } catch (err) {
      push({ ok: false, text: (err as Error).message });
    }
  };

  const status = row.solved ? 'captured' : row.burned ? 'burned' : 'live';
  const triesLeft =
    row.kind === 'key'
      ? row.submitCap !== undefined
        ? plural(Math.max(0, row.submitCap - (row.wrongSubmits ?? 0)), 'wrong answer') + ' left'
        : null
      : row.gradeAttempts !== undefined
        ? plural(Math.max(0, row.gradeAttempts - (row.gradesUsed ?? 0)), 'grade') + ' left'
        : null;
  const open = !row.solved && !row.burned;
  const left = Math.max(0, (row.queryBudget ?? 0) - (row.queriesUsed ?? 0));

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/40 flex items-start md:items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="presentation"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`${row.stage} ${row.title}`}
        className="bg-paper border-2 border-ink w-full max-w-4xl"
      >
        <div className="px-6 py-3.5 border-b border-ink bg-paper-alt flex items-center justify-between">
          <span className="font-mono text-xs text-ink-muted truncate">
            deepctf &gt; {meta.category} &gt; {row.stage}
          </span>
          <div className="flex items-center gap-4 shrink-0">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-ink-muted">
              <span className={`w-2 h-2 inline-block ${row.burned ? 'bg-vermilion' : 'bg-sage'}`} />
              {status}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 inline-flex items-center justify-center border border-ink bg-paper text-ink hover:bg-vermilion hover:text-paper hover:border-vermilion transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="px-6 pt-5 pb-4 border-b border-rule">
          <h3 className="font-headline text-2xl font-bold text-ink">{row.title}</h3>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-5 bg-paper-alt border border-ink p-4 h-fit">
            <dl className="divide-y divide-rule font-mono text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-ink-muted">Category</dt>
                <dd className="px-2 py-0.5 bg-sage-soft text-sage border border-sage font-semibold">{meta.category}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-ink-muted">Tier</dt>
                <dd className="px-2 py-0.5 bg-paper text-ink border border-ink font-semibold">{tier}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between tabular-nums">
                <dt className="text-ink-muted">Points</dt>
                <dd className="font-semibold text-ink">{points}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-ink-muted">Flag</dt>
                <dd className="text-vermilion font-medium">dynamic · per player</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-ink-muted">Mode</dt>
                <dd className="text-ink">{row.kind === 'key' ? 'answer' : 'graded upload'}</dd>
              </div>
              {row.hasOracle && (
                <div className="py-2.5 flex items-center justify-between tabular-nums">
                  <dt className="text-ink-muted">Oracle</dt>
                  <dd className="text-ink font-semibold">
                    {row.queriesUsed ?? 0} / {row.queryBudget ?? 0} queries
                  </dd>
                </div>
              )}
              <div className="py-2.5 flex items-start justify-between gap-3">
                <dt className="text-ink-muted">Attachments</dt>
                <dd className="text-right">
                  {row.artifacts && row.artifacts.length > 0 ? (
                    <span className="flex flex-col items-end gap-1">
                      {row.artifacts.map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() => void fetchFile(a)}
                          className="text-ink underline hover:text-vermilion"
                        >
                          {a}
                        </button>
                      ))}
                    </span>
                  ) : (
                    <span className="text-ink-muted">none</span>
                  )}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-ink-muted">Round</dt>
                <dd className="text-ink">{chainId === 'capstone' ? 'Final' : `Stage ${index + 1} of ${STAGES_PER_CHAIN}`}</dd>
              </div>
            </dl>
          </div>

          <div className="md:col-span-7 flex flex-col gap-5">
            <div className="flex flex-col gap-2.5">
              <div className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">INTEL</div>
              {row.intel && (
                <div className="bg-paper-alt border border-rule p-3 font-mono text-xs text-ink flex items-start gap-2.5">
                  <span className="text-ink-muted">#1</span>
                  <span className="w-2 h-2 bg-sage inline-block mt-1 shrink-0" />
                  <span>{row.intel}</span>
                </div>
              )}
              <div className="bg-paper-alt border border-rule p-3 font-mono text-xs text-ink flex items-start gap-2.5">
                <span className="text-ink-muted">#{row.intel ? 2 : 1}</span>
                <span className="w-2 h-2 bg-vermilion inline-block mt-1 shrink-0" />
                <span className="font-serif italic text-sm">{meta.epigraph}</span>
              </div>
              {row.spec && (
                <div className="bg-paper border border-rule p-3 font-mono text-[11px] text-ink-muted leading-relaxed break-words">
                  <span className="text-ink font-semibold mr-1">spec</span>
                  {row.spec}
                </div>
              )}
            </div>

            {row.hasOracle && (
              <form onSubmit={ask} className="flex flex-col gap-2">
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                  <span>ORACLE</span>
                  <span className="tabular-nums">{left} left</span>
                </div>
                <textarea
                  value={payload}
                  onChange={(e) => setPayload(e.target.value)}
                  rows={2}
                  spellCheck={false}
                  aria-label="Oracle payload (JSON)"
                  className="w-full bg-paper-alt border border-ink p-3 font-mono text-xs text-ink rounded-none focus:outline-none focus:bg-paper focus:border-vermilion focus:ring-1 focus:ring-vermilion"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-paper text-sage border border-sage py-2 font-mono text-xs font-semibold uppercase tracking-wider rounded-none hover:bg-sage hover:text-paper transition-colors disabled:opacity-50"
                >
                  {busy ? '…' : 'Send query'}
                </button>
                {reply && (
                  <pre
                    className={`max-h-56 overflow-auto border p-3 font-mono text-[11px] whitespace-pre-wrap break-all ${reply.ok ? 'bg-paper-alt border-rule text-ink' : 'bg-vermilion-soft border-vermilion text-vermilion'}`}
                  >
                    {reply.text}
                  </pre>
                )}
              </form>
            )}

            <div className="flex flex-col gap-2">
              <div className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">SUBMISSIONS</div>
              <div className="bg-paper-alt border border-rule px-3 py-2 font-mono text-xs flex items-center gap-2">
                <span className="text-ink-muted">live</span>
                <span className="w-2 h-2 bg-sage inline-block" />
                <span className="text-ink">flag format ZD{'{...}'}</span>
              </div>
              {triesLeft && open && (
                <div className="bg-paper-alt border border-rule px-3 py-2 font-mono text-xs flex items-center gap-2">
                  <span className="text-ink-muted">live</span>
                  <span className="w-2 h-2 bg-vermilion inline-block" />
                  <span className="text-ink">{triesLeft}</span>
                </div>
              )}

              {open && row.kind === 'key' && (
                <form onSubmit={submit} className="flex gap-2 pt-1">
                  <input
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="answer"
                    maxLength={512}
                    className="flex-1 min-w-0 bg-paper border border-ink px-3.5 py-2 font-mono text-xs text-ink placeholder:text-ink-muted/70 rounded-none focus:outline-none focus:border-vermilion focus:ring-1 focus:ring-vermilion"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="bg-vermilion text-paper border border-vermilion px-5 py-2 font-mono text-xs font-semibold uppercase tracking-wider rounded-none hover:bg-ink hover:border-ink transition-colors disabled:opacity-50"
                  >
                    {busy ? '…' : 'Submit'}
                  </button>
                </form>
              )}
              {open && row.kind === 'grade' && (
                <label className="flex items-center justify-center gap-2 border border-dashed border-sage px-4 py-3 font-mono text-xs uppercase tracking-wider text-sage cursor-pointer hover:bg-sage-soft">
                  {busy ? 'Grading…' : 'Upload .json / .npy for grading'}
                  <input
                    type="file"
                    accept=".json,.npy"
                    className="hidden"
                    disabled={busy}
                    onChange={(e) => {
                      void upload(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
              )}

              {log.map((l, i) => (
                <div
                  key={i}
                  className={`border px-3 py-2 font-mono text-xs break-all ${l.ok ? 'bg-sage-soft border-sage text-sage' : 'bg-vermilion-soft border-vermilion text-vermilion'}`}
                >
                  {l.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DeepCtfModule: React.FC = () => {
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [chains, setChains] = useState<Record<string, StageRow[]> | null>(null);
  const [board, setBoard] = useState<{ handle: string; solved: number }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [handle, setHandle] = useState('');
  const [token, setToken] = useState('');
  const [openTile, setOpenTile] = useState<{ chain: string; stage: string } | null>(null);

  const refresh = useCallback(async (s: Session | null) => {
    try {
      const sb = await fetch(`${DEEPCTF_API}/scoreboard.json`).then((r) => r.json());
      setBoard(Array.isArray(sb.rows) ? sb.rows : []);
    } catch {
      /* standings are optional */
    }
    if (!s) return;
    try {
      const st = await call('/state', { ...s });
      setChains(st.chains ?? {});
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    void refresh(session);
  }, [session, refresh]);

  const signIn = (e: React.FormEvent) => {
    e.preventDefault();
    const s = { handle: handle.trim(), token: token.trim() };
    if (!s.handle || !s.token) return;
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setSession(s);
  };

  const signOut = () => {
    window.localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setChains(null);
    setOpenTile(null);
  };

  const score = chains
    ? DEEP_CHAINS.reduce(
        (sum, c) => sum + (chains[c.id] ?? []).reduce((n, r, i) => n + (r.solved ? stageTier(c.id, i).points : 0), 0),
        0
      )
    : 0;
  const captured = chains ? Object.values(chains).reduce((n, rows) => n + rows.filter((r) => r.solved).length, 0) : 0;

  const openRow = openTile && chains ? chains[openTile.chain]?.find((r) => r.stage === openTile.stage) : undefined;
  const openIndex = openTile && chains ? (chains[openTile.chain] ?? []).findIndex((r) => r.stage === openTile.stage) : -1;

  return (
    <div className="flex flex-col gap-8">
      <section className="border-b-2 border-ink pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <span className="inline-block w-2 h-2 bg-sage" />
            <p className="font-mono text-xs uppercase tracking-widest text-vermilion font-semibold">DeepCTF · Live Range</p>
          </div>
          <h1 className="font-headline text-4xl font-bold tracking-tight text-ink text-balance">Five systems. One report.</h1>
          <p className="mt-2 font-serif italic text-lg text-ink-muted text-pretty">
            “The model told you everything. You just weren’t listening.”
          </p>
        </div>

        {session && (
          <div className="bg-paper-alt border border-ink px-5 py-3.5 font-mono text-xs flex flex-col items-start md:items-end gap-1.5 tabular-nums">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-sage inline-block" />
              <span className="font-semibold text-ink">{session.handle}</span>
            </div>
            <div className="text-ink-muted">
              {score} pts · {captured} captured
            </div>
            <div className="flex items-center gap-3 pt-1 border-t border-rule w-full md:justify-end">
              <button type="button" onClick={() => void refresh(session)} className="text-ink hover:text-vermilion underline underline-offset-4">
                refresh
              </button>
              <button type="button" onClick={signOut} className="text-ink-muted hover:text-vermilion underline underline-offset-4">
                sign out
              </button>
            </div>
          </div>
        )}
      </section>

      {!session && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8 border-b border-rule">
          <form method="post" action={`${DEEPCTF_API}/register`} className="bg-paper-alt border border-ink p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-ink-muted mb-1">01 · ENLIST</p>
              <p className="font-serif text-sm text-ink">Pick a name. The kit holds your token: keep it.</p>
            </div>
            <div className="flex flex-col gap-3">
              <input
                name="name"
                required
                pattern="[a-z0-9][a-z0-9_\-]{2,23}"
                title="3-24 characters: lowercase letters, digits, - or _"
                placeholder="player name"
                className="w-full bg-paper border border-ink px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted/70 rounded-none focus:outline-none focus:border-vermilion focus:ring-1 focus:ring-vermilion"
              />
              <button className="w-full bg-vermilion text-paper border border-vermilion px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-wider rounded-none hover:bg-ink hover:border-ink transition-colors">
                Download kit
              </button>
            </div>
          </form>

          <form onSubmit={signIn} className="bg-paper-alt border border-ink p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-ink-muted mb-1">02 · REPORT IN</p>
              <p className="font-serif text-sm text-ink">Handle and token, from credentials.txt.</p>
            </div>
            <div className="flex flex-col gap-3">
              <input
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="handle"
                autoComplete="username"
                className="w-full bg-paper border border-ink px-3.5 py-2 font-mono text-xs text-ink placeholder:text-ink-muted/70 rounded-none focus:outline-none focus:border-vermilion focus:ring-1 focus:ring-vermilion"
              />
              <input
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="token"
                type="password"
                autoComplete="current-password"
                className="w-full bg-paper border border-ink px-3.5 py-2 font-mono text-xs text-ink placeholder:text-ink-muted/70 rounded-none focus:outline-none focus:border-vermilion focus:ring-1 focus:ring-vermilion"
              />
              <button className="w-full bg-paper text-sage border border-sage px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider rounded-none hover:bg-sage hover:text-paper transition-colors">
                Sign in
              </button>
            </div>
          </form>
        </section>
      )}

      {error && <p className="font-mono text-sm text-vermilion">{error}</p>}

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <div className="xl:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {DEEP_CHAINS.map((c) => {
            const rows = chains?.[c.id];
            const n = c.id === 'capstone' ? 1 : STAGES_PER_CHAIN;
            return (
              <div key={c.id} className="flex flex-col gap-3">
                <header className="border-b border-ink pb-2">
                  <h2 className="font-headline text-sm font-bold text-ink">{c.name}</h2>
                  <p className="font-mono text-[11px] text-ink-muted">{c.category}</p>
                </header>
                {Array.from({ length: n }, (_, i) => {
                  const r = rows?.[i];
                  const { tier, points } = stageTier(c.id, i);
                  const clickable = Boolean(session && r && r.unlocked);
                  const state = !r ? 'sealed' : r.solved ? 'solved' : r.burned ? 'burned' : r.unlocked ? 'open' : 'sealed';
                  const tone =
                    state === 'solved'
                      ? 'bg-sage-soft border border-sage'
                      : state === 'burned'
                        ? 'bg-vermilion-soft border border-vermilion'
                        : state === 'open'
                          ? 'bg-paper border border-ink hover:bg-paper-alt hover:border-vermilion'
                          : 'bg-paper-alt border border-rule';
                  const statusTone =
                    state === 'solved' ? 'text-sage' : state === 'burned' ? 'text-vermilion' : state === 'open' ? 'text-sage' : 'text-ink-muted';
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={!clickable}
                      onClick={() => r && setOpenTile({ chain: c.id, stage: r.stage })}
                      className={`text-left p-3 rounded-none transition-colors flex flex-col justify-between min-h-[96px] ${tone} ${clickable ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                      <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                        <span className={`font-bold ${state === 'sealed' ? 'text-ink-muted' : 'text-ink'}`}>{points}</span>
                        <span className="text-ink-muted">{TIER_LABEL[tier]}</span>
                      </div>
                      <div
                        className={`my-1.5 leading-snug ${state === 'sealed' ? 'font-mono text-xs text-ink-muted tracking-widest' : 'font-headline text-xs font-semibold text-ink'}`}
                      >
                        {state === 'sealed' ? '· · ·' : r!.title}
                      </div>
                      <div className={`font-mono text-[10px] uppercase tracking-wider font-semibold ${statusTone}`}>{state}</div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        <aside className="xl:col-span-3 bg-paper-alt border border-ink p-5 flex flex-col gap-4 h-fit">
          <div className="flex items-center justify-between border-b border-rule pb-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-ink">Standings</h2>
            <span className="font-mono text-[11px] text-ink-muted">SEASON IV</span>
          </div>
          {board.length === 0 ? (
            <p className="font-serif italic text-sm text-ink-muted leading-relaxed">No one has broken through yet.</p>
          ) : (
            <ol className="flex flex-col gap-1 font-mono text-xs">
              {board.slice(0, 25).map((r, i) => (
                <li key={r.handle} className="flex justify-between border-b border-rule py-1.5">
                  <span>
                    <span className="text-ink-muted mr-2">{String(i + 1).padStart(2, '0')}</span>
                    {r.handle}
                  </span>
                  <span className="text-sage font-semibold">{r.solved}</span>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </section>

      {openTile && openRow && session && (
        <Panel
          chainId={openTile.chain}
          index={openIndex}
          row={openRow}
          session={session}
          onClose={() => setOpenTile(null)}
          onChanged={() => void refresh(session)}
        />
      )}
    </div>
  );
};
