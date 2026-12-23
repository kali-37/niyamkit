// SPDX-License-Identifier: Apache-2.0
import {
  type Alternative,
  type Citation,
  decode,
  type Entry,
  type Force,
  type Gap,
  isoDate,
  type Kind,
  type Label,
  type Param,
  type Period,
  period,
  type Source,
  STATUSES,
  type Status,
} from "@niyamkit/engine";
import rawSources from "./data/sources.json" with { type: "json" };
import { yearsFrom } from "./fiscal-year.js";

/** A span of time: whole fiscal years, first and last, or two dates for a change inside a year. */
interface RawSpan {
  readonly years?: readonly string[];
  readonly from?: string;
  readonly to?: string;
}
/** What the JSON files hold. People edit those files, so nothing in them is taken on trust. */
interface RawEntry extends RawSpan {
  readonly value: unknown;
  readonly status: string;
  readonly force: string;
  readonly citations: readonly {
    readonly source: string;
    readonly locator: string;
    readonly method?: string;
  }[];
  readonly note?: Label;
  readonly checked?: { readonly by: string; readonly on: string };
  readonly alternatives?: readonly { readonly value: unknown; readonly why: Label }[];
}
interface RawParam {
  readonly kind: string;
  readonly label: Label;
  readonly entries: readonly RawEntry[];
  readonly gaps?: readonly (RawSpan & { readonly reason: Label })[];
}
export type RawParams = Readonly<Record<string, RawParam>>;

const FORCES: readonly Force[] = ["act", "ordinance", "rule", "guidance", "assumption"];
const METHODS: readonly Source["method"][] = ["eye", "machine"];

const oneOf = <T extends string>(allowed: readonly T[], text: string): T => {
  const found = allowed.find((candidate) => candidate === text);
  if (found === undefined) throw new Error(`"${text}" is not one of: ${allowed.join(", ")}`);
  return found;
};

type RawSource = (typeof rawSources)[keyof typeof rawSources];
const loadSource = ([id, raw]: [string, RawSource]): [string, Source] => {
  if (!raw.url.startsWith("https://")) throw new Error(`Source ${id} needs an https address`);
  return [
    id,
    {
      ...raw,
      id,
      readOn: isoDate(raw.readOn),
      currentUntil: isoDate(raw.currentUntil),
      method: oneOf(METHODS, raw.method),
    },
  ];
};

/** Every publication that the rules rely on. */
export const sources: ReadonlyMap<string, Source> = new Map(
  Object.entries(rawSources).map(loadSource),
);

const loadSpan = ({ years, from, to }: RawSpan): Period => {
  if (years?.[0] !== undefined && years[1] !== undefined && years.length === 2) {
    return yearsFrom(years[0], years[1]);
  }
  if (from === undefined || to === undefined) throw new Error('Give "years" or "from" and "to"');
  return period(from, to);
};

const loadCitation = (raw: RawEntry["citations"][number]): Citation => {
  const source = sources.get(raw.source);
  if (!source) throw new Error(`Unknown source "${raw.source}"`);
  if (raw.locator === "") throw new Error(`Say where in "${raw.source}" the value stands`);
  return { source, locator: raw.locator, method: oneOf(METHODS, raw.method ?? source.method) };
};

const isGovernment = ({ url }: Source): boolean => /^https:\/\/[^/@]+\.gov\.np\//.test(url);

/**
 * "Official" is a promise: a government source states the value for the whole span. This stops
 * last year's source from vouching for this year.
 */
const assertOfficial = ({ period: { start, end }, citations }: Entry): void => {
  const isBacked = citations.some(
    ({ source }) => isGovernment(source) && source.currentUntil >= end,
  );
  if (!isBacked) throw new Error(`No government source is current until ${end} (from ${start})`);
};

const loadEntry = <K extends Kind>(kind: K, raw: RawEntry): Entry<K> => {
  const entry: Entry<K> = {
    period: loadSpan(raw),
    value: decode(kind, raw.value),
    status: oneOf<Status>(STATUSES, raw.status),
    force: oneOf(FORCES, raw.force),
    citations: raw.citations.map(loadCitation),
    ...(raw.note && { note: raw.note }),
    ...(raw.checked && { checked: { by: raw.checked.by, on: isoDate(raw.checked.on) } }),
    ...(raw.alternatives && {
      alternatives: raw.alternatives.map(
        ({ value, why }): Alternative<K> => ({ value: decode(kind, value), why }),
      ),
    }),
  };
  if (entry.status === "official") assertOfficial(entry);
  return entry;
};

const loadGap = (raw: NonNullable<RawParam["gaps"]>[number]): Gap => ({
  period: loadSpan(raw),
  reason: raw.reason,
});

/** Gives typed access to one JSON file of parameters. Throws when an id or a kind is wrong. */
export const paramsFrom =
  (file: RawParams, prefix: string) =>
  <K extends Kind>(name: string, kind: K): Param<K> => {
    const id = `${prefix}.param.${name}`;
    const raw = file[id];
    if (!raw) throw new Error(`No parameter ${id}`);
    if (raw.kind !== kind) throw new Error(`${id} holds a ${raw.kind}, not a ${kind}`);
    try {
      return {
        node: "param",
        id,
        kind,
        label: raw.label,
        entries: raw.entries.map((entry) => loadEntry(kind, entry)),
        gaps: (raw.gaps ?? []).map(loadGap),
      };
    } catch (cause) {
      throw new Error(`${id}: ${(cause as Error).message}`, { cause });
    }
  };
