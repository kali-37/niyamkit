// @vitest-environment happy-dom
import {
  DISCLAIMER,
  findProgram,
  fiscalYear,
  type Program,
  programs,
  shortName,
  yearsOf,
} from "@niyamkit/nepal";
import axe from "axe-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { dayBefore, usualDay, usualYear } from "../src/form.js";
import { mount } from "../src/page.js";
import { WORDS } from "../src/words.js";

const NOW = new Date("2026-12-23T06:00:00Z");
let root: HTMLElement;

const find = <T extends HTMLElement>(selector: string): T => {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`Nothing matches ${selector}`);
  return found;
};
const fill = (name: string, value: string): void => {
  const control = find<HTMLInputElement>(`[name="${name}"]`);
  control.value = value;
  control.dispatchEvent(new Event("input", { bubbles: true }));
};
const choose = (id: string): void => {
  const picker = find<HTMLSelectElement>("#program");
  picker.value = id;
  picker.dispatchEvent(new Event("change"));
};
const submit = (): string => {
  find("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  return find(".result").textContent ?? "";
};

beforeEach(() => {
  document.title = "Niyamkit";
  document.body.replaceChildren();
  root = document.body.appendChild(document.createElement("div"));
  mount(root, { now: NOW, language: "en" });
  fill("amounts_per", "year");
});

describe("the calculator", () => {
  it("links to a payroll service only when it is given one", () => {
    expect(root.querySelectorAll("footer a")).toHaveLength(0);
    expect(root.querySelectorAll("header a")).toHaveLength(0);
    mount(root, { now: NOW, language: "ne", payroll: "https://example.org" });
    expect(find("footer a").getAttribute("href")).toBe("https://example.org/?lang=ne");
    expect(find("header a.premium").getAttribute("href")).toBe("https://example.org/?lang=ne");
  });

  it("keeps the review notice beside results in both languages without a release label", () => {
    expect(find(".review-notice").textContent).toBe(WORDS.reviewNotice.en);
    find("#language").click();
    expect(find(".review-notice").textContent).toBe(WORDS.reviewNotice.ne);
    submit();
    expect(find(".review-notice").textContent).toContain(WORDS.reviewNotice.ne);
  });

  it("shows the tax, how far to trust it, the disclaimer, the sources and the steps", () => {
    fill("filing", "single");
    fill("employment_income", "६०,००,०००");
    const result = submit();
    expect(result).toContain("Rs 12,45,000");
    expect(find(".result .badge").textContent).toBe("Official sources");
    expect(result).toContain(DISCLAIMER.en);
    expect(result).toContain("Finance Act 2083");
    expect(root.querySelectorAll(".sources a[href^='https://']").length).toBeGreaterThan(0);
  });

  it("shows a large number with separators while it is typed", () => {
    fill("employment_income", "1200000");
    const echo = find("#field-employment_income-echo");
    expect(echo.textContent).toBe("12,00,000");
    fill("employment_income", "12 lakh");
    expect(echo.textContent).toBe("");
  });

  it("explains in words why there is no result", () => {
    fill("employment_income", "12 lakh");
    fill("filing", "single");
    expect(submit()).toContain("Salary for the year: Write only the number");
    fill("employment_income", "1200000");
    fill("has_other_income", "true");
    expect(submit()).toContain("This case is not covered.");
  });

  it("shows the other result when a point is unclear", () => {
    for (const [name, value] of Object.entries({
      filing: "single",
      employment_income: "1500000",
      retirement_fund: "epf_or_cit",
      retirement_contribution: "300000",
    })) {
      fill(name, value);
    }
    submit();
    expect(find(".reading strong").textContent).toBe("Rs 20,000");
  });

  it("turns a monthly salary into the year's, and says so while it is typed", () => {
    fill("filing", "single");
    fill("amounts_per", "month");
    fill("employment_income", "1,00,000/-");
    expect(find("#field-employment_income-echo").textContent).toBe("12,00,000 in the year");
    expect(submit()).toContain("Rs 30,000");
    expect(find(".result").textContent).toContain("Rs 2,500");
    fill("amounts_per", "month_with_bonus");
    expect(submit()).toContain("Rs 40,000");
  });

  it("counts 12 months of everything but the bonus", () => {
    const monthly = {
      filing: "single",
      employment_income: "200000",
      pension_income: "10000",
      retirement_fund: "ssf",
      retirement_contribution: "5000",
      employer_car: "true",
      employer_house: "true",
      drawn_salary: "120000",
    };
    const yearly = { pension_income: "1,20,000", retirement_contribution: "60,000" };
    for (const [per, salary] of [
      ["month", "24,00,000"],
      ["month_with_bonus", "26,00,000"],
    ] as const) {
      fill("amounts_per", per);
      for (const [name, value] of Object.entries(monthly)) fill(name, value);
      const expected = { ...yearly, employment_income: salary, drawn_salary: "14,40,000" };
      for (const [name, amount] of Object.entries(expected)) {
        expect(find(`#field-${name}-echo`).textContent).toBe(`${amount} in the year`);
      }
    }
    // 26,00,000 + 0.5% and 2% of 14,40,000 + the pension of 1,20,000
    expect(submit()).toContain("Rs 27,56,000");
  });

  it("keeps a group closed until one of its answers is given", () => {
    choose("withholding-tax");
    expect(root.querySelector("form details")).toBeNull();
    choose("income-tax");
    const openGroups = () =>
      [...root.querySelectorAll("form details[open] summary")].map(
        ({ textContent }) => textContent,
      );
    find("#language").click();
    find("#language").click();
    expect(openGroups()).toEqual([]);
    fill("charity_gifts", "5000");
    fill("employer_car", "true");
    find("#language").click();
    find("#language").click();
    expect(openGroups()).toEqual([
      "Car or house from the employer",
      "Gifts to charity and relief funds",
    ]);
  });

  it("asks up front for what decides whether there is an answer at all", () => {
    for (const name of ["pension_income", "has_other_income", "is_resident"]) {
      expect(find(`[name="${name}"]`).closest("details"), name).toBeNull();
    }
  });

  it("leaves out the parts that are zero, and the monthly figure where it would mean nothing", () => {
    fill("filing", "single");
    fill("employment_income", "6000000");
    const parts = submit();
    expect(find(".breakdown").textContent).toContain("Assessable incomeRs 60,00,000");
    expect(find(".breakdown").textContent).not.toContain("Rebate for women");
    expect(parts).toContain(WORDS.monthly.en);
    expect(parts).not.toContain(WORDS.otherReadings.en);
    choose("foreign-service-tax");
    fill("received", "100000");
    fill("is_in_business", "false");
    expect(submit()).not.toContain(WORDS.monthly.en);
  });

  it("names an answer that has no effect", () => {
    fill("time", "2082/83");
    fill("filing", "single");
    fill("employment_income", "1200000");
    fill("education_fees", "50000");
    expect(submit()).toContain("Has no effect in this case");
  });

  it("asks for the time that the amounts are for", () => {
    fill("amounts_per", "");
    expect(find<HTMLSelectElement>("[name='amounts_per']").checkValidity()).toBe(false);
  });

  it("removes a result as soon as the question changes", () => {
    fill("filing", "single");
    fill("employment_income", "1200000");
    expect(submit()).toContain("Rs 30,000");
    fill("employment_income", "9900000");
    expect(find(".result").textContent).toContain("You changed the form");
    expect(root.querySelector(".headline")).toBeNull();
  });

  it("says what it assumed, that no person checked the rates, and why nothing is due", () => {
    fill("filing", "single");
    fill("employment_income", "0");
    const result = submit();
    expect(result).toContain("Resident of Nepal for tax?: Taken as resident");
    expect(result).toContain("No person has confirmed them yet");
    expect(find("details:has(.sources)").hasAttribute("open")).toBe(true);
  });

  it("says when the other readings change nothing", () => {
    for (const [name, value] of Object.entries({
      filing: "single",
      employment_income: "1200000",
      medical_expenses: "1000",
    })) {
      fill(name, value);
    }
    expect(submit()).toContain("give the same result here");
  });

  it("opens every part before it prints", () => {
    const print = vi.fn(() => root.querySelectorAll(".result details:not([open])").length);
    vi.stubGlobal("print", print);
    fill("filing", "single");
    fill("employment_income", "1200000");
    submit();
    find(".print").click();
    expect(print).toHaveReturnedWith(0);
    vi.unstubAllGlobals();
  });

  it("links to the project only when it has a public address", () => {
    expect(root.querySelectorAll("footer a")).toHaveLength(0);
    expect(root.querySelectorAll("header a")).toHaveLength(0);
    mount(root, { now: NOW, language: "ne", repository: "https://example.org/code" });
    const links = [...root.querySelectorAll<HTMLAnchorElement>("footer a")].map(({ href }) => href);
    expect(links).toEqual([
      "https://example.org/code",
      "https://example.org/code/issues/new/choose",
    ]);
  });

  it("changes to Nepali and back, and keeps the answers and the result", () => {
    fill("filing", "couple");
    fill("employment_income", "1200000");
    fill("life_premium", "5000");
    submit();
    find("#language").click();
    expect(document.documentElement.lang).toBe("ne");
    expect(find("form button").textContent).toBe("गणना गर्नुहोस्");
    expect(find<HTMLInputElement>("[name='life_premium']").value).toBe("5000");
    expect(find(".headline").textContent).toBe("रु 29,500");
    find("#language").click();
    expect(find("form button").textContent).toBe("Calculate");
    expect(find(".headline").textContent).toBe("Rs 29,500");
  });

  it("speaks Nepali all the way through", () => {
    find("#language").click();
    for (const [name, value] of Object.entries({
      filing: "single",
      employment_income: "1500000",
      retirement_fund: "epf_or_cit",
      retirement_contribution: "300000",
      medical_expenses: "90000",
    })) {
      fill(name, value);
    }
    submit();
    const result = find(".result").cloneNode(true) as HTMLElement;
    for (const quoted of result.querySelectorAll("[lang='en']")) quoted.remove();
    // Names of forms and formats have no Nepali form.
    const english = result.textContent?.replaceAll(/PDF|D-0\d/g, "").match(/[A-Za-z]{2,}/g);
    expect(english).toBeNull();
  });

  it.each([
    [
      "small-business-tax",
      {
        turnover: "8000000",
        income: "700000",
        location: "municipality",
        trade: "goods",
        is_professional: "false",
      },
      "Rs 48,000",
    ],
    ["foreign-service-tax", { received: "100000", is_in_business: "false" }, "Rs 5,000"],
    ["ssf-contribution", { basic_pay: "20000", total_pay: "50000" }, "Rs 9,300"],
    ["social-allowance", { group: "senior", age: "७१" }, "Rs 4,000"],
    ["labour-pay", { basic_pay: "12170", total_pay: "19550", in_ssf: "false" }, "Rs 21,780.76"],
    ["withholding-tax", { payment: "dividend", amount: "100000" }, "Rs 5,000"],
    ["hire-vehicle-tax", { vehicle: "car_1300" }, "Rs 6,500"],
  ])("answers %s", (program, inputs, headline) => {
    choose(program);
    for (const [name, value] of Object.entries(inputs)) fill(name, value);
    submit();
    expect(find(".headline").textContent).toBe(headline);
  });

  it("sends nothing and stores nothing", () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    fill("filing", "single");
    fill("employment_income", "1200000");
    submit();
    expect(fetch).not.toHaveBeenCalled();
    expect(localStorage).toHaveLength(0);
    expect(document.cookie).toBe("");
    expect(location.search).toBe("");
  });

  it("starts with the answers that the rules assume", () => {
    for (const { id, inputs } of programs) {
      choose(id);
      for (const { id: input, kind, ifOmitted } of inputs) {
        if (!ifOmitted || kind === "money" || kind === "int") continue;
        const control = find<HTMLSelectElement>(`[name="${shortName(input)}"]`);
        expect(control.value, input).toBe(String(ifOmitted.value));
      }
    }
  });

  it("never treats text as HTML", () => {
    fill("filing", "single");
    fill("employment_income", "<img src=x onerror=alert(1)>");
    submit();
    expect(root.querySelector("img")).toBeNull();
  });

  it.each(programs.map(({ id }) => id))(
    "has no accessibility fault that axe can find: %s",
    async (id) => {
      choose(id);
      submit();
      const { violations } = await axe.run(document, {
        // Colours and layout need a real browser.
        rules: { "color-contrast": { enabled: false } },
      });
      expect(violations.map((violation) => violation.id)).toEqual([]);
    },
  );
});

describe("the time that is filled in", () => {
  const program = findProgram("social-allowance") as Program;
  const lastYear = (of: Program): string => yearsOf(of).at(-1) ?? "";
  it("is today in Nepal, but never a day after the last rule", () => {
    expect(usualDay(program, new Date("2026-12-22T19:00:00Z"))).toBe("2026-12-23");
    expect(usualDay(program, new Date("2030-01-01T00:00:00Z"))).toBe(
      dayBefore(fiscalYear(lastYear(program))?.end ?? ""),
    );
  });

  it("is the fiscal year of today, or the newest one", () => {
    const tax = programs[0];
    expect(usualYear(tax, new Date("2025-08-01T00:00:00Z"))).toBe("2082/83");
    // The first moment of 1 Shrawan 2083 in Nepal, which is still the day before in UTC.
    expect(usualYear(tax, new Date("2026-07-16T18:14:59Z"))).toBe("2082/83");
    expect(usualYear(tax, new Date("2026-07-16T18:15:00Z"))).toBe("2083/84");
    expect(usualYear(tax, new Date("2030-01-01T00:00:00Z"))).toBe(lastYear(tax));
  });

  it("offers only years for which a program has values", () => {
    choose("small-business-tax");
    const years = [...find("#field-time").querySelectorAll("option")].map(({ value }) => value);
    expect(years).toEqual(yearsOf(findProgram("small-business-tax") as Program).toReversed());
  });
});
