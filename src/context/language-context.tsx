"use client";

import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { translations } from '@/lib/translations';

type Language = 'en' | 'ur';
type Translations = typeof translations.en;

interface LanguageContextType {
  language: Language;
  setLanguage: Dispatch<SetStateAction<Language>>;
  t: (key: keyof Translations) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    if (language === 'ur') {
      document.documentElement.lang = 'ur';
      document.documentElement.dir = 'rtl';
      document.body.classList.add('font-urdu');
      document.body.classList.remove('font-body');
    } else {
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
      document.body.classList.remove('font-urdu');
      document.body.classList.add('font-body');
    }
  }, [language]);

  const t = (key: keyof Translations): string => {
    return translations[language][key] || translations['en'][key];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
