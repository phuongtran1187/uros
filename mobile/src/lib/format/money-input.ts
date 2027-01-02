import { INTL_LOCALE, type Locale } from './locale';
import { minorDigits } from './money';

// Money typed by the owner: digits, the locale's grouping and decimal marks.
// Everything stays in integer minor units; no float ever holds an amount.

type Marks = { group: string; decimal: string };

const marksCache = new Map<Locale, Marks>();

/** Grouping and decimal marks of the locale ('.' and ',' in vi; ',' and '.' in en). */
export function numberMarks(locale: Locale): Marks {
  let marks = marksCache.get(locale);
  if (!marks) {
    const parts = new Intl.NumberFormat(INTL_LOCALE[locale]).formatToParts(12345.6);
    marks = {
      group: parts.find((p) => p.type === 'group')?.value ?? ',',
      decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
    };
    marksCache.set(locale, marks);
  }
  return marks;
}

type Draft = { whole: string; decimal: boolean; fraction: string };

/**
 * Reads what was typed: digits before the locale's decimal mark are the whole
 * part, at most `minorDigits` digits after it are the fraction. Grouping marks
 * and other characters are ignored. A zero-decimal currency (VND) has no fraction.
 */
function readDraft(text: string, currency: string, locale: Locale): Draft {
  const digits = minorDigits(currency);
  const { decimal } = numberMarks(locale);
  const at = digits > 0 ? text.indexOf(decimal) : -1;
  const wholeText = at === -1 ? text : text.slice(0, at);
  const fractionText = at === -1 ? '' : text.slice(at + 1);
  return {
    whole: wholeText.replace(/\D/g, '').replace(/^0+(?=\d)/, ''),
    decimal: at !== -1,
    fraction: fractionText.replace(/\D/g, '').slice(0, digits),
  };
}

function group(whole: string, mark: string): string {
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, mark);
}

/** Largest amount accepted: integer minor units must stay exact in a JS number. */
const MAX_MINOR = Number.MAX_SAFE_INTEGER;

/** Typed text → integer minor units, or null when nothing (or too much) was typed. */
export function parseMoneyInput(text: string, currency: string, locale: Locale): number | null {
  const draft = readDraft(text, currency, locale);
  if (!draft.whole && !draft.fraction) return null;
  const digits = minorDigits(currency);
  const minorText = (draft.whole || '0') + draft.fraction.padEnd(digits, '0');
  const minor = Number(minorText);
  return Number.isSafeInteger(minor) && minor <= MAX_MINOR ? minor : null;
}

/**
 * Cleans text while typing: groups the whole part and keeps a trailing decimal
 * mark or partial fraction ("12," stays "12,"), so the field never jumps.
 */
export function cleanMoneyInput(text: string, currency: string, locale: Locale): string {
  const draft = readDraft(text, currency, locale);
  const marks = numberMarks(locale);
  const whole = draft.whole ? group(draft.whole, marks.group) : draft.decimal ? '0' : '';
  return draft.decimal ? `${whole}${marks.decimal}${draft.fraction}` : whole;
}

/** Integer minor units → the text the field shows at rest (grouped, all minor digits, no symbol). */
export function moneyInputText(minor: number | null, currency: string, locale: Locale): string {
  if (minor === null) return '';
  if (!Number.isSafeInteger(minor) || minor < 0) {
    throw new Error(`amount_minor must be a non-negative integer, got ${minor}`);
  }
  const digits = minorDigits(currency);
  const marks = numberMarks(locale);
  const text = String(minor).padStart(digits + 1, '0');
  const whole = group(text.slice(0, text.length - digits), marks.group);
  return digits > 0 ? `${whole}${marks.decimal}${text.slice(-digits)}` : whole;
}

/** The currency symbol on its own (₫, $), and whether the locale puts it after the amount. */
export function currencyAffix(
  currency: string,
  locale: Locale,
): { symbol: string; after: boolean } {
  const parts = new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: 'currency',
    currency,
  }).formatToParts(1);
  const symbolAt = parts.findIndex((p) => p.type === 'currency');
  const numberAt = parts.findIndex((p) => p.type === 'integer');
  return { symbol: parts[symbolAt]?.value ?? currency, after: symbolAt > numberAt };
}
