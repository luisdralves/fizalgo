import type { I18N } from './index';

export const getTitle = (navigation: I18N['common']['navigation'], path: string) =>
  [navigation.find(({ href }) => href === path)?.label, 'fizalgo'].filter(Boolean).join(' - ');
