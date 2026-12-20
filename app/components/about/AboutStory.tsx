'use client';

import {motion, useTransform, type MotionValue} from 'motion/react';
import {ScrollBookSection} from './ScrollBookSection';
import {SectionIllustration} from './SectionIllustration';
import {StoryIllustration} from './illustrations/StoryIllustration';
import {Lens} from '../studio/LensToggle';

function StoryInner({
  progress,
  storyTitle,
  story,
  introTitle,
  intro,
  signature,
}: {
  progress: MotionValue<number>;
  storyTitle: string;
  story: string;
  introTitle: string;
  intro: string;
  signature: string;
}) {
  const leftOpacity = useTransform(progress, [0.05, 0.35], [0, 1]);
  const leftY = useTransform(progress, [0.05, 0.35], [40, 0]);

  const rightOpacity = useTransform(progress, [0.25, 0.55], [0, 1]);
  const rightY = useTransform(progress, [0.25, 0.55], [40, 0]);

  const exitOpacity = useTransform(progress, [0.85, 1], [1, 0.2]);

  return (
    <>
      <SectionIllustration progress={progress} position="right">
        <div className="flex h-full items-center justify-center text-neutral-300 dark:text-neutral-700">
          <StoryIllustration />
        </div>
      </SectionIllustration>

      <motion.div
        style={{opacity: exitOpacity}}
        className="relative z-10 mx-auto flex h-full max-w-5xl items-center px-6">
        <div className="grid w-full gap-10 md:grid-cols-2">
          <motion.div
            style={{opacity: leftOpacity, y: leftY}}
            className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
              {storyTitle}
            </h2>
            <p className="text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
              {story}
            </p>
          </motion.div>

          <motion.div
            style={{opacity: rightOpacity, y: rightY}}
            className="space-y-6 self-center">
            <h2 className="text-sm tracking-widest text-neutral-500 uppercase">
              {introTitle}
            </h2>
            <p className="text-lg leading-relaxed text-neutral-700 dark:text-neutral-300">
              {intro}
            </p>
            <p className="text-sm italic text-neutral-500">
              —{' '}
              <Lens reveal={<span className="text-accent">{signature}</span>}>
                {signature}
              </Lens>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}

export function AboutStory({
  storyTitle,
  story,
  introTitle,
  intro,
  signature,
}: {
  storyTitle: string;
  story: string;
  introTitle: string;
  intro: string;
  signature: string;
}) {
  return (
    <ScrollBookSection
      length={2.5}
      className="border-y border-neutral-200 bg-(--paper)/40 dark:border-neutral-800 dark:bg-neutral-950/40">
      {(progress) => (
        <StoryInner
          progress={progress}
          storyTitle={storyTitle}
          story={story}
          introTitle={introTitle}
          intro={intro}
          signature={signature}
        />
      )}
    </ScrollBookSection>
  );
}