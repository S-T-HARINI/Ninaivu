import { translationsEn } from './translations.en';
import { translationsTa } from './translations.ta';
import type { LanguageCode } from '../types/common';

export type TranslationDict = typeof translationsEn;

export function getTranslations(lang: LanguageCode) {
  return lang === 'ta' ? translationsTa : translationsEn;
}
