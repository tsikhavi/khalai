'use client';

import {useEffect, useState} from 'react';
import {motion} from 'framer-motion';
import {audiowide} from '@/fonts';
import paths from '../../scripts/paths.json';

// ---- Logo layout (computed once, module scope) ----
const LOGO_W = 400;
const GAP = 8;
const PAD = 2;

const kScale = LOGO_W / paths.khalai.bbox.w;
const sScale = LOGO_W / paths.studio.bbox.w;

const kH = paths.khalai.bbox.h * kScale;
const sH = paths.studio.bbox.h * sScale;

const VIEW_W = LOGO_W + PAD * 2;
const VIEW_H = kH + GAP + sH + PAD * 2;

type BBox = {x: number; y: number; w: number; h: number};

const fit = (bbox: BBox, scale: number, tx: number, ty: number): string =>
  `translate(${tx} ${ty}) scale(${scale}) translate(${-bbox.x} ${-bbox.y})`;

const kTransform = fit(paths.khalai.bbox, kScale, PAD, PAD);
const sTransform = fit(paths.studio.bbox, sScale, PAD, PAD + kH + GAP);

export default function Loading() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 5400;
    const id = setInterval(() => {
      const elapsed = Date.now() - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.min(eased * 90, 90));
    }, 16);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,var(--color-laurel-500)/0.06,transparent_60%)]"
      />

      <div className="relative w-[80vw]">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="block w-full h-auto"
          fill="none"
          aria-label="Khalai Studio">
          <motion.path
            d={paths.khalai.d}
            transform={kTransform}
            fill="currentColor"
            className="text-laurel-700 dark:text-laurel-300"
            initial={{clipPath: 'inset(0 100% 0 0)'}}
            animate={{clipPath: 'inset(0 0% 0 0)'}}
            transition={{duration: 1.4, ease: [0.6, 0.05, 0.3, 1]}}
          />
          <motion.path
            d={paths.studio.d}
            transform={sTransform}
            className="fill-foreground/40"
            initial={{opacity: 0, y: 4}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.6, delay: 1.0, ease: 'easeOut'}}
          />
        </svg>
      </div>

      <div className="mt-12 w-[min(80vw,420px)]">
        <div className="h-px w-full overflow-hidden rounded-full bg-foreground/10">
          <motion.div
            className="h-full bg-laurel-500"
            style={{width: `${progress}%`}}
            transition={{ease: 'linear'}}
          />
        </div>
        <div className="mt-4 flex items-center justify-between">
          <motion.p
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            transition={{duration: 0.4, delay: 1.4}}
            className={`${audiowide.className} text-[10px] uppercase tracking-[0.3em] text-foreground/40`}>
            Loading
          </motion.p>
          <motion.p
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            transition={{duration: 0.4, delay: 1.4}}
            className={`${audiowide.className} font-mono text-[10px] tabular-nums text-foreground/40`}>
            {Math.round(progress)}%
          </motion.p>
        </div>
      </div>

      <motion.p
        initial={{opacity: 0}}
        animate={{opacity: 1}}
        transition={{duration: 0.6, delay: 1.6}}
        className={`${audiowide.className} absolute bottom-8 text-[10px] uppercase tracking-[0.3em] text-foreground/30`}>
        Design &amp; code · Nairobi
      </motion.p>
    </div>
  );
}