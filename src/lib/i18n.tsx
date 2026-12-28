import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { copy, type Copy, type Lang } from '../data/content';

const STORAGE_KEY = 'savva-lang';

interface LangValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Copy;
  price: (value: number) => string;
}

const LangContext = createContext<LangValue | null>(null);

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'fr') return saved;
  } catch {
    // Storage can be unavailable (private mode); fall back to the browser language.
  }
  return navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = copy[lang].title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', copy[lang].description);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Not being able to remember the choice is harmless.
    }
  }, [lang]);

  const formatter = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
  });

  return (
    <LangContext.Provider value={{ lang, setLang, t: copy[lang], price: (v) => formatter.format(v) }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang(): LangValue {
  const value = useContext(LangContext);
  if (!value) throw new Error('useLang must be used inside LangProvider');
  return value;
}
