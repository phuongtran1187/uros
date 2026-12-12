import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './locales/en';
import { vi } from './locales/vi';

export const LANGUAGES = ['en', 'vi'] as const;
export type Language = (typeof LANGUAGES)[number];

/** BCP 47 tags for Intl — used by lib/format, not by i18next. */
export const LOCALE_TAG: Record<Language, string> = {
  en: 'en-US',
  vi: 'vi-VN',
};

export const LANGUAGE_LABEL: Record<Language, string> = {
  en: 'English',
  vi: 'Tiếng Việt',
};

function isLanguage(value: string | undefined): value is Language {
  return !!value && (LANGUAGES as readonly string[]).includes(value);
}

/** Device language if we support it, English otherwise. */
function resolveInitialLanguage(): Language {
  const code = getLocales()[0]?.languageCode ?? undefined;
  return isLanguage(code) ? code : 'en';
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    vi: { translation: vi },
  },
  lng: resolveInitialLanguage(),
  fallbackLng: 'en',
  // React Native has no XSS surface — escaping would mangle Vietnamese text.
  interpolation: { escapeValue: false },
  returnNull: false,
  // No compatibilityJSON needed: Hermes ships full Intl on both platforms,
  // so i18next's v4 plural resolution via Intl.PluralRules works natively.
});

export function currentLanguage(): Language {
  return isLanguage(i18n.language) ? i18n.language : 'en';
}

export function setLanguage(language: Language) {
  // TODO: persist once react-native-mmkv is installed. Today this resets on
  // reload and falls back to the device locale.
  return i18n.changeLanguage(language);
}

export default i18n;
