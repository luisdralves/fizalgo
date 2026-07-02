import type { Division, Task } from '@/db/types';
import type { I18N } from '@/i18n';

export type TaskWithDivision = Task & { division: Division };

export type FormI18n = Pick<I18N['add']['form'], 'actions' | 'fields' | 'messages'> & {
  labels: Pick<I18N['common']['labels'], 'every' | 'span' | 'time' | 'timeOfDay' | 'today' | 'yesterday' | 'and'>;
};
