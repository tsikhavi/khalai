// lib/scan-guard.ts
import { isIP } from 'node:net';
import { lookup } from 'node:dns/promises';
import { env } from '@/lib/env';

// ---------------------------------------------------------------------------
// Blocklists
// ---------------------------------------------------------------------------

const BLOCKED_V4 = [
  /^0\./,
  /^10\./,
  /^100\.(6[4-9]|[7-9]\d|1[0-1]\d|12[0-7])\./, // CGNAT 100.64.0.0/10
  /^127\./,
  /^169\.254\./,                                // link-local
  /^172\.(1[6-9]|2\d|3[01])\./,                 // 172.16.0.0/12
  /^192\.0\.0\./,                               // IETF protocol
  /^192\.0\.2\./,                               // TEST-NET-1
  /^192\.168\./,                                // private
  /^198\.(1[89])\./,                            // benchmarking
  /^198\.51\.100\./,                            // TEST-NET-2
  /^203\.0\.113\./,                             // TEST-NET-3
  /^22[4-9]\./,                                 // multicast
  /^2[3-5]\d\./,                                // reserved
];

const BLOCKED_V6_PREFIXES = [
  '::',        // unspecified
  '::1',       // loopback
  'fe80:',     // link-local
  'fc',        // unique local (fc00::/7)
  'fd',
  'ff',        // multicast
];

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata',
]);

// ---------------------------------------------------------------------------
// Typed error
// ---------------------------------------------------------------------------

export type ScanErrorCode =
  | 'INVALID_URL'
  | 'BLOCKED_HOST'
  | 'TOO_MANY_REDIRECTS'
  | 'UPSTREAM_ERROR'
  | 'TIMEOUT'
  | 'BODY_TOO_LARGE';

export class ScanError extends Error {
  constructor(
    public readonly code: ScanErrorCode,
    message: string,
    public readonly status: number = 400,
  ) {
    super(message);
    this.name = 'ScanError';
  }
}

// ---------------------------------------------------------------------------
// Guard (no fetch)
// ---------------------------------------------------------------------------

export type ScanGuardResult =
  | { ok: true; url: URL; resolvedAddresses: string[] }
  | { ok: false; reason: string; code: ScanErrorCode };

function isBlockedV4(addr: string): boolean {
  return BLOCKED_V4.some((re) => re.test(addr));
}

function isBlockedV6(addr: string): boolean {
  const lower = addr.toLowerCase();
  return BLOCKED_V6_PREFIXES.some((p) => lower === p || lower.startsWith(p));
}

export async function isDomainAllowedForScan(
  raw: string,
): Promise<ScanGuardResult> {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return { ok: false, reason: 'Invalid URL.', code: 'INVALID_URL' };
  }

  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    return {
      ok: false,
      reason: 'Only http(s) URLs are supported.',
      code: 'INVALID_URL',
    };
  }

  const host = u.hostname.toLowerCase();
  if (BLOCKED_HOSTNAMES.has(host)) {
    return { ok: false, reason: 'That host is not allowed.', code: 'BLOCKED_HOST' };
  }

  // Direct IP address in the URL
  const ipVersion = isIP(host);
  if (ipVersion === 4 && isBlockedV4(host)) {
    return { ok: false, reason: 'Private addresses are not allowed.', code: 'BLOCKED_HOST' };
  }
  if (ipVersion === 6 && isBlockedV6(host)) {
    return { ok: false, reason: 'Private addresses are not allowed.', code: 'BLOCKED_HOST' };
  }

  // Resolve hostname and re-check every returned address.
  // This catches DNS records that point at private ranges.
  let addresses: string[];
  try {
    const records = await lookup(host, { all: true, verbatim: true });
    addresses = records.map((r) => r.address);
  } catch {
    return {
      ok: false,
      reason: 'Could not resolve hostname.',
      code: 'BLOCKED_HOST',
    };
  }

  if (addresses.length === 0) {
    return { ok: false, reason: 'Hostname did not resolve.', code: 'BLOCKED_HOST' };
  }

  for (const addr of addresses) {
    const v = isIP(addr);
    if (v === 4 && isBlockedV4(addr)) {
      return {
        ok: false,
        reason: 'That host resolves to a private address.',
        code: 'BLOCKED_HOST',
      };
    }
    if (v === 6 && isBlockedV6(addr)) {
      return {
        ok: false,
        reason: 'That host resolves to a private address.',
        code: 'BLOCKED_HOST',
      };
    }
  }

  return { ok: true, url: u, resolvedAddresses: addresses };
}

// ---------------------------------------------------------------------------
// safeFetch — validated, redirect-safe, body-capped
// ---------------------------------------------------------------------------

export interface SafeFetchOptions {
  maxRedirects?: number;
  maxBodyBytes?: number;
  timeoutMs?: number;
  headers?: Record<string, string>;
  /** Override method for HEAD-style probes. Defaults to GET. */
  method?: 'GET' | 'HEAD';
  /** Set false to skip reading the body (used for HEAD probes). */
  readBody?: boolean;
}

export interface SafeFetchResult {
  url: string;              // final URL after redirects
  status: number;
  headers: Headers;
  body: string;             // '' if readBody === false
  redirects: number;
}

async function assertSafe(url: string): Promise<URL> {
  const guard = await isDomainAllowedForScan(url);
  if (!guard.ok) {
    throw new ScanError(guard.code, guard.reason, 400);
  }
  return guard.url;
}

export async function safeFetch(
  rawUrl: string,
  opts: SafeFetchOptions = {},
): Promise<SafeFetchResult> {
  const maxRedirects = opts.maxRedirects ?? env.SCAN_MAX_REDIRECTS;
  const maxBodyBytes = opts.maxBodyBytes ?? env.SCAN_MAX_BODY_BYTES;
  const timeoutMs = opts.timeoutMs ?? env.SCAN_FETCH_TIMEOUT_MS;
  const method = opts.method ?? 'GET';
  const readBody = opts.readBody ?? method !== 'HEAD';

  let currentUrl = (await assertSafe(rawUrl)).toString();
  let redirects = 0;

  while (true) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);

    let res: Response;
    try {
      res = await fetch(currentUrl, {
        method,
        redirect: 'manual',
        signal: ctrl.signal,
        cache: 'no-store',
        headers: {
          'User-Agent': env.SCAN_USER_AGENT,
          Accept: 'text/html,application/xhtml+xml',
          ...opts.headers,
        },
      });
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new ScanError('TIMEOUT', 'The scan timed out.', 504);
      }
      throw new ScanError(
        'UPSTREAM_ERROR',
        err instanceof Error ? err.message : 'Could not reach that site.',
        502,
      );
    }

    // Redirect? Re-validate the target before following.
    if (res.status >= 300 && res.status < 400) {
      clearTimeout(timer);
      const location = res.headers.get('location');
      if (!location) {
        throw new ScanError(
          'UPSTREAM_ERROR',
          'Upstream returned a redirect without a Location header.',
          502,
        );
      }
      if (redirects >= maxRedirects) {
        throw new ScanError(
          'TOO_MANY_REDIRECTS',
          `Too many redirects (max ${maxRedirects}).`,
          502,
        );
      }
      const next = new URL(location, currentUrl).toString();
      // Critical: re-validate the redirect target.
      currentUrl = (await assertSafe(next)).toString();
      redirects += 1;
      continue;
    }

    // Non-2xx, non-3xx
    if (!res.ok) {
      clearTimeout(timer);
      throw new ScanError(
        'UPSTREAM_ERROR',
        `Upstream returned ${res.status}.`,
        502,
      );
    }

    // Optional: bail early on declared size
    const declared = Number(res.headers.get('content-length') ?? '0');
    if (declared && declared > maxBodyBytes) {
      clearTimeout(timer);
      throw new ScanError(
        'BODY_TOO_LARGE',
        `Upstream content-length exceeds ${maxBodyBytes} bytes.`,
        502,
      );
    }

    let body = '';
    if (readBody) {
      try {
        body = await readBodyCapped(res, maxBodyBytes);
      } catch (err) {
        clearTimeout(timer);
        if (err instanceof ScanError) throw err;
        throw new ScanError(
          'UPSTREAM_ERROR',
          err instanceof Error ? err.message : 'Could not read response body.',
          502,
        );
      }
    }
    clearTimeout(timer);

    return {
      url: currentUrl,
      status: res.status,
      headers: res.headers,
      body,
      redirects,
    };
  }
}

/** Read the response body in chunks, aborting past `maxBytes`. */
async function readBodyCapped(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) return '';
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        throw new ScanError(
          'BODY_TOO_LARGE',
          `Upstream body exceeds ${maxBytes} bytes.`,
          502,
        );
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const combined = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    combined.set(c, offset);
    offset += c.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(combined);
}