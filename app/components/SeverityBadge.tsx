// components/SeverityBadge.tsx
import type { Severity } from '@/types/audit';

const STYLES: Record<Severity, string> = {
  critical: 'bg-red-500/15 text-red-300 ring-red-500/30',
  serious: 'bg-orange-500/15 text-orange-300 ring-orange-500/30',
  moderate: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
  minor: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  info: 'bg-slate-500/15 text-slate-300 ring-slate-500/30',
};

const LABELS: Record<Severity, string> = {
  critical: 'Critical',
  serious: 'Serious',
  moderate: 'Moderate',
  minor: 'Minor',
  info: 'Info',
};

export function SeverityBadge({
  severity,
  label,
}: {
  severity: Severity;
  label?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${STYLES[severity]}`}>
      {label ?? LABELS[severity]}
    </span>
  );
}