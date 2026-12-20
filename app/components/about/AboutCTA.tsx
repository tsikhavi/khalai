'use client';

import {motion, useTransform, type MotionValue} from 'motion/react';
import {ScrollBookSection} from './ScrollBookSection';
import {StartProjectButton} from '@/components/StartProjectButton';
import {CTAIllustration} from './illustrations/CTAIllustration';
import {SectionIllustration} from './SectionIllustration';

function CTAInner({
  progress,
  title,
  body,
  primaryLabel,
  secondaryLabel,
  locale,
}: {
  progress: MotionValue<number>;
  title: string;
  body: string;
  primaryLabel: string;
  secondaryLabel: string;
  locale: string;
}) {
  const titleOpacity = useTransform(progress, [0.05, 0.25], [0, 1]);
  const titleY = useTransform(progress, [0.05, 0.25], [30, 0]);

  const bodyOpacity = useTransform(progress, [0.2, 0.4], [0, 1]);
  const bodyY = useTransform(progress, [0.2, 0.4], [20, 0]);

  const buttonsOpacity = useTransform(progress, [0.35, 0.55], [0, 1]);
  const buttonsY = useTransform(progress, [0.35, 0.55], [20, 0]);

  return (
    <>
      <SectionIllustration progress={progress} position="center">
        <div className="flex h-full items-center justify-center text-neutral-300 dark:text-neutral-700">
          <CTAIllustration />
        </div>
      </SectionIllustration>

      <div className="relative z-10 mx-auto flex h-full max-w-3xl flex-col items-center justify-center px-6 text-center">
        <motion.h2
          style={{opacity: titleOpacity, y: titleY}}
          className="text-3xl font-semibold tracking-tight md:text-5xl">
          {title}
        </motion.h2>

        <motion.p
          style={{opacity: bodyOpacity, y: bodyY}}
          className="mx-auto mt-6 max-w-xl text-neutral-600 dark:text-neutral-400">
          {body}
        </motion.p>

        <motion.div
          style={{opacity: buttonsOpacity, y: buttonsY}}
          className="mt-10 flex flex-wrap justify-center gap-3">
          <StartProjectButton variant="laser" href={`/${locale}/start`}>
            {primaryLabel}
          </StartProjectButton>
          <StartProjectButton variant="cyan" href={`/${locale}/projects`}>
            {secondaryLabel}
          </StartProjectButton>
        </motion.div>
      </div>
    </>
  );
}

export function AboutCTA({
  title,
  body,
  primaryLabel,
  secondaryLabel,
  locale,
}: {
  title: string;
  body: string;
  primaryLabel: string;
  secondaryLabel: string;
  locale: string;
}) {
  return (
    <ScrollBookSection
      length={1.5}
      className="border-t border-neutral-200 bg-(--paper)/50 dark:border-neutral-800 dark:bg-neutral-950/50">
      {(progress) => (
        <CTAInner
          progress={progress}
          title={title}
          body={body}
          primaryLabel={primaryLabel}
          secondaryLabel={secondaryLabel}
          locale={locale}
        />
      )}
    </ScrollBookSection>
  );
}