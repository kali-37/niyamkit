// SPDX-License-Identifier: Apache-2.0
/** The JSON files of values, by name, with `fiscal-years.json` among them. */
export type Files = Readonly<Record<string, Readonly<Record<string, unknown>>>>;

export class NewYearProblem extends Error {
  override readonly name = "NewYearProblem";
}

const YEARS_FILE = "fiscal-years.json";
const SHORTEST = 364;
const LONGEST = 367;
const DAY_IN_MS = 86_400_000;

interface Year {
  readonly start: string;
  readonly end: string;
}
interface RawParam {
  readonly gaps?: readonly unknown[];
}

/** 2083/84 is followed by 2084/85, and 2098/99 by 2099/00. */
const nextName = (name: string): string => {
  const next = Number(name.slice(0, 4)) + 1;
  return `${next}/${String((next + 1) % 100).padStart(2, "0")}`;
};

const inDays = ({ start, end }: Year): number => (Date.parse(end) - Date.parse(start)) / DAY_IN_MS;

const readYear = (years: Readonly<Record<string, Year>>, name: string, end: string): Year => {
  const [last, { end: start } = { end: "" }] = Object.entries(years).at(-1) ?? [""];
  if (name !== nextName(last)) throw new NewYearProblem(`The next year is ${nextName(last)}`);
  const year = { start, end };
  const isYear =
    /^\d{4}-\d{2}-\d{2}$/.test(end) && inDays(year) >= SHORTEST && inDays(year) <= LONGEST;
  if (!isYear) throw new NewYearProblem(`${end} is not about a year after ${start}`);
  return year;
};

const awaitReview = (param: RawParam, name: string): RawParam => ({
  ...param,
  gaps: [
    ...(param.gaps ?? []),
    {
      years: [name, name],
      reason: {
        en: `Nobody has reviewed this value for ${name} yet`,
        ne: `आर्थिक वर्ष ${name} का लागि यो मान कसैले जाँचेको छैन`,
      },
    },
  ],
});

/**
 * Opens a new fiscal year. Each value gets a gap for it and never a copy of last year's number:
 * a copy would look like law that somebody has checked.
 */
export const addYear = (files: Files, name: string, end: string): Files => {
  const years = files[YEARS_FILE] as Readonly<Record<string, Year>>;
  const year = readYear(years, name, end);
  return Object.fromEntries(
    Object.entries(files).map(([file, content]) => [
      file,
      file === YEARS_FILE
        ? { ...content, [name]: year }
        : Object.fromEntries(
            Object.entries(content).map(([id, param]) => [
              id,
              awaitReview(param as RawParam, name),
            ]),
          ),
    ]),
  );
};
