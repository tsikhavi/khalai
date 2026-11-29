// components/marketing/AuditScanner.tsx
'use client';

import {useId, useRef, useState} from 'react';
import {StatusPill, type PillStatus} from '@/components/StatusPill';

type Check = {item: string; status: PillStatus; note: string};
type CheckKind = 'csp' | 'secrets' | 'keyboard';

const TIMEOUT_MS = 15_000;

const CHECKS: {kind: CheckKind; label: string}[] = [
  {kind: 'csp', label: 'CSP evaluator'},
  {kind: 'secrets', label: 'Secret scan'},
  {kind: 'keyboard', label: 'Keyboard path'},
];

function isCheck(x: unknown): x is Check {
  if (!x || typeof x !== 'object') return false;
  const r = x as Record<string, unknown>;
  return (
    typeof r.item === 'string' &&
    typeof r.note === 'string' &&
    (r.status === 'missing' || r.status === 'weak' || r.status === 'present')
  );
}

export function AuditScanner({
  defaultCheck = 'csp',
}: {
  defaultCheck?: CheckKind;
}) {
  const [url, setUrl] = useState('');
  const [check, setCheck] = useState<CheckKind>(defaultCheck);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Check[] | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inputId = useId();
  const helperId = useId();
  const errorId = useId();

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);

    setError(null);
    setResults(null);
    setLoading(true);

    try {
      const res = await fetch('/api/marketing/scan', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({url, check}),
        signal: ctrl.signal,
      });
      const data = (await res.json().catch(() => ({}))) as {
        checks?: unknown;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      const checks = Array.isArray(data.checks)
        ? data.checks.filter(isCheck)
        : [];
      if (checks.length === 0) throw new Error('No results returned.');
      setResults(checks);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('The scan timed out. Please try again.');
      } else {
        setError(err instanceof Error ? err.message : 'Scan failed.');
      }
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  };

  return (
    <div className="mt-6 rounded-xl border border-laurel-500/30 bg-laurel-500/5 p-6">
      <form
        onSubmit={run}
        className="flex flex-col gap-3 sm:flex-row">
        <label
          htmlFor={inputId}
          className="sr-only">
          URL to scan
        </label>
        <input
          id={inputId}
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://your-app.com"
          aria-describedby={`${helperId}${error ? ` ${errorId}` : ''}`}
          aria-invalid={error ? true : undefined}
          disabled={loading}
          className="h-11 flex-1 rounded-lg border border-foreground/15 bg-background px-4 text-sm focus:border-laurel-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500"
        />
        <select
          value={check}
          onChange={(e) => setCheck(e.target.value as CheckKind)}
          disabled={loading}
          aria-label="Check to run"
          className="h-11 rounded-lg border border-foreground/15 bg-background px-3 text-sm focus:border-laurel-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500">
          {CHECKS.map((c) => (
            <option
              key={c.kind}
              value={c.kind}>
              {c.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading || url.trim().length === 0}
          aria-busy={loading}
          className="h-11 rounded-lg bg-laurel-700 px-5 text-sm font-medium text-white hover:bg-laurel-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500 dark:bg-laurel-500 dark:text-black dark:hover:bg-laurel-400">
          {loading ? '…' : 'Try one free check'}
        </button>
      </form>
      <p
        id={helperId}
        className="mt-2 text-xs text-foreground/50">
        Runs one passive check. No login, no exploitation, no server access.
      </p>

      <div
        aria-live="polite"
        aria-atomic="true">
        {error && (
          <div
            id={errorId}
            role="alert"
            className="mt-4 flex items-start justify-between gap-3 rounded-md border border-secondary/30 bg-secondary/10 px-3 py-2 text-sm text-secondary">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="shrink-0 rounded px-2 py-0.5 text-xs font-medium underline hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary">
              Dismiss
            </button>
          </div>
        )}

        {results && (
          <div className="mt-6">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-foreground/50">
              Result
            </p>
            <ul className="mt-3 divide-y divide-foreground/10 rounded-lg border border-foreground/10 bg-background">
              {results.map((r, i) => (
                <li
                  key={`${r.item}-${i}`}
                  className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3 text-sm">
                  <div className="flex-1">
                    <span className="font-medium">{r.item}</span>
                    <span className="ml-2 text-xs text-foreground/50">
                      {r.note}
                    </span>
                  </div>
                  <StatusPill status={r.status} />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-foreground/50">
              A full audit runs this check across the whole app, adds
              screenshots and code evidence, and a reviewer validates each
              finding before delivery.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
