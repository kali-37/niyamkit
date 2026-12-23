// SPDX-License-Identifier: Apache-2.0
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { addYear, type Files, NewYearProblem } from "./add-year.ts";

const HELP = `pnpm new-year <year> <first day of the year after it>

For example: pnpm new-year 2084/85 2028-07-16
Take the day from the official calendar. Every value then waits for a person to review it.
`;

const folder = new URL("../src/data/", import.meta.url);
const names = readdirSync(folder).filter((name) => name !== "sources.json");
const read = (name: string) => JSON.parse(readFileSync(new URL(name, folder), "utf8"));

const { positionals } = parseArgs({ allowPositionals: true });
const [name, end] = positionals;
if (name === undefined || end === undefined) {
  process.stdout.write(HELP);
  process.exitCode = 2;
} else {
  try {
    const files: Files = Object.fromEntries(names.map((file) => [file, read(file)]));
    const changed = addYear(files, name, end);
    for (const [file, content] of Object.entries(changed)) {
      writeFileSync(new URL(file, folder), `${JSON.stringify(content, null, 2)}\n`);
    }
    process.stdout.write(`Added ${name}. Now run: pnpm format && pnpm reference && pnpm check\n`);
    process.stdout.write(
      'Then replace each "gaps" entry of the new year. See docs/add-a-rule.md\n',
    );
  } catch (error) {
    if (!(error instanceof NewYearProblem)) throw error;
    process.stdout.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
