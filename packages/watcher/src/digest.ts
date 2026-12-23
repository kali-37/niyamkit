// SPDX-License-Identifier: Apache-2.0
import { inertMarkdown } from "./clean.js";
import { ALARM_AFTER, type Change, type Notice, type PageReport } from "./model.js";

/** Words in a title that suggest a change to a rule: tax, act, ordinance, rules, rate, allowance… */
const TELLING =
  /(?:कर|दर)(?!\p{M}|खास्त|बन्दी)|ऐन|अध्यादेश|नियमावली|विधेयक|राजपत्र|भत्ता|सामाजिक सुरक्षा|पारिश्रमिक|संशोधन/u;

/** GitHub refuses longer texts, and nobody works through more than this. */
const LONGEST_BODY = 60_000;
const MOST_LINES = 50;

export const looksRelevant = ({ title }: Notice): boolean => TELLING.test(title);

const line = ({ title, date, url }: Notice): string =>
  `- [ ] ${date} BS: ${inertMarkdown(title)} ([open](${url}))`;

const describe = (change: Change): string => {
  if (change.kind === "table") return `- [ ] The table itself changed ([open](${change.url}))`;
  if (change.kind === "gap") {
    return `- [ ] Every notice on the page is new, so some may have been missed. Look at the [older pages](${change.url}) too.`;
  }
  if (change.kind === "unreadable") {
    return `- [ ] Entries whose date or title could not be read: ${change.count} ([open](${change.url}))`;
  }
  if (change.kind === "new") return line(change.notice);
  const what = change.before.file === change.notice.file ? "title or date" : "attached file";
  return `${line(change.notice)}, ${what} changed`;
};

const isWorthReading = (change: Change): boolean =>
  "notice" in change ? looksRelevant(change.notice) : true;

const section = ({ page, changes }: PageReport): string => {
  const affects = page.affects.map((id) => `\`${id}\``).join(", ");
  const telling = changes.filter(isWorthReading);
  const rest = changes.length - telling.length;
  const unlisted = telling.length - MOST_LINES;
  return [
    `### ${page.name}`,
    `May affect: ${affects}`,
    "",
    ...telling.slice(0, MOST_LINES).map(describe),
    ...(unlisted > 0 ? [`- [ ] ${unlisted} more to check on the [page itself](${page.url})`] : []),
    ...(rest > 0 ? [`- ${rest} more that do not look like a change of law`] : []),
  ].join("\n");
};

/** Cuts between two lines, so that no link or word is torn apart. */
export const shorten = (body: string): string => {
  if (body.length <= LONGEST_BODY) return body;
  const end = body.lastIndexOf("\n", LONGEST_BODY);
  return `${body.slice(0, end)}\n\n**The list was cut here. Look at the pages themselves.**`;
};

export interface Digest {
  readonly title: string;
  readonly body: string;
}

/**
 * Writes the text of an issue for a person to work through, or nothing when there is no news.
 * It never proposes a value: a person reads the source and changes the rule.
 */
export const digest = (reports: readonly PageReport[]): Digest | undefined => {
  const changed = reports.filter(({ changes }) => changes.some(isWorthReading));
  const silent = reports.filter(({ state }) => state.failures === ALARM_AFTER);
  if (changed.length === 0 && silent.length === 0) return undefined;
  const count = changed.reduce(
    (sum, { changes }) => sum + changes.filter(isWorthReading).length,
    0,
  );
  return {
    title:
      count > 0
        ? `Law watch: ${count} to check`
        : `Law watch: ${silent.length} ${silent.length === 1 ? "page has" : "pages have"} gone silent`,
    body: shorten(
      [
        "Read each source yourself before you change a rule. The titles below were copied from government sites and are not verified.",
        ...changed.map(section),
        ...(silent.length > 0
          ? [
              "### Not reachable",
              silent
                .map(
                  ({ page, state }) =>
                    `- ${page.name}: failed ${state.failures} times in a row, ${inertMarkdown(state.lastProblem ?? "no reason known")}`,
                )
                .join("\n"),
            ]
          : []),
      ].join("\n\n"),
    ),
  };
};

/** The latest notices of all pages, newest first, for use as a news feed. */
export const latestNotices = (
  reports: readonly PageReport[],
  most: number,
): readonly (Notice & { readonly from: string; readonly relevant: boolean })[] =>
  reports
    .flatMap(({ page, state }) =>
      state.notices.map((notice) => ({
        ...notice,
        from: page.name,
        relevant: looksRelevant(notice),
      })),
    )
    .toSorted((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1))
    .slice(0, most);
