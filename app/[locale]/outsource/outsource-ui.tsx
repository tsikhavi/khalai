// app/[locale]/outsource/outsource-ui.tsx
'use client';

import {useState, type ReactNode} from 'react';
import {AnimatePresence, motion} from 'motion/react';

const ease = [0.22, 1, 0.36, 1] as const;
const muted = 'text-foreground/70';
const rule = 'border-foreground/15';
const wrap = 'mx-auto w-full max-w-6xl px-5 sm:px-8';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export function Row({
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

export function Section({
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
    <section id={id} className="py-16 sm:py-24">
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