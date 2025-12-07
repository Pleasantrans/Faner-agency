'use client';

import { useState } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import { Globe, Check } from 'lucide-react';
import { type Language } from '../../i18n/translations';

export function LanguageSwitcher() {
  const { language, changeLanguage, getLanguageName } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const languages: Language[] = ['ht', 'en', 'es'];

  const languageNames = {
    ht: { flag: '🇭🇹', name: 'Kreyòl Ayisyen', short: 'HT' },
    en: { flag: '🇺🇸', name: 'English', short: 'EN' },
    es: { flag: '🇪🇸', name: 'Español', short: 'ES' },
  };

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900/50 border border-slate-800 text-slate-300 hover:border-slate-700 hover:text-slate-100 transition-all text-sm"
      >
        <Globe className="w-4 h-4" />
        <span className="font-medium">{languageNames[language].short}</span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Menu */}
          <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
            <div className="p-2 border-b border-slate-800 bg-slate-900/50">
              <p className="text-xs font-semibold text-slate-400 uppercase px-2 py-1">
                Select Language
              </p>
            </div>
            
            <div className="p-1">
              {languages.map((lang) => {
                const isSelected = lang === language;
                const langInfo = languageNames[lang];

                return (
                  <button
                    key={lang}
                    onClick={() => {
                      changeLanguage(lang);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left ${
                      isSelected
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                        : 'hover:bg-slate-800/50 text-slate-300'
                    }`}
                  >
                    <span className="text-2xl">{langInfo.flag}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{langInfo.name}</p>
                      <p className="text-xs text-slate-500">{langInfo.short}</p>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="p-2 border-t border-slate-800 bg-slate-900/50">
              <p className="text-xs text-slate-500 text-center">
                {languageNames[language].name}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Compact version for mobile/header
 */
export function LanguageSwitcherCompact() {
  const { language, changeLanguage } = useTranslation();

  const languages: { value: Language; label: string }[] = [
    { value: 'ht', label: '🇭🇹 HT' },
    { value: 'en', label: '🇺🇸 EN' },
    { value: 'es', label: '🇪🇸 ES' },
  ];

  return (
    <select
      value={language}
      onChange={(e) => changeLanguage(e.target.value as Language)}
      className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-400 focus:ring focus:ring-emerald-500/20 cursor-pointer"
    >
      {languages.map((lang) => (
        <option key={lang.value} value={lang.value}>
          {lang.label}
        </option>
      ))}
    </select>
  );
}

