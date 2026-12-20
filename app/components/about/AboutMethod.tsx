'use client';

import {motion, useTransform, type MotionValue} from 'motion/react';
import {ScrollBookSection} from './ScrollBookSection';
import {MethodIllustration} from './illustrations/MethodIllustration';
import {SectionIllustration} from './SectionIllustration';

function MethodStep({
  index,
  total,
  title,
  body,
  progress,
}: {
  index: number;
  total: number;
  title: string;
  body: string;
  progress: MotionValue<number>;
}) {
  const span = 1 / total;
  const start = index * span;
  const end = start + span;
  const fadeIn = start + span * 0.3;
  const fadeOut = end - span * 0.2;

  const opacity = useTransform(
    progress,
    [start, fadeIn, fadeOut, end],
    [0, 1, 1, 0]
  );
  const y = useTransform(progress, [start, fadeIn], [40, 0]);

  return (
    <motion.li
      style={{opacity, y}}
      className="absolute inset-0 grid grid-cols-[auto_1fr] items-center gap-6">
      <span className="self-center font-mono text-xs text-neutral-400 tabular-nums">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div>
        <h3 className="text-2xl font-semibold text-neutral-900 md:text-3xl dark:text-neutral-100">
          {title}
        </h3>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-600 md:text-lg dark:text-neutral-400">
          {body}
        </p>
      </div>
    </motion.li>
  );
}

function MethodInner({
  progress,
  heading,
  body,
  steps,
}: {
  progress: MotionValue<number>;
  heading: string;
  body: string;
  steps: {key: string; title: string; body: string}[];
}) {
  const headerOpacity = useTransform(progress, [0, 0.12, 0.2], [1, 1, 0]);
  const stepsProgress = useTransform(progress, [0.2, 1], [0, 1]);

  return (
    <>
      <SectionIllustration progress={progress} position="right">
        <div className="flex h-full items-center justify-center text-neutral-300 dark:text-neutral-700">
          <MethodIllustration />
        </div>
      </SectionIllustration>

      <div className="relative z-10 mx-auto flex h-full max-w-5xl flex-col justify-center px-6">
        <motion.div style={{opacity: headerOpacity}} className="mb-14 max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            {heading}
          </h2>
          <p className="mt-4 text-neutral-600 dark:text-neutral-400">{body}</p>
        </motion.div>

        <div className="relative h-64">
          <ol className="absolute inset-0">
            {steps.map((step, i) => (
              <MethodStep
                key={step.key}
                index={i}
                total={steps.length}
                title={step.title}
                body={step.body}
                progress={stepsProgress}
              />
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}

export function AboutMethod({
  heading,
  body,
  steps,
}: {
  heading: string;
  body: string;
  steps: {key: string; title: string; body: string}[];
}) {
  return (
    <ScrollBookSection
      length={3}
      className="border-y border-neutral-200 bg-(--paper)/40 dark:border-neutral-800 dark:bg-neutral-950/40">
      {(progress) => (
        <MethodInner
          progress={progress}
          heading={heading}
          body={body}
          steps={steps}
        />
      )}
    </ScrollBookSection>
  );
}