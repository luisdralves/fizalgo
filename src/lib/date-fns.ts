import * as basedatefns from 'date-fns';
import { enGB, pt } from 'date-fns/locale';
import { type TimeOfDay, timeOfDayFromHours } from '@/config/time-of-day';

export * from 'date-fns';

// Map an app locale tag to a date-fns locale. Pass the result as the `locale` option to
// format()/formatDistanceToNow() so dates follow the runtime locale (no global default,
// which would be wrong under SSR with per-request locales).
export const dateFnsLocale = (tag: string) => (tag.startsWith('pt') ? pt : enGB);

const formatDistanceToNow = (...params: Parameters<typeof basedatefns.formatDistanceToNow>) =>
  basedatefns
    .formatDistanceToNow(...params)
    .replace('aproximadamente ', '')
    .replace('about ', '');

type MomentLabels = Record<TimeOfDay, string>;

// Executions carry only day + time-of-day granularity (each moment is stored at a fixed hour), so
// recency is phrased in those terms rather than a false-precision elapsed time. Today and yesterday
// name the moment; anything older falls back to day/week/month distance.
export const formatLastExecuted = (
  date: Date,
  labels: { today: MomentLabels; yesterday: MomentLabels },
  locale: basedatefns.Locale,
) => {
  const days = basedatefns.differenceInCalendarDays(new Date(), date);
  const moment = timeOfDayFromHours(date.getHours());

  if (days <= 0) return labels.today[moment];
  if (days === 1) return labels.yesterday[moment];
  return formatDistanceToNow(date, { addSuffix: true, locale });
};
