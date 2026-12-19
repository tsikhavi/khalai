'use client';

import {useState, type FormEvent} from 'react';
import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import {AnimatePresence, MotionConfig, motion} from 'motion/react';
import SubmitProject from './submit/submit-project';
import {Row, Section} from './outsource-ui';

const PAY_ENDPOINT = '/api/outsource/pay';

const ease = [0.22, 1, 0.36, 1] as const;
const muted = 'text-foreground/70';
const rule = 'border-foreground/15';
const wrap = 'mx-auto w-full max-w-6xl px-5 sm:px-8';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const onPrimary = 'text-neutral-950';

type Currency = 'KES' | 'USD';

function PaymentPanel({
  reference,
  setReference,
  currency,
  setCurrency,
}: {
  reference: string;
  setReference: (v: string) => void;
  currency: Currency;
  setCurrency: (v: Currency) => void;
}) {
  const locale = useLocale();
  const t = useTranslations('Outsource.pay');
  const [method, setMethod] = useState<'mpesa' | 'card'>('mpesa');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const field =
    'w-full rounded-lg border border-foreground/20 bg-background px-4 py-3 text-sm text-foreground placeholder:text-foreground/40 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/20';

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError(t('errors.amount'));
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(PAY_ENDPOINT, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name,
          email,
          phone,
          reference,
          amount: value,
          currency,
          method,
          locale,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.redirect_url) {
        throw new Error(data?.error ?? t('errors.payment'));
      }
      window.location.href = data.redirect_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'));
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-foreground/10 bg-paper p-6 sm:p-8"
      noValidate>
      <h3 className="text-xl font-semibold tracking-tight">{t('title')}</h3>
      <p className={`mt-1 text-sm ${muted}`}>{t('intro')}</p>

      <div
        className="relative mt-6 grid grid-cols-2 rounded-lg bg-foreground/10 p-1"
        role="group"
        aria-label={t('methodLabel')}>
        {(['mpesa', 'card'] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={method === m}
            onClick={() => setMethod(m)}
            className={`relative z-10 rounded-md px-4 py-2.5 text-sm font-medium ${focus}`}>
            {method === m && (
              <motion.span
                layoutId="method-pill"
                transition={{type: 'spring', stiffness: 420, damping: 34}}
                className="absolute inset-0 -z-10 rounded-md bg-primary"
              />
            )}
            <span className={method === m ? onPrimary : 'text-foreground/80'}>
              {m === 'mpesa' ? t('mpesa') : t('card')}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm">
          {t('fields.name')}
          <input
            className={field}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          {t('fields.email')}
          <input
            className={field}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          {t('fields.reference')}
          <input
            className={field}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder={t('fields.referencePlaceholder')}
            required
          />
        </label>

        <AnimatePresence initial={false}>
          {method === 'mpesa' && (
            <motion.label
              key="phone"
              initial={{height: 0, opacity: 0}}
              animate={{height: 'auto', opacity: 1}}
              exit={{height: 0, opacity: 0}}
              transition={{duration: 0.25, ease}}
              className="grid gap-1.5 overflow-hidden text-sm sm:col-span-2">
              {t('fields.phone')}
              <input
                className={field}
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('fields.phonePlaceholder')}
                required
                autoComplete="tel"
              />
            </motion.label>
          )}
        </AnimatePresence>

        <label className="grid gap-1.5 text-sm">
          {t('fields.amount')}
          <input
            className={field}
            type="number"
            inputMode="decimal"
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          {t('fields.currency')}
          <select
            className={field}
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}>
            <option value="KES">KES</option>
            <option value="USD">USD</option>
          </select>
        </label>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={{opacity: 0, y: -6}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0}}
            className="mt-4 rounded-lg bg-red-500/15 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <motion.button
        type="submit"
        disabled={loading}
        whileTap={{scale: 0.98}}
        className={`mt-6 w-full rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-accent disabled:opacity-60 ${onPrimary} ${focus}`}>
        {loading
          ? t('submitting')
          : t('submit', {method: method === 'mpesa' ? t('mpesa') : t('card')})}
      </motion.button>
    </form>
  );
}

export default function OutsourcePage() {
  const locale = useLocale();
  const t = useTranslations('Outsource');
  const [payRef, setPayRef] = useState('');
  const [payCurrency, setPayCurrency] = useState<Currency>('KES');

  const headline = t.raw('hero.headline') as string[];
  const models = t.raw('models.items') as {
    title: string;
    summary: string;
    body: string;
  }[];
  const steps = t.raw('steps.items') as {title: string; body: string}[];
  const terms = t.raw('terms.items') as {title: string; body: string}[];
  const closingCards = t.raw('closing.cards') as {
    href: string;
    title: string;
    body: string;
  }[];

  function goToPay(ref: string, cur: Currency) {
    setPayRef(ref);
    setPayCurrency(cur);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById('pay')
      ?.scrollIntoView({behavior: calm ? 'auto' : 'smooth'});
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-background text-foreground">
        <section className="relative overflow-hidden pb-16 pt-28 sm:pb-24 sm:pt-40">
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl sm:h-96 sm:w-96 dark:bg-secondary/20"
            animate={{y: [0, 24, 0], x: [0, -16, 0]}}
            transition={{duration: 14, repeat: Infinity, ease: 'easeInOut'}}
          />
          <div className={`${wrap} relative`}>
            <h1 className="max-w-4xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              {headline.map((word, i) => (
                <span
                  key={i}
                  className="mr-[0.25em] inline-block overflow-hidden align-bottom">
                  <motion.span
                    className="inline-block"
                    initial={{y: '110%'}}
                    animate={{y: 0}}
                    transition={{duration: 0.7, ease, delay: 0.08 * i}}>
                    {word}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.div
              initial={{scaleX: 0}}
              animate={{scaleX: 1}}
              transition={{duration: 0.9, ease, delay: 0.9}}
              className="mt-8 h-1 w-24 origin-left rounded-full bg-primary"
            />
            <motion.p
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              transition={{duration: 0.6, delay: 1.1}}
              className={`mt-8 max-w-xl text-lg leading-relaxed ${muted}`}>
              {t('hero.body')}
            </motion.p>
            <motion.div
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.6, delay: 1.25}}
              className="mt-10 flex flex-wrap gap-3">
              <a
                href="#submit"
                className={`rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-accent ${onPrimary} ${focus}`}>
                {t('hero.ctaSubmit')}
              </a>
              <a
                href="#pay"
                className={`rounded-lg border px-6 py-3.5 text-sm font-semibold transition-colors hover:border-primary ${rule} ${focus}`}>
                {t('hero.ctaPay')}
              </a>
            </motion.div>
          </div>
        </section>

        <div className={wrap}>
          <p
            className={`max-w-3xl border-t py-8 text-xl leading-snug sm:text-2xl ${rule}`}>
            {t('audience')}
          </p>
        </div>

        <Section
          id="models"
          title={t('models.title')}
          intro={t('models.intro')}>
          <div className={`border-b ${rule}`}>
            {models.map((m, i) => (
              <Row
                key={m.title}
                title={m.title}
                summary={m.summary}
                defaultOpen={i === 0}>
                {m.body}
              </Row>
            ))}
          </div>
        </Section>

        <Section title={t('steps.title')} intro={t('steps.intro')}>
          <ol className="relative space-y-10 pl-10">
            <motion.span
              aria-hidden
              initial={{scaleY: 0}}
              whileInView={{scaleY: 1}}
              viewport={{once: true, margin: '-100px'}}
              transition={{duration: 1.2, ease}}
              className="absolute bottom-2 left-2.75 top-2 w-px origin-top bg-primary"
            />
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <span
                  className={`absolute -left-10 top-0.5 grid h-6 w-6 place-items-center rounded-full bg-primary text-xs font-semibold ${onPrimary}`}>
                  {i + 1}
                </span>
                <h3 className="text-lg font-semibold tracking-tight">
                  {s.title}
                </h3>
                <p
                  className={`mt-1 max-w-lg text-[15px] leading-relaxed ${muted}`}>
                  {s.body}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        <Section title={t('terms.title')} intro={t('terms.intro')}>
          <div className={`border-b ${rule}`}>
            {terms.map((item, i) => (
              <Row key={item.title} title={item.title} defaultOpen={i === 0}>
                {item.body}
              </Row>
            ))}
          </div>
        </Section>

        <Section
          id="submit"
          title={t('submitSection.title')}
          intro={t('submitSection.intro')}>
          <SubmitProject onPay={goToPay} />
        </Section>

        <Section
          id="pay"
          title={t('paySection.title')}
          intro={t('paySection.intro')}>
          <PaymentPanel
            reference={payRef}
            setReference={setPayRef}
            currency={payCurrency}
            setCurrency={setPayCurrency}
          />
        </Section>

        <section className="bg-paper py-20 sm:py-24">
          <div className={wrap}>
            <h2 className="max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
              {t('closing.title')}
            </h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {closingCards.map((c) => (
                <motion.div
                  key={c.href}
                  whileHover={{y: -4}}
                  whileTap={{scale: 0.99}}
                  transition={{duration: 0.2}}>
                  <Link
                    href={`/${locale}/${c.href}`}
                    className={`block h-full rounded-2xl border bg-background p-7 transition-colors hover:border-primary ${rule} ${focus}`}>
                    <span className="block text-xl font-semibold tracking-tight">
                      {c.title}
                    </span>
                    <span className={`mt-2 block text-[15px] ${muted}`}>
                      {c.body}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}