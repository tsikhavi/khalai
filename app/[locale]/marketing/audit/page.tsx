// app/[locale]/marketing/audit/page.tsx
import Link from 'next/link';
import type {Metadata} from 'next';
import {getTranslations, getLocale} from 'next-intl/server';
import {AUDIT_MODULES, EFFORT_IMPACT} from '@/lib/audit-modules';
import {ModuleCard} from '@/components/marketing/module-card';
import {FindingSample} from '@/components/marketing/finding-sample';
import {ReviewerCard} from '@/components/marketing/reviewer-card';
import {SlaStrip} from '@/components/marketing/sla-strip';
import {MethodologyBlock} from '@/components/marketing/methodology-block';
import {SeverityBadge} from '@/components/SeverityBadge';
import {env} from '@/lib/env';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Marketing.audit.meta');
  const locale = await getLocale();
  const path = `/${locale}/marketing/audit`;
  return {
    title: t('title'),
    description: t('description'),
    alternates: {canonical: path},
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `${env.NEXT_PUBLIC_SITE_URL}${path}`,
      type: 'website',
    },
  };
}

// The reviewer card is only rendered once a named reviewer exists.
// Keep this in one place so the page can't accidentally promise a human
// when there isn't one (see §4 of the positioning document).
const REVIEWER = {
  name: 'Sam Okoro',
  role: 'Lead Reviewer',
  yearsExperience: 9,
  stackFocus: ['Next.js', 'React', 'Node', 'Postgres'],
  linkedinUrl: 'https://www.linkedin.com/in/example',
};

export default async function AuditOverviewPage() {
  const t = await getTranslations('Marketing.audit');
  const locale = await getLocale();

  const homepageFinding = AUDIT_MODULES[0].sampleFinding;
  const homepageMethodology = AUDIT_MODULES[0].methodology;

  return (
    <main
      id="main"
      className="mx-auto max-w-6xl px-6 py-20 md:px-16">
      {/* ── Hero — the §10 positioning ─────────────────────────── */}
      <header className="max-w-3xl">
        <p className="text-xs uppercase tracking-[0.3em] text-laurel-700 dark:text-laurel-300">
          {t('kicker')}
        </p>
        <h1 className="mt-4 font-serif text-5xl leading-[1.05] md:text-7xl">
          {t('title')}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-foreground/70">
          {t('body')}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href={`/${locale}/contact?intent=audit`}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-laurel-700 px-5 text-sm font-medium text-white hover:bg-laurel-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:bg-laurel-500 dark:text-black dark:hover:bg-laurel-400">
            {t('ctaPrimary')}
          </Link>
          <a
            href="#sample-finding"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-foreground/20 px-5 text-sm font-medium hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            {t('ctaSample')}
          </a>
        </div>
      </header>

      {/* ── What Lighthouse misses ────────────────────────────── */}
      <section
        aria-labelledby="misses-title"
        className="mt-24">
        <h2
          id="misses-title"
          className="font-serif text-3xl md:text-4xl">
          {t('misses.title')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-foreground/60">
          {t('misses.subtitle')}
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              heading: t('misses.lighthouse.heading'),
              body: t('misses.lighthouse.body'),
            },
            {heading: t('misses.audit.heading'), body: t('misses.audit.body')},
            {heading: t('misses.why.heading'), body: t('misses.why.body')},
          ].map((col) => (
            <div
              key={col.heading}
              className="rounded-xl border border-foreground/10 p-6">
              <p className="text-[10px] uppercase tracking-[0.15em] text-foreground/50">
                {col.heading}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                {col.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Modules — the §2 menu ─────────────────────────────── */}
      <section
        aria-labelledby="modules-title"
        className="mt-24">
        <h2
          id="modules-title"
          className="font-serif text-3xl md:text-4xl">
          {t('modules.title')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-foreground/60">
          {t('modules.subtitle')}
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {AUDIT_MODULES.map((module) => (
            <ModuleCard
              key={module.slug}
              module={module}
              locale={locale}
            />
          ))}
        </div>
      </section>

      {/* ── Sample finding — the product proof ────────────────── */}
      <section
        id="sample-finding"
        aria-labelledby="sample-title"
        className="mt-24 scroll-mt-24">
        <h2
          id="sample-title"
          className="font-serif text-3xl md:text-4xl">
          {t('sample.title')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-foreground/60">
          {t('sample.subtitle')}
        </p>
        <div className="mt-8">
          <FindingSample finding={homepageFinding} />
        </div>
      </section>

      {/* ── Effort × Impact table — the §3 pricing logic ──────── */}
      <section
        aria-labelledby="effort-title"
        className="mt-24">
        <h2
          id="effort-title"
          className="font-serif text-3xl md:text-4xl">
          {t('effort.title')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-foreground/60">
          {t('effort.subtitle')}
        </p>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <caption className="sr-only">{t('effort.title')}</caption>
            <thead>
              <tr className="border-b border-foreground/10 text-left">
                <th
                  scope="col"
                  className="py-3 pr-4 font-medium text-foreground/60">
                  {t('effort.col.finding')}
                </th>
                <th
                  scope="col"
                  className="py-3 pr-4 font-medium text-foreground/60">
                  {t('effort.col.impact')}
                </th>
                <th
                  scope="col"
                  className="py-3 pr-4 font-medium text-foreground/60">
                  {t('effort.col.effort')}
                </th>
                <th
                  scope="col"
                  className="py-3 pr-4 font-medium text-foreground/60">
                  {t('effort.col.cost')}
                </th>
              </tr>
            </thead>
            <tbody>
              {EFFORT_IMPACT.map((row) => (
                <tr
                  key={row.finding}
                  className="border-b border-foreground/5 last:border-0">
                  <th
                    scope="row"
                    className="py-3 pr-4 text-left font-medium">
                    {row.finding}
                  </th>
                  <td className="py-3 pr-4">
                    <SeverityBadge severity={row.impact} />
                  </td>
                  <td className="py-3 pr-4 capitalize text-foreground/70">
                    {row.effort}
                  </td>
                  <td className="py-3 pr-4 text-xs text-foreground/70">
                    {row.costOfProblem}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Reviewer + SLA — the §4 moat ──────────────────────── */}
      <section
        aria-labelledby="reviewer-title"
        className="mt-24 grid gap-6 md:grid-cols-2">
        <div>
          <h2
            id="reviewer-title"
            className="font-serif text-3xl md:text-4xl">
            {t('reviewer.title')}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            {t('reviewer.subtitle')}
          </p>
          <div className="mt-6">
            <ReviewerCard
              name={REVIEWER.name}
              role={REVIEWER.role}
              yearsExperience={REVIEWER.yearsExperience}
              stackFocus={REVIEWER.stackFocus}
              linkedinUrl={REVIEWER.linkedinUrl}
            />
          </div>
        </div>
        <div>
          <SlaStrip
            standardDays={3}
            priorityDays={1}
            reviewerName={REVIEWER.name}
          />
        </div>
      </section>

      {/* ── Methodology — the §7 liability shield ────────────── */}
      <section className="mt-24">
        <MethodologyBlock
          tested={homepageMethodology.tested}
          notTested={homepageMethodology.notTested}
        />
      </section>

      {/* ── Final CTA ────────────────────────────────────────── */}
      <section className="mt-24 rounded-2xl border border-laurel-500/30 bg-laurel-500/5 p-10 text-center">
        <h2 className="font-serif text-3xl md:text-4xl">{t('cta.title')}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-foreground/70">
          {t('cta.body')}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/${locale}/contact?intent=audit`}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-laurel-700 px-5 text-sm font-medium text-white hover:bg-laurel-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500 focus-visible:ring-offset-2 dark:bg-laurel-500 dark:text-black dark:hover:bg-laurel-400">
            {t('cta.primary')}
          </Link>
          <a
            href={`https://wa.me/${env.NEXT_PUBLIC_WHATSAPP_E164}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-foreground/20 px-5 text-sm font-medium hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500 focus-visible:ring-offset-2">
            {t('cta.whatsapp')}
          </a>
        </div>
      </section>
    </main>
  );
}
