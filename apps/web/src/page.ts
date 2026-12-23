// SPDX-License-Identifier: Apache-2.0
import { calculate, explain, type Program, programs, RULES_VERSION } from "@niyamkit/nepal";
import { el } from "./dom.js";
import { buildForm, readForm, type Typed, typedIn } from "./form.js";
import { buildProblem, buildResult } from "./result.js";
import { type Language, WORDS } from "./words.js";

export interface Settings {
  readonly now: Date;
  readonly language: Language;
  /** Address of the public code. Without it the page shows no links to the project. */
  readonly repository?: string | undefined;
  /** Address of a payroll service for a whole staff. Without it the page names none. */
  readonly payroll?: string | undefined;
}

interface State {
  readonly language: Language;
  readonly program: Program;
  readonly typed: Typed;
  /** Whether a result is on the screen, so that a new language shows it again. */
  readonly isAnswered: boolean;
}

const answer = ({ program, typed, language }: State): HTMLElement => {
  const { when, inputs } = readForm(program, typed);
  const result = calculate(program.id, when, inputs);
  return result.ok
    ? buildResult(program, result.report, language)
    : buildProblem(explain(result.problem)[language], language);
};

const footer = ({ repository, payroll }: Settings, language: Language): HTMLElement => {
  const link = (path: string, text: string) =>
    repository !== undefined &&
    el("a", { href: `${repository}${path}`, rel: "noreferrer noopener" }, text);
  return el(
    "footer",
    {},
    el("span", {}, `${WORDS.rulesVersion[language]}: ${RULES_VERSION}`),
    payroll !== undefined &&
      el("a", { href: `${payroll}/?lang=${language}` }, WORDS.payroll[language]),
    link("", WORDS.sourceCode[language]),
    link("/issues/new/choose", WORDS.reportMistake[language]),
  );
};

const programPicker = ({ program, language }: State, onChange: (program: Program) => void) => {
  const picker = el(
    "select",
    { id: "program" },
    ...programs.map(({ id, title }) =>
      el("option", { value: id, selected: id === program.id }, title[language]),
    ),
  );
  picker.addEventListener("change", () => {
    onChange(programs.find(({ id }) => id === picker.value) ?? programs[0]);
  });
  return el(
    "div",
    { class: "field" },
    el("label", { for: "program" }, WORDS.choose[language]),
    picker,
  );
};

const languageButton = (language: Language, onChange: (language: Language) => void) => {
  const other: Language = language === "en" ? "ne" : "en";
  const button = el(
    "button",
    { type: "button", class: "quiet", id: "language", lang: other },
    other === "ne" ? "नेपाली" : "English",
  );
  button.addEventListener("click", () => onChange(other));
  return button;
};

const printButton = (language: Language, page: ParentNode): HTMLElement => {
  const button = el("button", { type: "button", class: "quiet print" }, WORDS.print[language]);
  button.addEventListener("click", () => {
    // Folded parts do not print, and without the sources a printed result cannot be checked.
    for (const part of page.querySelectorAll(".result details")) part.setAttribute("open", "");
    window.print();
  });
  return button;
};

/** Draws the page. Changing the language or the program draws it again. */
export const mount = (root: HTMLElement, settings: Settings): void => {
  const show = (state: State, focusOn?: string): void => {
    const { language, program } = state;
    document.documentElement.lang = language;
    document.title = WORDS.title[language];

    const note = (text: string) => el("p", { class: "empty" }, text);
    const result = el("div", { class: "result" });
    let isAnswered = false;
    const showAnswer = (typed: Typed): void => {
      isAnswered = true;
      result.replaceChildren(answer({ ...state, typed }), printButton(language, result));
    };

    const form = buildForm(program, language, settings.now, state.typed);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      showAnswer(typedIn(form));
      result.querySelector<HTMLElement>(".answer")?.focus({ preventScroll: true });
      result.scrollIntoView({ block: "nearest" });
    });
    form.addEventListener("input", () => {
      // An old result beside a new question would be read as its answer.
      if (isAnswered) result.replaceChildren(note(WORDS.changed[language]));
      isAnswered = false;
    });

    const change = (next: Partial<State>, focus: string): void =>
      show({ ...state, typed: typedIn(form), isAnswered, ...next }, focus);

    result.replaceChildren(note(WORDS.empty[language]));
    if (state.isAnswered) showAnswer(state.typed);
    root.replaceChildren(
      el(
        "header",
        {},
        el("div", {}, el("h1", {}, "Niyamkit"), el("p", {}, WORDS.tagline[language])),
        el(
          "div",
          { class: "header-actions" },
          settings.payroll !== undefined &&
            el(
              "a",
              { class: "premium", href: `${settings.payroll}/?lang=${language}` },
              WORDS.premium[language],
            ),
          languageButton(language, (next) => change({ language: next }, "#language")),
        ),
      ),
      el(
        "aside",
        { class: "beta", "aria-label": WORDS.betaName[language] },
        el("strong", {}, WORDS.betaName[language]),
        ` ${WORDS.beta[language]}`,
      ),
      el(
        "main",
        {},
        el(
          "div",
          { class: "ask" },
          programPicker(state, (next) =>
            change({ program: next, typed: new Map(), isAnswered: false }, "#program"),
          ),
          form,
          el("p", { class: "privacy" }, WORDS.privacy[language]),
        ),
        result,
      ),
      footer(settings, language),
    );
    if (focusOn) root.querySelector<HTMLElement>(focusOn)?.focus();
  };
  show({
    language: settings.language,
    program: programs[0],
    typed: new Map(),
    isAnswered: false,
  });
};
