// SPDX-License-Identifier: Apache-2.0
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Digest } from "./digest.js";
import type { Fetch } from "./download.js";
import { readJson, writeJson } from "./files.js";
import { type ToRead, WatchProblem } from "./model.js";
import { type Part, type Reader, type Reading, readNotices, withReadings } from "./read.js";

export const MODEL = "google/gemma-4-31b-it:free";
/** When the first model is busy, OpenRouter tries this one. */
const FALLBACK = "google/gemma-4-26b-a4b-it:free";
/** The data file of a program, where its name differs. */
const FILE_OF: Readonly<Record<string, string>> = { "ssf-contribution": "social-security-fund" };

/** Asks a model on OpenRouter. Its errors keep only the status, never the body. */
export const openRouter =
  (key: string, model: string, get: Fetch) =>
  async (parts: readonly Part[]): Promise<string> => {
    const response = await get("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
        "http-referer": "https://github.com/kali-37/niyamkit",
        "x-title": "Niyamkit law watch",
      },
      body: JSON.stringify({
        models: [...new Set([model, FALLBACK])],
        messages: [{ role: "user", content: parts }],
        temperature: 0.1,
        max_tokens: 900,
      }),
      signal: AbortSignal.timeout(180_000),
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw new WatchProblem(`OpenRouter answered ${response.status}`);
    }
    const answer = (await response.json()) as { choices?: { message?: { content?: unknown } }[] };
    const text = answer.choices?.[0]?.message?.content;
    if (typeof text !== "string" || text.trim() === "") {
      throw new WatchProblem("OpenRouter gave no answer");
    }
    return text;
  };

/** The saved rules of some programs, one JSON file each, as the model gets them. */
export const savedRules =
  (folder: string) =>
  async (programs: readonly string[]): Promise<string> => {
    const files = [...new Set(programs.map((id) => FILE_OF[id] ?? id))];
    const texts = await Promise.all(
      files.map(async (file) => {
        const saved = await readJson(join(folder, `${file}.json`));
        return saved === undefined ? "" : `${file}: ${JSON.stringify(saved)}`;
      }),
    );
    return texts.filter(Boolean).join("\n\n");
  };

/**
 * Reads the notices of the issue in the folder and adds what the model says to `issue.json`.
 * Without an issue it asks nothing. Gives back what was read, for the log.
 */
export const readIssue = async (
  folder: string,
  reader: Reader,
  model: string,
): Promise<readonly Reading[]> => {
  const path = join(folder, "issue.json");
  const text = await readFile(path, "utf8").catch(() => "");
  const notices = await readJson(join(folder, "to-read.json"));
  if (text.trim() === "" || !Array.isArray(notices) || notices.length === 0) return [];
  const readings = await readNotices(notices as ToRead[], reader);
  const waiting = notices.length - readings.length;
  await writeJson(path, withReadings(JSON.parse(text) as Digest, readings, model, waiting));
  return readings;
};
