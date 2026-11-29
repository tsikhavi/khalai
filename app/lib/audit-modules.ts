// lib/audit-modules.ts

export type ModuleTier = 'core' | 'full' | 'continuous' | 'agency';

export type SampleFinding = {
  id: string;
  severity: 'critical' | 'serious' | 'moderate' | 'minor';
  title: string;
  whatWeFound: string;
  evidence: {
    screenshotUrl?: string;
    consoleOutput?: string;
    codeSnippet?: string;
    domPath?: string;
  };
  whyItMatters: string;
  impactRange: string; // "≈ $50k–$500k if exploited"
  fix: {
    summary: string;
    codeExample?: string;
    docsUrl?: string;
  };
  reviewNote: string; // "Confirmed by [reviewer] on [date]"
};

export type AuditModule = {
  slug: string;
  tier: ModuleTier;
  name: string;
  tagline: string;
  price: string; // display string, e.g. "$499"
  priceNote?: string; // "one-time" / "per month"
  scope: string[]; // "What's included" — verbatim from §2/§6
  unlocks: string[]; // "Typical findings" — the scare list
  sampleFinding: SampleFinding;
  /** Shown on the module page as "What we test / what we don't" (§7) */
  methodology: {
    tested: string[];
    notTested: string[];
  };
  /** Optional teaser line for the homepage module card */
  teaser: string;
};

// ---------------------------------------------------------------------------
// Modules — derived from the positioning document, §2 and §6
// ---------------------------------------------------------------------------

export const AUDIT_MODULES: AuditModule[] = [
  {
    slug: 'core',
    tier: 'core',
    name: 'Deep Audit — Core',
    tagline:
      'JavaScript, security, and accessibility — the three places modern apps leak money.',
    price: '$499',
    priceNote: 'one-time',
    scope: [
      'JavaScript deep dive — bundle analysis, library/CVE fingerprint, secret scan',
      'Security posture — headers, CSP evaluation, cookie flags, exposed files',
      'Accessibility runtime — axe-core + keyboard path + screen-reader tree',
      'One reviewer pass — false positives removed, findings prioritized',
      'Evidence for every finding — screenshot, console, code snippet, DOM path',
    ],
    unlocks: [
      'Exposed API key or secret in a client bundle',
      'CSP missing or using unsafe-inline — XSS is viable',
      'Auth token stored in localStorage',
      'Hydration errors causing CLS on the hero',
      'Keyboard traps in modals and SPAs',
    ],
    teaser:
      'We find exposed secrets and CSP gaps that Lighthouse does not report.',
    sampleFinding: {
      id: 'core-sample-1',
      severity: 'critical',
      title: 'Exposed Firebase service key in main bundle',
      whatWeFound:
        'The production JavaScript bundle shipped to every visitor contains a Firebase service account key. The key was readable from the browser network tab with no authentication.',
      evidence: {
        consoleOutput:
          "> grep -o 'AIza[0-9A-Za-z_-]\\{35\\}' _next/static/chunks/main-*.js\nAIzaSyD... (truncated)  // Firebase API key",
        codeSnippet:
          "// _next/static/chunks/main-a1b2c3.js\n{apiKey:'AIzaSyD...',authDomain:'acme.firebaseapp.com',...}",
        domPath: 'script[src*="_next/static/chunks/main"]',
      },
      whyItMatters:
        'A Firebase key with the wrong rules allows anonymous read/write. In the worst case this is a full data breach of your Firebase project.',
      impactRange: '≈ $50k–$500k if exploited (breach, remediation, legal)',
      fix: {
        summary:
          'Rotate the key in Firebase console, restrict it to your production domain, and enforce security rules. Do not ship service keys to the client — use Firebase callable functions or your own backend.',
        docsUrl: 'https://firebase.google.com/docs/projects/api-keys',
      },
      reviewNote:
        'Confirmed by reviewer on 2025-11-12 · false-positive check passed',
    },
    methodology: {
      tested: [
        'Downloaded JavaScript bundles and source maps',
        'Security headers and CSP directives',
        'Cookie attributes on the production domain',
        'Auth-token storage location',
        'Runtime accessibility (axe-core, keyboard, screen-reader tree)',
      ],
      notTested: [
        'Active exploitation (SQLi, XSS payloads, auth bypass)',
        'Server-side code or backend services',
        'Penetration testing of APIs beyond passive inspection',
        'Compliance certification (SOC 2, ISO 27001)',
      ],
    },
  },
  {
    slug: 'full',
    tier: 'full',
    name: 'Deep Audit — Full',
    tagline:
      'Everything in Core, plus the flows and UX that turn visitors into customers.',
    price: '$1,499',
    priceNote: 'one-time',
    scope: [
      'Everything in Core',
      'Functionality & flows — login, checkout, forms, error states',
      'UX heuristics — loading states, empty states, friction scoring',
      'Benchmark vs. your vertical (p50 / p90 on key metrics)',
      'Extended reviewer pass — executive summary written by the reviewer',
    ],
    unlocks: [
      'Checkout flow drops 40% of users on mobile',
      'Login form loses users on password rules',
      'Empty cart page dead-ends the buyer',
      'Loading states missing on slow networks',
      'Primary flows fail on keyboard-only navigation',
    ],
    teaser:
      'We simulate the flows that matter — login, checkout, forms — and tell you where users drop.',
    sampleFinding: {
      id: 'full-sample-1',
      severity: 'serious',
      title: 'Checkout flow fails on mobile at the payment step',
      whatWeFound:
        'The payment step loads a third-party iframe that requires a 768px minimum width. On a 390px viewport the button is off-screen and the form cannot be submitted.',
      evidence: {
        screenshotUrl: '/marketing/sample-checkout-mobile.png',
        consoleOutput:
          'Error: [Stripe] The payment element requires a minimum width of 768px.',
        codeSnippet:
          '/* payment-element.css */\n.payment-element { min-width: 768px; }',
        domPath: 'iframe[name="__privateStripeFrame"]',
      },
      whyItMatters:
        'On mobile, the buyer cannot complete checkout. Depending on traffic mix, this is a direct revenue loss per session.',
      impactRange:
        '≈ $1,000–$5,000 per month in lost revenue per 100 mobile sessions',
      fix: {
        summary:
          "Remove the min-width constraint, use Stripe's responsive layout option, and add an E2E test at 390px viewport to prevent regression.",
        codeExample:
          "// stripe payment element mount\nconst elements = stripe.elements({ clientSecret });\nconst paymentElement = elements.create('payment', {\n  layout: { type: 'tabs' }, // responsive\n});",
        docsUrl: 'https://stripe.com/docs/payments/payment-element',
      },
      reviewNote:
        'Reproduced on iPhone 13 · confirmed by reviewer on 2025-11-12',
    },
    methodology: {
      tested: [
        'Everything in Core',
        'Login, checkout, newsletter signup, and 2 custom flows per vertical',
        'Keyboard-only paths through each flow',
        'Loading state on throttled 3G',
        'Empty state (new account, empty cart)',
      ],
      notTested: [
        'Active exploitation',
        'Load testing or stress testing',
        'Server-side performance under concurrent load',
        'Compliance certification',
      ],
    },
  },
  {
    slug: 'continuous',
    tier: 'continuous',
    name: 'Continuous',
    tagline:
      'Weekly re-audit of Core + regression alerts. The findings you fix stay fixed.',
    price: '$149–$299',
    priceNote: 'per month',
    scope: [
      'Weekly automated re-audit of Core modules',
      'Regression detection — we alert you when a fixed finding returns',
      'Per-finding fingerprint tracking across runs',
      'Time-to-fix metrics per finding class',
      'Quarterly human reviewer pass included',
    ],
    unlocks: [
      'A dependency bump reintroduces a CVE',
      'A refactor brings back the hydration error',
      'A new third-party script regresses LCP',
      'A config change removes HSTS',
      'A design update breaks contrast on the primary button',
    ],
    teaser:
      'The single most compelling reason to subscribe — regressions, caught within a week.',
    sampleFinding: {
      id: 'continuous-sample-1',
      severity: 'moderate',
      title: 'Regression: missing HSTS header reintroduced on 2025-11-08',
      whatWeFound:
        'HSTS was fixed on 2025-08-14 and verified fixed in three consecutive weekly audits. On 2025-11-08 the header disappeared — likely during a CDN config change.',
      evidence: {
        consoleOutput:
          'Date: 2025-11-08\nStrict-Transport-Security: <missing>\nPrevious check: 2025-11-01 OK',
        codeSnippet:
          '// fingerprints\nfixed-2025-08-14  →  verified 3 runs\nregressed-2025-11-08  →  re-opened',
      },
      whyItMatters:
        'A silent config change can silently undo a fix. Without regression tracking, you only find out when a pen-test does.',
      impactRange:
        'Low direct cost — but each regression cycle costs ~2 engineer-hours to re-fix',
      fix: {
        summary:
          'Restore the HSTS header at the CDN edge, and add it to your deploy checklist. Consider enforcing it via IaC so a UI change cannot remove it.',
        docsUrl:
          'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security',
      },
      reviewNote:
        'Regression confirmed by automated re-audit · reviewer notified by email within 1 hour',
    },
    methodology: {
      tested: [
        'All Core checks, weekly',
        'Regression tracking on every finding class with a stable fingerprint',
        'Time-to-fix per finding class per customer',
      ],
      notTested: [
        'Active exploitation',
        'New flow simulations (those are added on request in the Full tier)',
        'Server-side code changes',
      ],
    },
  },
  {
    slug: 'agency',
    tier: 'agency',
    name: 'Agency',
    tagline:
      'White-label reports and a multi-client dashboard for agencies and consultancies.',
    price: '$499–$999',
    priceNote: 'per month',
    scope: [
      'Everything in Continuous, per client',
      'White-label PDF (logo, colors, footer per workspace)',
      'Multi-client dashboard with per-client regressions',
      'API access for your own tooling',
      'SSO for your team',
    ],
    unlocks: [
      'You ship a branded deliverable without writing it',
      'Every client sees their own dashboard',
      'You bill a retainer on top of the audit',
      'Your team can review before the client sees the report',
    ],
    teaser:
      'Ship a branded deliverable without writing it — the report is already yours.',
    sampleFinding: {
      id: 'agency-sample-1',
      severity: 'serious',
      title: 'White-label report: client-facing summary of 47 findings',
      whatWeFound:
        'A redacted, branded 24-page PDF that your team can attach to a retainer invoice. Reviewer-written executive summary on page 1, findings ranked by impact ÷ effort.',
      evidence: {
        screenshotUrl: '/marketing/sample-white-label-cover.png',
        codeSnippet:
          'GET /api/agency/reports/:clientId?format=pdf\nAuthorization: Bearer <workspace-token>',
      },
      whyItMatters:
        'Your client pays for a deliverable, not a tool. The PDF is the deliverable.',
      impactRange: 'Unlocks $2k–$5k/month retainers that justify the audit fee',
      fix: {
        summary:
          'Enable white-label in workspace settings, upload logo, choose accent color, and every future report will carry your brand.',
        docsUrl: 'https://example.com/docs/agency/white-label',
      },
      reviewNote:
        'Generated per workspace · reviewable before sending to client',
    },
    methodology: {
      tested: [
        'All Continuous checks, per client workspace',
        'White-label rendering across all sections of the PDF',
        'API auth and per-client isolation',
      ],
      notTested: [
        'Active exploitation',
        'Custom engagements beyond the module scope',
        'Compliance certification',
      ],
    },
  },
];

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

const BY_SLUG = new Map(AUDIT_MODULES.map((m) => [m.slug, m]));

export function getAuditModule(slug: string): AuditModule | null {
  return BY_SLUG.get(slug) ?? null;
}

export function auditModuleSlugs(): string[] {
  return AUDIT_MODULES.map((m) => m.slug);
}

/** Impact × likelihood ÷ effort — used on every audit page */
export type EffortImpactRow = {
  finding: string;
  impact: 'critical' | 'serious' | 'moderate' | 'minor';
  effort: 'low' | 'medium' | 'high';
  costOfProblem: string;
};

export const EFFORT_IMPACT: EffortImpactRow[] = [
  {
    finding: 'Secret key exposed in client bundle',
    impact: 'critical',
    effort: 'low',
    costOfProblem: '$50k–$500k if exploited',
  },
  {
    finding: 'CSP missing → XSS viable',
    impact: 'critical',
    effort: 'medium',
    costOfProblem: '$2,000–$10,000',
  },
  {
    finding: 'Checkout flow drops 40% of mobile users',
    impact: 'serious',
    effort: 'medium',
    costOfProblem: 'Revenue × conversion loss',
  },
  {
    finding: 'Hydration errors causing CLS on hero',
    impact: 'moderate',
    effort: 'low',
    costOfProblem: '$300–$800 in SEO + conversion',
  },
  {
    finding: 'Missing HSTS (regression)',
    impact: 'minor',
    effort: 'low',
    costOfProblem: '~2 engineer-hours per regression cycle',
  },
];
