// SPDX-License-Identifier: Apache-2.0

export interface CrawlRules {
  readonly allows: (path: string) => boolean;
  readonly delaySeconds: number;
}

interface Group {
  readonly agents: string[];
  readonly rules: { readonly allow: boolean; readonly path: string }[];
  delay?: number;
}

const DEFAULT_DELAY = 10;
const LONGEST_DELAY = 120;

const RULES: ReadonlySet<string> = new Set(["allow", "disallow", "crawl-delay"]);

const parseLines = (text: string): (readonly [field: string, value: string])[] =>
  text.split(/\r?\n/).flatMap((line) => {
    const [, field, value = ""] = /^\s*([\w-]+)\s*:\s*([^#]*)/.exec(line) ?? [];
    return field === undefined ? [] : [[field.toLowerCase(), value.trim()] as const];
  });

const addRule = (group: Group, field: string, value: string): void => {
  if (field === "crawl-delay" && Number(value) >= 0) group.delay = Number(value);
  // An empty path means "no limit", which is the same as having no rule.
  if (value === "") return;
  if (field === "allow" || field === "disallow") {
    group.rules.push({ allow: field === "allow", path: value });
  }
};

/** Lines that name agents, one after the other, share the rules that follow them. */
const parseGroups = (text: string): Group[] => {
  const groups: Group[] = [];
  let namingAgents = false;
  for (const [field, value] of parseLines(text)) {
    const isAgent = field === "user-agent";
    if (isAgent && !namingAgents) groups.push({ agents: [], rules: [] });
    // Other lines, such as Sitemap, stand outside the groups and do not end one.
    if (isAgent || RULES.has(field)) namingAgents = isAgent;
    const group = groups.at(-1);
    if (isAgent) group?.agents.push(value.toLowerCase());
    else if (group) addRule(group, field, value);
  }
  return groups;
};

/** Matches a robots path, in which `*` stands for anything and `$` for the end. */
const matches = (pattern: string, path: string): boolean => {
  const mustEnd = pattern.endsWith("$");
  const [first = "", ...parts] = (mustEnd ? pattern.slice(0, -1) : pattern).split("*");
  if (!path.startsWith(first)) return false;
  let at = first.length;
  for (const [index, part] of parts.entries()) {
    const isLast = index === parts.length - 1;
    const found = mustEnd && isLast ? path.lastIndexOf(part) : path.indexOf(part, at);
    if (found < at) return false;
    at = found + part.length;
  }
  return !mustEnd || at === path.length;
};

/** Applies the standard for robots.txt: the longest matching rule wins, and a tie allows. */
export const readRobots = (text: string, agent: string): CrawlRules => {
  const groups = parseGroups(text);
  const named = groups.filter(({ agents }) => agents.includes(agent.toLowerCase()));
  const chosen = named.length > 0 ? named : groups.filter(({ agents }) => agents.includes("*"));
  const rules = chosen.flatMap((group) => group.rules);
  const delay = Math.max(DEFAULT_DELAY, ...chosen.map((group) => group.delay ?? 0));
  if (delay > LONGEST_DELAY) return { allows: () => false, delaySeconds: LONGEST_DELAY };
  return {
    delaySeconds: delay,
    allows: (path) => {
      const [best] = rules
        .filter((rule) => matches(rule.path, path))
        .toSorted((a, b) => b.path.length - a.path.length || Number(b.allow) - Number(a.allow));
      return best?.allow ?? true;
    },
  };
};
