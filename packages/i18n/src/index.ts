import en from './locales/en.json';
import ur from './locales/ur.json';

export type Locale = 'en' | 'ur';

export const translations = {
  en,
  ur,
} as const;

export function isRTL(locale: Locale): boolean {
  return locale === 'ur';
}

export function getTranslation(locale: Locale) {
  return translations[locale] || translations.en;
}
