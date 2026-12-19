'use client';

import {useState, type FormEvent, type ReactNode} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {useTranslations} from 'next-intl';

type Currency = 'KES' | 'USD';

const SUBMIT_ENDPOINT = '/api/outsource/submit';

const ease = [0.22, 1, 0.36, 1] as const;
const muted = 'text-foreground/70';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const onPrimary = 'text-neutral-950';
const input =
  'w-full rounded-lg border border-foreground/20 bg-background px-4 py-3 text-sm text-foreground placeholder:text-foreground/40 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/20';

function Field({
  label,
  children,
  className = '',
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`grid gap-1.5 text-sm ${className}`}>
      {label}
      {children}
    </label>
  );
}

export default function SubmitProject({
  onPay,
}: {
  onPay: (invoiceNumber: string, currency: Currency) => void;
}) {
  const t = useTranslations('Outsource.submit');
  const states = t.raw('states') as string[];
  const engagements = t.raw('engagements') as string[];

  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const [invoice, setInvoice] = useState('');
  const [currency, setCurrency] = useState<Currency>('KES');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!consent) {
      setError(t('errors.consent'));
      return;
    }
    setError(null);
    setStatus('loading');
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch(SUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...body, consent: true}),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.invoiceNumber) {
        throw new Error(data?.error ?? t('errors.submit'));
      }
      setCurrency(body.currency === 'USD' ? 'USD' : 'KES');
      setInvoice(data.invoiceNumber);
      setStatus('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'));
      setStatus('idle');
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(invoice);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable; the number is on screen */
    }
  }

  function reset() {
    setInvoice('');
    setConsent(false);
    setStatus('idle');
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status !== 'done' ? (
        <motion.form
          key="form"
          onSubmit={onSubmit}
          noValidate={false}
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0, y: -8}}
          transition={{duration: 0.25}}
          className="grid gap-4 sm:grid-cols-2">
          <Field label={t('fields.name')}>
            <input className={input} name="name" required autoComplete="name" />
          </Field>
          <Field label={t('fields.email')}>
            <input
              className={input}
              name="email"
              type="email"
              required
              autoComplete="email"
            />
          </Field>
          <Field label={t('fields.organisation')}>
            <input
              className={input}
              name="organisation"
              autoComplete="organization"
            />
          </Field>
          <Field label={t('fields.phone')}>
            <input
              className={input}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
            />
          </Field>

          <Field label={t('fields.title')} className="sm:col-span-2">
            <input className={input} name="title" required maxLength={160} />
          </Field>
          <Field label={t('fields.state')}>
            <select className={input} name="state" required defaultValue="">
              <option value="" disabled>
                {t('fields.chooseOne')}
              </option>
              {states.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label={t('fields.engagement')}>
            <select className={input} name="engagement" required defaultValue="">
              <option value="" disabled>
                {t('fields.chooseOne')}
              </option>
              {engagements.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label={t('fields.description')} className="sm:col-span-2">
            <textarea
              className={`${input} min-h-36 resize-y`}
              name="description"
              required
              maxLength={4000}
              placeholder={t('fields.descriptionPlaceholder')}
            />
          </Field>
          <Field label={t('fields.link')} className="sm:col-span-2">
            <input
              className={input}
              name="link"
              type="url"
              placeholder="https://"
            />
          </Field>
          <Field label={t('fields.budget')}>
            <input
              className={input}
              name="budget"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
            />
          </Field>
          <Field label={t('fields.currency')}>
            <select className={input} name="currency" defaultValue="KES">
              <option value="KES">KES</option>
              <option value="USD">USD</option>
            </select>
          </Field>
          <Field label={t('fields.deadline')}>
            <input className={input} name="deadline" type="date" />
          </Field>

          <input
            type="text"
            name="website_url"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <label className="flex items-start gap-3 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-primary"
            />
            <span className={muted}>{t('consent')}</span>
          </label>

          <AnimatePresence>
            {error && (
              <motion.p
                role="alert"
                initial={{opacity: 0, y: -6}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0}}
                className="rounded-lg bg-red-500/15 px-4 py-3 text-sm text-red-700 sm:col-span-2 dark:text-red-300">
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button
            type="submit"
            disabled={status === 'loading'}
            whileTap={{scale: 0.98}}
            className={`rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-accent disabled:opacity-60 sm:col-span-2 ${onPrimary} ${focus}`}>
            {status === 'loading' ? t('submitting') : t('submit')}
          </motion.button>
        </motion.form>
      ) : (
        <motion.div
          key="done"
          initial={{opacity: 0, y: 16}}
          animate={{opacity: 1, y: 0}}
          exit={{opacity: 0}}
          transition={{duration: 0.4, ease}}
          className="rounded-2xl border border-foreground/10 bg-paper p-6 sm:p-8">
          <p className={muted}>{t('done.received')}</p>
          <p
            aria-label={invoice}
            className="mt-3 break-all font-mono text-3xl font-semibold tracking-tight sm:text-5xl">
            {invoice.split('').map((ch, i) => (
              <motion.span
                key={i}
                aria-hidden
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.2 + 0.045 * i, duration: 0.3, ease}}
                className="inline-block">
                {ch}
              </motion.span>
            ))}
          </p>
          <p className={`mt-5 max-w-lg text-[15px] leading-relaxed ${muted}`}>
            {t('done.keep')}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onPay(invoice, currency)}
              className={`rounded-lg bg-primary px-6 py-3 text-sm font-semibold transition-colors hover:bg-accent ${onPrimary} ${focus}`}>
              {t('done.continueToPayment')}
            </button>
            <button
              type="button"
              onClick={copy}
              className={`rounded-lg border border-foreground/15 px-6 py-3 text-sm font-semibold transition-colors hover:border-primary ${focus}`}>
              {copied ? t('done.copied') : t('done.copy')}
            </button>
            <button
              type="button"
              onClick={reset}
              className={`px-3 py-3 text-sm ${muted} underline ${focus}`}>
              {t('done.reset')}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}