// SPDX-License-Identifier: Apache-2.0
import type { Label } from "@niyamkit/engine";
import type { When } from "@niyamkit/nepal";

export interface Question {
  readonly program: string;
  readonly when: When;
  readonly inputs: Readonly<Record<string, unknown>>;
}

/** The request does not have the shape of a question. The caller can fix that. */
export class BadQuestion extends Error {
  readonly label: Label;
  constructor(en: string, ne: string) {
    super(en);
    this.name = "BadQuestion";
    this.label = { en, ne };
  }
}

const TIME_FIELDS = ["fiscalYear", "on", "from", "to"] as const;
const FIELDS: ReadonlySet<string> = new Set(["program", "inputs", ...TIME_FIELDS]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const readWhen = (body: Record<string, unknown>): When => {
  const given = TIME_FIELDS.filter((field) => body[field] !== undefined);
  const isText = given.every((field) => typeof body[field] === "string");
  const form = given.join("+");
  if (!isText || !["fiscalYear", "on", "from+to"].includes(form)) {
    throw new BadQuestion(
      'Give the time as "fiscalYear", as "on", or as "from" and "to"',
      'समय "fiscalYear", "on", वा "from" र "to" मध्ये एउटा तरिकाले दिनुहोस्',
    );
  }
  return Object.fromEntries(given.map((field) => [field, body[field]])) as When;
};

/**
 * Checks the shape of a request. The rules check the rest. A message may name a field of this API
 * and never repeats what the caller sent.
 */
export const readQuestion = (body: unknown): Question => {
  if (!isRecord(body)) throw new BadQuestion("Send a JSON object", "JSON वस्तु (object) पठाउनुहोस्");
  if (Object.keys(body).some((key) => !FIELDS.has(key))) {
    const names = [...FIELDS].join(", ");
    throw new BadQuestion(`Allowed fields: ${names}`, `यी विवरण मात्र पठाउन मिल्छ: ${names}`);
  }
  if (typeof body.program !== "string")
    throw new BadQuestion('"program" must be text', '"program" अक्षरमा हुनुपर्छ');
  if (!isRecord(body.inputs))
    throw new BadQuestion('"inputs" must be a JSON object', '"inputs" JSON वस्तु (object) हुनुपर्छ');
  return { program: body.program, when: readWhen(body), inputs: body.inputs };
};
