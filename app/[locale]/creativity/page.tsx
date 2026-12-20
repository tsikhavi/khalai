import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Metadata} from 'next';
import {CreativityStage} from './creativity-stage';
import {ShowcaseSwitcher} from '@/components/showcase/switcher';

type Props = {params: Promise<{locale: string}>};

export const metadata: Metadata = {
  title: 'Creativity — Khalai Studio',
  description: 'Four scroll-driven animations, pinned to the viewport.',
};

export default async function CreativityPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Story');
  setRequestLocale(locale);
  const dict = {
    stage: {
      eyebrow: t('stage.eyebrow'),
      title: t('stage.title'),
      body: t('stage.body'),
      closing: t('stage.closing'),
      chapter: t('stage.chapter'),
    },
    a11y: {
      logo: t('a11y.logo'),
    },
    reveal: {
      index: t('reveal.index'),
      title: t('reveal.title'),
      body: t('reveal.body'),
      meta: t('reveal.meta'),
      subtitle: t('reveal.subtitle'),
    },
    rotate: {
      index: t('rotate.index'),
      title: t('rotate.title'),
      body: t('rotate.body'),
      meta: t('rotate.meta'),
    },
    draw: {
      index: t('draw.index'),
      title: t('draw.title'),
      body: t('draw.body'),
      meta: t('draw.meta'),
    },
    type: {
      index: t('type.index'),
      title: t('type.title'),
      body: t('type.body'),
      meta: t('type.meta'),
      sentence: t('type.sentence'),
      swatch: t('type.swatch'),
    },
    driftA: {
      index: t('driftA.index'),
      title: t('driftA.title'),
      body: t('driftA.body'),
      meta: t('driftA.meta'),
      filename: t('driftA.filename'),
    },
    driftB: {
      index: t('driftB.index'),
      title: t('driftB.title'),
      body: t('driftB.body'),
      meta: t('driftB.meta'),
      wordmarkSuffix: t('driftB.wordmarkSuffix'),
      location: t('driftB.location'),
      madeByHand: t('driftB.madeByHand'),
    },
  } as const;

  return (
    <>
      <CreativityStage dict={dict} />
      <ShowcaseSwitcher />
    </>
  );
}
