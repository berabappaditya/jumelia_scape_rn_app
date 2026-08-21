import en from './locales/en';

/**
 * The string contract.
 *
 * English is the source of truth, so the type is derived from it rather than
 * declared separately. A hand-written interface would drift from the file it
 * describes on the first busy afternoon; this cannot.
 */
export type Strings = typeof en;

/**
 * What a translation is allowed to be.
 *
 * Deep-partial, on purpose. A locale that has translated the navigation and
 * nothing else is a legitimate, useful locale — it renders in the reader's
 * language where it can and falls back where it cannot, with the fallback
 * labelled. Requiring completeness before a language can exist is why Hindi sat
 * at "out of scope" for months instead of at "34 % done".
 *
 * Functions and arrays are replaced wholesale, never merged: half a sentence
 * function is not a sentence, and a partially translated month list would render
 * six English months among six Bengali ones.
 */
export type Translation = DeepPartial<Strings>;

export type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly unknown[]
    ? T
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

/** A plain object we are willing to merge key-by-key. */
const isMergeable = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && typeof v !== 'function';

/**
 * Overlay a translation onto a base, returning a complete `Strings`.
 *
 * The result is always complete, which is what lets every call site keep reading
 * `t.navGarden` directly instead of threading a lookup function and a fallback
 * through two hundred call sites.
 */
export function merge(base: Strings, overlay: Translation | undefined): Strings {
  if (!overlay) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(overlay as Record<string, unknown>)) {
    if (v === undefined || v === '') continue;
    const b = (base as Record<string, unknown>)[k];
    out[k] = isMergeable(v) && isMergeable(b) ? merge(b as Strings, v as Translation) : v;
  }
  return out as Strings;
}

/**
 * Every leaf path in a strings object, dotted.
 *
 * Used by the coverage checker and by the Settings badge. A "leaf" is anything
 * that is not a plain object — so a function, an array and a string all count as
 * one translatable unit, which matches how a translator actually works.
 */
export function leafKeys(obj: unknown, prefix = ''): string[] {
  if (!isMergeable(obj)) return prefix ? [prefix] : [];
  return Object.entries(obj).flatMap(([k, v]) =>
    leafKeys(v, prefix ? `${prefix}.${k}` : k)
  );
}

/** How much of the contract a translation actually covers, 0–1. */
export function coverage(overlay: Translation | undefined): number {
  const total = leafKeys(en).length;
  if (!total) return 1;
  const have = new Set(leafKeys(overlay ?? {}));
  const covered = leafKeys(en).filter((k) => have.has(k)).length;
  return covered / total;
}
