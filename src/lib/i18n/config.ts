/**
 * Internationalization Configuration
 * Multi-language support for Gallery 2.0 platform
 * Requirements: 8.1, 8.4 - International markets and website integration
 */

export const locales = ['en', 'zh', 'ja', 'ko', 'de', 'fr', 'ar'] as const;
export type Locale = typeof locales[number];

export const defaultLocale: Locale = 'en';

// Locale display names
export const localeNames: Record<Locale, string> = {
  en: 'English',
  zh: '中文',
  ja: '日本語',
  ko: '한국어',
  de: 'Deutsch',
  fr: 'Français',
  ar: 'العربية'
};

// Regional configurations for international markets
export const regionConfig = {
  'en': {
    region: 'North America',
    currency: 'USD',
    areaUnit: 'ft2' as const,
    dateFormat: 'MM/dd/yyyy',
    numberFormat: 'en-US'
  },
  'zh': {
    region: 'East Asia',
    currency: 'CNY',
    areaUnit: 'm2' as const,
    dateFormat: 'yyyy/MM/dd',
    numberFormat: 'zh-CN'
  },
  'ja': {
    region: 'East Asia',
    currency: 'JPY',
    areaUnit: 'm2' as const,
    dateFormat: 'yyyy/MM/dd',
    numberFormat: 'ja-JP'
  },
  'ko': {
    region: 'East Asia',
    currency: 'KRW',
    areaUnit: 'm2' as const,
    dateFormat: 'yyyy.MM.dd',
    numberFormat: 'ko-KR'
  },
  'de': {
    region: 'Europe',
    currency: 'EUR',
    areaUnit: 'm2' as const,
    dateFormat: 'dd.MM.yyyy',
    numberFormat: 'de-DE'
  },
  'fr': {
    region: 'Europe',
    currency: 'EUR',
    areaUnit: 'm2' as const,
    dateFormat: 'dd/MM/yyyy',
    numberFormat: 'fr-FR'
  },
  'ar': {
    region: 'Middle East',
    currency: 'AED',
    areaUnit: 'm2' as const,
    dateFormat: 'dd/MM/yyyy',
    numberFormat: 'ar-AE'
  }
} as const;

export function getRegionConfig(locale: Locale) {
  return regionConfig[locale] || regionConfig.en;
}