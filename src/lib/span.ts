import type { Task } from '@/db/types';
import type { I18N } from '@/i18n';

type FreqLabels = Pick<I18N['common']['labels'], 'time' | 'by' | 'every' | 'span'>;

export const stringifyFreq = (labels: FreqLabels, { n, everyN, everySpan }: Pick<Task, 'n' | 'everyN' | 'everySpan'>) =>
  `${n} ${labels.time[n === 1 ? 'singular' : 'plural']} ${
    everyN === 1
      ? `${labels.by} ${labels.span[everySpan].singular}`
      : `${labels.every} ${everyN} ${labels.span[everySpan].plural}`
  }`;
