import * as basedatefns from 'date-fns';
import { enGB, pt } from 'date-fns/locale';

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

export { formatDistanceToNow };
