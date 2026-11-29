// app/api/marketing/seo-scan/route.ts
import {NextRequest, NextResponse} from 'next/server';
import {z} from 'zod';
import {rateLimit} from '@/lib/rate-limit';
import {env} from '@/lib/env';
import {ScanError, isDomainAllowedForScan, safeFetch} from '@/lib/scan-guard';

type Check = {
  item: string;
  status: 'missing' | 'weak' | 'present';
  note: string;
};

const Body = z.object({
  url: z
    .string()
    .trim()
    .transform((v) => (/^https?:\/\//i.test(v) ? v : `https://${v}`))
    .pipe(z.string().url()),
});

function jsonError(
  code: string,
  message: string,
  status: number,
  extra?: Record<string, string>
) {
  return NextResponse.json({error: message, code}, {status, headers: extra});
}

export async function POST(req: NextRequest) {
  // ── Rate limit ──────────────────────────────────────────────
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const limited = await rateLimit(
    `seo-scan:${ip}`,
    env.SCAN_RATE_LIMIT_PER_HOUR
  );
  if (!limited.ok) {
    return jsonError(
      'RATE_LIMITED',
      'Too many scans. Please try again later.',
      429,
      {'Retry-After': String(limited.retryAfter)}
    );
  }

  // ── Body validation ─────────────────────────────────────────
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return jsonError('INVALID_URL', 'Invalid URL.', 400);
  }

  // ── Pre-check (fast fail before redirects) ──────────────────
  const guard = await isDomainAllowedForScan(parsed.data.url);
  if (!guard.ok) {
    return jsonError(guard.code, guard.reason, 400);
  }

  // ── Fetch with redirect re-validation + body cap ────────────
  let result: Awaited<ReturnType<typeof safeFetch>>;
  try {
    result = await safeFetch(parsed.data.url);
  } catch (err) {
    if (err instanceof ScanError) {
      return jsonError(err.code, err.message, err.status);
    }
    return jsonError('UPSTREAM_ERROR', 'Could not fetch URL.', 502);
  }

  const html = result.body;
  const finalUrl = result.url;

  // ── Checks ──────────────────────────────────────────────────
  const checks: Check[] = [];

  /* ── Title ───────────────────────────────────── */
  const title =
    html
      .match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
      ?.replace(/<[^>]+>/g, '')
      .trim() ?? '';
  checks.push({
    item: 'Page title',
    status: !title
      ? 'missing'
      : title.length < 20 || title.length > 65
        ? 'weak'
        : 'present',
    note: !title
      ? 'No <title> found. Google has nothing to show.'
      : `"${title.slice(0, 60)}${title.length > 60 ? '…' : ''}" (${title.length} chars). Ideal: 50–60.`,
  });

  /* ── Meta description (order-independent) ────── */
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
  const metaDesc =
    metas
      .map((tag) => {
        const name = tag
          .match(/\bname\s*=\s*["']([^"']+)["']/i)?.[1]
          ?.toLowerCase();
        const content =
          tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i)?.[1] ?? '';
        return name === 'description' ? content.trim() : '';
      })
      .find((v) => v.length > 0) ?? '';
  checks.push({
    item: 'Meta description',
    status: !metaDesc
      ? 'missing'
      : metaDesc.length < 60 || metaDesc.length > 160
        ? 'weak'
        : 'present',
    note: !metaDesc
      ? 'No meta description. Google writes its own snippet.'
      : `${metaDesc.length} chars. Ideal: 120–160.`,
  });

  /* ── H1 ──────────────────────────────────────── */
  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
    m[1].replace(/<[^>]+>/g, '').trim()
  );
  checks.push({
    item: 'H1 heading',
    status: h1s.length === 0 ? 'missing' : h1s.length > 1 ? 'weak' : 'present',
    note:
      h1s.length === 0
        ? 'No <h1> — search engines cannot see the main heading.'
        : h1s.length > 1
          ? `${h1s.length} <h1> tags. There should be one.`
          : `"${h1s[0]?.slice(0, 50)}"`,
  });

  /* ── Image alt text ──────────────────────────── */
  const imgTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const imgNoAlt = imgTags.filter((t) => !/\balt\s*=/i.test(t));
  checks.push({
    item: 'Image alt text',
    status:
      imgTags.length === 0
        ? 'present'
        : imgNoAlt.length === 0
          ? 'present'
          : imgNoAlt.length / imgTags.length > 0.5
            ? 'missing'
            : 'weak',
    note:
      imgTags.length === 0
        ? 'No images found.'
        : `${imgNoAlt.length}/${imgTags.length} images missing alt text.`,
  });

  /* ── Open Graph (each field checked) ─────────── */
  const hasOgTitle = /property=["']og:title["']/i.test(html);
  const hasOgDesc = /property=["']og:description["']/i.test(html);
  const hasOgImage = /property=["']og:image["']/i.test(html);
  const ogCount = [hasOgTitle, hasOgDesc, hasOgImage].filter(Boolean).length;
  checks.push({
    item: 'Open Graph tags',
    status: ogCount === 3 ? 'present' : ogCount === 0 ? 'missing' : 'weak',
    note:
      ogCount === 3
        ? 'Social previews will render properly.'
        : ogCount === 0
          ? 'Links shared on WhatsApp, LinkedIn, X will look bare.'
          : `Missing ${3 - ogCount} of 3 OG fields (title, description, image).`,
  });

  /* ── Structured data ─────────────────────────── */
  const hasSchema = /application\/ld\+json/i.test(html);
  checks.push({
    item: 'Structured data (schema.org)',
    status: hasSchema ? 'present' : 'missing',
    note: hasSchema
      ? 'Rich results are possible.'
      : 'No schema. Google cannot show ratings, prices, or FAQs in search.',
  });

  /* ── Canonical ──────────────────────────────── */
  const hasCanonical = /<link\b[^>]+rel=["']canonical["']/i.test(html);
  checks.push({
    item: 'Canonical URL',
    status: hasCanonical ? 'present' : 'weak',
    note: hasCanonical
      ? 'Duplicate content signals handled.'
      : 'No canonical. Risk of duplicate-content issues.',
  });

  /* ── Sitemap (HEAD → GET fallback) ───────────── */
  let sitemapOk = false;
  try {
    const base = new URL(finalUrl);
    const sitemapUrl = `${base.origin}/sitemap.xml`;

    // HEAD first
    try {
      const head = await safeFetch(sitemapUrl, {
        method: 'HEAD',
        readBody: false,
        timeoutMs: 5_000,
      });
      sitemapOk = head.status >= 200 && head.status < 300;
    } catch {
      // HEAD blocked — try GET and only look at status
      try {
        const get = await safeFetch(sitemapUrl, {
          method: 'GET',
          readBody: false,
          timeoutMs: 5_000,
        });
        sitemapOk = get.status >= 200 && get.status < 300;
      } catch {
        sitemapOk = false;
      }
    }
  } catch {
    sitemapOk = false;
  }
  checks.push({
    item: 'Sitemap.xml',
    status: sitemapOk ? 'present' : 'missing',
    note: sitemapOk
      ? 'Found — crawlers have a map.'
      : 'No sitemap.xml. Google has to guess what to crawl.',
  });

  /* ── Language tag ────────────────────────────── */
  const lang = html.match(/<html[^>]*\blang=["']([^"']+)["']/i)?.[1];
  checks.push({
    item: 'Language tag',
    status: lang ? 'present' : 'weak',
    note: lang ? `Declared as "${lang}".` : 'No lang attribute on <html>.',
  });

  return NextResponse.json({checks, finalUrl});
}
