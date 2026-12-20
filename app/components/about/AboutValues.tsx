'use client';

import {motion, useTransform, type MotionValue} from 'motion/react';
import {ScrollBookSection} from './ScrollBookSection';
import {ValuesIllustration} from './illustrations/ValuesIllustration';
import {SectionIllustration} from './SectionIllustration';

function ValueCard({
  index,
  title,
  body,
  progress,
}: {
  index: number;
  title: string;
  body: string;
  progress: MotionValue<number>;
}) {
  const start = 0.15 + index * 0.15;
  const end = start + 0.15;
  const opacity = useTransform(progress, [start, end], [0, 1]);
  const y = useTransform(progress, [start, end], [40, 0]);
  const scale = useTransform(progress, [start, end], [0.96, 1]);

  return (
    <motion.div
      style={{opacity, y, scale}}
      className="h-full rounded-2xl border border-neutral-200 bg-white p-6 transition-colors hover:border-accent dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-4 h-1 w-8 bg-accent" />
      <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
        {body}
      </p>
    </motion.div>
  );
}

function ValuesInner({
  progress,
  heading,
  items,
}: {
  progress: MotionValue<number>;
  heading: string;
  items: {key: string; title: string; body: string}[];
}) {
  const headingOpacity = useTransform(progress, [0.02, 0.15], [0, 1]);
  const headingY = useTransform(progress, [0.02, 0.15], [24, 0]);

  return (
    <>
      <SectionIllustration progress={progress} position="background">
        <div className="flex h-full items-center justify-center text-neutral-200 dark:text-neutral-800">
          <ValuesIllustration />
        </div>
      </SectionIllustration>

      <div className="relative z-10 mx-auto flex h-full max-w-5xl flex-col justify-center px-6">
        <motion.h2
          style={{opacity: headingOpacity, y: headingY}}
          className="mb-10 text-3xl font-semibold tracking-tight md:text-4xl">
          {heading}
        </motion.h2>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => (
            <ValueCard
              key={item.key}
              index={i}
              title={item.title}
              body={item.body}
              progress={progress}
            />
          ))}
        </div>
      </div>
    </>
  );
}

export function AboutValues({
  heading,
  items,
}: {
  heading: string;
  items: {key: string; title: string; body: string}[];
}) {
  return (
    <ScrollBookSection length={2.5}>
      {(progress) => (
        <ValuesInner progress={progress} heading={heading} items={items} />
      )}
    </ScrollBookSection>
  );
}