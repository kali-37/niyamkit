// SPDX-License-Identifier: Apache-2.0
import {
  compare,
  parseRatio,
  type Ratio,
  type Rounding,
  ratio,
  roundToInteger,
  ZERO,
} from "./ratio.js";

/** An exact amount, held in paisa (1 rupee = 100 paisa). It may be fractional until rounded. */
export interface Money {
  readonly paisa: Ratio;
}

const PAISA_PER_RUPEE = 100n;
/** Up to 13 digits of rupees (NPR 9.99 trillion) and at most 2 decimals. */
const MONEY_PATTERN = /^\d{1,13}(?:\.\d{1,2})?$/;

export const money = (paisa: Ratio): Money => ({ paisa });
export const rupees = (whole: bigint | number): Money =>
  money(ratio(BigInt(whole) * PAISA_PER_RUPEE));
export const NO_MONEY: Money = money(ZERO);

export const compareMoney = (a: Money, b: Money): -1 | 0 | 1 => compare(a.paisa, b.paisa);
export const isPositive = (amount: Money): boolean => amount.paisa.num > 0n;

/** Parses non-negative rupees such as `"1000000"` or `"2500.50"`. */
export const parseMoney = (text: string): Money => {
  if (!MONEY_PATTERN.test(text)) {
    throw new SyntaxError("Expected rupees as text, up to 13 digits and 2 decimals");
  }
  const value = parseRatio(text);
  return money(ratio(value.num * PAISA_PER_RUPEE, value.den));
};

export const roundMoney = (amount: Money, to: "paisa" | "rupee", mode: Rounding): Money => {
  const unit = to === "rupee" ? PAISA_PER_RUPEE : 1n;
  const units = roundToInteger(ratio(amount.paisa.num, amount.paisa.den * unit), mode);
  return money(ratio(units * unit));
};

/** Rupees with two decimals. A fraction of a paisa is rounded half up, for display only. */
export const formatMoney = (amount: Money): string => {
  const paisa = roundToInteger(amount.paisa, "halfUp");
  const digits = (paisa < 0n ? -paisa : paisa).toString().padStart(3, "0");
  return `${paisa < 0n ? "-" : ""}${digits.slice(0, -2)}.${digits.slice(-2)}`;
};
