'use client';

import {motion, useTransform, type MotionValue} from 'motion/react';
import type {ReactNode} from 'react';

/**
 * Pins an illustration inside a ScrollBookSection's sticky panel.
 * It fades and draws in as the section arrives, holds while the
 * reader dwells, and fades out as the section releases.
 */
export function SectionIllustration({
  progress,
  position = 'right',
  children,
}: {
  progress: MotionValue<number>;
  position?: 'left' | 'right' | 'center' | 'background';
  children: ReactNode;
}) {
  const opacity = useTransform(
    progress,
    [0, 0.1, 0.85, 1],
    [0, 1, 1, 0]
  );
  const scale = useTransform(progress, [0, 0.15, 1], [0.92, 1, 1.04]);

  const positionClass = {
    left: 'left-0 md:left-8',
    right: 'right-0 md:right-8',
    center: 'left-1/2 -translate-x-1/2',
    background: 'inset-0',
  }[position];

  return (
    <motion.div
      aria-hidden
      style={{opacity, scale}}
      className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${
        position === 'background' ? '' : 'h-[70%] w-1/2'
      } ${positionClass}`}>
      {children}
    </motion.div>
  );
}