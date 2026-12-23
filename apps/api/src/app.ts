// SPDX-License-Identifier: Apache-2.0
import type { Label } from "@niyamkit/engine";
import {
  calculate,
  DISCLAIMER,
  explain,
  type Problem,
  programs,
  RULES_VERSION,
} from "@niyamkit/nepal";
import { type Context, Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import { describeParameters, describeProgram, describeYears } from "./describe.js";
import { callerKey, isAllowed, type Limiter } from "./limiter.js";
import openapi from "./openapi.json" with { type: "json" };
import { BadQuestion, readQuestion } from "./question.js";

export interface Bindings {
  readonly LIMITER?: Limiter;
}
type App = { Bindings: Bindings };

const MAX_BODY_BYTES = 16 * 1024;
const ONE_HOUR = "public, max-age=3600";
const META = { rulesVersion: RULES_VERSION, disclaimer: DISCLAIMER };

const failure = (code: string, message: Label, details: object = {}) => ({
  error: { ...details, code, message },
  meta: META,
});

const REFUSALS = {
  tooMany: failure("TOO_MANY_REQUESTS", {
    en: "Wait a minute and try again.",
    ne: "एक मिनेटपछि फेरि प्रयास गर्नुहोस्।",
  }),
  tooLarge: failure("TOO_LARGE", { en: "The limit is 16 KB.", ne: "सीमा १६ KB हो।" }),
  wrongType: failure("WRONG_TYPE", {
    en: "Send application/json.",
    ne: "application/json पठाउनुहोस्।",
  }),
  notJson: failure("BAD_REQUEST", {
    en: "The body is not valid JSON.",
    ne: "पठाइएको विवरण सही JSON होइन।",
  }),
  notPost: failure("METHOD_NOT_ALLOWED", {
    en: "Send a POST. An income must never stand in an address.",
    ne: "POST पठाउनुहोस्। आय ठेगाना (URL) मा कहिल्यै नराख्नुहोस्।",
  }),
  notFound: failure("NOT_FOUND", {
    en: "See /v1/openapi.json for what is here.",
    ne: "के उपलब्ध छ भनी /v1/openapi.json मा हेर्नुहोस्।",
  }),
  internal: failure("INTERNAL", {
    en: "Something went wrong on our side.",
    ne: "हाम्रो तर्फबाट त्रुटि भयो।",
  }),
};

/** Bad input is the caller's to fix. The others are honest answers: there is no result. */
const NO_RESULT: ReadonlySet<Problem["code"]> = new Set([
  "YEAR_NOT_COVERED",
  "NO_LAW_FOR_PERIOD",
  "LAW_CHANGES_WITHIN_PERIOD",
  "UNSUPPORTED_CASE",
]);

const answer = (c: Context<App>, body: unknown) => {
  const { program, when, inputs } = readQuestion(body);
  const result = calculate(program, when, inputs);
  if (result.ok) return c.json({ ...result.report, meta: META });
  const { problem } = result;
  const { code, ...details } = problem;
  return c.json(failure(code, explain(problem), details), NO_RESULT.has(code) ? 422 : 400);
};

export const app = new Hono<App>();

app.use(
  secureHeaders({
    contentSecurityPolicy: { defaultSrc: ["'none'"] },
    strictTransportSecurity: "max-age=31536000",
  }),
);
app.use("/v1/*", cors({ origin: "*", allowMethods: ["GET", "POST"] }));

app.get("/v1/programs", (c) => {
  c.header("cache-control", ONE_HOUR);
  return c.json({
    programs: programs.map(describeProgram),
    fiscalYears: describeYears(),
    meta: META,
  });
});

app.get("/v1/parameters", (c) => {
  c.header("cache-control", ONE_HOUR);
  return c.json({ parameters: describeParameters(), meta: META });
});

app.get("/v1/openapi.json", (c) => {
  c.header("cache-control", ONE_HOUR);
  return c.json(openapi);
});

app.post(
  "/v1/calculate",
  async (c, next) => {
    // Incomes are private. Nothing may store the answer, and nothing here logs the question.
    c.header("cache-control", "no-store");
    const key = callerKey(c.req.header("cf-connecting-ip"));
    return (await isAllowed(c.env?.LIMITER, key)) ? next() : c.json(REFUSALS.tooMany, 429);
  },
  bodyLimit({ maxSize: MAX_BODY_BYTES, onError: (c) => c.json(REFUSALS.tooLarge, 413) }),
  async (c) => {
    if (!c.req.header("content-type")?.toLowerCase().startsWith("application/json")) {
      return c.json(REFUSALS.wrongType, 415);
    }
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json(REFUSALS.notJson, 400);
    }
    try {
      return answer(c, body);
    } catch (error) {
      if (!(error instanceof BadQuestion)) throw error;
      return c.json(failure("BAD_REQUEST", error.label), 400);
    }
  },
);
app.all("/v1/calculate", (c) => {
  c.header("allow", "POST");
  return c.json(REFUSALS.notPost, 405);
});

app.notFound((c) => c.json(REFUSALS.notFound, 404));
app.onError((error, c) => {
  // The name only: a message could hold what the caller sent.
  // biome-ignore lint/suspicious/noConsole: the only log line of the service
  console.error("Unexpected error", error.name);
  return c.json(REFUSALS.internal, 500);
});
