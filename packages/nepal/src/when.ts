// SPDX-License-Identifier: Apache-2.0
import { type Label, type Period, period } from "@niyamkit/engine";
import { fiscalYear, fiscalYears } from "./fiscal-year.js";
import type { Problem } from "./problem.js";

/**
 * The time a question is about, in one of three forms. `to` is the first day that no longer counts.
 */
export type When =
  | { readonly fiscalYear: string }
  | { readonly on: string }
  | { readonly from: string; readonly to: string };

/** The span of time that one answer of a program covers. */
export type Per = "year" | "month" | "day";

const DAY_IN_MS = 86_400_000;
/** The longest month of the Bikram Sambat calendar. */
const LONGEST_MONTH = 32;

const WRONG_LENGTH: Readonly<Record<Per, Label>> = {
  year: {
    en: "This is worked out for a whole fiscal year. Give one, such as 2083/84",
    ne: "यो गणना पूरा आर्थिक वर्षका लागि हुन्छ। आर्थिक वर्ष दिनुहोस्, जस्तै २०८३/८४",
  },
  month: {
    en: "This is worked out for one month. Give a day in that month",
    ne: "यो गणना एक महिनाका लागि हुन्छ। त्यो महिनाको एउटा दिन दिनुहोस्",
  },
  day: {
    en: "This depends on the day of the payment. Give that day",
    ne: "यो भुक्तानी भएको दिनमा भर पर्छ। त्यो दिन दिनुहोस्",
  },
};
const NOT_A_TIME: Label = {
  en: "Give the time as a fiscal year, a day, or a first and a last day",
  ne: "समय आर्थिक वर्ष, एक दिन, वा सुरु र अन्त्यको मिति गरी दिनुहोस्",
};

const daysIn = ({ start, end }: Period): number =>
  (Date.parse(end) - Date.parse(start)) / DAY_IN_MS;
const nextDay = (day: string): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + DAY_IN_MS).toISOString().slice(0, 10);

const isWholeYear = (when: Period): boolean =>
  fiscalYears.some((name) => {
    const year = fiscalYear(name);
    return year?.start === when.start && year.end === when.end;
  });

const hasRightLength = (per: Per, when: Period): boolean => {
  if (per === "year") return isWholeYear(when);
  return daysIn(when) <= (per === "month" ? LONGEST_MONTH : 1);
};

const readSpan = (when: When): Period | undefined => {
  if ("fiscalYear" in when) return fiscalYear(when.fiscalYear);
  try {
    return "on" in when ? period(when.on, nextDay(when.on)) : period(when.from, when.to);
  } catch {
    return undefined;
  }
};

/** Turns the time of a question into a period that fits the program. */
export const resolvePeriod = (
  when: When,
  per: Per,
):
  | { readonly ok: true; readonly period: Period }
  | { readonly ok: false; readonly problem: Problem } => {
  const span = readSpan(when);
  if (!span) {
    const problem: Problem =
      "fiscalYear" in when
        ? { code: "YEAR_NOT_COVERED", covered: fiscalYears }
        : { code: "WRONG_TIME", reason: NOT_A_TIME };
    return { ok: false, problem };
  }
  return hasRightLength(per, span)
    ? { ok: true, period: span }
    : { ok: false, problem: { code: "WRONG_TIME", reason: WRONG_LENGTH[per] } };
};
