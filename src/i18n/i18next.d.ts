import 'i18next';
import type pt from './pt.json';

// Type-safe t() keys/returns, inferred from the Portuguese (reference) bundle.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof pt };
  }
}
