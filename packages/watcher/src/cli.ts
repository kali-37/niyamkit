#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
import { setTimeout } from "node:timers/promises";
import { parseArgs } from "node:util";
import { fileStore } from "./files.js";
import { PAGES } from "./pages.js";
import { watchOnce } from "./round.js";

const HELP = `niyam-watch: looks at Nepali government sites for new laws, ordinances and rates

  --state <folder>   where to remember what was seen (default: .watch)
  --only <id>        look at one page only; repeat for more
  --list             show the pages and stop
  --help             show this text

Writes <folder>/latest.json with the newest notices, and <folder>/issue.json when there is something
for a person to check. It never changes a rule. It fails when every page failed.
`;

const { values } = parseArgs({
  options: {
    state: { type: "string", default: ".watch" },
    only: { type: "string", multiple: true },
    list: { type: "boolean", default: false },
    help: { type: "boolean", default: false },
  },
});
const say = (text: string): void => void process.stdout.write(`${text}\n`);

const main = async (): Promise<number> => {
  if (values.help) {
    say(HELP);
    return 0;
  }
  const pages = PAGES.filter(({ id }) => values.only?.includes(id) ?? true);
  if (values.list) {
    say(pages.map(({ id, url }) => `${id}  ${url}`).join("\n"));
    return 0;
  }
  if (pages.length === 0) {
    say("No such page. Try --list.");
    return 2;
  }

  const store = await fileStore(values.state);
  const { lines, allFailed } = await watchOnce(pages, values.state, {
    ...store,
    fetch: globalThis.fetch,
    now: () => new Date(),
    sleep: (seconds) => setTimeout(seconds * 1000),
  });
  say(lines.join("\n"));
  return allFailed ? 1 : 0;
};

process.exitCode = await main();
