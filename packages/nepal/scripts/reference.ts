// SPDX-License-Identifier: Apache-2.0
import { type Encoded, encodeAny, type Param } from "@niyamkit/engine";
import { rules, sources } from "@niyamkit/nepal";

const text = (value: Encoded): string =>
  Array.isArray(value)
    ? value
        .map(({ upTo, rate }) => `${upTo === null ? "above" : `to ${upTo}`}: ${rate}`)
        .join("<br>")
    : String(value);

const rowsOf = ({ kind, entries }: Param): string[] =>
  entries.map(({ period, value, status, force, citations, note, alternatives, checked }) => {
    const other = alternatives?.map((alternative) => text(encodeAny(kind, alternative.value)));
    const cells = [
      period.start,
      period.end,
      text(encodeAny(kind, value)) + (other ? `<br>or ${other.join(" or ")}` : ""),
      status,
      force,
      citations
        .map(
          ({ source, locator, method }) => `[${source.id}](#${source.id}) ${locator} (${method})`,
        )
        .join("<br>"),
      checked ? `${checked.by}, ${checked.on}` : "no one yet",
      note?.en ?? "",
    ];
    return `| ${cells.map((cell) => cell.replaceAll("|", "\\|")).join(" | ")} |`;
  });

const gapsOf = ({ gaps = [] }: Param): string[] =>
  gaps.map(({ period, reason }) => `No value from ${period.start} to ${period.end}: ${reason.en}.`);

const section = (param: Param): string =>
  [
    `### ${param.label.en}`,
    `${param.label.ne} · \`${param.id}\``,
    [
      "| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |",
      "| --- | --- | --- | --- | --- | --- | --- | --- |",
      ...rowsOf(param),
    ].join("\n"),
    ...gapsOf(param),
  ].join("\n\n");

/** The page docs/parameters.md. A test compares it with the rules, so it cannot fall behind. */
export const writeReference = (): string => {
  const params = [...rules.nodes.values()].filter((node) => node.node === "param");
  const list = [...sources.values()].map(
    ({ id, title, publisher, url, readOn, currentUntil }) =>
      `| <a id="${id}"></a>${id} | [${title}](${url}) | ${publisher} | ${readOn} | ${currentUntil} |`,
  );
  return `${[
    "# Every value and its source",
    "Written by `pnpm reference` from the rules. Do not edit it by hand.",
    'Money is in rupees and rates are shares of one, so 0.01 is 1%. The word after a source says how that place was read: from the page itself (`eye`) or from extracted text (`machine`). "Checked by" names the person who has compared the value with its source. So far an AI has read every value and no person has.',
    ...params.map(section),
    "## Sources",
    [
      "| Id | Title | Publisher | Read on | Covers the law until |",
      "| --- | --- | --- | --- | --- |",
      ...list,
    ].join("\n"),
  ].join("\n\n")}\n`;
};
