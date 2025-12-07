'use client';

import { usePathname, useRouter } from 'next/navigation';
import { translations, type Language } from '../i18n/translations';

/**
 * Translation hook for easy access to translations
 * Usage: const { t, language, changeLanguage } = useTranslation();
 */
export function useTranslation() {
  const pathname = usePathname();
  const router = useRouter();

  // Extract language from pathname
  const getLanguage = (): Language => {
    const lang = pathname.split('/')[1];
    if (lang === 'ht' || lang === 'en' || lang === 'es') {
      return lang;
    }
    return 'ht'; // Default
  };

  const language = getLanguage();

  /**
   * Translate a key
   * @param key - Dot notation path (e.g., 'auth.login.title')
   * @param params - Optional parameters for interpolation
   */
  const t = (key: string, params?: Record<string, string>): string => {
    const keys = key.split('.');
    let value: any = translations[language];

    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k];
      } else {
        console.warn(`Translation key not found: ${key} for language ${language}`);
        return key; // Return key if not found
      }
    }

    if (typeof value !== 'string') {
      console.warn(`Translation value is not a string: ${key}`);
      return key;
    }

    // Replace parameters if any
    if (params) {
      let result = value;
      Object.entries(params).forEach(([paramKey, paramValue]) => {
        result = result.replace(`{{${paramKey}}}`, paramValue);
      });
      return result;
    }

    return value;
  };

  /**
   * Change language and navigate to new URL
   * @param newLang - New language code
   */
  const changeLanguage = (newLang: Language) => {
    const pathParts = pathname.split('/');
    pathParts[1] = newLang; // Replace language segment
    const newPath = pathParts.join('/');
    router.push(newPath);
  };

  /**
   * Get current language display name
   */
  const getLanguageName = (lang: Language): string => {
    const names = {
      ht: '🇭🇹 Kreyòl',
      en: '🇺🇸 English',
      es: '🇪🇸 Español',
    };
    return names[lang];
  };

  return {
    t,
    language,
    changeLanguage,
    getLanguageName,
  };
}

