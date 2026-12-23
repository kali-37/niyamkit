// SPDX-License-Identifier: Apache-2.0
/** Exact rational numbers on bigint. No floating point is used anywhere in the engine. */
export interface Ratio {
  readonly num: bigint;
  /** Always positive, and coprime with `num`. */
  readonly den: bigint;
}

/** Longest digit string accepted before a bigint is built, so hostile input cannot burn CPU. */
const MAX_LITERAL_LENGTH = 40;

const abs = (n: bigint): bigint => (n < 0n ? -n : n);

const gcd = (a: bigint, b: bigint): bigint => {
  let [x, y] = [abs(a), abs(b)];
  while (y !== 0n) [x, y] = [y, x % y];
  return x;
};

export const ratio = (num: bigint, den = 1n): Ratio => {
  if (den === 0n) throw new RangeError("Ratio denominator must not be zero");
  const sign = den < 0n ? -1n : 1n;
  const divisor = gcd(num, den) || 1n;
  return { num: (sign * num) / divisor, den: (sign * den) / divisor };
};

export const ZERO: Ratio = ratio(0n);

export const add = (a: Ratio, b: Ratio): Ratio =>
  ratio(a.num * b.den + b.num * a.den, a.den * b.den);
export const subtract = (a: Ratio, b: Ratio): Ratio =>
  ratio(a.num * b.den - b.num * a.den, a.den * b.den);
export const multiply = (a: Ratio, b: Ratio): Ratio => ratio(a.num * b.num, a.den * b.den);

/** Negative when a < b, zero when equal, positive when a > b. */
export const compare = (a: Ratio, b: Ratio): -1 | 0 | 1 => {
  const difference = a.num * b.den - b.num * a.den;
  return difference < 0n ? -1 : difference > 0n ? 1 : 0;
};

/** Parses an exact literal: `"0.27"`, `"-3"` or `"1/3"`. */
export const parseRatio = (text: string): Ratio => {
  if (text.length > MAX_LITERAL_LENGTH) throw new SyntaxError("Number is too long");
  const fraction = /^(-?\d+)\/(\d+)$/.exec(text);
  if (fraction?.[1] !== undefined && fraction[2] !== undefined) {
    return ratio(BigInt(fraction[1]), BigInt(fraction[2]));
  }
  const decimal = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text);
  if (decimal?.[2] === undefined) throw new SyntaxError(`Not an exact number: "${text}"`);
  const digits = decimal[3] ?? "";
  const magnitude = BigInt(decimal[2] + digits);
  return ratio(decimal[1] === "-" ? -magnitude : magnitude, 10n ** BigInt(digits.length));
};

/** Exact text form that `parseRatio` reads back: a decimal when finite, else `"n/d"`. */
export const formatRatio = (value: Ratio): string => {
  let places = 0;
  for (let scale = 1n; scale % value.den !== 0n; scale *= 10n) {
    places += 1;
    if (places > 12) return `${value.num}/${value.den}`;
  }
  if (places === 0) return value.num.toString();
  const scaled = (value.num * 10n ** BigInt(places)) / value.den;
  const digits = abs(scaled)
    .toString()
    .padStart(places + 1, "0");
  return `${scaled < 0n ? "-" : ""}${digits.slice(0, -places)}.${digits.slice(-places)}`;
};

export type Rounding = "floor" | "ceil" | "halfUp";

/** Rounds to a whole number. The mode is mandatory, because the law has to choose it. */
export const roundToInteger = (value: Ratio, mode: Rounding): bigint => {
  const shifted = mode === "halfUp" ? add(value, ratio(1n, 2n)) : value;
  const truncated = shifted.num / shifted.den;
  const isExact = truncated * shifted.den === shifted.num;
  if (isExact) return truncated;
  if (mode === "ceil") return shifted.num > 0n ? truncated + 1n : truncated;
  return shifted.num < 0n ? truncated - 1n : truncated;
};
