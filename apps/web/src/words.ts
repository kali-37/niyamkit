// SPDX-License-Identifier: Apache-2.0
import type { Label, Status } from "@niyamkit/engine";
import type { Per } from "@niyamkit/nepal";

export type Language = keyof Label;

/** Every word of the page that does not come from the rules. */
export const WORDS = {
  title: {
    en: "Niyamkit | Nepal tax and benefit calculator",
    ne: "Niyamkit | नेपालको कर र भत्ता गणना",
  },
  tagline: {
    en: "Nepal's tax and benefit rules, with the source of every rate.",
    ne: "नेपालको कर र भत्ताका नियम, हरेक दरको स्रोतसहित।",
  },
  betaName: { en: "Beta", ne: "बिटा" },
  beta: {
    en: "Not checked by a tax professional yet. Do not rely on a result without checking it.",
    ne: "कर विशेषज्ञले अझै जाँचेको छैन। नतिजा नजाँची भर नपर्नुहोस्।",
  },
  privacy: {
    en: "Calculated on your own device. Nothing you type is sent anywhere.",
    ne: "गणना तपाईंकै उपकरणमा हुन्छ। तपाईंले लेखेको केही पनि कतै पठाइँदैन।",
  },
  choose: { en: "What do you want to calculate?", ne: "के गणना गर्ने?" },
  amountsPer: {
    en: "The amounts I enter are for",
    ne: "मैले भर्ने रकम कति समयको हो?",
  },
  amountsPerHelp: {
    en: "For the salary, the basic salary, the pension and what is paid into a fund. Other amounts are for the year.",
    ne: "तलब, खाइपाई आएको तलब, निवृत्तभरण र कोषमा जम्मा रकमका लागि। अरू रकम वर्षभरिको भर्नुहोस्।",
  },
  perYear: { en: "The whole year", ne: "पूरा वर्षको" },
  perMonth: { en: "One month, paid 12 times", ne: "एक महिनाको, वर्षमा १२ पटक" },
  perMonthWithBonus: {
    en: "One month, with a 13th salary for Dashain",
    ne: "एक महिनाको, दसैँमा थप एक महिनाको तलबसहित",
  },
  inTheYear: { en: "in the year", ne: "वर्षभरिमा" },
  fromEmployer: { en: "Car or house from the employer", ne: "रोजगारदाताले दिएको सवारी साधन वा घर" },
  costs: { en: "Insurance, school fees and medical costs", ne: "बीमा, शिक्षण शुल्क र औषधि उपचार" },
  gifts: { en: "Gifts to charity and relief funds", ne: "चन्दा र राहत कोष" },
  optional: { en: "Other details", ne: "अन्य विवरण" },
  calculate: { en: "Calculate", ne: "गणना गर्नुहोस्" },
  pick: { en: "Choose", ne: "रोज्नुहोस्" },
  yes: { en: "Yes", ne: "हो" },
  no: { en: "No", ne: "होइन" },
  result: { en: "Result", ne: "नतिजा" },
  empty: {
    en: "Fill in the form to see the result, the steps and the sources.",
    ne: "नतिजा, गणनाका चरण र स्रोत हेर्न फारम भर्नुहोस्।",
  },
  changed: {
    en: "You changed the form. Press Calculate to see the new result.",
    ne: "फारम बदलियो। नयाँ नतिजा हेर्न “गणना गर्नुहोस्” थिच्नुहोस्।",
  },
  noResult: { en: "No result", ne: "नतिजा छैन" },
  monthly: { en: "About this much per month:", ne: "महिनाको औसत:" },
  otherReadings: {
    en: "If an unclear point goes the other way",
    ne: "अस्पष्ट बुँदाको अर्को व्याख्या मानेमा",
  },
  sameEitherWay: {
    en: "The other readings that this project knows of give the same result here.",
    ne: "यस परियोजनालाई थाहा भएका अन्य व्याख्याले पनि यहाँ यही नतिजा दिन्छन्।",
  },
  breakdown: { en: "How it adds up", ne: "विवरण" },
  assumed: { en: "What was assumed", ne: "नभरेका विवरणमा के मानियो" },
  unread: { en: "Has no effect in this case", ne: "यस अवस्थामा असर नपर्ने" },
  limits: { en: "Not taken into account", ne: "गणनामा नसमेटिएको" },
  sources: { en: "Rates used and their sources", ne: "प्रयोग भएका दर र स्रोत" },
  steps: { en: "Every step of the calculation", ne: "गणनाका सबै चरण" },
  laws: { en: "The law behind the steps", ne: "चरणको कानुनी आधार" },
  aiChecked: {
    en: "An AI read the rates at their sources. No person has confirmed them yet.",
    ne: "यी दर र रकम एआईले स्रोतबाट पढेको हो। कुनै व्यक्तिले अझै पुष्टि गरेको छैन।",
  },
  aboveThat: { en: "Above that", ne: "त्योभन्दा माथि" },
  print: { en: "Print or save as PDF", ne: "छाप्नुहोस् वा PDF बनाउनुहोस्" },
  rulesVersion: { en: "Version of the rules", ne: "नियमको संस्करण" },
  payroll: { en: "Payroll for a whole staff (paid)", ne: "सबै कर्मचारीको तलबी (सशुल्क)" },
  premium: { en: "Payroll for your staff", ne: "कर्मचारीको तलबी" },
  sourceCode: { en: "See the code", ne: "कोड हेर्नुहोस्" },
  reportMistake: { en: "Report a mistake", ne: "गल्ती भए जानकारी दिनुहोस्" },
} as const satisfies Record<string, Label>;

/** The question about the time, for each kind of program. */
export const TIME_WORDS: Readonly<Record<Per, Label>> = {
  year: { en: "Fiscal year", ne: "आर्थिक वर्ष" },
  month: { en: "Any day of the month", ne: "त्यो महिनाको कुनै एक दिन (ईस्वी मिति)" },
  day: { en: "Day of the payment", ne: "भुक्तानी भएको दिन (ईस्वी मिति)" },
};

export const STATUS_WORDS: Readonly<Record<Status, { name: Label; meaning: Label }>> = {
  official: {
    name: { en: "Official sources", ne: "आधिकारिक स्रोत" },
    meaning: {
      en: "Every rate used stands in a government publication.",
      ne: "प्रयोग भएका सबै दर सरकारी प्रकाशनमा छन्।",
    },
  },
  secondary: {
    name: { en: "Partly from other sources", ne: "केही दर गैरसरकारी स्रोतबाट" },
    meaning: {
      en: "At least one rate was found only at accountants, lawyers or the press.",
      ne: "कम्तीमा एउटा दर लेखा व्यवसायी, कानुन व्यवसायी वा सञ्चारमाध्यममा मात्र भेटियो।",
    },
  },
  interpretation: {
    name: { en: "The law is unclear here", ne: "कानुन यहाँ स्पष्ट छैन" },
    meaning: {
      en: "The law does not settle one point, so this project chose a reading.",
      ne: "कानुनले एउटा बुँदा स्पष्ट नगरेकाले यस परियोजनाले एउटा व्याख्या रोजेको छ।",
    },
  },
  disputed: {
    name: { en: "Sources disagree", ne: "स्रोतहरूमा फरक दर छ" },
    meaning: {
      en: "Sources give different values for one point.",
      ne: "एउटा बुँदामा स्रोतहरूले फरक दर वा रकम दिन्छन्।",
    },
  },
};
