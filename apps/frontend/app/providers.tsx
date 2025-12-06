'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { loadTranslations, getLanguageFromPath, type Language } from '../lib/i18n';
import { usePathname } from 'next/navigation';

interface I18nContextType {
  language: Language;
  t: (key: string, params?: Record<string, string>) => string;
}

const I18nContext = createContext<I18nContextType | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [language, setLanguage] = useState<Language>('HT');
  const [translationsLoaded, setTranslationsLoaded] = useState(false);

  useEffect(() => {
    // Extract language from pathname (ht, en, es)
    const segments = pathname.split('/').filter(Boolean);
    const firstSegment = segments[0]?.toLowerCase();
    
    let lang: Language = 'HT';
    if (firstSegment === 'ht') lang = 'HT';
    else if (firstSegment === 'en') lang = 'EN';
    else if (firstSegment === 'es') lang = 'ES';
    
    setLanguage(lang);
    loadTranslations(lang).then(() => {
      setTranslationsLoaded(true);
    });
  }, [pathname]);

  const t = (key: string, params?: Record<string, string>) => {
    if (!translationsLoaded) return key;
    // Import translation function dynamically
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { t: translate } = require('../lib/i18n');
    return translate(key, params);
  };

  return (
    <I18nContext.Provider value={{ language, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within Providers');
  }
  return context;
}
