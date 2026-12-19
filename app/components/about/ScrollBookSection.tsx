'use client';

import {useRef, type ReactNode} from 'react';
import {motion, useScroll, type MotionValue} from 'motion/react';

type Props = {
  id?: string;
  length?: number;
  stickyOffset?: string;
  className?: string;
  children: (progress: MotionValue<number>) => ReactNode;
};

export function ScrollBookSection({
  id,
  length = 2,
  stickyOffset = '0vh',
  className = '',
  children,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });

  return (
    <section
      ref={ref}
      id={id}
      style={{height: `${length * 100}vh`}}
      className={`relative ${className}`}>
      <div
        className="sticky overflow-hidden"
        style={{top: stickyOffset, height: `calc(100vh - ${stickyOffset})`}}>
        {children(scrollYProgress)}
      </div>
    </section>
  );
}