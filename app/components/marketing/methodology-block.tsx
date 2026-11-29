// components/marketing/MethodologyBlock.tsx
export function MethodologyBlock({
  tested,
  notTested,
}: {
  tested: string[];
  notTested: string[];
}) {
  return (
    <section
      aria-labelledby="methodology-title"
      className="rounded-xl border border-foreground/10 p-6">
      <h2
        id="methodology-title"
        className="font-serif text-xl md:text-2xl">
        What we test — and what we don&apos;t
      </h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-[10px] uppercase tracking-[0.15em] text-laurel-700 dark:text-laurel-300">
            In scope
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-foreground/80">
            {tested.map((t, i) => (
              <li
                key={i}
                className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-0.5 text-laurel-600 dark:text-laurel-400">
                  ✓
                </span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.15em] text-foreground/50">
            Out of scope
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-foreground/60">
            {notTested.map((t, i) => (
              <li
                key={i}
                className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-0.5">
                  —
                </span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-4 border-t border-foreground/10 pt-3 text-xs text-foreground/50">
        Active exploitation (SQLi, XSS, auth bypass) is not included in any
        tier. Those require a separate signed authorization and a manual
        engagement.
      </p>
    </section>
  );
}
