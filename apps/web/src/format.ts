// SPDX-License-Identifier: Apache-2.0
import {
  type Choice,
  type Encoded,
  formatMoney,
  money,
  multiply,
  parseMoney,
  type Ratio,
  ratio,
} from "@niyamkit/engine";
import { type Language, WORDS } from "./words.js";

const DEVANAGARI = "०१२३४५६७८९";

/** Turns "१२,००,०००" or "Rs 12,00,000/-" into "1200000". Leaves mistakes in, to be reported. */
export const plainNumber = (typed: string): string =>
  typed
    .trim()
    .replace(/[०-९]/gu, (digit) => String(DEVANAGARI.indexOf(digit)))
    .replace(/^(?:rs\.?|npr|रु\.?)\s*/iu, "")
    .replace(/\s*\/-$/, "")
    .replace(/[,\s]/g, "");

/** Multiplies an amount in text form. Text that is no amount comes back as it is. */
export const scaleMoney = (amount: string, factor: Ratio): string => {
  try {
    return formatMoney(money(multiply(parseMoney(amount).paisa, factor)));
  } catch {
    return amount;
  }
};
export const perMonth = (yearly: string): string => scaleMoney(yearly, ratio(1n, 12n));

/** Groups digits the Nepali way: 12,45,000. Works on text, so no amount is too large. */
export const groupDigits = (digits: string): string => {
  const [whole = "", decimals] = digits.split(".");
  const grouped =
    whole.length <= 3
      ? whole
      : `${whole.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ",")},${whole.slice(-3)}`;
  return decimals === undefined || /^0*$/.test(decimals) ? grouped : `${grouped}.${decimals}`;
};

export const showMoney = (amount: string, language: Language): string =>
  `${language === "ne" ? "रु" : "Rs"} ${groupDigits(amount)}`;

const showRate = (rate: string): string => {
  if (rate.includes("/")) return rate;
  const [whole = "0", decimals = ""] = rate.split(".");
  const shifted = `${whole}${decimals.padEnd(2, "0").slice(0, 2)}`.replace(/^0+(?=\d)/, "");
  const rest = decimals.slice(2).replace(/0+$/, "");
  return `${shifted}${rest && `.${rest}`}%`;
};

const showLimit = (upTo: string | null, language: Language): string => {
  if (upTo === null) return WORDS.aboveThat[language];
  const amount = showMoney(upTo, language);
  return language === "ne" ? `${amount} सम्म` : `Up to ${amount}`;
};

const showBands = (bands: Exclude<Encoded, string | boolean>, language: Language): string =>
  bands.map(({ upTo, rate }) => `${showLimit(upTo, language)}: ${showRate(rate)}`).join("; ");

export interface Shown {
  readonly kind: string;
  readonly choices?: readonly Choice[];
}

/** A value in the words of the page. */
export const showValue = ({ kind, choices }: Shown, value: Encoded, language: Language): string => {
  if (typeof value === "boolean") return WORDS[value ? "yes" : "no"][language];
  if (typeof value !== "string") return showBands(value, language);
  if (kind === "money") return showMoney(value, language);
  if (kind === "ratio") return showRate(value);
  return choices?.find(({ code }) => code === value)?.label[language] ?? value;
};
