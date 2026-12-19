'use client';

import {useTranslations} from 'next-intl';
import {ProjectAnswers, visibleSteps} from '@/[locale]/start/steps';

export function ReviewStep({answers}: {answers: ProjectAnswers}) {
  const t = useTranslations('Start');
  const steps = visibleSteps(answers);

  const stepTitle = (id: string) => t(`steps.${id}.title` as never);

  const optionLabel = (stepId: string, value: string): string => {
    if (stepId === 'audience') {
      return t(`audienceValues.${value}` as never);
    }
    return t(`steps.${stepId}.options.${value}.label` as never);
  };

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800">
      <dl className="divide-y divide-gray-200 dark:divide-gray-800">
        {steps.map((s) => {
          const raw = answers[s.answerKey];
          let display = t('review.empty');

          if (s.id === 'audience') {
            display = answers.techLevel
              ? optionLabel('audience', answers.techLevel)
              : t('review.empty');
          } else if (s.id === 'projectType') {
            if (answers.projectType === 'other') {
              display = answers.projectTypeOther || t('review.empty');
            } else if (answers.projectType) {
              display = optionLabel('projectType', answers.projectType);
            }
          } else if (s.id === 'projectTypeOther') {
            return null;
          } else if (s.type === 'single' && typeof raw === 'string' && raw) {
            display = optionLabel(s.id, raw);
          } else if (s.type === 'multi' && Array.isArray(raw)) {
            display =
              raw.length > 0
                ? raw.map((v) => optionLabel(s.id, v)).join(', ')
                : t('review.empty');
          } else if (s.id === 'website') {
            display = answers.website || t('review.empty');
          } else if (typeof raw === 'string' && raw.trim()) {
            display = raw;
          } else if (!s.required && !raw) {
            return null;
          }

          if (s.id === 'contact') return null;

          return (
            <div key={s.id} className="flex gap-4 px-4 py-3 text-sm">
              <dt className="w-28 shrink-0 text-gray-500">{stepTitle(s.id)}</dt>
              <dd className="min-w-0 wrap-break-word">{display}</dd>
            </div>
          );
        })}

        <div className="flex gap-4 px-4 py-3 text-sm">
          <dt className="w-28 shrink-0 text-gray-500">{t('review.contact')}</dt>
          <dd className="min-w-0 wrap-break-word">
            {answers.name} · {answers.email}
            {answers.phone ? ` · ${answers.phone}` : ''}
          </dd>
        </div>
      </dl>
    </div>
  );
}