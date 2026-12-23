// SPDX-License-Identifier: Apache-2.0
import { createHash } from "node:crypto";
import { Parser } from "htmlparser2";
import { findBsDate } from "./bs-date.js";
import { cleanText } from "./clean.js";
import { type Notice, WatchProblem } from "./model.js";

/** The sites share one content system, which numbers every notice: `/content/13645/some-words/`. */
const CONTENT_PATH = /^\/content\/(\d{1,9})(?:\/|$)/;
const HEADING = /^h[1-6]$/;
const IGNORED = new Set(["script", "style", "noscript", "template"]);

/** Real pages are 6 to 8 deep. The work of the parser grows with depth, so a limit keeps it short. */
const DEEPEST = 1000;

interface Handlers {
  readonly open: (name: string, href: string | undefined) => void;
  readonly text: (text: string) => void;
  readonly close: (name: string) => void;
}

/** Walks through a page. Text that a reader does not see, such as scripts, is left out. */
const walk = (html: string, { open, text, close }: Handlers): void => {
  let depth = 0;
  let ignored = 0;
  const parser = new Parser({
    onopentag: (name, attributes) => {
      depth += 1;
      if (depth > DEEPEST) throw new WatchProblem("The page is nested too deeply");
      if (IGNORED.has(name)) ignored += 1;
      open(name, attributes.href);
    },
    ontext: (part) => {
      if (ignored === 0) text(part);
    },
    onclosetag: (name) => {
      depth -= 1;
      if (IGNORED.has(name)) ignored -= 1;
      close(name);
    },
  });
  parser.end(html);
};

interface Draft {
  id?: string;
  file?: string;
  texts: string[];
  heading?: string;
}

const hash = (text: string): string => createHash("sha256").update(text).digest("hex").slice(0, 16);

/** The notice number in a link, if the link stays on the same site. */
const contentId = (href: string, base: URL): string | undefined => {
  const url = URL.parse(href.trim(), base);
  return url?.origin === base.origin ? CONTENT_PATH.exec(url.pathname)?.[1] : undefined;
};

/** The path of an attached file. The query is left out, because it may change with each visit. */
const filePath = (href: string, base: URL): string | undefined => {
  const path = URL.parse(href.trim(), base)?.pathname;
  return path !== undefined && /\.(?:pdf|docx?|xlsx?)$/i.test(path) ? path : undefined;
};

const isShorter = (text: string, than: string): boolean => text.length < than.length;

/** Splits the texts of a group into the date and the title. A title may mention a date too. */
const dateAndTitle = ({ texts, heading }: Draft): { date?: string; title: string } => {
  const dated = texts.filter((text) => findBsDate(text) !== undefined);
  const dateText = dated.reduce(
    (best, text) => (isShorter(text, best) ? text : best),
    dated[0] ?? "",
  );
  const longest = texts
    .filter((text) => text !== dateText)
    .reduce((best, text) => (isShorter(best, text) ? text : best), "");
  const date = findBsDate(dateText);
  return { title: heading ?? longest, ...(date === undefined ? {} : { date }) };
};

const toNotice = (draft: Draft, base: URL): Notice | undefined => {
  const { date, title } = dateAndTitle(draft);
  if (draft.id === undefined || date === undefined || title === "") return undefined;
  return {
    id: draft.id,
    title,
    date,
    // Rebuilt from the number alone, so that nothing else from the page ends up in a link.
    url: `${base.origin}/content/${draft.id}/`,
    ...(draft.file === undefined ? {} : { file: draft.file }),
  };
};

/**
 * Collects the text of a page in groups: one group for each table row, and one for each card, which
 * starts at a heading. Both layouts are in use on the sites.
 */
class Collector {
  readonly rows: Draft[] = [];
  readonly cards: Draft[] = [];
  readonly #base: URL;
  #current: Draft | undefined;
  #text = "";
  #inRow = false;
  #inHeading = false;

  constructor(base: URL) {
    this.#base = base;
  }

  open(name: string, href: string | undefined): void {
    if (name === "tr") {
      this.#flush();
      this.#inRow = true;
      this.#start(this.rows);
    } else if (HEADING.test(name) && !this.#inRow) {
      this.#flush();
      this.#inHeading = true;
      this.#start(this.cards);
    } else if (["td", "th", "p", "li", "div"].includes(name)) this.#flush();
    if (name === "a" && href !== undefined) this.#link(href);
  }

  text(text: string): void {
    this.#text += text;
  }

  close(name: string): void {
    if (HEADING.test(name) && this.#inHeading) {
      const heading = cleanText(this.#text);
      if (this.#current && heading !== "") this.#current.heading = heading;
      this.#text = "";
      this.#inHeading = false;
    }
    if (["td", "th", "p", "li", "div"].includes(name)) this.#flush();
    if (name === "tr") {
      this.#flush();
      this.#inRow = false;
      this.#current = undefined;
    }
  }

  #start(group: Draft[]): void {
    this.#current = { texts: [] };
    group.push(this.#current);
  }

  #flush(): void {
    const text = cleanText(this.#text);
    this.#text = "";
    if (text !== "") this.#current?.texts.push(text);
  }

  #link(href: string): void {
    if (!this.#current) return;
    const id = contentId(href, this.#base);
    // A card ends at its heading's link; a link further on belongs to the next card.
    if (id !== undefined && (this.#inRow || this.#inHeading)) this.#current.id ??= id;
    const path = filePath(href, this.#base);
    if (path !== undefined) this.#current.file ??= hash(path);
  }
}

const collect = (html: string, base: URL): Collector => {
  const collector = new Collector(base);
  walk(html, {
    open: (name, href) => collector.open(name, href),
    text: (text) => collector.text(text),
    close: (name) => collector.close(name),
  });
  return collector;
};

export interface List {
  readonly notices: readonly Notice[];
  /** Entries with a notice number but no readable date or title. */
  readonly unreadable: number;
}

/** Reads the notices on a list page. An empty result is a problem, never "no news". */
export const parseList = (html: string, address: string): List => {
  const base = new URL(address);
  const { rows, cards } = collect(html, base);
  // Below a table, cards show related notices from other lists. They are not part of this list.
  const isTable = rows.some((row) => dateAndTitle(row).date !== undefined);
  const entries = (isTable ? rows : cards).filter(({ id }) => id !== undefined);
  const read = entries.map((draft) => toNotice(draft, base));
  const notices = read.filter((notice) => notice !== undefined);
  if (notices.length === 0) throw new WatchProblem("No dated notice found; the layout may be new");
  const byId = new Map(notices.toReversed().map((notice) => [notice.id, notice]));
  return { notices: [...byId.values()].reverse(), unreadable: read.length - notices.length };
};

const tidy = (text: string): string => text.normalize("NFC").replace(/\s+/g, " ").trim();

/** The words of each table row. A table inside a cell counts as part of that cell. */
const tableRows = (html: string): string[][] => {
  const rows: string[][] = [];
  let depth = 0;
  let cell = "";
  const isOuter = (): boolean => depth === 1;
  walk(html, {
    open: (name) => {
      if (name === "table") depth += 1;
      else if (isOuter() && name === "tr") rows.push([]);
      else if (isOuter() && (name === "td" || name === "th")) cell = "";
    },
    text: (text) => {
      if (depth > 0) cell += text;
    },
    close: (name) => {
      if (isOuter() && (name === "td" || name === "th")) {
        rows.at(-1)?.push(tidy(cell));
        cell = "";
      }
      if (name === "table") depth -= 1;
    },
  });
  return rows.filter((row) => row.some((text) => text !== ""));
};

/** Fingerprint of the words in a page's tables. Layout changes do not affect it. */
export const hashTable = (html: string, address: string): string => {
  const rows = tableRows(html);
  if (rows.length < 2) throw new WatchProblem(`No table with rows found at ${address}`);
  return hash(JSON.stringify(rows));
};
