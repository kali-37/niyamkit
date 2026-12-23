// SPDX-License-Identifier: Apache-2.0
import { formula, input, variable } from "@niyamkit/engine";
import data from "../data/foreign-service-tax.json" with { type: "json" };
import { since } from "../fiscal-year.js";
import { paramsFrom } from "../load.js";
import { say } from "../say.js";

/**
 * Tax that a bank withholds when a resident who is not in business is paid in foreign currency
 * for software or similar electronic services, consultancy, or social media content.
 */
const PREFIX = "np.foreign_service_tax";
const param = paramsFrom(data, PREFIX);

export const inputs = {
  received: input(
    `${PREFIX}.input.received`,
    "money",
    say("Amount received, in rupees", "प्राप्त रकम, रुपैयाँमा"),
  ),
  isInBusiness: input(
    `${PREFIX}.input.is_in_business`,
    "bool",
    say("Received by a registered business?", "दर्ता भएको व्यवसायले प्राप्त गरेको हो?"),
    {
      help: say(
        "Answer yes if you run this work as a business. Business income follows other rules.",
        "यो काम व्यवसायको रूपमा गर्नुहुन्छ भने “हो” रोज्नुहोस्। व्यवसायको आयमा अन्य नियम लाग्छ।",
      ),
    },
  ),
};

const tax = variable(`${PREFIX}.tax`, "money", say("Tax withheld by the bank", "बैंकले कट्टी गर्ने कर"), [
  formula("money", {
    period: since("2080/81"),
    law: "Income Tax Act, section 95ka(6kha), (6ga), (6gha) and Schedule 1, section 1(4ka)",
    deps: { ...inputs, rate: param("rate", "ratio") },
    run: (get, op) => {
      if (get.isInBusiness())
        op.unsupported(say("Business income is not covered", "व्यवसायको आय समेटिएको छैन"));
      return op.times(
        say("Tax on the amount received", "प्राप्त रकममा लाग्ने कर"),
        get.received(),
        get.rate(),
      );
    },
  }),
]);

export const outputs = [tax] as const;
