// app/[locale]/start/page.tsx
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {ProjectWizard} from './wizard';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Start.meta'});
  return {title: t('title')};
}

export default async function StartPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Start.header');

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">
          {t('title')}
        </h1>
        <p className="mt-2 text-lg text-gray-500">{t('subtitle')}</p>
      </header>

      <ProjectWizard />
    </main>
  );
}