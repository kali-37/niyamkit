// SPDX-License-Identifier: Apache-2.0
import {
  compareMoney,
  formula,
  type Input,
  input,
  type Label,
  NO_MONEY,
  ratio,
  type Variable,
  variable,
} from "@niyamkit/engine";
import data from "../data/labour-pay.json" with { type: "json" };
import { since } from "../fiscal-year.js";
import { paramsFrom } from "../load.js";
import { say } from "../say.js";
import * as socialSecurityFund from "./social-security-fund.js";

/** What the Labour Act 2074 asks an employer to pay for a month of full-time work. */
const PREFIX = "np.labour_pay";
const param = paramsFrom(data, PREFIX);
const YEARS = since("2082/83");
/** More than any month of the calendar has. */
const MOST_DAYS = 32n;
const DAYS_A_WEEK = 7n;
const MONTHS_A_YEAR = 12n;

export const inputs = {
  basicPay: socialSecurityFund.inputs.basicPay,
  totalPay: socialSecurityFund.inputs.totalPay,
  inSocialSecurityFund: input(
    `${PREFIX}.input.in_ssf`,
    "bool",
    say("In the Social Security Fund?", "सामाजिक सुरक्षा कोषमा आबद्ध हो?"),
    {
      help: say(
        "If not, the employer owes a provident fund and a gratuity instead.",
        "नभए रोजगारदाताले सञ्चय कोष र उपदान दिनुपर्छ।",
      ),
    },
  ),
  overtimeHours: input(
    `${PREFIX}.input.overtime_hours`,
    "int",
    say("Hours of overtime in the month", "महिनामा अतिरिक्त समय काम गरेको घण्टा"),
    {
      help: say(
        "Hours above 8 a day or 48 a week.",
        "दिनको ८ घण्टा वा हप्ताको ४८ घण्टाभन्दा बढी काम गरेको समय।",
      ),
      ifOmitted: { value: 0n, note: say("Taken as no overtime", "अतिरिक्त समय नभएको मानियो") },
    },
  ),
  monthsWorked: input(
    `${PREFIX}.input.months_worked`,
    "int",
    say("Months in this job so far", "यो काम गरेको जम्मा महिना"),
    {
      help: say(
        "The festival payment is smaller in the first year.",
        "पहिलो वर्षमा चाडपर्व खर्च समयको अनुपातमा पाइन्छ।",
      ),
      ifOmitted: { value: 12n, note: say("Taken as a year or more", "एक वर्ष वा बढी मानियो") },
    },
  ),
} satisfies Record<string, Input>;

const providentShare = param("provident_share", "ratio");

/** Paid into the Social Security Fund for its members, and into a provident fund for the others. */
const fundShare = (name: string, label: Label, insideFund: Variable<"money">) =>
  variable(`${PREFIX}.${name}`, "money", label, [
    formula("money", {
      period: YEARS,
      law: "Labour Act 2074, section 52",
      deps: {
        inFund: inputs.inSocialSecurityFund,
        basic: inputs.basicPay,
        rate: providentShare,
        insideFund,
      },
      run: (get, op) =>
        get.inFund() ? get.insideFund() : op.times(label, get.basic(), get.rate()),
    }),
  ]);

const workerShare = fundShare(
  "worker_fund_share",
  say("Taken from the worker's pay for the fund", "कोषका लागि श्रमिकको पारिश्रमिकबाट कट्टी"),
  socialSecurityFund.employee,
);
const employerShare = fundShare(
  "employer_fund_share",
  say("Added by the employer for the fund", "कोषमा रोजगारदाताले थप्ने"),
  socialSecurityFund.employer,
);

const gratuity = variable(
  `${PREFIX}.gratuity`,
  "money",
  say("Gratuity set aside for the month", "महिनाको उपदान"),
  [
    formula("money", {
      period: YEARS,
      law: "Labour Act 2074, section 53",
      deps: {
        inFund: inputs.inSocialSecurityFund,
        basic: inputs.basicPay,
        rate: param("gratuity_share", "ratio"),
      },
      // The employer's part for the Social Security Fund already holds the gratuity.
      run: (get, op) =>
        get.inFund()
          ? NO_MONEY
          : op.times(
              say("Share of basic pay", "आधारभूत पारिश्रमिकको हिस्सा"),
              get.basic(),
              get.rate(),
            ),
    }),
  ],
);

const overtimePay = variable(
  `${PREFIX}.overtime_pay`,
  "money",
  say("Overtime pay", "अतिरिक्त समयको पारिश्रमिक"),
  [
    formula("money", {
      period: YEARS,
      law: "Labour Act 2074, sections 28, 30 and 31",
      deps: {
        basic: inputs.basicPay,
        hours: inputs.overtimeHours,
        paidDays: param("paid_days", "int"),
        hoursADay: param("hours_a_day", "int"),
        rate: param("overtime_rate", "ratio"),
        weekLimit: param("overtime_week_limit", "int"),
        leastForAnHour: param("least_basic_hour", "money"),
      },
      run: (get, op) => {
        const hours = get.hours();
        if (hours === 0n) return NO_MONEY;
        if (hours * DAYS_A_WEEK > get.weekLimit() * MOST_DAYS) {
          op.unsupported(
            say(
              "The Act allows at most 24 hours of overtime a week",
              "ऐनले हप्तामा बढीमा २४ घण्टा मात्र अतिरिक्त समय काम गर्न दिन्छ",
            ),
          );
        }
        const anHour = op.max(
          say(
            "Basic pay for an hour, at least the minimum",
            "एक घण्टाको आधारभूत पारिश्रमिक, कम्तीमा न्यूनतम",
          ),
          op.times(
            say("Basic pay for an hour", "एक घण्टाको आधारभूत पारिश्रमिक"),
            get.basic(),
            ratio(1n, get.paidDays() * get.hoursADay()),
          ),
          get.leastForAnHour(),
        );
        const normal = op.times(
          say("Basic pay for the extra hours", "थप घण्टाको आधारभूत पारिश्रमिक"),
          anHour,
          ratio(hours),
        );
        return op.times(say("Overtime pay", "अतिरिक्त समयको पारिश्रमिक"), normal, get.rate());
      },
    }),
  ],
);

const belowMinimum = variable(
  `${PREFIX}.below_minimum`,
  "money",
  say("Pay is below the minimum wage by", "न्यूनतम पारिश्रमिकभन्दा कम रकम"),
  [
    formula("money", {
      period: YEARS,
      law: "Labour Act 2074, section 106",
      deps: {
        basic: inputs.basicPay,
        total: inputs.totalPay,
        leastBasic: param("least_basic", "money"),
        leastTotal: param("least_total", "money"),
      },
      run: (get, op) => {
        if (compareMoney(get.basic(), get.total()) > 0) {
          op.unsupported(
            say("Basic pay is more than total pay", "आधारभूत पारिश्रमिक कुल पारिश्रमिकभन्दा बढी भयो"),
          );
        }
        return op.max(
          say("The larger of the two differences", "दुई फरकमध्ये ठूलो"),
          op.subtractToZero(
            say("Missing from basic pay", "आधारभूत पारिश्रमिकमा नपुगेको"),
            get.leastBasic(),
            get.basic(),
          ),
          op.subtractToZero(
            say("Missing from total pay", "कुल पारिश्रमिकमा नपुगेको"),
            get.leastTotal(),
            get.total(),
          ),
        );
      },
    }),
  ],
);

const festivalPay = variable(
  `${PREFIX}.festival_pay`,
  "money",
  say("Festival payment, once a year", "चाडपर्व खर्च, वर्षको एक पटक"),
  [
    formula("money", {
      period: YEARS,
      law: "Labour Act 2074, section 37",
      deps: { basic: inputs.basicPay, months: inputs.monthsWorked },
      run: (get, op) =>
        get.months() >= MONTHS_A_YEAR
          ? get.basic()
          : op.times(
              say("Part of a month's basic pay", "एक महिनाको आधारभूत पारिश्रमिकको अनुपात"),
              get.basic(),
              ratio(get.months(), MONTHS_A_YEAR),
            ),
    }),
  ],
);

const paidToWorker = variable(
  `${PREFIX}.paid_to_worker`,
  "money",
  say("Paid to the worker, before tax", "श्रमिकले पाउने रकम, करअघि"),
  [
    formula("money", {
      period: YEARS,
      law: "Labour Act 2074, sections 34 and 38",
      deps: { total: inputs.totalPay, overtimePay, workerShare },
      run: (get, op) =>
        op.subtractToZero(
          say("Pay less the worker's part for the fund", "कोषको कट्टीपछिको पारिश्रमिक"),
          op.sum(
            say("Pay with overtime", "अतिरिक्त समयसहितको पारिश्रमिक"),
            get.total(),
            get.overtimePay(),
          ),
          get.workerShare(),
        ),
    }),
  ],
);

const employerCost = variable(
  `${PREFIX}.employer_cost`,
  "money",
  say("Cost to the employer for the month", "रोजगारदाताको मासिक खर्च"),
  [
    formula("money", {
      period: YEARS,
      law: "Labour Act 2074, sections 31, 34, 52 and 53",
      deps: { total: inputs.totalPay, overtimePay, employerShare, gratuity },
      run: (get, op) =>
        op.sum(
          say("Pay, overtime, fund and gratuity", "पारिश्रमिक, अतिरिक्त समय, कोष र उपदान"),
          get.total(),
          get.overtimePay(),
          get.employerShare(),
          get.gratuity(),
        ),
    }),
  ],
);

/** The headline result comes first. */
export const outputs = [
  employerCost,
  paidToWorker,
  belowMinimum,
  overtimePay,
  workerShare,
  employerShare,
  gratuity,
  festivalPay,
] as const;
