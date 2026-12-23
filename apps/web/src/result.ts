// SPDX-License-Identifier: Apache-2.0
import type { Encoded } from "@niyamkit/engine";
import {
  DISCLAIMER,
  type OtherReading,
  type Program,
  type Report,
  type ReportedValue,
  shortName,
} from "@niyamkit/nepal";
import { el } from "./dom.js";
import { perMonth, showMoney, showValue } from "./format.js";
import { type Language, STATUS_WORDS, WORDS } from "./words.js";

const NOTHING = "0.00";

const section = (title: string, ...items: readonly Node[]): HTMLElement | false =>
  items.length > 0 && el("section", {}, el("h3", {}, title), ...items);

const fold = (title: string, isOpen: boolean, ...items: readonly Node[]): HTMLElement =>
  el("details", { open: isOpen }, el("summary", {}, title), ...items);

const list = (texts: readonly string[]): HTMLElement =>
  el("ul", {}, ...texts.map((text) => el("li", {}, text)));

const headline = (program: Program, report: Report, language: Language): HTMLElement => {
  const [main] = program.outputs;
  const { name, meaning } = STATUS_WORDS[report.status];
  const value = report.results[shortName(main.id)] as Encoded;
  const monthly = program.per === "year" && typeof value === "string" && value !== NOTHING;
  const shown = showValue(main, value, language);
  return el(
    "div",
    // Gets the focus, so that a screen reader says the result and not the whole page of it.
    {
      class: "answer",
      tabindex: "-1",
      role: "group",
      "aria-label": `${main.label[language]}: ${shown}`,
    },
    el("h2", { class: "headline-label", id: "result-title" }, main.label[language]),
    el("p", { class: "headline" }, shown),
    monthly && el("p", {}, `${WORDS.monthly[language]} ${showMoney(perMonth(value), language)}`),
    el(
      "p",
      { class: "trust" },
      el("span", { class: `badge ${report.status}` }, name[language]),
      ` ${meaning[language]}`,
    ),
    report.values.some(({ checkedBy }) => checkedBy === null) &&
      el("p", { class: "trust" }, WORDS.aiChecked[language]),
  );
};

/** The other result, or the first part that changes when the headline stays the same. */
const reading = (program: Program, { why, results }: OtherReading, language: Language) => {
  const changed = program.outputs.filter(({ id }) => results[shortName(id)] !== undefined);
  const [first] = changed;
  if (!first) return el("p", {}, why[language]);
  const shown = showValue(first, results[shortName(first.id)] as Encoded, language);
  const isHeadline = first === program.outputs[0];
  return el(
    "p",
    { class: "reading" },
    `${why[language]}: `,
    !isHeadline && `${first.label[language]} `,
    el("strong", {}, shown),
  );
};

const otherReadings = (program: Program, report: Report, language: Language) => {
  const found = report.otherReadings.map((other) => reading(program, other, language));
  const isSettled = report.status === "official" || report.status === "secondary";
  if (found.length === 0 && !isSettled) {
    return el("p", { class: "same" }, WORDS.sameEitherWay[language]);
  }
  return section(WORDS.otherReadings[language], ...found);
};

/** The parts of the result. Parts that are zero would only make the list longer. */
const breakdown = (program: Program, report: Report, language: Language) => {
  const [, ...others] = program.outputs;
  const rows = others.flatMap((node) => {
    const value = report.results[shortName(node.id)] as Encoded;
    if (value === NOTHING) return [];
    const shown = showValue(node, value, language);
    return [el("div", {}, el("dt", {}, node.label[language]), el("dd", {}, shown))];
  });
  return (
    rows.length > 0 && section(WORDS.breakdown[language], el("dl", { class: "breakdown" }, ...rows))
  );
};

const source = (value: ReportedValue, language: Language) =>
  el(
    "li",
    {},
    el("strong", {}, value.label[language]),
    el("span", { class: "value" }, showValue(value, value.value, language)),
    value.status !== "official" &&
      el("span", { class: `badge ${value.status}` }, STATUS_WORDS[value.status].name[language]),
    value.note && el("p", {}, value.note[language]),
    ...value.citations.map(({ title, publisher, url, locator }) =>
      el(
        "p",
        { class: "citation", lang: "en" },
        el("a", { href: url, rel: "noreferrer noopener", target: "_blank" }, title),
        ` ${locator}. ${publisher}.`,
      ),
    ),
  );

const steps = ({ steps: taken }: Report, language: Language): HTMLElement =>
  el(
    "ol",
    {},
    ...taken.map(({ of, label, amount }) =>
      el(
        "li",
        {},
        el("strong", {}, of[language]),
        ` ${label[language]}: `,
        el("span", { class: "value" }, showMoney(amount, language)),
      ),
    ),
  );

const laws = (report: Report, language: Language): HTMLElement =>
  el(
    "ul",
    {},
    ...report.laws.map(({ of, law }) =>
      el("li", {}, `${of[language]}: `, el("span", { lang: "en" }, law)),
    ),
  );

export const buildResult = (program: Program, report: Report, language: Language): HTMLElement => {
  const [main] = program.outputs;
  const isNothing = report.results[shortName(main.id)] === NOTHING;
  const inputLabel = (name: string): string =>
    program.inputs.find(({ id }) => shortName(id) === name)?.label[language] ?? name;
  return el(
    "article",
    { "aria-labelledby": "result-title" },
    headline(program, report, language),
    otherReadings(program, report, language),
    breakdown(program, report, language),
    section(
      WORDS.unread[language],
      ...(report.unread.length > 0 ? [list(report.unread.map(inputLabel))] : []),
    ),
    section(WORDS.limits[language], list(program.limits.map((limit) => limit[language]))),
    el("p", { class: "disclaimer" }, DISCLAIMER[language]),
    // A result of zero makes people ask why, and the limits that were used answer that.
    fold(
      WORDS.sources[language],
      isNothing,
      el("ul", { class: "sources" }, ...report.values.map((value) => source(value, language))),
    ),
    fold(WORDS.steps[language], false, steps(report, language)),
    fold(WORDS.laws[language], false, laws(report, language)),
    report.assumed.length > 0 &&
      fold(
        WORDS.assumed[language],
        false,
        list(report.assumed.map(({ input, note }) => `${inputLabel(input)}: ${note[language]}`)),
      ),
  );
};

export const buildProblem = (message: string, language: Language): HTMLElement =>
  el(
    "div",
    { class: "answer problem", tabindex: "-1", role: "group", "aria-label": message },
    el("h2", { class: "headline-label" }, WORDS.noResult[language]),
    el("p", {}, message),
  );
