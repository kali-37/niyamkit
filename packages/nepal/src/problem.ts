// SPDX-License-Identifier: Apache-2.0
import type { Kind, Label, Period } from "@niyamkit/engine";

/** Why there is no result. `inputs` holds short names, as in the question. */
export type Problem =
  | { readonly code: "UNKNOWN_PROGRAM" }
  | { readonly code: "UNKNOWN_INPUT"; readonly inputs: readonly string[] }
  | { readonly code: "UNKNOWN_PARAMETER"; readonly parameters: readonly string[] }
  | {
      readonly code: "MISSING_INPUT";
      readonly inputs: readonly string[];
      readonly labels: readonly Label[];
    }
  | {
      readonly code: "INVALID_INPUT";
      readonly inputs: readonly string[];
      readonly labels: readonly Label[];
      readonly reason: Label;
    }
  | { readonly code: "WRONG_TIME"; readonly reason: Label }
  | { readonly code: "YEAR_NOT_COVERED"; readonly covered: readonly string[] }
  | {
      readonly code: "NO_LAW_FOR_PERIOD";
      readonly rule: Label;
      readonly period: Period;
      readonly reason: Label;
    }
  | { readonly code: "LAW_CHANGES_WITHIN_PERIOD"; readonly rule: Label; readonly period: Period }
  | { readonly code: "UNSUPPORTED_CASE"; readonly reason: Label };

/** What to write instead, for each kind of input. */
export const EXPECTED: Readonly<Record<Kind, Label>> = {
  money: {
    en: "Write only the number, as text, for example 1200000. Up to 13 digits and 2 decimals",
    ne: "अङ्क मात्र लेख्नुहोस्, जस्तै १२०००००। बढीमा १३ अङ्क र दशमलवपछि २ अङ्क",
  },
  ratio: { en: "Write a share such as 0.1", ne: "हिस्सा लेख्नुहोस्, जस्तै ०.१" },
  int: { en: "Write a whole number, as text", ne: "पूर्ण सङ्ख्या लेख्नुहोस्" },
  bool: { en: "Answer true or false", ne: "हो वा होइन रोज्नुहोस्" },
  code: { en: "Choose one of the listed answers", ne: "दिइएका उत्तरमध्ये एउटा रोज्नुहोस्" },
  bands: { en: "Give a list of bands", ne: "दरको सूची दिनुहोस्" },
};

const list = (labels: readonly Label[], language: keyof Label): string =>
  labels.map((label) => label[language]).join(", ");

type Explain = {
  readonly [C in Problem["code"]]: (problem: Extract<Problem, { code: C }>) => Label;
};
const EXPLAIN: Explain = {
  UNKNOWN_PROGRAM: () => ({ en: "There is no such program.", ne: "यस्तो गणना उपलब्ध छैन।" }),
  UNKNOWN_INPUT: () => ({
    en: "The question holds an input that this program does not know.",
    ne: "प्रश्नमा यस गणनाले नचिनेको विवरण छ।",
  }),
  UNKNOWN_PARAMETER: ({ parameters }) => ({
    en: `No value of the law has this id: ${parameters.join(", ")}. Use the full id, such as np.income_tax.param.gift_cap.`,
    ne: `यो id भएको कानुनी दर वा रकम छैन: ${parameters.join(", ")}। पूरा id दिनुहोस्, जस्तै np.income_tax.param.gift_cap।`,
  }),
  MISSING_INPUT: ({ labels }) => ({
    en: `Please fill in: ${list(labels, "en")}.`,
    ne: `कृपया भर्नुहोस्: ${list(labels, "ne")}।`,
  }),
  INVALID_INPUT: ({ labels, reason }) => ({
    en: `${list(labels, "en")}: ${reason.en}.`,
    ne: `${list(labels, "ne")}: ${reason.ne}।`,
  }),
  WRONG_TIME: ({ reason }) => ({ en: `${reason.en}.`, ne: `${reason.ne}।` }),
  YEAR_NOT_COVERED: ({ covered }) => ({
    en: `This fiscal year is not covered. Covered: ${covered.join(", ")}.`,
    ne: `यो आर्थिक वर्ष समेटिएको छैन। समेटिएका वर्ष: ${covered.join(", ")}।`,
  }),
  NO_LAW_FOR_PERIOD: ({ rule, reason }) => ({
    en: `No verified rule for this time: ${rule.en}. ${reason.en}.`,
    ne: `यस समयको प्रमाणित नियम छैन: ${rule.ne}। ${reason.ne}।`,
  }),
  LAW_CHANGES_WITHIN_PERIOD: ({ rule }) => ({
    en: `The law changed inside this time: ${rule.en}. Ask for the time before or after the change.`,
    ne: `यस समयभित्र कानुन परिवर्तन भएको छ: ${rule.ne}। परिवर्तनअघि वा पछिको समय रोज्नुहोस्।`,
  }),
  UNSUPPORTED_CASE: ({ reason }) => ({
    en: `This case is not covered. ${reason.en}.`,
    ne: `यो अवस्था समेटिएको छैन। ${reason.ne}।`,
  }),
};

/** A sentence for people about why there is no result, in both languages. */
export const explain = (problem: Problem): Label =>
  (EXPLAIN[problem.code] as (problem: Problem) => Label)(problem);
