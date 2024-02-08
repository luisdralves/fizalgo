import i18n from '@/i18n';
import type { Task } from '@prisma/client';

export const stringifyFreq = ({ n, everyN, everySpan }: Pick<Task, 'n' | 'everyN' | 'everySpan'>) =>
  `${n} ${i18n.common.labels.time[n === 1 ? 'singular' : 'plural']} ${
    everyN === 1
      ? `${i18n.common.labels.by} ${i18n.common.labels.span[everySpan].singular}`
      : `${i18n.common.labels.every} ${everyN} ${i18n.common.labels.span[everySpan].plural}`
  }`;
