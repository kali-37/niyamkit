// SPDX-License-Identifier: Apache-2.0
import { download, type Fetch } from "./download.js";
import {
  ALARM_AFTER,
  type Change,
  type Notice,
  type PageReport,
  type PageState,
  type WatchedPage,
  WatchProblem,
} from "./model.js";
import { hashTable, type List, parseList } from "./parse.js";
import { type CrawlRules, readRobots } from "./robots.js";

/** Everything from the outside world, so that tests can replace it. */
export interface Surroundings {
  readonly fetch: Fetch;
  readonly now: () => Date;
  readonly sleep: (seconds: number) => Promise<void>;
  readonly load: (pageId: string) => Promise<unknown>;
  readonly save: (pageId: string, state: PageState) => Promise<void>;
}

const AGENT = "niyamkit-watcher";
export const USER_AGENT = `${AGENT}/0.1 (open-source law change watcher; a few pages every 3 days)`;
/** Enough to compare with several pages of a list, and small enough to read by eye. */
const REMEMBERED = 200;
const NOTHING_KNOWN: PageState = { notices: [], failures: 0 };

export const crawlRules = async (get: Fetch, origin: string): Promise<CrawlRules> => {
  const { status, text } = await download(get, `${origin}/robots.txt`, USER_AGENT, "text/plain");
  if (status === 200) return readRobots(text, AGENT);
  // By the standard, a missing file allows everything, and any other answer means "stay out".
  if (status === 404 || status === 410) return readRobots("", AGENT);
  throw new WatchProblem(`robots.txt answered ${status}`);
};

const compareLists = (
  page: WatchedPage,
  before: PageState,
  { notices: found, unreadable }: List,
): Change[] => {
  const known = new Map(before.notices.map((notice) => [notice.id, notice]));
  const changes = found.flatMap((notice): Change[] => {
    const old = known.get(notice.id);
    if (!old) return [{ kind: "new", notice }];
    const isSame =
      old.title === notice.title && old.date === notice.date && old.file === notice.file;
    return isSame ? [] : [{ kind: "edited", notice, before: old }];
  });
  const allNew = found.every(({ id }) => !known.has(id));
  return [
    ...(allNew ? [{ kind: "gap", url: page.url } as const] : []),
    ...(unreadable > (before.unreadable ?? 0)
      ? [{ kind: "unreadable", url: page.url, count: unreadable } as const]
      : []),
    ...changes,
  ];
};

const merge = (before: readonly Notice[], found: readonly Notice[]): readonly Notice[] => {
  const ids = new Set(found.map(({ id }) => id));
  const all = [...found, ...before.filter(({ id }) => !ids.has(id))];
  // Never less than the page shows, or the rest would look new every day.
  return all.slice(0, Math.max(REMEMBERED, found.length));
};

const inspect = (page: WatchedPage, html: string, before: PageState) => {
  if (page.kind === "table") {
    const tableHash = hashTable(html, page.url);
    const changes: Change[] =
      tableHash === before.tableHash ? [] : [{ kind: "table", url: page.url }];
    return { changes, notices: before.notices, tableHash };
  }
  const list = parseList(html, page.url);
  return {
    changes: compareLists(page, before, list),
    notices: merge(before.notices, list.notices),
    unreadable: list.unreadable,
  };
};

const readPage = async (
  page: WatchedPage,
  rules: CrawlRules,
  before: PageState,
  { fetch, now }: Surroundings,
): Promise<PageReport> => {
  if (!rules.allows(new URL(page.url).pathname)) throw new WatchProblem("robots.txt forbids it");
  const { status, text } = await download(fetch, page.url, USER_AGENT, "text/html");
  if (status !== 200) throw new WatchProblem(`The site answered ${status}`);
  const { changes, ...content } = inspect(page, text, before);
  const state: PageState = { ...content, failures: 0, lastSuccess: now().toISOString() };
  if (before.lastSuccess === undefined) return { page, outcome: "baseline", changes: [], state };
  return { page, outcome: changes.length > 0 ? "changed" : "unchanged", changes, state };
};

const failed = (page: WatchedPage, before: PageState, error: unknown): PageReport => {
  // Only the kind of a foreign error is kept. Its text could hold anything.
  const reason =
    error instanceof WatchProblem
      ? error.message
      : `Could not be reached (${(error as Error).name})`;
  const state = { ...before, failures: before.failures + 1, lastProblem: reason };
  return { page, outcome: "failed", changes: [], state };
};

const isPageState = (value: unknown): value is PageState => {
  const { notices, failures } = (value ?? {}) as Partial<PageState>;
  return Array.isArray(notices) && Number.isInteger(failures);
};

/** What is known about a page. A damaged memory throws, and `watchPage` then starts it anew. */
const recall = async (page: WatchedPage, { load }: Surroundings): Promise<PageState> => {
  const saved = await load(page.id);
  if (saved === undefined) return NOTHING_KNOWN;
  if (!isPageState(saved)) throw new WatchProblem("What was remembered has the wrong form");
  return saved;
};

/** Reported at once, because news since the last run may be lost with the memory. */
const forgotten = (page: WatchedPage): PageReport =>
  failed(
    page,
    { ...NOTHING_KNOWN, failures: ALARM_AFTER - 1 },
    new WatchProblem("What was remembered is damaged. Look at the page yourself; it starts anew"),
  );

const watchPage = async (
  page: WatchedPage,
  rules: () => CrawlRules,
  surroundings: Surroundings,
): Promise<PageReport> => {
  let before: PageState;
  try {
    before = await recall(page, surroundings);
  } catch {
    return forgotten(page);
  }
  try {
    const allowed = rules();
    await surroundings.sleep(allowed.delaySeconds);
    return await readPage(page, allowed, before, surroundings);
  } catch (error) {
    return failed(page, before, error);
  }
};

/** Looks at the pages of one site, one after the other, with the delay that the site asks for. */
const watchSite = async (
  origin: string,
  pages: readonly WatchedPage[],
  surroundings: Surroundings,
): Promise<PageReport[]> => {
  let rules: () => CrawlRules;
  try {
    const found = await crawlRules(surroundings.fetch, origin);
    rules = () => found;
  } catch (error) {
    rules = () => {
      throw error;
    };
  }
  const reports: PageReport[] = [];
  for (const page of pages) {
    const report = await watchPage(page, rules, surroundings);
    await surroundings.save(page.id, report.state);
    reports.push(report);
  }
  return reports;
};

/** Looks once at every page. A page that fails never stops the others. */
export const watch = async (
  pages: readonly WatchedPage[],
  surroundings: Surroundings,
): Promise<readonly PageReport[]> => {
  const sites = Map.groupBy(pages, ({ url }) => new URL(url).origin);
  const reports = await Promise.all(
    [...sites].map(([origin, group]) => watchSite(origin, group, surroundings)),
  );
  return reports.flat();
};
