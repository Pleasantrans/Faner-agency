/**
 * i18n System for FANER AGENCY
 * Supports HT (Kreyòl), EN (English), ES (Español)
 */

export type Language = 'HT' | 'EN' | 'ES';

export const DEFAULT_LANGUAGE: Language = 'HT';

export const SUPPORTED_LANGUAGES: Language[] = ['HT', 'EN', 'ES'];

export const LANGUAGE_NAMES: Record<Language, string> = {
  HT: 'Kreyòl Ayisyen',
  EN: 'English',
  ES: 'Español',
};

// Load translations dynamically
let translations: Record<string, any> = {};

export async function loadTranslations(lang: Language): Promise<void> {
  try {
    const module = await import(`../i18n/${lang.toLowerCase()}.json`);
    translations = module.default;
  } catch (error) {
    console.error(`Failed to load translations for ${lang}:`, error);
    // Fallback to default language
    if (lang !== DEFAULT_LANGUAGE) {
      await loadTranslations(DEFAULT_LANGUAGE);
    }
  }
}

export function t(key: string, params?: Record<string, string>): string {
  const keys = key.split('.');
  let value: any = translations;

  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return key; // Return key if translation not found
    }
  }

  if (typeof value !== 'string') {
    return key;
  }

  // Replace params if provided
  if (params) {
    return value.replace(/\{\{(\w+)\}\}/g, (match: string, paramKey: string) => {
      return params[paramKey] || match;
    });
  }

  return value;
}

export function getLanguageFromPath(pathname: string): Language {
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0]?.toUpperCase();
  
  if (SUPPORTED_LANGUAGES.includes(firstSegment as Language)) {
    return firstSegment as Language;
  }
  
  return DEFAULT_LANGUAGE;
}

export function getPathWithoutLanguage(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0]?.toUpperCase();
  
  if (SUPPORTED_LANGUAGES.includes(firstSegment as Language)) {
    return '/' + segments.slice(1).join('/');
  }
  
  return pathname;
}

