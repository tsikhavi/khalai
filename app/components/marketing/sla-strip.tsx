// components/marketing/SlaStrip.tsx
export function SlaStrip({
  standardDays,
  priorityDays,
  reviewerName,
}: {
  standardDays: number;
  priorityDays: number;
  reviewerName?: string;
}) {
  const plural = (n: number) => (n === 1 ? 'working day' : 'working days');
  const firstName = reviewerName?.split(' ')[0];

  return (
    <section
      aria-labelledby="sla-title"
      className="rounded-2xl border border-laurel-500/30 bg-laurel-500/5 p-6">
      <h2
        id="sla-title"
        className="text-[10px] uppercase tracking-[0.2em] text-laurel-700 dark:text-laurel-300">
        Delivery promise
      </h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-foreground/50">
            Standard
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {standardDays} {plural(standardDays)}
          </p>
          <p className="mt-1 text-xs text-foreground/60">
            Automated scan + reviewer validation.
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-foreground/50">
            Priority
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {priorityDays} {plural(priorityDays)}
          </p>
          <p className="mt-1 text-xs text-foreground/60">
            {firstName
              ? `Reviewed by ${firstName} the same day.`
              : 'Reviewed by our lead reviewer the same day.'}
          </p>
        </div>
      </div>
      <p className="mt-4 border-t border-laurel-500/20 pt-3 text-xs text-foreground/60">
        The delivery window is reviewer throughput, not compute. A human
        validates every finding before you see it.
      </p>
    </section>
  );
}
