import React, { useCallback, useEffect, useState } from 'react';
import { DEEPCTF_API, DEEP_CHAINS } from '../data/deepctf';

interface StageRow {
  stage: string;
  kind: 'key' | 'grade';
  title: string;
  unlocked: boolean;
  solved: boolean;
  burned: boolean;
  submitCap?: number;
  wrongSubmits?: number;
  gradeAttempts?: number;
  gradesUsed?: number;
}

interface Session {
  handle: string;
  token: string;
}

const SESSION_KEY = 'zd_deepctf_session_v1';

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
  const res = await fetch(`${DEEPCTF_API}${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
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

const StageLine: React.FC<{
  chain: string;
  row: StageRow;
  session: Session;
  onChanged: () => void;
}> = ({ chain, row, session, onChanged }) => {
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    setBusy(true);
    try {
      const r = await call('/submit', { ...session, chain, stage: row.stage, answer: answer.trim() });
      setNote(r.correct ? { ok: true, text: r.flag } : { ok: false, text: r.message ?? 'Wrong.' });
      if (r.correct) setAnswer('');
      onChanged();
    } catch (err) {
      setNote({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!/\.(json|npy)$/.test(file.name)) {
      setNote({ ok: false, text: 'Upload a .json or .npy file.' });
      return;
    }
    setBusy(true);
    try {
      const b64 = await readBase64(file);
      const r = await call('/grade', { ...session, chain, stage: row.stage, name: file.name, b64 });
      setNote(r.pass ? { ok: true, text: r.flag } : { ok: false, text: r.error ?? 'Not accepted.' });
      onChanged();
    } catch (err) {
      setNote({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const status = row.solved ? 'Solved' : row.burned ? 'Burned' : row.unlocked ? 'Open' : 'Sealed';
  const statusClass = row.solved
    ? 'text-sage'
    : row.burned
      ? 'text-vermilion'
      : row.unlocked
        ? 'text-ink'
        : 'text-ink-muted';
  const left =
    row.kind === 'key'
      ? row.submitCap !== undefined
        ? `${Math.max(0, row.submitCap - (row.wrongSubmits ?? 0))} tries left`
        : ''
      : row.gradeAttempts !== undefined
        ? `${Math.max(0, row.gradeAttempts - (row.gradesUsed ?? 0))} grades left`
        : '';
  const open = row.unlocked && !row.solved && !row.burned;

  return (
    <li className="py-3 border-b border-rule last:border-b-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className={`font-headline font-semibold ${row.unlocked ? '' : 'text-ink-muted'}`}>
          <span className="font-mono text-xs text-ink-muted mr-2">{row.stage}</span>
          {row.unlocked ? row.title : '· · ·'}
        </span>
        <span className={`font-mono text-xs uppercase tracking-wider ${statusClass}`}>
          {status}
          {open && left ? ` · ${left}` : ''}
        </span>
      </div>
      {open && row.kind === 'key' && (
        <form onSubmit={submit} className="mt-2 flex gap-2">
          <input
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="answer"
            maxLength={512}
            className="flex-1 min-w-0 font-mono text-sm px-3 py-1.5 bg-paper border border-ink"
          />
          <button
            disabled={busy}
            className="font-mono text-xs uppercase tracking-wider px-3 py-1.5 bg-ink text-paper disabled:opacity-50"
          >
            Submit
          </button>
        </form>
      )}
      {open && row.kind === 'grade' && (
        <label className="mt-2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider cursor-pointer">
          <span className="px-3 py-1.5 border border-ink">{busy ? 'Grading…' : 'Upload for grading'}</span>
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
      {note && (
        <p className={`mt-2 font-mono text-xs break-all ${note.ok ? 'text-sage' : 'text-vermilion'}`}>
          {note.text}
        </p>
      )}
    </li>
  );
};

export const DeepCtfModule: React.FC = () => {
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [chains, setChains] = useState<Record<string, StageRow[]> | null>(null);
  const [board, setBoard] = useState<{ handle: string; solved: number }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [handle, setHandle] = useState('');
  const [token, setToken] = useState('');

  const refresh = useCallback(async (s: Session | null) => {
    try {
      const sb = await fetch(`${DEEPCTF_API}/scoreboard.json`).then((r) => r.json());
      setBoard(Array.isArray(sb.rows) ? sb.rows : []);
    } catch {
      /* the scoreboard is optional */
    }
    if (!s) return;
    try {
      const st = await call("/state", { ...s });
      setChains(st.chains ?? {});
      setError(null);
    } catch (err) {
      setError((err as Error).message);
      setChains(null);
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
  };

  const solvedTotal = chains
    ? Object.values(chains).reduce((n, rows) => n + rows.filter((r) => r.solved).length, 0)
    : 0;

  return (
    <section className="space-y-12">
      <div className="pb-8 border-b border-ink">
        <span className="font-mono text-xs uppercase tracking-widest text-vermilion font-semibold">
          deepctf · live range
        </span>
        <h2 className="font-headline text-4xl font-bold tracking-tight mt-2">
          Five systems. One report.
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-muted italic">
          “The model told you everything. You just weren’t listening.”
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          {!session && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <form
                method="post"
                action={`${DEEPCTF_API}/register`}
                className="space-y-3 p-6 border border-ink bg-paper-alt"
              >
                <h3 className="font-headline text-xl font-bold">Enlist</h3>
                <p className="text-sm text-ink-muted">Pick a name. Keep the kit; it holds your token.</p>
                <input
                  name="name"
                  required
                  pattern="[a-z0-9][a-z0-9_\-]{2,23}"
                  title="3-24 characters: lowercase letters, digits, - or _"
                  placeholder="player name"
                  className="w-full font-mono text-sm px-3 py-2 bg-paper border border-ink"
                />
                <button className="w-full font-mono text-xs uppercase tracking-wider px-3 py-2 bg-ink text-paper">
                  Download kit
                </button>
              </form>

              <form onSubmit={signIn} className="space-y-3 p-6 border border-ink">
                <h3 className="font-headline text-xl font-bold">Report in</h3>
                <p className="text-sm text-ink-muted">Handle and token, from credentials.txt.</p>
                <input
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="p-yourname"
                  autoComplete="username"
                  className="w-full font-mono text-sm px-3 py-2 bg-paper border border-ink"
                />
                <input
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="token"
                  type="password"
                  autoComplete="current-password"
                  className="w-full font-mono text-sm px-3 py-2 bg-paper border border-ink"
                />
                <button className="w-full font-mono text-xs uppercase tracking-wider px-3 py-2 border border-ink">
                  Sign in
                </button>
              </form>
            </div>
          )}

          {session && (
            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs uppercase tracking-wider">
              <span>
                {session.handle} · {solvedTotal} solved
              </span>
              <span className="flex gap-4">
                <button onClick={() => void refresh(session)} className="underline">
                  Refresh
                </button>
                <button onClick={signOut} className="underline">
                  Sign out
                </button>
              </span>
            </div>
          )}

          {error && <p className="font-mono text-sm text-vermilion">{error}</p>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DEEP_CHAINS.map((c) => {
              const rows = chains?.[c.id];
              const done = rows ? rows.filter((r) => r.solved).length : 0;
              return (
                <article key={c.id} className="p-6 border border-rule bg-paper">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-headline text-2xl font-bold">{c.name}</h3>
                    {rows && (
                      <span className="font-mono text-xs text-ink-muted">
                        {done}/{rows.length}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 italic text-ink-muted">“{c.epigraph}”</p>
                  {rows && session && (
                    <ul className="mt-4">
                      {rows.map((r) => (
                        <StageLine
                          key={r.stage}
                          chain={c.id}
                          row={r}
                          session={session}
                          onChanged={() => void refresh(session)}
                        />
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <h3 className="font-headline text-xl font-bold border-b border-ink pb-2">Standings</h3>
          {board.length === 0 ? (
            <p className="text-sm text-ink-muted italic">No one has broken through yet.</p>
          ) : (
            <ol className="space-y-1 font-mono text-sm">
              {board.slice(0, 25).map((r, i) => (
                <li key={r.handle} className="flex justify-between border-b border-rule py-1">
                  <span>
                    {i + 1}. {r.handle}
                  </span>
                  <span>{r.solved}</span>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>
    </section>
  );
};
