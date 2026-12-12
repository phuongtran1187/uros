import type { Translations } from './locales/en';

/**
 * Makes t() key-checked: t('finance.balance') compiles, t('finance.balnce')
 * does not. Without this, every key is `string` and typos ship silently.
 */
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: Translations };
    returnNull: false;
  }
}
