// components/StatusPill.tsx

export type PillStatus = 'missing' | 'weak' | 'present';

const STYLES: Record<PillStatus, string> = {
  missing: 'bg-secondary/15 text-secondary',
  weak: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  present: 'bg-laurel-500/15 text-laurel-700 dark:text-laurel-300',
};

const DEFAULT_LABELS: Record<PillStatus, string> = {
  missing: 'Missing',
  weak: 'Weak',
  present: 'OK',
};

export function StatusPill({
  status,
  label,
}: {
  status: PillStatus;
  /** Optional localized label. Falls back to Missing / Weak / OK. */
  label?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STYLES[status]}`}>
      {label ?? DEFAULT_LABELS[status]}
    </span>
  );
}
