// lib/env.ts
import {z} from 'zod';

const Schema = z.object({
  /** Public site URL, used for canonical + OG tags */
  NEXT_PUBLIC_SITE_URL: z.string().url().default('https://example.com'),

  /** WhatsApp number in E.164 digits, no + */
  NEXT_PUBLIC_WHATSAPP_E164: z
    .string()
    .regex(/^\d{8,15}$/, 'WhatsApp number must be digits only, no +')
    .default('254700000000'),

  /** How many scans per IP per hour, per route */
  SCAN_RATE_LIMIT_PER_HOUR: z.coerce.number().int().positive().default(20),

  /** Max response body size we will read from a scanned URL (bytes) */
  SCAN_MAX_BODY_BYTES: z.coerce
    .number()
    .int()
    .positive()
    .default(5 * 1024 * 1024), // 5 MB

  /** Max redirect hops when following a scanned URL */
  SCAN_MAX_REDIRECTS: z.coerce.number().int().min(0).max(10).default(3),

  /** Upstream fetch timeout (ms) */
  SCAN_FETCH_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),

  /** User-Agent string sent to scanned URLs */
  SCAN_USER_AGENT: z
    .string()
    .default('KhalaiAuditBot/1.0 (+https://khalai.studio/bot)'),
});

export const env = Schema.parse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_WHATSAPP_E164: process.env.NEXT_PUBLIC_WHATSAPP_E164,
  SCAN_RATE_LIMIT_PER_HOUR: process.env.SCAN_RATE_LIMIT_PER_HOUR,
  SCAN_MAX_BODY_BYTES: process.env.SCAN_MAX_BODY_BYTES,
  SCAN_MAX_REDIRECTS: process.env.SCAN_MAX_REDIRECTS,
  SCAN_FETCH_TIMEOUT_MS: process.env.SCAN_FETCH_TIMEOUT_MS,
  SCAN_USER_AGENT: process.env.SCAN_USER_AGENT,
});
