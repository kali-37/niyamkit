// SPDX-License-Identifier: Apache-2.0
/** Spellings that government sites use for the months of the Bikram Sambat calendar. */
const MONTHS: readonly (readonly string[])[] = [
  ["वैशाख", "बैशाख"],
  ["जेठ", "जेष्ठ", "ज्येष्ठ"],
  ["असार", "अषाढ", "आषाढ"],
  ["साउन", "श्रावण"],
  ["भदौ", "भाद्र"],
  ["असोज", "आश्विन"],
  ["कात्तिक", "कार्तिक"],
  ["मंसिर", "मङ्सिर", "मार्ग"],
  ["पुस", "पुष", "पौष"],
  ["माघ"],
  ["फागुन", "फाल्गुण", "फाल्गुन"],
  ["चैत", "चैत्र"],
];

const NUMBER_OF = new Map(
  MONTHS.flatMap((names, index) => names.map((name) => [name, index + 1] as const)),
);
// Longest first, so that "चैत्र" is not read as "चैत".
const NAMES = [...NUMBER_OF.keys()].toSorted((a, b) => b.length - a.length).join("|");
const DAY_FIRST = new RegExp(`([०-९\\d]{1,2})\\s+(${NAMES})\\s*,?\\s*([०-९\\d]{4})`, "u");
const MONTH_FIRST = new RegExp(`(${NAMES})\\s+([०-९\\d]{1,2})\\s*,?\\s*([०-९\\d]{4})`, "u");
const DEVANAGARI_ZERO = 0x0966;

const toNumber = (digits: string): number =>
  Number(
    digits.replace(/[०-९]/gu, (digit) => String((digit.codePointAt(0) ?? 0) - DEVANAGARI_ZERO)),
  );

/**
 * Finds a date such as "२२ साउन, २०८३" or "मंसिर २६, २०८३, शुक्रबार १४:५९".
 * @returns The date as `2083-04-22` in the Bikram Sambat calendar, which sorts as text.
 */
export const findBsDate = (text: string): string | undefined => {
  const dayFirst = DAY_FIRST.exec(text);
  const monthFirst = dayFirst ? null : MONTH_FIRST.exec(text);
  const [day, month, year] = dayFirst
    ? [dayFirst[1], dayFirst[2], dayFirst[3]]
    : [monthFirst?.[2], monthFirst?.[1], monthFirst?.[3]];
  if (day === undefined || month === undefined || year === undefined) return undefined;
  const parts = [toNumber(year), NUMBER_OF.get(month) ?? 0, toNumber(day)] as const;
  // The longest month of this calendar has 32 days.
  if (parts[0] < 2000 || parts[0] > 2200 || parts[2] < 1 || parts[2] > 32) return undefined;
  return parts.map((part) => String(part).padStart(2, "0")).join("-");
};
