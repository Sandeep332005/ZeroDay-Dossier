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
  intel?: string;
  spec?: string;
  submitCap?: number;
  wrongSubmits?: number;
  gradeAttempts?: number;
  gradesUsed?: number;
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

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

const TIER_CLASS: Record<DeepTier, string> = {
  medium: 'text-[#7ee2a8] border-[#2c5a3e]',
  hard: 'text-[#f5a65b] border-[#6b4a26]',
  expert: 'text-[#ff7a6b] border-[#6e2d27]',
};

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

  const Row: React.FC<{ k: string; children: React.ReactNode }> = ({ k, children }) => (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-[#1f2a22] last:border-b-0">
      <span className="text-[#8a978d]">{k}</span>
      <span className="text-right text-[#e6efe8]">{children}</span>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start md:items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${row.stage} ${row.title}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-2xl border border-[#243026] bg-[#0b0f0c] text-[#e6efe8] font-mono text-sm shadow-[0_0_80px_rgba(74,222,128,0.08)]"
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#1f2a22]">
          <span className="text-[#a9b6ac] truncate">
            deepctf › {meta.category} › {row.stage}
          </span>
          <span className="flex items-center gap-4 shrink-0">
            <span className={row.solved ? 'text-[#4ade80]' : row.burned ? 'text-[#ff7a6b]' : 'text-[#a9b6ac]'}>
              {status}
            </span>
            <button onClick={onClose} className="text-[#8a978d] hover:text-white" aria-label="Close">
              ✕
            </button>
          </span>
        </div>

        <div className="px-6 pt-5">
          <h3 className="font-headline text-2xl font-bold text-white">{row.title}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="p-6 md:border-r border-[#1f2a22]">
            <div className="rounded-xl border border-[#1f2a22] bg-[#0f1511] px-5 py-1">
              <Row k="Category">
                <span className="px-2 py-0.5 rounded-md border border-[#2c5a3e] text-[#7ee2a8]">{meta.category}</span>
              </Row>
              <Row k="Tier">
                <span className={`px-2 py-0.5 rounded-md border ${TIER_CLASS[tier]}`}>{tier}</span>
              </Row>
              <Row k="Points">{points}</Row>
              <Row k="Flag">
                <span className="text-[#f5a65b]">dynamic · per player</span>
              </Row>
              <Row k="Mode">{row.kind === 'key' ? 'answer' : 'graded upload'}</Row>
              {row.hasOracle && (
                <Row k="Oracle">
                  {row.queriesUsed ?? 0} / {row.queryBudget ?? 0} queries
                </Row>
              )}
              <Row k="Attachments">
                {row.artifacts && row.artifacts.length > 0 ? (
                  <span className="flex flex-col items-end gap-1">
                    {row.artifacts.map((a) => (
                      <button key={a} onClick={() => void fetchFile(a)} className="underline hover:text-[#4ade80]">
                        {a}
                      </button>
                    ))}
                  </span>
                ) : (
                  <span className="text-[#5d6a60]">none</span>
                )}
              </Row>
              <Row k="Round">
                {chainId === 'capstone' ? 'Final' : `Stage ${index + 1} of ${STAGES_PER_CHAIN}`}
              </Row>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <div className="text-xs tracking-[0.2em] text-[#8a978d] mb-3">INTEL</div>
              <div className="space-y-2">
                {row.intel && (
                  <div className="rounded-lg bg-[#121a14] px-4 py-3 flex gap-3">
                    <span className="text-[#5d6a60]">#1</span>
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#4ade80]" />
                    <span className="text-[#e6efe8]">{row.intel}</span>
                  </div>
                )}
                <div className="rounded-lg bg-[#121a14] px-4 py-3 flex gap-3">
                  <span className="text-[#5d6a60]">#{row.intel ? 2 : 1}</span>
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#f5a65b]" />
                  <span className="italic text-[#a9b6ac]">{meta.epigraph}</span>
                </div>
                {row.spec && (
                  <div className="rounded-lg border border-[#1f2a22] px-4 py-3 text-xs text-[#a9b6ac] break-words">
                    <span className="text-[#5d6a60] mr-2">spec</span>
                    {row.spec}
                  </div>
                )}
              </div>
            </div>

            {row.hasOracle && (
              <div>
                <div className="text-xs tracking-[0.2em] text-[#8a978d] mb-3">
                  ORACLE · {Math.max(0, (row.queryBudget ?? 0) - (row.queriesUsed ?? 0))} left
                </div>
                <form onSubmit={ask} className="space-y-2">
                  <textarea
                    value={payload}
                    onChange={(e) => setPayload(e.target.value)}
                    rows={3}
                    spellCheck={false}
                    aria-label="Oracle payload (JSON)"
                    className="w-full rounded-lg bg-[#0f1511] border border-[#243026] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#4ade80]"
                  />
                  <button
                    disabled={busy}
                    className="w-full rounded-lg border border-[#4ade80] text-[#4ade80] px-3 py-2 disabled:opacity-50"
                  >
                    {busy ? '…' : 'Send query'}
                  </button>
                </form>
                {reply && (
                  <pre
                    className={`mt-2 max-h-56 overflow-auto rounded-lg px-4 py-3 text-xs whitespace-pre-wrap break-all ${reply.ok ? 'bg-[#121a14] text-[#cfd9d1]' : 'bg-[#2a1412] text-[#ff9a8d]'}`}
                  >
                    {reply.text}
                  </pre>
                )}
              </div>
            )}

            <div>
              <div className="text-xs tracking-[0.2em] text-[#8a978d] mb-3">SUBMISSIONS</div>
              <div className="space-y-2">
                <div className="rounded-lg bg-[#121a14] px-4 py-2.5 flex gap-3 items-center">
                  <span className="text-[#5d6a60]">live</span>
                  <span className="h-2 w-2 rounded-full bg-[#4ade80]" />
                  <span>
                    flag format <span className="text-white">ZD{'{…}'}</span>
                  </span>
                </div>
                {triesLeft && open && (
                  <div className="rounded-lg bg-[#121a14] px-4 py-2.5 flex gap-3 items-center">
                    <span className="text-[#5d6a60]">live</span>
                    <span className="h-2 w-2 rounded-full bg-[#f5a65b]" />
                    <span>{triesLeft}</span>
                  </div>
                )}

                {open && row.kind === 'key' && (
                  <form onSubmit={submit} className="flex gap-2 pt-1">
                    <input
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="answer"
                      maxLength={512}
                      className="flex-1 min-w-0 rounded-lg bg-[#0f1511] border border-[#243026] px-3 py-2 text-white placeholder:text-[#5d6a60] focus:outline-none focus:border-[#4ade80]"
                    />
                    <button
                      disabled={busy}
                      className="rounded-lg bg-[#f5a65b] text-black font-semibold px-4 py-2 disabled:opacity-50"
                    >
                      {busy ? '…' : 'Submit'}
                    </button>
                  </form>
                )}
                {open && row.kind === 'grade' && (
                  <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#2c5a3e] px-4 py-3 cursor-pointer hover:border-[#4ade80]">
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
                    className={`rounded-lg px-4 py-2.5 break-all ${l.ok ? 'bg-[#10291a] text-[#4ade80]' : 'bg-[#2a1412] text-[#ff9a8d]'}`}
                  >
                    {l.text}
                  </div>
                ))}
              </div>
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
        (sum, c) =>
          sum +
          (chains[c.id] ?? []).reduce((n, r, i) => n + (r.solved ? stageTier(c.id, i).points : 0), 0),
        0
      )
    : 0;
  const captured = chains ? Object.values(chains).reduce((n, rows) => n + rows.filter((r) => r.solved).length, 0) : 0;

  const openRow = openTile && chains ? chains[openTile.chain]?.find((r) => r.stage === openTile.stage) : undefined;
  const openIndex = openTile && chains ? (chains[openTile.chain] ?? []).findIndex((r) => r.stage === openTile.stage) : -1;

  return (
    <section className="rounded-3xl bg-[#080b09] text-[#e6efe8] px-5 py-10 md:px-10 md:py-12 font-mono shadow-xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-8 border-b border-[#1f2a22]">
        <div className="lg:col-span-8">
          <span className="text-xs tracking-[0.25em] text-[#8a978d]">DEEPCTF · LIVE RANGE</span>
          <h2 className="font-headline text-4xl md:text-5xl font-bold tracking-tight mt-3 text-white">
            Five systems. One report.
          </h2>
          <p className="mt-4 max-w-2xl font-serif text-lg italic text-[#a9b6ac]">
            “The model told you everything. You just weren’t listening.”
          </p>
        </div>
        <div className="lg:col-span-4 flex lg:justify-end gap-6 text-sm">
          {session ? (
            <div className="text-right space-y-1">
              <div className="text-white">{session.handle}</div>
              <div className="text-[#8a978d]">
                {score} pts · {captured} captured
              </div>
              <div className="flex gap-4 justify-end text-xs">
                <button onClick={() => void refresh(session)} className="underline text-[#a9b6ac] hover:text-white">
                  refresh
                </button>
                <button onClick={signOut} className="underline text-[#a9b6ac] hover:text-white">
                  sign out
                </button>
              </div>
            </div>
          ) : (
            <span className="text-[#8a978d]">dynamic flags · per player</span>
          )}
        </div>
      </div>

      {!session && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <form
            method="post"
            action={`${DEEPCTF_API}/register`}
            className="rounded-2xl border border-[#243026] bg-[#0f1511] p-6 space-y-3"
          >
            <div className="text-xs tracking-[0.2em] text-[#8a978d]">01 · ENLIST</div>
            <p className="text-sm text-[#a9b6ac]">Pick a name. The kit holds your token: keep it.</p>
            <input
              name="name"
              required
              pattern="[a-z0-9][a-z0-9_\-]{2,23}"
              title="3-24 characters: lowercase letters, digits, - or _"
              placeholder="player name"
              className="w-full rounded-lg bg-[#0b0f0c] border border-[#243026] px-3 py-2 text-white placeholder:text-[#5d6a60] focus:outline-none focus:border-[#4ade80]"
            />
            <button className="w-full rounded-lg bg-[#f5a65b] text-black font-semibold px-3 py-2">Download kit</button>
          </form>
          <form onSubmit={signIn} className="rounded-2xl border border-[#243026] bg-[#0f1511] p-6 space-y-3">
            <div className="text-xs tracking-[0.2em] text-[#8a978d]">02 · REPORT IN</div>
            <p className="text-sm text-[#a9b6ac]">Handle and token, from credentials.txt.</p>
            <input
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="handle"
              autoComplete="username"
              className="w-full rounded-lg bg-[#0b0f0c] border border-[#243026] px-3 py-2 text-white placeholder:text-[#5d6a60] focus:outline-none focus:border-[#4ade80]"
            />
            <input
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="token"
              type="password"
              autoComplete="current-password"
              className="w-full rounded-lg bg-[#0b0f0c] border border-[#243026] px-3 py-2 text-white placeholder:text-[#5d6a60] focus:outline-none focus:border-[#4ade80]"
            />
            <button className="w-full rounded-lg border border-[#4ade80] text-[#4ade80] px-3 py-2">Sign in</button>
          </form>
        </div>
      )}

      {error && <p className="mt-6 text-sm text-[#ff9a8d]">{error}</p>}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 mt-10">
        <div className="xl:col-span-9 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {DEEP_CHAINS.map((c) => {
            const rows = chains?.[c.id];
            const n = c.id === 'capstone' ? 1 : STAGES_PER_CHAIN;
            return (
              <div key={c.id} className="space-y-3">
                <div className="pb-2 border-b border-[#1f2a22]">
                  <div className="text-white font-semibold truncate">{c.name}</div>
                  <div className="text-xs text-[#7ee2a8]">{c.category}</div>
                </div>
                {Array.from({ length: n }, (_, i) => {
                  const r = rows?.[i];
                  const { tier, points } = stageTier(c.id, i);
                  const clickable = Boolean(session && r && r.unlocked);
                  const state = !r ? 'sealed' : r.solved ? 'solved' : r.burned ? 'burned' : r.unlocked ? 'open' : 'sealed';
                  const tone =
                    state === 'solved'
                      ? 'border-[#2c5a3e] bg-[#10291a] text-[#4ade80]'
                      : state === 'burned'
                        ? 'border-[#6e2d27] bg-[#2a1412] text-[#ff9a8d]'
                        : state === 'open'
                          ? 'border-[#36453a] bg-[#0f1511] text-white hover:border-[#f5a65b] hover:shadow-[0_0_24px_rgba(245,166,91,0.15)]'
                          : 'border-[#1a221c] bg-[#0b0f0c] text-[#3f4a42]';
                  return (
                    <button
                      key={i}
                      disabled={!clickable}
                      onClick={() => r && setOpenTile({ chain: c.id, stage: r.stage })}
                      className={`w-full rounded-xl border px-3 py-4 text-left transition ${tone} ${clickable ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                      <div className="flex items-baseline justify-between">
                        <span className="text-xl font-bold">{points}</span>
                        <span className={`text-[10px] uppercase tracking-wider ${state === 'sealed' ? '' : TIER_CLASS[tier].split(' ')[0]}`}>
                          {tier}
                        </span>
                      </div>
                      <div className="mt-2 text-xs truncate">
                        {state === 'sealed' ? '· · ·' : r!.title}
                      </div>
                      <div className="mt-1 text-[10px] uppercase tracking-wider opacity-70">{state}</div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        <aside className="xl:col-span-3 rounded-2xl border border-[#1f2a22] bg-[#0b0f0c] p-5 h-fit">
          <div className="text-xs tracking-[0.2em] text-[#8a978d] mb-4">STANDINGS</div>
          {board.length === 0 ? (
            <p className="text-sm italic text-[#5d6a60]">No one has broken through yet.</p>
          ) : (
            <ol className="space-y-1 text-sm">
              {board.slice(0, 25).map((r, i) => (
                <li key={r.handle} className="flex justify-between border-b border-[#1a221c] py-1.5">
                  <span>
                    <span className="text-[#5d6a60] mr-2">{String(i + 1).padStart(2, '0')}</span>
                    {r.handle}
                  </span>
                  <span className="text-[#4ade80]">{r.solved}</span>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>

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
    </section>
  );
};
