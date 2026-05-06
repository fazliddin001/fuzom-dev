'use client';
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type Language = 'en' | 'uz' | 'ru' | 'tr' | 'ar' | 'es' | 'de' | 'fr' | 'zh' | 'ja';

export interface LanguageInfo {
  code: Language;
  label: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
  flag: string;
}

export const LANGUAGES: LanguageInfo[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', dir: 'ltr', flag: '🇺🇸' },
  { code: 'uz', label: 'Uzbek', nativeLabel: "O'zbek", dir: 'ltr', flag: '🇺🇿' },
  { code: 'ru', label: 'Russian', nativeLabel: 'Русский', dir: 'ltr', flag: '🇷🇺' },
  { code: 'tr', label: 'Turkish', nativeLabel: 'Türkçe', dir: 'ltr', flag: '🇹🇷' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', dir: 'rtl', flag: '🇸🇦' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', dir: 'ltr', flag: '🇪🇸' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', dir: 'ltr', flag: '🇩🇪' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', dir: 'ltr', flag: '🇫🇷' },
  { code: 'zh', label: 'Chinese', nativeLabel: '中文', dir: 'ltr', flag: '🇨🇳' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', dir: 'ltr', flag: '🇯🇵' },
];

type Translations = Record<string, string>;

interface LanguageContextType {
  language: Language;
  languageInfo: LanguageInfo;
  setLanguage: (lang: Language) => void;
  t: (key: string, fallback?: string) => string;
  isRTL: boolean;
  translationReady: boolean;
  translationError: boolean;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

const translationCache: Partial<Record<Language, Translations>> = {};
let enFallback: Translations = {};

async function loadTranslations(lang: Language): Promise<{ data: Translations; error?: string }> {
  if (translationCache[lang]) return { data: translationCache[lang]! };
  try {
    const res = await fetch(`/locales/${lang}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    translationCache[lang] = data;
    return { data };
  } catch (err: any) {
    return { data: enFallback, error: err?.message || 'Load failed' };
  }
}

async function loadEnFallback(): Promise<Translations> {
  if (translationCache['en']) { enFallback = translationCache['en']; return enFallback; }
  try {
    const res = await fetch('/locales/en.json');
    if (!res.ok) throw new Error('Failed to load en');
    const data = await res.json();
    translationCache['en'] = data;
    enFallback = data;
    return data;
  } catch { return {}; }
}

function applyDocumentDir(info: LanguageInfo) {
  if (typeof document !== 'undefined') {
    document.documentElement.dir = info.dir;
    document.documentElement.lang = info.code;
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [translations, setTranslations] = useState<Translations>({});
  const [ready, setReady] = useState(false);
  const [translationError, setTranslationError] = useState(false);

  useEffect(() => {
    const init = async () => {
      await loadEnFallback();
      const saved = (typeof window !== 'undefined' ? localStorage.getItem('lang') : null) as Language | null;
      const initial: Language = (saved && LANGUAGES.find(l => l.code === saved)) ? saved as Language : 'en';
      const info = LANGUAGES.find(l => l.code === initial) || LANGUAGES[0];
      applyDocumentDir(info);
      setLanguageState(initial);
      const { data, error } = await loadTranslations(initial);
      if (error && initial !== 'en') {
        // Log translation failure (lazy import to avoid circular deps)
        try {
          const { logger } = await import('@/lib/logger');
          logger.translationLoadFailure(initial, error);
        } catch { /* ignore */ }
        setTranslationError(true);
      }
      setTranslations({ ...enFallback, ...data });
      setReady(true);
    };
    init();
  }, []);

  const setLanguage = useCallback(async (lang: Language) => {
    setLanguageState(lang);
    if (typeof localStorage !== 'undefined') localStorage.setItem('lang', lang);
    const info = LANGUAGES.find(l => l.code === lang) || LANGUAGES[0];
    applyDocumentDir(info);
    const { data, error } = await loadTranslations(lang);
    if (error && lang !== 'en') {
      try {
        const { logger } = await import('@/lib/logger');
        logger.translationLoadFailure(lang, error);
      } catch { /* ignore */ }
      setTranslationError(true);
    } else {
      setTranslationError(false);
    }
    setTranslations({ ...enFallback, ...data });
  }, []);

  const t = useCallback((key: string, fallback?: string): string => {
    if (!key) return fallback ?? '';
    // 1. Current language translation
    if (translations[key] !== undefined && translations[key] !== '') return translations[key];
    // 2. English fallback
    if (enFallback[key] !== undefined && enFallback[key] !== '') return enFallback[key];
    // 3. Provided fallback string
    if (fallback !== undefined) return fallback;
    // 4. Log missing key and return key itself (never blank)
    if (typeof window !== 'undefined') {
      import('@/lib/logger').then(({ logger }) => {
        logger.missingTranslationKey(key, language, fallback);
      }).catch(() => { /* ignore */ });
    }
    return key;
  }, [translations, language]);

  const languageInfo = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  const isRTL = languageInfo.dir === 'rtl';

  return (
    <LanguageContext.Provider value={{ language, languageInfo, setLanguage, t, isRTL, translationReady: ready, translationError }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'en' as Language,
      languageInfo: LANGUAGES[0],
      setLanguage: (_lang: Language) => {},
      t: (key: string, fallback?: string) => fallback ?? key,
      isRTL: false,
      translationReady: true,
      translationError: false,
    };
  }
  return ctx;
}
