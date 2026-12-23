#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
import { execFile } from "node:child_process";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { parseArgs, promisify } from "node:util";
import { MODEL, openRouter, readIssue, savedRules } from "./read-run.js";

const HELP = `niyam-read: asks an AI model what the notices of a law watch issue change

  --state <folder>   the folder of niyam-watch (default: .watch)
  --rules <folder>   the saved rules, one JSON file per program (default: packages/nepal/src/data)
  --model <id>       the OpenRouter model (default: ${MODEL})
  --help             show this text

Needs OPENROUTER_API_KEY, and pdftotext and pdftoppm from poppler. Adds a summary and a suggested
change for each notice to issue.json, marked as not verified. It never changes a rule.
`;

const { values } = parseArgs({
  options: {
    state: { type: "string", default: ".watch" },
    rules: { type: "string", default: "packages/nepal/src/data" },
    model: { type: "string", default: MODEL },
    help: { type: "boolean", default: false },
  },
});
const say = (text: string): void => void process.stdout.write(`${text}\n`);
const run = promisify(execFile);

/** A folder of its own for one PDF, removed afterwards. */
const withPdf = async <T>(pdf: Uint8Array, use: (path: string, folder: string) => Promise<T>) => {
  const folder = await mkdtemp(join(tmpdir(), "niyam-read-"));
  try {
    await writeFile(join(folder, "notice.pdf"), pdf);
    return await use(join(folder, "notice.pdf"), folder);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
};

const main = async (): Promise<number> => {
  if (values.help) {
    say(HELP);
    return 0;
  }
  const key = process.env.OPENROUTER_API_KEY?.trim() ?? "";
  if (key === "") {
    say("No OPENROUTER_API_KEY: the issue goes out without an AI reading.");
    return 0;
  }
  const readings = await readIssue(
    values.state,
    {
      fetch: globalThis.fetch,
      sleep: (seconds) => setTimeout(seconds * 1000),
      pdfText: (pdf) =>
        withPdf(pdf, async (path) => {
          const options = { maxBuffer: 8_000_000, timeout: 60_000 };
          return (await run("pdftotext", ["-layout", "-l", "8", path, "-"], options)).stdout;
        }),
      pdfPages: (pdf, most) =>
        withPdf(pdf, async (path, folder) => {
          const pages = ["-png", "-r", "100", "-f", "1", "-l", String(most)];
          await run("pdftoppm", [...pages, path, join(folder, "page")], { timeout: 120_000 });
          const names = (await readdir(folder)).filter((name) => name.endsWith(".png")).sort();
          return Promise.all(names.map((name) => readFile(join(folder, name))));
        }),
      rulesOf: savedRules(values.rules),
      ask: openRouter(key, values.model, globalThis.fetch),
    },
    values.model,
  );
  if (readings.length === 0) say("Nothing to read.");
  for (const { notice, problem } of readings) {
    say(
      `${problem === undefined ? "read    " : "not read"} ${notice.url}${problem ? `: ${problem}` : ""}`,
    );
  }
  return 0;
};

process.exitCode = await main();
