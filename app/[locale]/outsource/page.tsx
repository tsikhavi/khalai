'use client';

import {useState, type FormEvent, type ReactNode} from 'react';
import Link from 'next/link';
import {useLocale} from 'next-intl';
import {AnimatePresence, MotionConfig, motion} from 'motion/react';
import SubmitProject from './submit/submit-project';

/**
 * Your backend must expose this route. It should create a Pesapal order
 * (SubmitOrderRequest) and respond with { redirect_url: string }.
 */
const PAY_ENDPOINT = '/api/outsource/pay';

const ease = [0.22, 1, 0.36, 1] as const;
const muted = 'text-foreground/70';
const rule = 'border-foreground/15';
const wrap = 'mx-auto w-full max-w-6xl px-5 sm:px-8';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
// Dark text stays legible on primary in both themes (#059f00 light, #15ff00 dark).
const onPrimary = 'text-neutral-950';

const headline = [
  'Hand',
  'us',
  'the',
  'work,',
  'even',
  'the',
  'half-built',
  'kind.',
];

const models = [
  {
    title: 'Embedded team',
    summary:
      'Our people work inside your team, on your board, in your standups.',
    body: 'Designers and engineers join your sprint cycle for a fixed period. You set priorities, we deliver against them. Good for agencies short on capacity and product teams with a hiring gap.',
  },
  {
    title: 'Project handover',
    summary: 'You own the brief. We own the build.',
    body: 'Agree a scope, milestones and a price. We deliver each milestone for review, and you only pay for what has been delivered. Works for organisations, NGOs and startups without an in-house team.',
  },
  {
    title: 'Rescue and repair',
    summary: 'A product that stalled, broke, or never launched.',
    body: 'We audit what exists, tell you plainly what is salvageable, and fix it in stages. A failed or partial build is a starting point here, not a disqualifier.',
  },
  {
    title: 'Retainer',
    summary: 'A set number of hours each month, reserved for you.',
    body: 'For maintenance, small features and fast fixes. Unused hours are reported openly, and the arrangement can be paused or ended with notice.',
  },
];

const steps = [
  [
    'Submit your project',
    'Fill in the form and get your invoice number straight away. Failed or half-built products are welcome.',
  ],
  [
    'We scope it in writing',
    'We email a scope, milestones and a price in KES or USD, quoting your invoice number, before any work starts.',
  ],
  [
    'Sign and start',
    'Agreements are signed electronically. We begin on the first milestone.',
  ],
  [
    'Review and pay per milestone',
    'Each delivery is reviewed by you. Invoices follow the work delivered, paid below.',
  ],
] as const;

const terms = [
  {
    title: 'Payment is tied to work, not to launch',
    body: 'You pay for milestones we have delivered. It does not matter whether the product is live, in staging, or has partly or fully failed for reasons outside our delivered scope. You are never billed for a milestone we have not delivered, and defects in delivered work are fixed within the warranty window stated in your agreement.',
  },
  {
    title: 'Written agreements',
    body: 'Every engagement starts with a services agreement and a scope document, plus a confidentiality agreement where needed. They are signed electronically and name the parties, fees, milestones and how disputes are handled.',
  },
  {
    title: 'Ownership of the work',
    body: 'Intellectual property in delivered work transfers to you once the fees for that scope are paid. Our pre-existing tools and open-source components keep their own licences, which we list for you.',
  },
  {
    title: 'Data protection',
    body: 'We handle personal data in line with Kenya’s Data Protection Act, 2019, and sign data processing terms with you. For partners in the EU or UK we also work to GDPR requirements.',
  },
  {
    title: 'Working across borders',
    body: 'Kenyan law governs by default. International partners can agree a different governing law or arbitration. Fees are quoted in KES or USD, with applicable taxes shown on each invoice. We screen partners for sanctions and money-laundering risk.',
  },
];

function Row({
  title,
  summary,
  children,
  defaultOpen = false,
}: {
  title: string;
  summary?: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`border-t ${rule}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex w-full items-start justify-between gap-6 py-6 text-left ${focus}`}>
        <span>
          <span className="block text-xl font-semibold tracking-tight sm:text-2xl">
            {title}
          </span>
          {summary && (
            <span className={`mt-1 block text-sm ${muted}`}>{summary}</span>
          )}
        </span>
        <motion.span
          aria-hidden
          animate={{rotate: open ? 45 : 0}}
          transition={{duration: 0.25, ease}}
          className="mt-0.5 text-3xl leading-none text-primary">
          +
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{height: 0, opacity: 0}}
            animate={{height: 'auto', opacity: 1}}
            exit={{height: 0, opacity: 0}}
            transition={{duration: 0.3, ease}}
            className="overflow-hidden">
            <p
              className={`max-w-2xl pb-6 text-[15px] leading-relaxed ${muted}`}>
              {children}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({
  id,
  title,
  intro,
  children,
}: {
  id?: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="py-16 sm:py-24">
      <div className={wrap}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h2>
            {intro && (
              <p className={`mt-4 max-w-sm leading-relaxed ${muted}`}>
                {intro}
              </p>
            )}
          </div>
          <div>{children}</div>
        </div>
      </div>
    </section>
  );
}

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
      setError('Enter the amount from your invoice.');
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
        throw new Error(
          data?.error ?? 'We could not open the payment page. Try again.'
        );
      }
      window.location.href = data.redirect_url;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong. Try again.'
      );
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-foreground/10 bg-paper p-6 sm:p-8"
      noValidate>
      <h3 className="text-xl font-semibold tracking-tight">Pay an invoice</h3>
      <p className={`mt-1 text-sm ${muted}`}>
        Secure checkout by Pesapal. We never see or store your card details.
      </p>

      <div
        className="relative mt-6 grid grid-cols-2 rounded-lg bg-foreground/10 p-1"
        role="group"
        aria-label="Payment method">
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
              {m === 'mpesa' ? 'M-Pesa' : 'Card'}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm">
          Full name
          <input
            className={field}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          Email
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
          Invoice number
          <input
            className={field}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="KS-2026-XXXXXX"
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
              M-Pesa phone number
              <input
                className={field}
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="07XX XXX XXX"
                required
                autoComplete="tel"
              />
            </motion.label>
          )}
        </AnimatePresence>

        <label className="grid gap-1.5 text-sm">
          Amount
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
          Currency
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
          ? 'Opening Pesapal…'
          : `Pay with ${method === 'mpesa' ? 'M-Pesa' : 'card'}`}
      </motion.button>
    </form>
  );
}

export default function OutsourcePage() {
  const locale = useLocale();
  const [payRef, setPayRef] = useState('');
  const [payCurrency, setPayCurrency] = useState<Currency>('KES');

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
        {/* Hero: the one orchestrated moment */}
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
              Collaborate with us as a team, agency or organisation: embedded in
              your sprint, on a fixed-scope project, or to rescue a product that
              stalled. Pay by M-Pesa or card, whatever state the product is in.
            </motion.p>
            <motion.div
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.6, delay: 1.25}}
              className="mt-10 flex flex-wrap gap-3">
              <a
                href="#submit"
                className={`rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-accent ${onPrimary} ${focus}`}>
                Submit a project
              </a>
              <a
                href="#pay"
                className={`rounded-lg border px-6 py-3.5 text-sm font-semibold transition-colors hover:border-primary ${rule} ${focus}`}>
                Pay an invoice
              </a>
            </motion.div>
          </div>
        </section>

        <div className={wrap}>
          <p
            className={`max-w-3xl border-t py-8 text-xl leading-snug sm:text-2xl ${rule}`}>
            We work with agencies, startups, NGOs, public bodies, in-house
            engineering teams and independent studios, in Kenya and abroad.
          </p>
        </div>

        <Section
          id="models"
          title="Four ways to work with us"
          intro="Pick the shape that fits your team. We can change it as the work changes.">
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

        <Section
          title="How an engagement runs"
          intro="Four steps, each one agreed in writing before the next begins.">
          <ol className="relative space-y-10 pl-10">
            <motion.span
              aria-hidden
              initial={{scaleY: 0}}
              whileInView={{scaleY: 1}}
              viewport={{once: true, margin: '-100px'}}
              transition={{duration: 1.2, ease}}
              className="absolute bottom-2 left-[11px] top-2 w-px origin-top bg-primary"
            />
            {steps.map(([title, body], i) => (
              <li
                key={title}
                className="relative">
                <span
                  className={`absolute -left-10 top-0.5 grid h-6 w-6 place-items-center rounded-full bg-primary text-xs font-semibold ${onPrimary}`}>
                  {i + 1}
                </span>
                <h3 className="text-lg font-semibold tracking-tight">
                  {title}
                </h3>
                <p
                  className={`mt-1 max-w-lg text-[15px] leading-relaxed ${muted}`}>
                  {body}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        <Section
          title="Terms, in plain language"
          intro="Built for Kenyan law and for partners elsewhere. Your signed agreement is the final word.">
          <div className={`border-b ${rule}`}>
            {terms.map((t, i) => (
              <Row
                key={t.title}
                title={t.title}
                defaultOpen={i === 0}>
                {t.body}
              </Row>
            ))}
          </div>
        </Section>

        <Section
          id="submit"
          title="Submit your project"
          intro="Tell us what you have. You get an invoice number straight away, and we reply with a scoped quote that quotes it.">
          <SubmitProject onPay={goToPay} />
        </Section>

        <Section
          id="pay"
          title="Pay an invoice"
          intro="Use the invoice number from your submission. Choose M-Pesa or card and finish on Pesapal’s secure page.">
          <PaymentPanel
            reference={payRef}
            setReference={setPayRef}
            currency={payCurrency}
            setCurrency={setPayCurrency}
          />
        </Section>

        {/* Closing paths */}
        <section className="bg-paper py-20 sm:py-24">
          <div className={wrap}>
            <h2 className="max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Need something built from scratch instead?
            </h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {[
                {
                  href: `/${locale}/start`,
                  title: 'Start a new project',
                  body: 'Answer a few questions and get a scoped plan.',
                },
                {
                  href: `/${locale}/contact`,
                  title: 'Talk to us first',
                  body: 'Not sure what you need? Send us a message.',
                },
              ].map((c) => (
                <motion.div
                  key={c.href}
                  whileHover={{y: -4}}
                  whileTap={{scale: 0.99}}
                  transition={{duration: 0.2}}>
                  <Link
                    href={c.href}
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
