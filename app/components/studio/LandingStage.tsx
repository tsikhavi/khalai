'use client';

import {useRef} from 'react';
import {useTranslations} from 'next-intl';
import {useScroll} from 'motion/react';
import {
  RevealBlock,
  RotateBlock,
  DrawBlock,
  TypeBlock,
  DriftBlockA,
  DriftBlockB,
} from '../../[locale]/creativity/animations';

const COLORS = {
  block1: '#059f00',
  block2: '#006600',
  block3: '#0ad300',
  block4: '#11ff00',
  block5: '#15ff00',
  block6: '#059f00',
} as const;

type BlockProps = {
  id: string;
  label: string;
  color: string;
  children: (
    progress: ReturnType<typeof useScroll>['scrollYProgress']
  ) => React.ReactNode;
};

function StageBlock({id, label, color, children}: BlockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  return (
    <section
      ref={ref}
      id={id}
      className="relative h-[150vh] scroll-mt-24"
      aria-label={label}>
      <div
        className="sticky top-0 flex h-screen items-center justify-center overflow-hidden px-6 md:px-16"
        style={{
          background: `radial-gradient(60% 50% at 50% 50%, ${color}10, transparent 70%)`,
        }}>
        {children(scrollYProgress)}
      </div>
    </section>
  );
}

export function LandingStage({
  dict,
}: {
  dict: {
    a11y: {logo: string};
    reveal: {index: string; title: string; body: string; meta: string; subtitle: string};
    rotate: {index: string; title: string; body: string; meta: string};
    draw: {index: string; title: string; body: string; meta: string};
    type: {index: string; title: string; body: string; meta: string; sentence: string; swatch: string};
    driftA: {index: string; title: string; body: string; meta: string; filename: string};
    driftB: {index: string; title: string; body: string; meta: string; wordmarkSuffix: string; location: string; madeByHand: string};
  };
}) {
  const t = useTranslations('Studio.manifesto.stage');

  const chapterLabel = (number: string, title: string) =>
    t('chapter', {number, title});

  return (
    <div className="relative">
      <div className="mx-auto max-w-5xl px-6 py-16 md:px-16">
        <p className="text-xs uppercase tracking-[0.3em] text-laurel-700 dark:text-laurel-300">
          {t('eyebrow')}
        </p>
        <h2 className="mt-4 max-w-2xl font-serif text-4xl leading-[1.05] md:text-5xl">
          {t('title')}
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground/70">
          {t('body')}
        </p>
      </div>

      {/* 01 · Reveal */}
      <StageBlock
        id="stage-reveal"
        label={chapterLabel(dict.reveal.index, dict.reveal.title)}
        color={COLORS.block1}>
        {(progress) => (
          <RevealBlock
            progress={progress}
            color={COLORS.block1}
            dict={dict}
          />
        )}
      </StageBlock>

      {/* 02 · Rotate */}
      <StageBlock
        id="stage-rotate"
        label={chapterLabel(dict.rotate.index, dict.rotate.title)}
        color={COLORS.block2}>
        {(progress) => (
          <RotateBlock
            progress={progress}
            color={COLORS.block2}
            dict={dict}
          />
        )}
      </StageBlock>

      {/* 03 · Draw */}
      <StageBlock
        id="stage-draw"
        label={chapterLabel(dict.draw.index, dict.draw.title)}
        color={COLORS.block3}>
        {(progress) => (
          <DrawBlock
            progress={progress}
            color={COLORS.block3}
            dict={dict}
          />
        )}
      </StageBlock>

      {/* 04 · Type */}
      <StageBlock
        id="stage-type"
        label={chapterLabel(dict.type.index, dict.type.title)}
        color={COLORS.block4}>
        {(progress) => (
          <TypeBlock
            progress={progress}
            color={COLORS.block4}
            dict={dict}
          />
        )}
      </StageBlock>

      {/* 05 · Drift A */}
      <StageBlock
        id="stage-drift-a"
        label={chapterLabel(dict.driftA.index, dict.driftA.title)}
        color={COLORS.block5}>
        {(progress) => (
          <DriftBlockA
            progress={progress}
            color={COLORS.block5}
            dict={dict}
          />
        )}
      </StageBlock>

      {/* 06 · Drift B */}
      <StageBlock
        id="stage-drift-b"
        label={chapterLabel(dict.driftB.index, dict.driftB.title)}
        color={COLORS.block6}>
        {(progress) => (
          <DriftBlockB
            progress={progress}
            color={COLORS.block6}
            dict={dict}
          />
        )}
      </StageBlock>

      <div className="mx-auto max-w-5xl px-6 py-16 md:px-16">
        <p className="max-w-xl text-base leading-relaxed text-foreground/70">
          {t('closing')}
        </p>
      </div>
    </div>
  );
}