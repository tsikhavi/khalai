// components/marketing/ReviewerCard.tsx
export function ReviewerCard({
  name,
  role,
  yearsExperience,
  stackFocus,
  photoUrl,
  linkedinUrl,
}: {
  name: string;
  role: string;
  yearsExperience: number;
  stackFocus: string[];
  photoUrl?: string;
  linkedinUrl?: string;
}) {
  const firstName = name.split(' ')[0];
  return (
    <div className="rounded-xl border border-foreground/10 p-6">
      <div className="flex items-center gap-4">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt={name}
            width={64}
            height={64}
            loading="lazy"
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-laurel-500/15 text-lg font-semibold text-laurel-700 dark:text-laurel-300">
            {name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </span>
        )}
        <div>
          <p className="text-sm font-semibold">{name}</p>
          <p className="text-xs text-foreground/60">{role}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-foreground/80">
        {yearsExperience}+ years reviewing production apps. Focused on{' '}
        {stackFocus.join(', ')}.
      </p>
      <p className="mt-3 text-xs text-foreground/60">
        Every audit in the priority tier is reviewed by {firstName} before
        delivery.
      </p>
      {linkedinUrl && (
        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-xs font-medium text-laurel-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-laurel-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:text-laurel-300">
          LinkedIn →
        </a>
      )}
    </div>
  );
}
