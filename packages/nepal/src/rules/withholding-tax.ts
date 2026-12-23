// SPDX-License-Identifier: Apache-2.0
import { compareMoney, formula, input, isPositive, NO_MONEY, variable } from "@niyamkit/engine";
import data from "../data/withholding-tax.json" with { type: "json" };
import { since } from "../fiscal-year.js";
import { paramsFrom } from "../load.js";
import { choice, say } from "../say.js";
import { pickBy } from "./table.js";

/** Tax that a payer keeps back from a payment and hands to the tax office. */
const PREFIX = "np.withholding_tax";
const param = paramsFrom(data, PREFIX);
const YEARS = since("2083/84");

const PAYMENTS = [
  choice(
    "interest_from_bank",
    "Interest from a bank, cooperative or bond, to a person outside a business",
    "बैंक, सहकारी वा ऋणपत्रबाट व्यक्तिले व्यवसायबाहेक पाउने ब्याज",
  ),
  choice("other_interest", "Other interest", "अन्य ब्याज"),
  choice("dividend", "Dividend", "लाभांश"),
  choice(
    "service_fee",
    "Service fee, commission, royalty or sales bonus",
    "सेवा शुल्क, कमिसन, रोयल्टी वा बिक्री बोनस",
  ),
  choice(
    "service_fee_vat",
    "Service fee, provider registered for VAT",
    "सेवा शुल्क, मूल्य अभिवृद्धि करमा दर्ता भएकोलाई",
  ),
  choice("contract", "Contract", "ठेक्का वा करार"),
  choice("meeting", "Meeting allowance", "बैठक भत्ता"),
  choice(
    "teaching",
    "Occasional teaching, or setting and marking exams",
    "पटके अध्यापन, प्रश्नपत्र तयारी वा उत्तरपुस्तिका जाँच",
  ),
  choice("house_rent_to_person", "House rent paid to a person", "प्राकृतिक व्यक्तिलाई तिरेको घर बहाल"),
  choice(
    "land_rent_to_person",
    "Rent of land paid to a person",
    "प्राकृतिक व्यक्तिलाई तिरेको जग्गा भाडा",
  ),
  choice("other_rent", "Other rent", "अन्य भाडा"),
  choice(
    "vehicle_rent",
    "Vehicle hire, owner not registered for VAT",
    "सवारी साधन भाडा, मूल्य अभिवृद्धि करमा दर्ता नभएकोलाई",
  ),
  choice(
    "vehicle_rent_vat",
    "Vehicle hire, owner registered for VAT",
    "सवारी साधन भाडा, मूल्य अभिवृद्धि करमा दर्ता भएकोलाई",
  ),
  choice(
    "transport",
    "Carrying goods, or hire of a goods vehicle",
    "ढुवानी सेवा वा ढुवानी साधनको भाडा",
  ),
  choice(
    "transport_vat",
    "Carrying goods, provider registered for VAT",
    "ढुवानी, मूल्य अभिवृद्धि करमा दर्ता भएकोलाई",
  ),
  choice("insurance_agent", "Commission of an insurance agent", "बीमा अभिकर्ताको सेवा शुल्क वा कमिसन"),
  choice("literary_royalty", "Royalty for a literary work", "साहित्यिक लेख वा रचनाको रोयल्टी"),
  choice("press_article", "Article in a newspaper or magazine", "पत्रपत्रिकामा प्रकाशित लेख रचना"),
  choice(
    "retirement_payment",
    "Lump sum from the government or an approved retirement fund",
    "सरकार वा स्वीकृत अवकाश कोषबाट अवकाश भुक्तानी",
  ),
  choice("life_insurance_gain", "Gain from life insurance", "लगानी (जीवन) बीमाको लाभ"),
  choice("windfall", "Windfall, such as a lottery win", "आकस्मिक लाभ, जस्तै चिट्ठा"),
  choice(
    "prize",
    "Prize for literature, art, sport, science or public service",
    "साहित्य, कला, खेलकुद, विज्ञान वा सार्वजनिक सेवाको पुरस्कार",
  ),
  choice(
    "land_gain_long",
    "Gain on land or a house owned for 5 years or more",
    "५ वर्ष वा बढी स्वामित्वको जग्गा वा घरको लाभ",
  ),
  choice(
    "land_gain_short",
    "Gain on land or a house owned for less than 5 years",
    "५ वर्षभन्दा कम स्वामित्वको जग्गा वा घरको लाभ",
  ),
  choice(
    "unlisted_share_gain",
    "Gain on shares that are not listed, for a resident person",
    "सूचीकृत नभएको सेयरको लाभ, बासिन्दा प्राकृतिक व्यक्ति",
  ),
  choice(
    "foreign_school_fee",
    "Fees paid to a foreign school or university",
    "विदेशी विद्यालय वा विश्वविद्यालयलाई शुल्क",
  ),
  choice(
    "language_test_fee",
    "Fee for a language test to study abroad",
    "विदेशमा पढ्न दिइने भाषा परीक्षाको शुल्क",
  ),
  choice(
    "online_sale",
    "Sale through an online shop's platform",
    "अनलाइन व्यापार प्लेटफर्ममार्फत बिक्री",
  ),
  choice(
    "ride_sharing",
    "Rides given through a ride-sharing platform",
    "राइड सेयरिङ प्लेटफर्ममार्फत सेवा",
  ),
] as const;

type Finality =
  "final" | "not_in_business" | "no_return" | "vehicle" | "advance" | "nothing" | "unsaid";
/** What the list of final payments in section 92 says. A meeting depends on the amount. */
const FINALITY: Readonly<Record<string, Finality | "meeting">> = {
  interest_from_bank: "final",
  other_interest: "advance",
  dividend: "final",
  service_fee: "advance",
  service_fee_vat: "advance",
  contract: "advance",
  meeting: "meeting",
  teaching: "final",
  house_rent_to_person: "nothing",
  land_rent_to_person: "not_in_business",
  other_rent: "advance",
  vehicle_rent: "vehicle",
  vehicle_rent_vat: "vehicle",
  transport: "vehicle",
  transport_vat: "vehicle",
  insurance_agent: "final",
  literary_royalty: "advance",
  press_article: "nothing",
  retirement_payment: "final",
  life_insurance_gain: "final",
  windfall: "final",
  prize: "final",
  land_gain_long: "no_return",
  land_gain_short: "no_return",
  unlisted_share_gain: "no_return",
  foreign_school_fee: "final",
  language_test_fee: "unsaid",
  online_sale: "unsaid",
  ride_sharing: "final",
};
const FINALITY_CHOICES = [
  choice(
    "final",
    "Yes. This payment does not go into the yearly return",
    "हो। यो भुक्तानी वार्षिक विवरणमा राख्नुपर्दैन",
  ),
  choice(
    "no_return",
    "Yes, unless you choose to file a return for it",
    "हो, विवरण पेस गर्न रोजेको अवस्थामा बाहेक",
  ),
  choice(
    "not_in_business",
    "Yes for a person who does not run a business. Otherwise it counts towards the yearly tax",
    "व्यवसाय नगर्ने व्यक्तिका लागि हो। अरूका लागि वार्षिक करमा मिलान हुन्छ",
  ),
  choice(
    "vehicle",
    "Yes for a person who pays the yearly tax on hire vehicles. Otherwise it counts towards the yearly tax",
    "भाडाका सवारीको वार्षिक कर तिर्ने व्यक्तिका लागि हो। अरूका लागि वार्षिक करमा मिलान हुन्छ",
  ),
  choice("advance", "No. It counts towards the yearly tax", "होइन। वार्षिक करमा मिलान हुन्छ"),
  choice("nothing", "Nothing is withheld", "कर कट्टी हुँदैन"),
  choice("unsaid", "The tax office's sheet does not say", "कर कार्यालयको सूचीमा उल्लेख छैन"),
] as const satisfies readonly { code: Finality; label: unknown }[];

export const inputs = {
  payment: input(
    `${PREFIX}.input.payment`,
    "code",
    say("What is the payment for?", "के बापतको भुक्तानी हो?"),
    {
      choices: PAYMENTS,
      help: say(
        "Tax is withheld when a business or an office pays. A person who pays for private purposes withholds nothing.",
        "व्यवसाय वा कार्यालयले भुक्तानी गर्दा कर कट्टी हुन्छ। निजी प्रयोजनका लागि भुक्तानी गर्ने व्यक्तिले कर कट्टी गर्नुपर्दैन।",
      ),
    },
  ),
  amount: input(`${PREFIX}.input.amount`, "money", say("Amount before tax", "करअघिको रकम"), {
    help: say(
      "Without value added tax. For land, a house or shares, enter the gain and not the price. For a meeting, enter the allowance for one meeting.",
      "मूल्य अभिवृद्धि करबाहेक। जग्गा, घर वा सेयरको हकमा मूल्य होइन, लाभ भर्नुहोस्। बैठकको हकमा एक बैठकको भत्ता भर्नुहोस्।",
    ),
  }),
};

const base = variable(`${PREFIX}.taxed_amount`, "money", say("Part that is taxed", "कर लाग्ने भाग"), [
  formula("money", {
    period: YEARS,
    law: "Income Tax Act, sections 88(1)(1), 88ka(2) and 89(1)",
    deps: {
      ...inputs,
      contractThreshold: param("contract_threshold", "money"),
      prizeExempt: param("prize_exempt", "money"),
      retirementAmount: param("retirement_exempt_amount", "money"),
      retirementShare: param("retirement_exempt_share", "ratio"),
    },
    run: (get, op) => {
      const amount = get.amount();
      switch (get.payment()) {
        case "contract":
          return compareMoney(amount, get.contractThreshold()) > 0 ? amount : NO_MONEY;
        case "prize":
          return op.subtractToZero(
            say("Above the part without tax", "कर नलाग्ने भागभन्दा माथि"),
            amount,
            get.prizeExempt(),
          );
        case "retirement_payment": {
          const free = op.max(
            say("Part without tax, the larger of the two", "कर नलाग्ने भाग, दुईमध्ये बढी"),
            get.retirementAmount(),
            op.times(say("Share of the payment", "भुक्तानीको हिस्सा"), amount, get.retirementShare()),
          );
          return op.subtractToZero(say("What is left", "बाँकी रकम"), amount, free);
        }
        default:
          return amount;
      }
    },
  }),
]);

const tax = variable(`${PREFIX}.tax`, "money", say("Tax to withhold", "कट्टी गर्नुपर्ने कर"), [
  formula("money", {
    period: YEARS,
    law: "Income Tax Act, sections 88, 88ka, 89 and 95ka",
    deps: {
      payment: inputs.payment,
      base,
      ...pickBy(PAYMENTS, (code) => param(`rate_${code}`, "ratio")),
    },
    run: (get, op) =>
      op.times(
        say("Tax on that part", "सो भागमा लाग्ने कर"),
        get.base(),
        get[get.payment() as (typeof PAYMENTS)[number]["code"]](),
      ),
  }),
]);

const received = variable(`${PREFIX}.received`, "money", say("What is paid out", "हातमा आउने रकम"), [
  formula("money", {
    period: YEARS,
    law: "Income Tax Act, sections 88 to 90",
    deps: { amount: inputs.amount, tax },
    run: (get, op) =>
      op.subtractToZero(say("Amount less the tax", "कर घटाएपछिको रकम"), get.amount(), get.tax()),
  }),
]);

const finality = variable(
  `${PREFIX}.is_final`,
  "code",
  say("Is this tax final?", "यो कर अन्तिम हो?"),
  [
    formula("code", {
      period: YEARS,
      law: "Income Tax Act, section 92(1)",
      deps: { ...inputs, tax, meetingLimit: param("meeting_final_limit", "money") },
      run: (get): Finality => {
        if (!isPositive(get.tax())) return "nothing";
        const answer = FINALITY[get.payment()] ?? "unsaid";
        if (answer !== "meeting") return answer;
        return compareMoney(get.amount(), get.meetingLimit()) <= 0 ? "final" : "advance";
      },
    }),
  ],
  FINALITY_CHOICES,
);

/** The headline result comes first. */
export const outputs = [tax, base, received, finality] as const;
