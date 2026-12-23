// SPDX-License-Identifier: Apache-2.0
/** A calendar date in the form YYYY-MM-DD. ISO dates sort correctly as text. */
export type ISODate = string & { readonly __brand: "ISODate" };

/** A half-open span of days: `start` is inside, `end` is the first day outside. */
export interface Period {
  readonly start: ISODate;
  readonly end: ISODate;
}

export const isoDate = (text: string): ISODate => {
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T00:00:00Z`) : undefined;
  const isReal =
    parsed && !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === text;
  if (!isReal) throw new SyntaxError(`Not a calendar date (YYYY-MM-DD): "${text}"`);
  return text as ISODate;
};

export const period = (start: string, end: string): Period => {
  const span = { start: isoDate(start), end: isoDate(end) };
  if (span.start >= span.end) throw new RangeError(`Period is empty: ${start} to ${end}`);
  return span;
};

export const covers = (outer: Period, inner: Period): boolean =>
  outer.start <= inner.start && inner.end <= outer.end;
export const overlaps = (a: Period, b: Period): boolean => a.start < b.end && b.start < a.end;
