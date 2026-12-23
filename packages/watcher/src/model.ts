// SPDX-License-Identifier: Apache-2.0

/** A public page to look at. `list` pages hold notices; a `table` page holds the values itself. */
export interface WatchedPage {
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly kind: "list" | "table";
  /** Programs of the rules package that this page can affect. */
  readonly affects: readonly string[];
}

export interface Notice {
  /** The number that the site gives the notice, unique within the site. */
  readonly id: string;
  readonly title: string;
  /** Publication date in the Bikram Sambat calendar, such as `2083-08-26`. */
  readonly date: string;
  readonly url: string;
  /** Hash of the attached file's address. It changes when a site replaces the file. */
  readonly file?: string;
}

/** A new or changed notice that looks like a change of law, for the reader to open. */
export interface ToRead extends Notice {
  /** The name of the page that listed it. */
  readonly from: string;
  readonly affects: readonly string[];
}

/** What is remembered about one page between runs. */
export interface PageState {
  readonly notices: readonly Notice[];
  readonly tableHash?: string;
  /** How many entries of the list had no date or title that could be read. */
  readonly unreadable?: number;
  readonly lastSuccess?: string;
  readonly failures: number;
  readonly lastProblem?: string;
}

export type Change =
  | { readonly kind: "new"; readonly notice: Notice }
  | { readonly kind: "edited"; readonly notice: Notice; readonly before: Notice }
  | { readonly kind: "table"; readonly url: string }
  /** More entries than before could not be read, so news may hide among them. */
  | { readonly kind: "unreadable"; readonly url: string; readonly count: number }
  /** Nothing on the page was known, so notices may have been missed in between. */
  | { readonly kind: "gap"; readonly url: string };

export interface PageReport {
  readonly page: WatchedPage;
  /** `baseline` is the first successful look, when there is nothing to compare with. */
  readonly outcome: "baseline" | "unchanged" | "changed" | "failed";
  readonly changes: readonly Change[];
  readonly state: PageState;
}

/** After this many failed runs in a row, a quiet watcher is itself news. */
export const ALARM_AFTER = 3;

export class WatchProblem extends Error {
  override readonly name = "WatchProblem";
}
