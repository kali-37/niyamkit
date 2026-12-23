// SPDX-License-Identifier: Apache-2.0
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { digest, latestNotices, looksRelevant } from "./digest.js";
import { writeJson } from "./files.js";
import type { PageReport, ToRead, WatchedPage } from "./model.js";
import { type Surroundings, watch } from "./watch.js";

const MOST_NOTICES = 100;

/** The notices of the issue, newest first, for the reader to open. */
const toRead = (reports: readonly PageReport[]): readonly ToRead[] =>
  reports
    .flatMap(({ page, changes }) =>
      changes.flatMap((change) =>
        "notice" in change && looksRelevant(change.notice)
          ? [{ ...change.notice, from: page.name, affects: page.affects }]
          : [],
      ),
    )
    .toSorted((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));

/**
 * Looks at the pages once and writes what a person should see into the folder: `latest.json` with
 * the newest notices, `issue.json`, which stays empty when there is nothing to check, and
 * `to-read.json` with the notices of the issue.
 * @returns One line for each page, and whether every page failed.
 */
export const watchOnce = async (
  pages: readonly WatchedPage[],
  folder: string,
  surroundings: Surroundings,
): Promise<{ readonly lines: readonly string[]; readonly allFailed: boolean }> => {
  const reports = await watch(pages, surroundings);
  await writeJson(join(folder, "latest.json"), latestNotices(reports, MOST_NOTICES));
  const issue = digest(reports);
  await writeFile(join(folder, "issue.json"), issue ? JSON.stringify(issue) : "");
  await writeJson(join(folder, "to-read.json"), toRead(reports));
  const lines = reports.map(({ page, outcome, changes, state }) => {
    const why = outcome === "failed" ? `: ${state.lastProblem}` : ` (${changes.length} changes)`;
    return `${outcome.padEnd(9)} ${page.id}${why}`;
  });
  return { lines, allFailed: reports.every(({ outcome }) => outcome === "failed") };
};
