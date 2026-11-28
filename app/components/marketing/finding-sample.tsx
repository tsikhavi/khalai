// components/marketing/FindingSample.tsx
import { SeverityBadge } from '@/components/SeverityBadge';
import type { SampleFinding } from '@/lib/audit-modules';

export function FindingSample({ finding }: { finding: SampleFinding }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-foreground/10">
      <header className="flex items-start justify-between gap-3 border-b border-foreground/10 px-6 py-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-foreground/50">
            Sample finding — redacted
          </p>
          <h3 className="mt-1 text-lg font-semibold">{finding.title}</h3>
        </div>
        <SeverityBadge severity={finding.severity} />
      </header>

      <div className="grid gap-6 p-6 md:grid-cols-2">
        {/* Evidence */}
        <div className="space-y-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.15em] text-foreground/50">
              What we found
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/80">
              {finding.whatWeFound}
            </p>
          </div>

          {finding.evidence.screenshotUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={finding.evidence.screenshotUrl}
              alt="Screenshot evidence for this finding"
              width={1200}
              height={675}
              loading="lazy"
              decoding="async"
              className="w-full rounded-lg border border-foreground/10"
            />
          )}

          {finding.evidence.consoleOutput && (
            <pre className="overflow-x-auto rounded-lg bg-foreground/5 p-3 text-xs text-foreground/80">
              <code>{finding.evidence.consoleOutput}</code>
            </pre>
          )}

          {finding.evidence.codeSnippet && (
            <pre className="overflow-x-auto rounded-lg bg-foreground/5 p-3 text-xs text-foreground/80">
              <code>{finding.evidence.codeSnippet}</code>
            </pre>
          )}

          {finding.evidence.domPath && (
            <p className="break-all font-mono text-xs text-foreground/60">
              {finding.evidence.domPath}
            </p>
          )}
        </div>

        {/* Impact + fix + review */}
        <div className="space-y-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.15em] text-foreground/50">
              Why it matters
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/80">
              {finding.whyItMatters}
            </p>
          </div>

          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.15em] text-amber-700 dark:text-amber-400">
              Cost of the problem
            </p>
            <p className="mt-1 text-sm font-medium">{finding.impactRange}</p>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.15em] text-foreground/50">
              How to fix it
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/80">
              {finding.fix.summary}
            </p>
            {finding.fix.codeExample && (
              <pre className="mt-2 overflow-x-auto rounded-lg bg-foreground/5 p-3 text-xs">
                <code>{finding.fix.codeExample}</code>
              </pre>
            )}
            {finding.fix.docsUrl && (
              <a
                href={finding.fix.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-xs font-medium text-laurel-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:text-laurel-300">
                Reference →
              </a>
            )}
          </div>

          <p className="border-t border-foreground/10 pt-3 text-xs italic text-foreground/60">
            {finding.reviewNote}
          </p>
        </div>
      </div>
    </article>
  );
}