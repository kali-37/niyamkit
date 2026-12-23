// SPDX-License-Identifier: Apache-2.0
import { type Input, type Label, ratio } from "@niyamkit/engine";
import { fiscalYear, type Program, shortName, type When, yearsOf } from "@niyamkit/nepal";
import { el } from "./dom.js";
import { groupDigits, plainNumber, scaleMoney } from "./format.js";
import { type Language, TIME_WORDS, WORDS } from "./words.js";

const TIME = "time";
const AMOUNTS_PER = "amounts_per";

/** Optional inputs that change the result for many people, so they are not folded away. */
const UP_FRONT: ReadonlySet<string> = new Set([
  "retirement_fund",
  "retirement_contribution",
  "is_woman",
  "pension_income",
  "has_other_income",
  "is_resident",
]);

/** The other optional inputs, in groups that can be opened. What no group names comes last. */
const GROUPS: readonly { readonly title: Label; readonly names: ReadonlySet<string> }[] = [
  { title: WORDS.fromEmployer, names: new Set(["employer_car", "employer_house", "drawn_salary"]) },
  {
    title: WORDS.costs,
    names: new Set([
      "life_premium",
      "health_premium",
      "building_premium",
      "education_fees",
      "medical_expenses",
    ]),
  },
  { title: WORDS.gifts, names: new Set(["charity_gifts", "relief_fund_gifts"]) },
];

/** The bonus is paid on top of the basic salary, so that stays at 12 months. */
const MONTHLY = { pension_income: 12n, retirement_contribution: 12n, drawn_salary: 12n };

/**
 * People know their pay per month, and the tax is per year. How often each amount is paid in a
 * year, for the answers to "The amounts I enter are for".
 */
const TIMES_A_YEAR: Readonly<Record<string, Readonly<Record<string, bigint>>>> = {
  month: { ...MONTHLY, employment_income: 12n },
  month_with_bonus: { ...MONTHLY, employment_income: 13n },
};
const asksAmountsPer = (program: Program): boolean =>
  program.inputs.some(({ id }) => shortName(id) === "employment_income");

const yearlyAmount = (name: string, typed: string, amountsPer: string): string => {
  const times = TIMES_A_YEAR[amountsPer]?.[name];
  const amount = plainNumber(typed);
  return times === undefined ? amount : scaleMoney(amount, ratio(times));
};

/** What was typed, to carry it over when the form is drawn again in the other language. */
export type Typed = ReadonlyMap<string, string>;

export const typedIn = (form: HTMLFormElement): Typed =>
  new Map([...new FormData(form)].map(([name, value]) => [name, String(value)]));

const DAY_IN_MS = 86_400_000;
export const dayBefore = (day: string): string =>
  new Date(Date.parse(day) - DAY_IN_MS).toISOString().slice(0, 10);

const todayInNepal = (now: Date): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(now);

/** The fiscal year of today, or the newest one that the program has. */
export const usualYear = (program: Program, now: Date): string | undefined => {
  const today = todayInNepal(now);
  const names = yearsOf(program);
  const current = names.find((name) => {
    const year = fiscalYear(name);
    return year !== undefined && year.start <= today && today < year.end;
  });
  return current ?? names.at(-1);
};

/** The first and the last day that a program covers. */
const daysOf = (program: Program): { readonly first: string; readonly last: string } => {
  const names = yearsOf(program);
  const [first, last] = [fiscalYear(names[0] ?? ""), fiscalYear(names.at(-1) ?? "")];
  return { first: first?.start ?? "", last: last ? dayBefore(last.end) : "" };
};

/** Today in Nepal, or the last day that the rules cover when today is later. */
export const usualDay = (program: Program, now: Date): string => {
  const today = todayInNepal(now);
  const { last } = daysOf(program);
  return today < last ? today : last;
};

const options = (
  values: readonly (readonly [value: string, text: string])[],
  chosen?: string,
): Node[] =>
  values.map(([value, text]) => el("option", { value, selected: value === chosen }, text));

const answersOf = ({ kind, choices }: Input, language: Language): [string, string][] =>
  kind === "bool"
    ? [
        ["false", WORDS.no[language]],
        ["true", WORDS.yes[language]],
      ]
    : (choices ?? []).map(({ code, label }) => [code, label[language]]);

const labelled = (
  { id, label, help = "" }: { id: string; label: string; help?: string | undefined },
  ...controls: readonly Node[]
): HTMLElement =>
  el(
    "div",
    { class: "field" },
    el("label", { for: id }, label),
    ...controls,
    el("small", { id: `${id}-help` }, help),
  );

const pick = (language: Language): [string, string] => ["", `${WORDS.pick[language]}…`];

const control = (node: Input, id: string, language: Language): HTMLElement => {
  const required = node.ifOmitted === undefined;
  const common = { id, name: shortName(node.id), required, "aria-describedby": `${id}-help` };
  const answers = answersOf(node, language);
  if (answers.length === 0) {
    const describedBy = `${id}-echo ${id}-help`;
    return el("input", {
      ...common,
      "aria-describedby": describedBy,
      inputmode: "decimal",
      autocomplete: "off",
      maxlength: "24",
    });
  }
  // What the rules assume for a missing answer is what the form shows as chosen.
  const usual = node.ifOmitted && String(node.ifOmitted.value);
  return el("select", common, ...options(required ? [pick(language), ...answers] : answers, usual));
};

const field = (node: Input, language: Language): HTMLElement => {
  const id = `field-${shortName(node.id)}`;
  const texts = { id, label: node.label[language], help: node.help?.[language] };
  const input = control(node, id, language);
  return node.kind === "money"
    ? labelled(texts, input, el("span", { class: "echo", id: `${id}-echo` }))
    : labelled(texts, input);
};

const timeField = (program: Program, language: Language, now: Date): HTMLElement => {
  const texts = { id: "field-time", label: TIME_WORDS[program.per][language] };
  const common = { id: texts.id, name: TIME, required: true };
  if (program.per === "year") {
    const years = yearsOf(program)
      .toReversed()
      .map((name) => [name, name] as const);
    return labelled(texts, el("select", common, ...options(years, usualYear(program, now))));
  }
  const { first, last } = daysOf(program);
  const value = usualDay(program, now);
  return labelled(texts, el("input", { ...common, type: "date", value, min: first, max: last }));
};

const amountsPerField = (language: Language): HTMLElement => {
  const id = "field-amounts-per";
  const answers: [string, string][] = [
    pick(language),
    ["month", WORDS.perMonth[language]],
    ["month_with_bonus", WORDS.perMonthWithBonus[language]],
    ["year", WORDS.perYear[language]],
  ];
  const describedBy = `${id}-help`;
  return labelled(
    { id, label: WORDS.amountsPer[language], help: WORDS.amountsPerHelp[language] },
    el(
      "select",
      { id, name: AMOUNTS_PER, required: true, "aria-describedby": describedBy },
      ...options(answers),
    ),
  );
};

const echoOf = (name: string, typed: Typed, language: Language): string => {
  const amount = plainNumber(typed.get(name) ?? "");
  const yearly = yearlyAmount(name, amount, typed.get(AMOUNTS_PER) ?? "");
  if (yearly !== amount) return `${groupDigits(yearly)} ${WORDS.inTheYear[language]}`;
  return /^\d{4,}(\.\d+)?$/.test(amount) ? groupDigits(amount) : "";
};

/**
 * Repeats each amount with separators, and what it comes to in the year. A missing zero, and a
 * month's pay taken for a year's, are the easiest mistakes here.
 */
const echoAmounts = (form: HTMLFormElement, program: Program, language: Language): void => {
  const typed = typedIn(form);
  for (const { id } of program.inputs.filter(({ kind }) => kind === "money")) {
    const name = shortName(id);
    const echo = form.querySelector(`#field-${name}-echo`);
    if (echo) echo.textContent = echoOf(name, typed, language);
  }
};

const restore = (form: HTMLFormElement, typed: Typed): void => {
  for (const [name, value] of typed) {
    const found = form.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
    if (found) found.value = value;
  }
};

/** Whether the person gave an answer that differs from what the rules assume. */
const isAnswered = ({ id, ifOmitted }: Input, typed: Typed): boolean => {
  const answer = typed.get(shortName(id))?.trim() ?? "";
  return answer !== "" && answer !== String(ifOmitted?.value);
};

const foldedGroups = (
  folded: readonly Input[],
  language: Language,
  typed: Typed,
): readonly HTMLElement[] => {
  const grouped = GROUPS.map(({ title, names }) => ({
    title,
    nodes: folded.filter(({ id }) => names.has(shortName(id))),
  }));
  const placed = new Set(grouped.flatMap(({ nodes }) => nodes));
  const rest = folded.filter((node) => !placed.has(node));
  const isShort = folded.length <= 2;
  return [...grouped, { title: WORDS.optional, nodes: rest }]
    .filter(({ nodes }) => nodes.length > 0)
    .map(({ title, nodes }) =>
      el(
        "details",
        { open: isShort || nodes.some((node) => isAnswered(node, typed)) },
        el("summary", {}, title[language]),
        ...nodes.map((node) => field(node, language)),
      ),
    );
};

export const buildForm = (
  program: Program,
  language: Language,
  now: Date,
  typed: Typed,
): HTMLFormElement => {
  const isShown = ({ id, ifOmitted }: Input): boolean =>
    ifOmitted === undefined || UP_FRONT.has(shortName(id));
  const shown = program.inputs.filter(isShown);
  const folded = program.inputs.filter((node) => !isShown(node));
  const form = el(
    "form",
    { class: "form", "aria-label": program.title[language] },
    timeField(program, language, now),
    asksAmountsPer(program) && amountsPerField(language),
    ...shown.map((node) => field(node, language)),
    ...foldedGroups(folded, language, typed),
    el("button", { type: "submit" }, WORDS.calculate[language]),
  );
  restore(form, typed);
  echoAmounts(form, program, language);
  form.addEventListener("input", () => echoAmounts(form, program, language));
  return form;
};

/**
 * What the person typed, in the form that `calculate` takes. Empty fields are left out, and so are
 * answers equal to what the rules assume, so that the result lists them as assumed.
 */
export const readForm = (
  program: Program,
  typed: Typed,
): { readonly when: When; readonly inputs: Readonly<Record<string, unknown>> } => {
  const text = (name: string): string => typed.get(name)?.trim() ?? "";
  const inputs = program.inputs.flatMap((node): [string, unknown][] => {
    const { id, kind } = node;
    const name = shortName(id);
    const answer = text(name);
    if (!isAnswered(node, typed)) return [];
    if (kind === "bool") return [[name, answer === "true"]];
    if (kind === "code") return [[name, answer]];
    return [[name, yearlyAmount(name, answer, text(AMOUNTS_PER))]];
  });
  const time = text(TIME);
  return {
    when: program.per === "year" ? { fiscalYear: time } : { on: time },
    inputs: Object.fromEntries(inputs),
  };
};
