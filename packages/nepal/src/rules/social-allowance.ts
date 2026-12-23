// SPDX-License-Identifier: Apache-2.0
import { formula, input, NO_MONEY, ratio, variable } from "@niyamkit/engine";
import data from "../data/social-allowance.json" with { type: "json" };
import { since } from "../fiscal-year.js";
import { paramsFrom } from "../load.js";
import { choice, say } from "../say.js";

/** Monthly social security allowance under the Social Security Act 2075. */
const PREFIX = "np.social_allowance";
const param = paramsFrom(data, PREFIX);

export const inputs = {
  group: input(`${PREFIX}.input.group`, "code", say("Group", "लक्षित समूह"), {
    choices: [
      choice("senior", "Senior citizen", "ज्येष्ठ नागरिक"),
      choice(
        "senior_dalit_or_karnali",
        "Senior: Dalit, or from a former Karnali district",
        "ज्येष्ठ नागरिक: दलित वा साविक कर्णाली",
      ),
      choice("single_woman", "Single woman", "एकल महिला"),
      choice("widow", "Widow", "विधवा"),
      choice("full_disability", "Full disability (red card)", "पूर्ण अपाङ्गता (रातो कार्ड)"),
      choice("severe_disability", "Severe disability (blue card)", "अति अशक्त अपाङ्गता (नीलो कार्ड)"),
      choice("endangered_group", "Endangered indigenous group", "लोपोन्मुख आदिवासी/जनजाति"),
      choice(
        "dalit_child",
        "Child under five: Dalit family",
        "पाँच वर्षमुनिका बालबालिका: दलित परिवार",
      ),
      choice("child", "Child under five: listed district", "पाँच वर्षमुनिका बालबालिका: तोकिएको जिल्ला"),
    ],
    help: say(
      "Single woman: never married, divorced or judicially separated. A child in a Dalit family counts as such in every district.",
      "एकल महिला: अविवाहित, सम्बन्ध विच्छेद भएकी वा न्यायिक पृथक भएकी। दलित परिवारका बालबालिका जुनसुकै जिल्लामा पनि दलित परिवारअन्तर्गत गनिन्छन्।",
    ),
  }),
  age: input(`${PREFIX}.input.age`, "int", say("Age in full years", "उमेर (पूरा भएको वर्ष)")),
  children: input(
    `${PREFIX}.input.children`,
    "int",
    say("Children under five of the same mother", "एउटै आमाका पाँच वर्षमुनिका सन्तान"),
    { ifOmitted: { value: 1n, note: say("Taken as one child", "एक सन्तान मानियो") } },
  ),
};

const ages = {
  senior: param("age_senior", "int"),
  senior_dalit_or_karnali: param("age_senior_dalit_or_karnali", "int"),
  single_woman: param("age_single_woman", "int"),
};
const amounts = {
  senior: param("amount_senior", "money"),
  senior_dalit_or_karnali: param("amount_senior_dalit_or_karnali", "money"),
  single_woman: param("amount_single_woman", "money"),
  widow: param("amount_widow", "money"),
  full_disability: param("amount_full_disability", "money"),
  severe_disability: param("amount_severe_disability", "money"),
  endangered_group: param("amount_endangered_group", "money"),
  child: param("amount_child", "money"),
  dalit_child: param("amount_dalit_child", "money"),
};
type Group = keyof typeof amounts;
const isChild = (group: Group): boolean => group === "child" || group === "dalit_child";
const hasSmallestAge = (group: Group): group is keyof typeof ages => Object.hasOwn(ages, group);

const meetsAgeRule = variable(
  `${PREFIX}.meets_age_rule`,
  "bool",
  say("Meets the age rule", "उमेर पुगेको हो?"),
  [
    formula("bool", {
      period: since("2083/84"),
      law: "Social Security Act 2075, as listed by the Ministry for Social Security",
      deps: {
        group: inputs.group,
        age: inputs.age,
        childAgeLimit: param("child_age_limit", "int"),
        ...ages,
      },
      run: (get) => {
        const group = get.group() as Group;
        if (isChild(group)) return get.age() < get.childAgeLimit();
        return !hasSmallestAge(group) || get.age() >= get[group]();
      },
    }),
  ],
);

const amount = variable(
  `${PREFIX}.monthly_amount`,
  "money",
  say("Allowance for the month", "मासिक भत्ता"),
  [
    formula("money", {
      period: since("2083/84"),
      law: "Social Security Act 2075, as listed by the Ministry for Social Security",
      deps: {
        group: inputs.group,
        children: inputs.children,
        meetsAgeRule,
        mostChildren: param("most_children", "int"),
        ...amounts,
      },
      run: (get, op) => {
        if (!get.meetsAgeRule()) return NO_MONEY;
        const group = get.group() as Group;
        const one = get[group]();
        if (!isChild(group)) return one;
        const [children, most] = [get.children(), get.mostChildren()];
        const paidChildren = children < most ? children : most;
        return op.times(
          say("For each child, up to the most allowed", "हरेक सन्तानका लागि, अधिकतम सङ्ख्यासम्म"),
          one,
          ratio(paidChildren),
        );
      },
    }),
  ],
);

/** The headline result comes first. */
export const outputs = [amount, meetsAgeRule] as const;
