import React, { createContext, useContext, useMemo, useState } from 'react';
import en from './locales/en';
import bn from './locales/bn';
import hi from './locales/hi';
import { merge, coverage, type Strings, type Translation } from './types';
import {
  LOCALES,
  LANGS,
  DEFAULT_LANG,
  descriptorFor,
  fallbackChain,
  type Lang,
  type LocaleDescriptor,
} from './registry';

export type { Lang, LocaleDescriptor };
export type { Strings };
export { LANGS, LOCALES, descriptorFor };

/**
 * The language layer.
 *
 * Two separate problems live here and they must not be conflated:
 *
 *   **UI strings** are ours. They ship with the app, they are complete for
 *   English, and a missing key is a bug we can fix in this repo. `t` resolves
 *   them, always returning something — the merge below guarantees `t` is a
 *   complete `Strings` no matter how partial the active locale is.
 *
 *   **Content strings** are the plant records. They are authored, reviewed and
 *   released on a different cadence, and most of them are English-only today.
 *   `L` resolves those, and `isFallback` reports when it had to fall back so the
 *   caller can label it — per the localization strategy, a fallback is labelled,
 *   never silently substituted and never machine translated.
 *
 * Adding a language touches none of this. Register it, write a partial locale,
 * done.
 */

/** Every locale file, keyed by code. The one place these are wired up. */
const TRANSLATIONS: Record<Lang, Translation> = { en, bn, hi };

export type LocalizedText = { en?: string; hi?: string; bn?: string } | string | undefined;

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Complete UI strings for the active language, with fallbacks already applied. */
  t: Strings;
  /** The active locale's descriptor — script, numerals, translation status. */
  locale: LocaleDescriptor;
  /** How much of the UI is genuinely in this language, 0–1. */
  uiCoverage: number;
  /** Resolve authored plant content for the active language. */
  L: (value: LocalizedText) => string | undefined;
  /** True when content exists but not in the active language. */
  isFallback: (value: LocalizedText) => boolean;
  /**
   * Resolve a controlled-vocabulary slug (`free-draining`, `red-spider-mite`).
   *
   * Unknown slugs degrade to the de-slugged form rather than vanishing, so new
   * content is readable before it is translated.
   */
  term: (slug?: string) => string | undefined;
  /** A localised month list, e.g. "June, July, November". */
  monthList: (months?: number[]) => string | undefined;
};

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({
  initialLang = DEFAULT_LANG,
  children,
}: {
  initialLang?: Lang;
  children: React.ReactNode;
}) {
  const [lang, setLang] = useState<Lang>(initialLang);

  const value = useMemo<Ctx>(() => {
    // Walk the fallback chain from the furthest ancestor inwards, so nearer
    // locales overwrite further ones and English is always the floor. The result
    // is complete, which is what lets every screen keep reading `t.navGarden`
    // instead of threading a lookup and a default through every call site.
    const chain = fallbackChain(lang).reverse();
    const t = chain.reduce<Strings>((acc, code) => merge(acc, TRANSLATIONS[code]), en as Strings);

    const L = (value: LocalizedText) => {
      if (value == null) return undefined;
      if (typeof value === 'string') return value.trim() || undefined;
      const own = value[lang as keyof typeof value]?.trim();
      if (own) return own;
      // Deliberate fallback order: English is the authoring language, so it is
      // the only reliable fallback. We never fall back to Hindi for a Bengali
      // reader — a different Indian language is not a helpful substitute.
      return value.en?.trim() || undefined;
    };

    const isFallback = (value: LocalizedText) => {
      if (value == null || typeof value === 'string') return false;
      const own = value[lang as keyof typeof value]?.trim();
      return !own && !!value.en?.trim();
    };

    const term = (slug?: string) => {
      if (!slug) return undefined;
      return t.term[slug] ?? slug.replace(/-/g, ' ');
    };

    const monthList = (months?: number[]) => {
      if (!months?.length) return undefined;
      return months
        .filter((m) => m >= 1 && m <= 12)
        .map((m) => t.monthNames[m - 1])
        .join(', ');
    };

    return {
      lang,
      setLang,
      t,
      locale: descriptorFor(lang),
      uiCoverage: coverage(TRANSLATIONS[lang]),
      L,
      isFallback,
      term,
      monthList,
    };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang(): Ctx {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
}

/**
 * The language list for Settings, with an honest label for each.
 *
 * Computed rather than hardcoded — this is the payoff for the registry. Adding a
 * language makes it appear here with the right native name, the right numerals
 * and the right coverage badge, without touching the screen.
 */
export function languageOptions(t: Strings) {
  return LANGS.map((code) => {
    const d = descriptorFor(code);
    const pct = Math.round(coverage(TRANSLATIONS[code]) * 100);
    return {
      code,
      label: d.nativeName,
      status: d.status,
      note:
        d.status === 'complete'
          ? undefined
          : d.status === 'draft'
            ? t.langDraft
            : t.langPartial(pct),
      coverage: pct,
    };
  });
}
