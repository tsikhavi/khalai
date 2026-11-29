// app/[locale]/marketing/audit/[module]/page.tsx
import Link from 'next/link';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations, getLocale} from 'next-intl/server';
import {
  auditModuleSlugs,
  getAuditModule,
  EFFORT_IMPACT,
} from '@/lib/audit-modules';
import {FindingSample} from '@/components/marketing/finding-sample';
import {MethodologyBlock} from '@/components/marketing/methodology-block';
import {SlaStrip} from '@/components/marketing/sla-strip';
import {ReviewerCard} from '@/components/marketing/reviewer-card';
import {SeverityBadge} from '@/components/SeverityBadge';
import {env} from '@/lib/env';

export const dynamicParams = false;

export async function generateStaticParams() {
  return auditModuleSlugs().map((module) => ({module}));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{module: string}>;
}): Promise<Metadata> {
  const {module} = await params;
  const mod = getAuditModule(module);
  const locale = await getLocale();
  if (!mod) return {};
  const path = `/${locale}/marketing/audit/${mod.slug}`;
  return {
    title: `${mod.name} — ${mod.price}`,
    description: mod.tagline,
    alternates: {canonical: path},
    openGraph: {
      title: `${mod.name} — ${mod.price}`,
      description: mod.tagline,
      url: `${env.NEXT_PUBLIC_SITE_URL}${path}`,
      type: 'website',
    },
  };
}

const REVIEWER = {
  name: 'Sam Okoro',
  role: 'Lead Reviewer',
  yearsExperience: 9,
  stackFocus: ['Next.js', 'React', 'Node', 'Postgres'],
  linkedinUrl: 'https://www.linkedin.com/in/example',
};

export default async function AuditModulePage({
  params,
}: {
  params: Promise<{module: string}>;
}) {
  const {module: slug} = await params;
  const mod = getAuditModule(slug);
  if (!mod) notFound();

  const t = await getTranslations('Marketing.audit.module');
  const locale = await getLocale();

  return (
    <main
      id="main"
      className="mx-auto max-w-5xl px-6 py-20 md:px-16">
      <Link
        href={`/${locale}/marketing/audit`}
        className="inline-flex items-center gap-1 text-sm text-foreground/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
        ← {t('back')}
      </Link>

      <header className="mt-6 max-w-3xl">
        <p className="text-xs uppercase tracking-[0.3em] text-laurel-700 dark:text-laurel-300">
          {mod.tier}
        </p>
        <h1 className="mt-3 font-serif text-5xl leading-[1.05] md:text-6xl">
          {mod.name}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-foreground/70">
          {mod.tagline}
        </p>

        <div className="mt-6 flex flex-wrap items-baseline gap-4">
          <p className="text-3xl font-semibold tabular-nums">{mod.price}</p>
          {mod.priceNote && (
            <p className="text-sm text-foreground/60">{mod.priceNote}</p>
          )}
        </div>
      </header>

      {/* Scope */}
      <section
        aria-labelledby="scope-title"
        className="mt-16">
        <h2
          id="scope-title"
          className="font-serif text-2xl md:text-3xl">
          {t('scopeTitle')}
        </h2>
        <ul className="mt-6 divide-y divide-foreground/10 overflow-hidden rounded-xl border border-foreground/10">
          {mod.scope.map((s, i) => (
            <li
              key={i}
              className="flex items-start gap-3 px-5 py-3 text-sm text-foreground/80">
              <span
                aria-hidden="true"
                className="mt-0.5 text-laurel-600 dark:text-laurel-400">
                ✓
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Unlocks — the scare list */}
      <section
        aria-labelledby="unlocks-title"
        className="mt-16">
        <h2
          id="unlocks-title"
          className="font-serif text-2xl md:text-3xl">
          {t('unlocksTitle')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-foreground/60">
          {t('unlocksBody')}
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {mod.unlocks.map((u, i) => (
            <li
              key={i}
              className="flex items-start gap-2 rounded-lg border border-foreground/10 p-4 text-sm text-foreground/80">
              <span
                aria-hidden="true"
                className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500"
              />
              <span>{u}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Sample finding */}
      <section
        aria-labelledby="sample-title"
        className="mt-16">
        <h2
          id="sample-title"
          className="font-serif text-2xl md:text-3xl">
          {t('sampleTitle')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-foreground/60">
          {t('sampleBody')}
        </p>
        <div className="mt-6">
          <FindingSample finding={mod.sampleFinding} />
        </div>
      </section>

      {/* Effort / impact */}
      <section
        aria-labelledby="effort-title"
        className="mt-16">
        <h2
          id="effort-title"
          className="font-serif text-2xl md:text-3xl">
          {t('effortTitle')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-foreground/60">
          {t('effortBody')}
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <caption className="sr-only">{t('effortTitle')}</caption>
            <thead>
              <tr className="border-b border-foreground/10 text-left">
                <th
                  scope="col"
                  className="py-3 pr-4 font-medium text-foreground/60">
                  {t('effortCol.finding')}
                </th>
                <th
                  scope="col"
                  className="py-3 pr-4 font-medium text-foreground/60">
                  {t('effortCol.impact')}
                </th>
                <th
                  scope="col"
                  className="py-3 pr-4 font-medium text-foreground/60">
                  {t('effortCol.effort')}
                </th>
                <th
                  scope="col"
                  className="py-3 pr-4 font-medium text-foreground/60">
                  {t('effortCol.cost')}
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

      {/* Reviewer + SLA */}
      <section className="mt-16 grid gap-6 md:grid-cols-2">
        <ReviewerCard
          name={REVIEWER.name}
          role={REVIEWER.role}
          yearsExperience={REVIEWER.yearsExperience}
          stackFocus={REVIEWER.stackFocus}
          linkedinUrl={REVIEWER.linkedinUrl}
        />
        <SlaStrip
          standardDays={3}
          priorityDays={1}
          reviewerName={REVIEWER.name}
        />
      </section>

      {/* Methodology */}
      <section className="mt-16">
        <MethodologyBlock
          tested={mod.methodology.tested}
          notTested={mod.methodology.notTested}
        />
      </section>

      {/* CTA */}
      <section className="mt-20 rounded-2xl border border-laurel-500/30 bg-laurel-500/5 p-10 text-center">
        <h2 className="font-serif text-2xl md:text-3xl">{t('ctaTitle')}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-foreground/70">
          {t('ctaBody')}
        </p>
        <Link
          href={`/${locale}/contact?intent=audit&module=${mod.slug}`}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-laurel-700 px-5 text-sm font-medium text-white hover:bg-laurel-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500 focus-visible:ring-offset-2 dark:bg-laurel-500 dark:text-black dark:hover:bg-laurel-400">
          {t('ctaButton')}
        </Link>
      </section>
    </main>
  );
}
