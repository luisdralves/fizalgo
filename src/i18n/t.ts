import get from 'lodash.get';

export const tReplacer = (string: string, values: Record<string, string> = {}) =>
  Object.entries(values).reduce((string, [key, value]) => string.replace(`{{${key}}}`, value), string);

export const t = (i18n: unknown, path: string, values: Record<string, string> = {}) =>
  tReplacer(get(i18n, path), values);
