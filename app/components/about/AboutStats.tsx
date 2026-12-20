'use client';

import {motion, useTransform, type MotionValue} from 'motion/react';
import {ScrollBookSection} from './ScrollBookSection';
import {StatsIllustration} from './illustrations/StatsIllustration';
import {SectionIllustration} from './SectionIllustration';

function StatItem({
  index,
  value,
  label,
  progress,
}: {
  index: number;
  value: string;
  label: string;
  progress: MotionValue<number>;
}) {
  const start = 0.2 + index * 0.1;
  const end = start + 0.15;
  const opacity = useTransform(progress, [start, end], [0, 1]);
  const y = useTransform(progress, [start, end], [30, 0]);

  return (
    <motion.div style={{opacity, y}} className="text-center">
      <div className="text-4xl font-extrabold tracking-tight text-accent md:text-5xl">
        {value}
      </div>
      <div className="mt-1 text-xs tracking-widest text-neutral-500 uppercase dark:text-neutral-400">
        {label}
      </div>
    </motion.div>
  );
}

function StatsInner({
  progress,
  stats,
}: {
  progress: MotionValue<number>;
  stats: {key: string; value: string; label: string}[];
}) {
  const headingOpacity = useTransform(progress, [0.05, 0.2], [0, 1]);

  return (
    <>
      <SectionIllustration progress={progress} position="background">
        <div className="flex h-full items-center justify-center text-neutral-200/60 dark:text-neutral-800/60">
          <StatsIllustration />
        </div>
      </SectionIllustration>

      <div className="relative z-10 mx-auto flex h-full max-w-5xl flex-col justify-center px-6">
        <motion.p
          style={{opacity: headingOpacity}}
          className="mb-10 text-sm tracking-widest text-neutral-500 uppercase">
          By the numbers
        </motion.p>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {stats.map(({key, value, label}, i) => (
            <StatItem
              key={key}
              index={i}
              value={value}
              label={label}
              progress={progress}
            />
          ))}
        </div>
      </div>
    </>
  );
}

export function AboutStats({
  stats,
}: {
  stats: {key: string; value: string; label: string}[];
}) {
  return (
    <ScrollBookSection length={1.5}>
      {(progress) => <StatsInner progress={progress} stats={stats} />}
    </ScrollBookSection>
  );
}