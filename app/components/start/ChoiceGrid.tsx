'use client';

import {useTranslations} from 'next-intl';
import type {Option, OptionGroup} from '@/[locale]/start/steps';

export function ChoiceGrid({
  multiple,
  stepId,
  options,
  optionGroups,
  value,
  onChange,
  error,
}: {
  multiple: boolean;
  stepId: string;
  options?: Option[];
  optionGroups?: OptionGroup[];
  value: string | string[];
  onChange: (v: string | string[]) => void;
  error?: string;
}) {
  const t = useTranslations('Start.steps');

  const groupTitle = (key: string) =>
    stepId === 'projectType'
      ? t(`projectType.groups.${key}` as never)
      : key;

  const optionLabel = (v: string) =>
    t(`${stepId}.options.${v}.label` as never);

  const optionHint = (v: string): string | undefined => {
    const key = `${stepId}.options.${v}.hint`;
    try {
      return t(key as never);
    } catch {
      return undefined;
    }
  };

  const isSelected = (v: string) =>
    multiple
      ? Array.isArray(value) && value.includes(v)
      : value === v;

  const toggle = (v: string) => {
    if (multiple) {
      const arr = Array.isArray(value) ? value : [];
      onChange(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
    } else {
      onChange(v);
    }
  };

  const renderOption = (o: Option) => {
    const hint = optionHint(o.value);
    const selected = isSelected(o.value);
    return (
      <button
        key={o.value}
        type="button"
        onClick={() => toggle(o.value)}
        aria-pressed={selected}
        className={
          'w-full rounded-lg border p-4 text-left transition-colors ' +
          (selected
            ? 'border-gray-900 bg-gray-50 dark:border-gray-100 dark:bg-neutral-800'
            : 'border-gray-300 hover:border-gray-500 dark:border-gray-700')
        }>
        <span className="block text-sm font-medium">
          {optionLabel(o.value)}
        </span>
        {hint && (
          <span className="mt-1 block text-xs text-gray-500">{hint}</span>
        )}
      </button>
    );
  };

  return (
    <div>
      {optionGroups ? (
        <div className="space-y-6">
          {optionGroups.map((g) => (
            <div key={g.groupKey}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                {groupTitle(g.groupKey)}
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {g.options.map(renderOption)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {(options ?? []).map(renderOption)}
        </div>
      )}
      {error && (
        <p className="mt-2 text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}