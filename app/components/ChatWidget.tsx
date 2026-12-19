'use client';

import {useState, useRef, useEffect, FormEvent} from 'react';
import {motion, AnimatePresence, type Variants} from 'framer-motion';
import clsx from 'clsx';
import {useTranslations, useLocale} from 'next-intl';
import {submitContact} from '@/lib/actions/contact';
import {WhatsAppIcon} from '@/components/ui/ThemeIcon';
import Link from 'next/link';

const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '').replace(
  /[^\d]/g,
  ''
);
const WHATSAPP_ENABLED = WHATSAPP_NUMBER.length > 0;

const panelVariants: Variants = {
  hidden: {opacity: 0, y: 20, scale: 0.96},
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {duration: 0.22, ease: 'easeOut'},
  },
  exit: {opacity: 0, y: 20, scale: 0.96, transition: {duration: 0.16}},
};

const bubbleVariants: Variants = {
  hidden: {opacity: 0, y: 8},
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {delay: 0.05 * i, duration: 0.25},
  }),
};

type Message = {id: string; from: 'bot' | 'user'; text: string};
type Stage = 'chat' | 'form' | 'done';

const QUICK_REPLY_KEYS = [
  'startProject',
  'support',
  'pricing',
  'somethingElse',
] as const;

export function ChatWidget() {
  const t = useTranslations('Chat');
  const locale = useLocale();

  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<Stage>('chat');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {id: '0', from: 'bot', text: t('messages.greeting')},
    {id: '1', from: 'bot', text: t('messages.intro')},
  ]);
  const [input, setInput] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, stage]);

  const pushMessage = (from: 'bot' | 'user', text: string) =>
    setMessages((prev) => [...prev, {id: crypto.randomUUID(), from, text}]);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    pushMessage('user', text);
    setInput('');

    setTimeout(() => {
      pushMessage('bot', t('messages.afterUserMessage'));
      setStage('form');
    }, 400);
  };

  const handleQuickReply = (key: (typeof QUICK_REPLY_KEYS)[number]) => {
    pushMessage('user', t(`quickReplies.${key}`));
    setTimeout(() => {
      pushMessage('bot', t('messages.afterQuickReply'));
      setStage('form');
    }, 350);
  };

  const handleSubmitForm = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await submitContact({
        name: form.name,
        email: form.email,
        subject: form.subject || t('form.defaultSubject'),
        message: form.message,
        acceptedTerms,
      });
      setStage('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('form.errors.generic'));
    } finally {
      setLoading(false);
    }
  };

  const whatsappMessage = t('whatsapp.message');
  const whatsappHref = WHATSAPP_ENABLED
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`
    : '#';

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-label={t('aria.dialogLabel')}
            className={clsx(
              'fixed z-60 bottom-24 right-4 sm:right-6',
              'w-[calc(100vw-2rem)] sm:w-95 max-h-[70vh]',
              'flex flex-col overflow-hidden rounded-2xl shadow-2xl',
              'border border-green-200 dark:border-neutral-700',
              'bg-white dark:bg-neutral-900'
            )}>
            {/* Header */}
            <div className="flex items-center gap-2 bg-linear-to-r from-neutral-500 to-neutral-400 px-4 py-3 text-white">
              <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
                K
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold leading-tight">
                  {t('header.title')}
                </div>
                <div className="text-[11px] opacity-90 leading-tight">
                  {t('header.subtitle')}
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-md p-1 hover:bg-white/20 transition-colors"
                aria-label={t('aria.close')}>
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-neutral-50 dark:bg-neutral-950">
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  custom={0}
                  variants={bubbleVariants}
                  initial="hidden"
                  animate="visible"
                  className={clsx(
                    'flex',
                    m.from === 'user' ? 'justify-end' : 'justify-start'
                  )}>
                  <div
                    className={clsx(
                      'max-w-[80%] rounded-2xl px-3 py-2 text-sm leading-relaxed',
                      m.from === 'user'
                        ? 'bg-green-500 text-white rounded-br-sm'
                        : 'bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-100 rounded-bl-sm border border-neutral-200 dark:border-neutral-700'
                    )}>
                    {m.text}
                  </div>
                </motion.div>
              ))}

              {/* Quick replies */}
              {stage === 'chat' && messages.length <= 2 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {QUICK_REPLY_KEYS.map((key) => (
                    <button
                      key={key}
                      onClick={() => handleQuickReply(key)}
                      className="rounded-full border border-green-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-1.5 text-xs text-neutral-700 dark:text-neutral-200 hover:bg-green-50 dark:hover:bg-neutral-700 transition-colors">
                      {t(`quickReplies.${key}`)}
                    </button>
                  ))}
                </div>
              )}

              {/* Contact form */}
              {stage === 'form' && (
                <form
                  onSubmit={handleSubmitForm}
                  className="mt-2 space-y-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 p-3">
                  <input
                    type="email"
                    required
                    placeholder={t('form.emailPlaceholder')}
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({...p, email: e.target.value}))
                    }
                    disabled={loading}
                    className="w-full rounded-md border border-neutral-300 dark:border-neutral-600 bg-transparent px-3 py-2 text-sm outline-none focus:border-green-500"
                  />
                  <input
                    type="text"
                    placeholder={t('form.namePlaceholder')}
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({...p, name: e.target.value}))
                    }
                    disabled={loading}
                    className="w-full rounded-md border border-neutral-300 dark:border-neutral-600 bg-transparent px-3 py-2 text-sm outline-none focus:border-green-500"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder={t('form.messagePlaceholder')}
                    value={form.message}
                    onChange={(e) =>
                      setForm((p) => ({...p, message: e.target.value}))
                    }
                    disabled={loading}
                    className="w-full rounded-md border border-neutral-300 dark:border-neutral-600 bg-transparent px-3 py-2 text-sm outline-none focus:border-green-500 resize-none"
                  />
                  {error && (
                    <p className="rounded-md bg-red-50 dark:bg-red-900/30 px-2 py-1 text-xs text-red-700 dark:text-red-300">
                      {error}
                    </p>
                  )}
                  <label className="flex cursor-pointer items-start gap-2 pt-1">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      disabled={loading}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-neutral-300 accent-green-600 dark:border-neutral-600"
                    />
                    <span className="text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                      {t.rich('form.consent', {
                        terms: (chunks) => (
                          <Link
                            href={`/${locale}/terms`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-2 hover:text-green-600">
                            {chunks}
                          </Link>
                        ),
                        privacy: (chunks) => (
                          <Link
                            href={`/${locale}/privacy`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-2 hover:text-green-600">
                            {chunks}
                          </Link>
                        ),
                      })}
                    </span>
                  </label>
                  <button
                    type="submit"
                    disabled={loading || !acceptedTerms}
                    className="w-full rounded-md bg-neutral-900 dark:bg-white dark:text-neutral-900 py-2 text-sm font-medium text-white hover:bg-neutral-800 dark:hover:bg-neutral-100 disabled:opacity-60">
                    {loading ? t('form.sending') : t('form.send')}
                  </button>
                </form>
              )}

              {/* Success */}
              {stage === 'done' && (
                <motion.div
                  initial={{opacity: 0, scale: 0.95}}
                  animate={{opacity: 1, scale: 1}}
                  className="rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/30 p-3 text-sm text-green-800 dark:text-green-300">
                  {t.rich('form.success', {
                    email: () => (
                      <strong>{form.email || t('form.yourEmail')}</strong>
                    ),
                  })}
                </motion.div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-neutral-200 dark:border-neutral-800 px-3 py-3 bg-white dark:bg-neutral-900">
              {stage === 'chat' && (
                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t('input.placeholder')}
                    className="flex-1 rounded-full border border-neutral-300 dark:border-neutral-600 bg-transparent px-3 py-2 text-sm outline-none focus:border-green-500"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-green-500 hover:bg-green-600 text-white p-2 transition-colors"
                    aria-label={t('aria.send')}>
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.5 12h15m0 0l-6-6m6 6l-6 6"
                      />
                    </svg>
                  </button>
                </form>
              )}

              {WHATSAPP_ENABLED && (
                <Link
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1fb955] text-white py-2 text-sm font-medium transition-colors">
                  <WhatsAppIcon className="h-4 w-4" />
                  {t('whatsapp.button')}
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileHover={{scale: 1.05}}
        whileTap={{scale: 0.92}}
        aria-label={open ? t('aria.close') : t('aria.open')}
        aria-expanded={open}
        className={clsx(
          'fixed z-61 bottom-16 right-4 sm:right-6',
          'h-14 w-14 rounded-full shadow-xl',
          'bg-linear-to-br from-green-500 to-green-600 hover:from-green-400 hover:to-green-500',
          'text-white flex items-center justify-center transition-colors'
        )}>
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.svg
              key="close"
              initial={{rotate: -90, opacity: 0}}
              animate={{rotate: 0, opacity: 1}}
              exit={{rotate: 90, opacity: 0}}
              transition={{duration: 0.15}}
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </motion.svg>
          ) : (
            <motion.svg
              key="chat"
              initial={{rotate: 90, opacity: 0}}
              animate={{rotate: 0, opacity: 1}}
              exit={{rotate: -90, opacity: 0}}
              transition={{duration: 0.15}}
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.255-.949L3 20l1.395-3.72A7.98 7.98 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </motion.svg>
          )}
        </AnimatePresence>
      </motion.button>
    </>
  );
}