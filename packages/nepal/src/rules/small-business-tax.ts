// SPDX-License-Identifier: Apache-2.0
import { compareMoney, formula, input, type Money, variable } from "@niyamkit/engine";
import data from "../data/small-business-tax.json" with { type: "json" };
import { since } from "../fiscal-year.js";
import { paramsFrom } from "../load.js";
import { choice, say } from "../say.js";

/** Yearly tax of a small resident trader who files the simple return D-01 or D-02. */
const PREFIX = "np.small_business_tax";
const param = paramsFrom(data, PREFIX);
const inputId = (name: string): string => `${PREFIX}.input.${name}`;
const ALL_YEARS = since("2080/81");
const atMost = (amount: Money, limit: Money): boolean => compareMoney(amount, limit) <= 0;

export const inputs = {
  turnover: input(inputId("turnover"), "money", say("Turnover for the year", "वार्षिक कारोबार")),
  income: input(
    inputId("income"),
    "money",
    say("Taxable income from the business", "व्यवसायको करयोग्य आय"),
  ),
  location: input(inputId("location"), "code", say("Place of business", "व्यवसाय रहेको स्थान"), {
    choices: [
      choice("metro", "Metropolitan or sub-metropolitan city", "महानगरपालिका वा उपमहानगरपालिका"),
      choice("municipality", "Municipality", "नगरपालिका"),
      choice("other", "Elsewhere", "अन्य क्षेत्र"),
    ],
  }),
  trade: input(inputId("trade"), "code", say("Kind of business", "व्यवसायको प्रकार"), {
    choices: [
      choice(
        "low_margin",
        "Gas, cigarettes and other goods with a margin of 3% or less",
        "ग्यास, चुरोट आदि (कमिसन वा मार्जिन ३ प्रतिशतसम्म)",
      ),
      choice("goods", "Other goods", "अन्य वस्तु"),
      choice("services", "Services", "सेवा"),
    ],
  }),
  isProfessional: input(
    inputId("is_professional"),
    "bool",
    say("Professional service?", "पेसागत सेवा हो?"),
    {
      help: say(
        "For example a doctor, engineer, lawyer or consultant.",
        "जस्तै चिकित्सक, इन्जिनियर, कानुन व्यवसायी वा परामर्शदाता।",
      ),
    },
  ),
  hasOtherIncome: input(
    inputId("has_other_income"),
    "bool",
    say(
      "Income from anything other than a business in Nepal?",
      "नेपालको व्यवसायबाहेक अन्य आय पनि भएको हो?",
    ),
    { ifOmitted: { value: false, note: say("Taken as no other income", "अन्य आय नभएको मानियो") } },
  ),
};

const flatTax = variable(
  `${PREFIX}.flat_tax`,
  "money",
  say("Flat tax for the place of business", "स्थानअनुसारको एकमुष्ट कर"),
  [
    formula("money", {
      period: ALL_YEARS,
      law: "Income Tax Act, Schedule 1, section 1(7)",
      deps: {
        location: inputs.location,
        metro: param("flat_metro", "money"),
        municipality: param("flat_municipality", "money"),
        other: param("flat_other", "money"),
      },
      run: (get) => get[get.location() as "metro" | "municipality" | "other"](),
    }),
  ],
);

/** Which simple return fits: `d01`, `d02` or none. */
const scheme = variable(
  `${PREFIX}.scheme`,
  "code",
  say("Tax return that applies", "लागू हुने आय विवरण"),
  [
    formula("code", {
      period: ALL_YEARS,
      law: "Income Tax Act, section 4(4) and 4(4ka)",
      deps: {
        turnover: inputs.turnover,
        income: inputs.income,
        isProfessional: inputs.isProfessional,
        hasOtherIncome: inputs.hasOtherIncome,
        professionalsToo: param("professionals_may_use_flat_tax", "bool"),
        flatTurnover: param("flat_turnover_limit", "money"),
        flatIncome: param("flat_income_limit", "money"),
        turnoverLimit: param("turnover_limit", "money"),
        turnoverIncome: param("turnover_income_limit", "money"),
      },
      run: (get, op) => {
        if (get.hasOtherIncome())
          op.unsupported(
            say("Other income needs the full return, D-03", "अन्य आय भए पूरा विवरण D-03 चाहिन्छ"),
          );
        const isSmallest = atMost(get.turnover(), get.flatTurnover());
        const isProfessional = get.isProfessional();
        const mayUseFlatTax = !isProfessional || get.professionalsToo();
        if (isSmallest && atMost(get.income(), get.flatIncome()) && mayUseFlatTax) return "d01";
        if (isProfessional)
          op.unsupported(
            say(
              "Professionals cannot use the tax on turnover, D-02",
              "पेसागत सेवामा कारोबारको आधारमा लाग्ने कर (D-02) लागू हुँदैन",
            ),
          );
        const fits =
          atMost(get.turnover(), get.turnoverLimit()) && atMost(get.income(), get.turnoverIncome());
        return fits && !isSmallest
          ? "d02"
          : op.unsupported(
              say(
                "Turnover or income is outside the limits of D-01 and D-02",
                "कारोबार वा आय D-01 र D-02 को सीमाभित्र पर्दैन",
              ),
            );
      },
    }),
  ],
  [
    choice("d01", "D-01, flat tax", "D-01, पूर्वानुमानित एकमुष्ट कर"),
    choice("d02", "D-02, tax on turnover", "D-02, कारोबारको आधारमा लाग्ने कर"),
  ],
);

const tax = variable(
  `${PREFIX}.tax`,
  "money",
  say("Small business tax for the year", "वार्षिक साना व्यवसाय कर"),
  [
    formula("money", {
      period: ALL_YEARS,
      law: "Income Tax Act, Schedule 1, section 1(7) and (17)",
      deps: {
        scheme,
        flat: flatTax,
        turnover: inputs.turnover,
        trade: inputs.trade,
        low_margin: param("turnover_low_margin", "bands"),
        goods: param("turnover_goods", "bands"),
        services: param("turnover_services", "bands"),
      },
      run: (get, op) => {
        if (get.scheme() === "d01") return get.flat();
        const scale = get[get.trade() as "low_margin" | "goods" | "services"]();
        const onTurnover = op.bands(
          say("Tax on turnover", "कारोबारमा लाग्ने कर"),
          get.turnover(),
          scale,
        );
        return op.sum(
          say("Flat tax and tax on turnover", "एकमुष्ट कर र कारोबारमा लाग्ने कर"),
          get.flat(),
          onTurnover,
        );
      },
    }),
  ],
);

/** The headline result comes first. */
export const outputs = [tax, scheme, flatTax] as const;
