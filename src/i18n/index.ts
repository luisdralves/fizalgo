import type pt from './pt.json';

// Shape of a locale bundle, used for typing prop slices passed to client components.
// Runtime access is via getDict() (server) / useTranslation() (client), not a static import.
export type I18N = typeof pt;
