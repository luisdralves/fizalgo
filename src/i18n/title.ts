import i18n from './index';

export const getTitle = (path: string) =>
  [i18n.common.navigation.find(({ href }) => href === path)?.label, 'fizalgo'].filter(Boolean).join(' - ');
