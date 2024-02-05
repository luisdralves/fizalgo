import { setDefaultOptions } from 'date-fns';
import { pt } from 'date-fns/locale';

if (process.env.NEXT_PUBLIC_LOCALE === 'pt') {
  setDefaultOptions({ locale: pt });
}

export * from 'date-fns';
import * as basedatefns from 'date-fns';

const formatDistanceToNow = (...params: Parameters<typeof basedatefns.formatDistanceToNow>) =>
  basedatefns.formatDistanceToNow(...params).replace('aproximadamente ', '');
export { formatDistanceToNow };
