// components/marketing/ModuleCard.tsx
import Link from 'next/link';
import type {AuditModule} from '@/lib/audit-modules';

export function ModuleCard({
  module,
  locale,
}: {
  module: AuditModule;
  locale: string;
}) {
  return (
    <Link
      href={`/${locale}/marketing/audit/${module.slug}`}
      className="group flex flex-col rounded-xl border border-foreground/10 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-laurel-500/40 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold">{module.name}</h3>
        <span className="text-[10px] uppercase tracking-wider text-foreground/50">
          {module.tier}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-foreground/60">
        {module.tagline}
      </p>

      <p className="mt-4 text-2xl font-semibold tabular-nums">{module.price}</p>
      {module.priceNote && (
        <p className="text-xs text-foreground/50">{module.priceNote}</p>
      )}

      <div className="mt-4 border-t border-foreground/10 pt-4">
        <p className="text-[10px] uppercase tracking-[0.15em] text-foreground/50">
          What&apos;s included
        </p>
        <ul className="mt-2 space-y-1 text-xs text-foreground/70">
          {module.scope.slice(0, 4).map((s, i) => (
            <li
              key={i}
              className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-0.5 h-1 w-1 shrink-0 rounded-full bg-laurel-500"
              />
              <span>{s}</span>
            </li>
          ))}
          {module.scope.length > 4 && (
            <li className="text-foreground/50">
              +{module.scope.length - 4} more
            </li>
          )}
        </ul>
      </div>

      <div className="mt-4 border-t border-foreground/10 pt-4">
        <p className="text-[10px] uppercase tracking-[0.15em] text-foreground/50">
          Typical findings
        </p>
        <ul className="mt-2 space-y-1 text-xs text-foreground/70">
          {module.unlocks.slice(0, 3).map((u, i) => (
            <li
              key={i}
              className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-0.5 h-1 w-1 shrink-0 rounded-full bg-amber-500"
              />
              <span>{u}</span>
            </li>
          ))}
        </ul>
      </div>

      <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-laurel-700 dark:text-laurel-300">
        See full scope →
      </span>
    </Link>
  );
}
