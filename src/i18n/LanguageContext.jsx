/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from './translations.js';

const STORAGE_KEY = 'portfolio_lang';
const SUPPORTED_LANGS = ['fr', 'en'];

function getInitialLang() {
  if (typeof window === 'undefined') return 'fr';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
  return 'fr';
}

function resolvePath(obj, path) {
  if (!obj || typeof path !== 'string') return undefined;
  return path.split('.').reduce((acc, part) => (acc != null ? acc[part] : undefined), obj);
}

function interpolate(value, vars) {
  if (typeof value !== 'string' || !vars) return value;
  return value.replace(/\{(\w+)\}/g, (_, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : `{${key}}`
  );
}

/**
 * Resolves a localized `{ fr, en }` object for the given language.
 * Returns raw values unchanged if they are already strings/arrays/primitives.
 */
export function pickLocalized(value, lang = 'fr') {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    if (Object.prototype.hasOwnProperty.call(value, lang)) {
      return value[lang];
    }
    if (Object.prototype.hasOwnProperty.call(value, 'fr')) {
      return value.fr;
    }
  }
  return value;
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getInitialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang]);

  const setLang = useCallback((nextLang) => {
    if (SUPPORTED_LANGS.includes(nextLang)) {
      setLangState(nextLang);
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'fr' ? 'en' : 'fr'));
  }, []);

  const t = useCallback(
    (path, vars) => {
      const currentDict = translations[lang] || translations.fr;
      let val = resolvePath(currentDict, path);
      if (val === undefined) {
        val = resolvePath(translations.fr, path);
      }
      if (val === undefined) return path;
      return interpolate(val, vars);
    },
    [lang]
  );

  const pick = useCallback((value) => pickLocalized(value, lang), [lang]);

  const contextValue = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang,
      t,
      pick,
      dict: translations[lang] || translations.fr,
    }),
    [lang, setLang, toggleLang, t, pick]
  );

  return <LanguageContext.Provider value={contextValue}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'fr',
      setLang: () => {},
      toggleLang: () => {},
      t: (path, vars) => {
        const val = resolvePath(translations.fr, path);
        return val === undefined ? path : interpolate(val, vars);
      },
      pick: (value) => pickLocalized(value, 'fr'),
      dict: translations.fr,
    };
  }
  return ctx;
}
