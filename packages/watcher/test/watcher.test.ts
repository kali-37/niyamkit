import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { programs } from "@niyamkit/nepal";
import {
  ALARM_AFTER,
  cleanText,
  digest,
  fileStore,
  findBsDate,
  hashTable,
  inertMarkdown,
  latestNotices,
  looksRelevant,
  PAGES,
  type PageState,
  parseList,
  readRobots,
  type Surroundings,
  type WatchedPage,
  watch,
  watchOnce,
} from "@niyamkit/watcher";
import { describe, expect, it } from "vitest";

const load = (name: string) => readFile(new URL(`pages/${name}.html`, import.meta.url), "utf8");
const [tableList, cardList, allowanceTable] = await Promise.all([
  load("table-list"),
  load("card-list"),
  load("allowance-table"),
]);
const LIST: WatchedPage = {
  id: "law-ordinances",
  name: "Law Commission: ordinances",
  url: "https://lawcommission.gov.np/category/1809/",
  kind: "list",
  affects: ["income-tax"],
};
const TABLE: WatchedPage = { ...LIST, id: "rates", url: "https://a.gov.np/rates/", kind: "table" };

describe("dates", () => {
  it.each([
    ["२२ साउन, २०८३", "2083-04-22"],
    ["पुष १, २०८३, बुधबार १२:४८", "2083-09-01"],
    ["मंसिर २६, २०८३, शुक्रबार १४:५९", "2083-08-26"],
    ["१७ जेठ, २०८१", "2081-02-17"],
    ["बैशाख २८, २०८२, आइतबार", "2082-01-28"],
    ["3 चैत्र 2083", "2083-12-03"],
  ])("reads %s", (text, date) => expect(findBsDate(text)).toBe(date));

  it.each([
    "",
    "अध्यादेश, २०८३",
    "४० साउन, २०८३",
    "० साउन, २०८३",
    "२२ साउन, १९९०",
    "२२ साउन, २२०१",
    "२०८३/०८/२३",
  ])("finds no date in %j", (text) => expect(findBsDate(text)).toBeUndefined());
});

describe("hostile text", () => {
  it("loses control and direction characters, and length", () => {
    expect(cleanText(" a\u0000\n\tb\u202ec\u2066 ")).toBe("a bc");
    expect([...cleanText("क".repeat(1000))]).toHaveLength(300);
    expect(cleanText("क".repeat(300))).toBe("क".repeat(300));
  });

  it("cannot tag, link or run anything in an issue", () => {
    expect(inertMarkdown("see www.evil.com")).not.toContain("www.");
    const text = inertMarkdown("@everyone [x](http://e.vil) `a` <img src=x> &lt;");
    expect(text).not.toMatch(/@everyone|[[\]()`<>]|:\/\/|&lt;/);
  });
});

describe("list pages", () => {
  it("reads a table and leaves out the related cards below it", () => {
    const { notices } = parseList(tableList, LIST.url);
    expect(notices.map(({ id }) => id)).toEqual(["13648", "13645", "13644"]);
    expect(notices[1]).toEqual({
      id: "13645",
      title: "अर्थ सम्बन्धी केही नेपाल ऐनलाई संशोधन गर्ने अध्यादेश, २०८३",
      date: "2083-08-26",
      url: "https://lawcommission.gov.np/content/13645/",
      file: expect.stringMatching(/^[0-9a-f]{16}$/),
    });
  });

  it("reads cards", () => {
    const { notices } = parseList(cardList, "https://ird.gov.np/category/taxrateincentives/");
    expect(notices.map(({ id, date }) => [id, date])).toEqual([
      ["13609", "2083-04-22"],
      ["13607", "2083-04-22"],
      ["11497", "2081-02-17"],
    ]);
    expect(notices[1]?.title).toBe("आ.व.२०८३।०८४ लागि भुक्तानीमा कर कट्टी दर");
  });

  it("keeps a title that mentions a date", () => {
    const title = "जेठ १५, २०८३ को आर्थिक विधेयक सम्बन्धी लामो सूचना";
    const html = tableList.replace("राष्ट्रिय उद्यम सुविधा सम्बन्धी अध्यादेश, २०८३", title);
    expect(parseList(html, LIST.url).notices[2]).toMatchObject({ title, date: "2083-08-26" });
  });

  it("counts entries that it could not read", () => {
    const html = tableList.replace("मंसिर २६, २०८३", "soon");
    const { notices, unreadable } = parseList(html, LIST.url);
    expect(notices.length + unreadable).toBe(3);
    expect(unreadable).toBeGreaterThan(0);
  });

  it("sees a file behind a query, and does not mind when the query changes", () => {
    const fileOf = (query: string) =>
      parseList(tableList.replaceAll('.pdf"', `.pdf${query}"`), LIST.url).notices.map(
        ({ file }) => file,
      );
    expect(fileOf("?t=1")).toEqual(fileOf(""));
  });

  it("ignores links to other sites", () => {
    const html = tableList.replaceAll(
      "\n                                                                /content",
      "https://evil.example/content",
    );
    expect(() => parseList(html, LIST.url)).toThrow("No dated notice");
  });

  it.each(["", "<html><body>Just a moment...</body></html>", "<table><tr><td>१</td></tr></table>"])(
    "never takes an unreadable page for no news %#",
    (html) => {
      expect(() => parseList(html, LIST.url)).toThrow("No dated notice");
      expect(() => hashTable(html, LIST.url)).toThrow("No table");
    },
  );

  it("notices a changed amount in a table, but not a changed layout", () => {
    const before = hashTable(allowanceTable, TABLE.url);
    expect(hashTable(allowanceTable.replaceAll("<td>", '<td class="new"> '), TABLE.url)).toBe(
      before,
    );
    expect(hashTable(allowanceTable.replace("४०००", "५०००"), TABLE.url)).not.toBe(before);
  });
});

describe("tables", () => {
  const rows = (last: string) =>
    `<table><tr><td>a</td><td>b</td></tr><tr><td>c</td><td>${last}</td></tr></table>`;
  const same = (one: string, two: string) =>
    hashTable(rows(one), TABLE.url) === hashTable(rows(two), TABLE.url);

  it("sees a change after the first 300 characters of a cell", () => {
    expect(same(`${"x".repeat(400)}1`, `${"x".repeat(400)}2`)).toBe(false);
  });
  it("sees a change in a row that has an empty cell", () => {
    const row = (amount: string) =>
      `<table><tr><td>Who</td><td>Rs</td></tr><tr><td></td><td>${amount}</td></tr></table>`;
    expect(hashTable(row("1"), TABLE.url)).not.toBe(hashTable(row("2"), TABLE.url));
  });
  it("sees a change in a table inside a cell, and after it", () => {
    const nested = (inner: string, after: string) =>
      `<table><tr><td>${inner}</td></tr></table>${after}`;
    expect(same(nested("1", ""), nested("2", ""))).toBe(false);
    expect(same(nested("1", "3"), nested("1", "4"))).toBe(false);
  });
  it("does not mind a changed script", () => {
    expect(same("d<script>1</script>", "d<script>2</script>")).toBe(true);
  });
});

it("gives up on a page that is nested without end, instead of working for hours", () => {
  const deep = `<table>${"<td><b>".repeat(100_000)}`;
  expect(() => hashTable(deep, TABLE.url)).toThrow("nested too deeply");
  expect(() => parseList(deep, LIST.url)).toThrow("nested too deeply");
});

describe("robots.txt", () => {
  it("keeps the delay that the government sites ask for", () => {
    const rules = readRobots("User-agent: *\nCrawl-delay: 10\n", "niyamkit-watcher");
    expect(rules.delaySeconds).toBe(10);
    expect(rules.allows("/category/1809/")).toBe(true);
  });

  it.each([
    ["User-agent: *\nDisallow: /", "/a", false],
    ["User-agent: *\nDisallow: /category/\nAllow: /category/18", "/category/1809/", true],
    ["User-agent: *\nDisallow: /*.pdf$", "/x/a.pdf", false],
    ["User-agent: *\nDisallow: /*.pdf$", "/x/a.pdf.html", true],
    ["User-agent: other\nDisallow: /", "/a", true],
    ["User-agent: other\nUser-agent: niyamkit-watcher\nDisallow: /", "/a", false],
    ["User-agent: *\nDisallow: /\nUser-agent: niyamkit-watcher\nDisallow:", "/a", true],
    ["User-agent: *\nCrawl-delay: 86400", "/a", false],
    ["# nothing", "/a", true],
    ["User-agent: niyamkit-watcher\nSitemap: https://a/x\nUser-agent: b\nDisallow: /", "/a", false],
    ["User-agent: *\nDisallow: /a\nAllow: /a", "/a", true],
    ["User-agent: *\nAllow: /a\nDisallow: /a/b", "/a/b/c", false],
  ])("follows %j", (text, path, allowed) => {
    expect(readRobots(text, "niyamkit-watcher").allows(path)).toBe(allowed);
  });
});

/** A small internet: address to answer. Everything else fails like a lost connection. */
const world = (answers: Record<string, () => Response>) => {
  const states = new Map<string, PageState>();
  const asked: string[] = [];
  const slept: number[] = [];
  const surroundings: Surroundings = {
    fetch: async (url) => {
      asked.push(url);
      const answer = answers[url];
      if (!answer) throw new TypeError("secret network detail");
      return answer();
    },
    now: () => new Date("2026-12-22T00:00:00Z"),
    sleep: async (seconds) => void slept.push(seconds),
    load: async (id) => states.get(id),
    save: async (id, state) => void states.set(id, state),
  };
  return { answers, states, asked, slept, surroundings };
};
const page =
  (text: string, type = "text/html; charset=utf-8") =>
  () =>
    new Response(text, { headers: { "content-type": type } });
const ROBOTS = "https://lawcommission.gov.np/robots.txt";
const polite = page("User-agent: *\nCrawl-delay: 10", "text/plain");

describe("watch", () => {
  it("sets a baseline, stays quiet, and then reports what is new", async () => {
    const { answers, surroundings, slept } = world({
      [ROBOTS]: polite,
      [LIST.url]: page(tableList),
    });
    const [first] = await watch([LIST], surroundings);
    expect(first).toMatchObject({ outcome: "baseline", changes: [] });
    const quiet = await watch([LIST], surroundings);
    expect(quiet[0]?.outcome).toBe("unchanged");
    expect(digest(quiet)).toBeUndefined();

    const row = `<tr><td>1</td><td>@team कर ऐन संशोधन</td><td>पुष ८, २०८३</td><td></td><td><a href="/content/14000/x/"></a></td></tr>`;
    answers[LIST.url] = page(
      tableList.replace("<tbody>", `<tbody>${row}`).replace("b_wcnaiwk", "b_2"),
    );
    const reports = await watch([LIST], surroundings);
    expect(reports[0]?.changes).toMatchObject([
      { kind: "new", notice: { id: "14000", date: "2083-09-08" } },
      { kind: "edited", notice: { id: "13645" } },
    ]);
    const issue = digest(reports);
    expect(issue?.title).toBe("Law watch: 2 to check");
    expect(issue?.body).toContain("attached file changed");
    expect(issue?.body).not.toContain("@team");
    expect(issue?.body).not.toMatch(/Not reachable|more to check/);
    const reversed = reports.map((report) => ({
      ...report,
      state: { ...report.state, notices: report.state.notices.toReversed() },
    }));
    const dates = latestNotices(reversed, 9).map(({ date }) => date);
    expect(dates).toEqual(dates.toSorted().toReversed());
    expect(latestNotices(reports, 2).map(({ id }) => id)).toEqual(["14000", "13648"]);
    expect(slept).toEqual([10, 10, 10]);
  });

  it("warns when nothing on the page is known any more", async () => {
    const { answers, surroundings } = world({ [ROBOTS]: polite, [LIST.url]: page(tableList) });
    await watch([LIST], surroundings);
    answers[LIST.url] = page(tableList.replace(/\/content\/136/g, "/content/999"));
    const [report] = await watch([LIST], surroundings);
    expect(report?.changes[0]?.kind).toBe("gap");
    expect(digest(report ? [report] : [])?.body).toContain("older pages");
  });

  it("reports a changed table", async () => {
    const robots = "https://a.gov.np/robots.txt";
    const { answers, surroundings } = world({
      [robots]: polite,
      [TABLE.url]: page(allowanceTable),
    });
    await watch([TABLE], surroundings);
    answers[TABLE.url] = page(allowanceTable.replace("४०००", "५०००"));
    const reports = await watch([TABLE], surroundings);
    expect(digest(reports)?.body).toContain("The table itself changed");
  });

  it.each<[string, Record<string, () => Response>, string]>([
    ["a refusal", { [LIST.url]: () => new Response("no", { status: 403 }) }, "answered 403"],
    [
      "a redirect",
      { [LIST.url]: () => new Response(null, { status: 302, headers: { location: "http://x" } }) },
      "answered 302",
    ],
    ["the wrong type", { [LIST.url]: page("{}", "application/json") }, "Expected text/html"],
    ["a huge page", { [LIST.url]: page("x".repeat(2_000_001)) }, "larger than 2 MB"],
    ["a bot check", { [LIST.url]: page("<p>Checking your browser</p>") }, "No dated notice"],
    ["a lost connection", {}, "Could not be reached (TypeError)"],
    ["a broken robots.txt", { [ROBOTS]: () => new Response("", { status: 500 }) }, "robots.txt"],
    [
      "a robots.txt that forbids",
      { [ROBOTS]: page("User-agent: *\nDisallow: /", "text/plain") },
      "forbids",
    ],
  ])("counts %s as a failure and keeps what it knew", async (_, answers, problem) => {
    const {
      answers: live,
      states,
      surroundings,
    } = world({ [ROBOTS]: polite, [LIST.url]: page(tableList) });
    await watch([LIST], surroundings);
    delete live[LIST.url];
    Object.assign(live, answers);
    const [report] = await watch([LIST], surroundings);
    expect(report?.outcome).toBe("failed");
    expect(report?.state.lastProblem).toContain(problem);
    expect(report?.state.lastProblem).not.toContain("secret");
    expect(states.get(LIST.id)).toMatchObject({ failures: 1, notices: { length: 3 } });
  });

  it("does not ask for a page that robots.txt closes, and raises the alarm once", async () => {
    const { asked, surroundings } = world({ [ROBOTS]: () => new Response("", { status: 503 }) });
    const issues = [];
    for (let run = 0; run < 5; run += 1) issues.push(digest(await watch([LIST], surroundings)));
    expect(asked.every((url) => url === ROBOTS)).toBe(true);
    expect(issues.map((issue) => issue?.title)).toEqual([
      undefined,
      undefined,
      "Law watch: 1 page has gone silent",
      undefined,
      undefined,
    ]);
  });

  it("takes a missing robots.txt for a yes, and counts from zero after a success", async () => {
    const { answers, states, surroundings } = world({
      [ROBOTS]: () => new Response("", { status: 404 }),
    });
    await watch([LIST], surroundings);
    expect(states.get(LIST.id)?.failures).toBe(1);
    answers[LIST.url] = page(tableList);
    await watch([LIST], surroundings);
    expect(states.get(LIST.id)?.failures).toBe(0);
  });

  it("says who it is, follows no redirect and gives up in time", async () => {
    const { surroundings } = world({ [ROBOTS]: polite, [LIST.url]: page(tableList) });
    const inits: RequestInit[] = [];
    const fetch: Surroundings["fetch"] = (url, init) => {
      inits.push(init);
      return surroundings.fetch(url, init);
    };
    await watch([LIST], { ...surroundings, fetch });
    expect(inits).toHaveLength(2);
    for (const { redirect, headers, signal } of inits) {
      expect(redirect).toBe("manual");
      expect(headers).toMatchObject({ "user-agent": expect.stringContaining("niyamkit-watcher") });
      expect(signal).toBeInstanceOf(AbortSignal);
    }
  });

  it("does not report old notices again when a list is very long", async () => {
    const row = (id: number) =>
      `<tr><td>कर ${id}</td><td>पुष ८, २०८३</td><td><a href="/content/${id}/x/"></a></td></tr>`;
    const rows = Array.from({ length: 250 }, (_, index) => row(20_000 + index)).join("");
    const { surroundings } = world({
      [ROBOTS]: polite,
      [LIST.url]: page(`<table>${rows}</table>`),
    });
    await watch([LIST], surroundings);
    const [report] = await watch([LIST], surroundings);
    expect(report?.outcome).toBe("unchanged");
  });

  it("reports entries that it cannot read, but only once", async () => {
    const { answers, surroundings } = world({ [ROBOTS]: polite, [LIST.url]: page(tableList) });
    await watch([LIST], surroundings);
    const row = `<tr><td>New act</td><td>soon</td><td><a href="/content/14000/x/"></a></td></tr>`;
    answers[LIST.url] = page(tableList.replace("<tbody>", `<tbody>${row}`));
    expect(digest(await watch([LIST], surroundings))?.body).toContain("could not be read: 1");
    expect(digest(await watch([LIST], surroundings))).toBeUndefined();
  });

  it.each([
    ["of the wrong form", async () => ({})],
    ["that is no JSON", () => Promise.reject(new SyntaxError("secret"))],
  ])("reports a memory %s at once, and starts anew", async (_, load) => {
    const { states, surroundings } = world({ [ROBOTS]: polite, [LIST.url]: page(tableList) });
    const reports = await watch([LIST], { ...surroundings, load });
    expect(digest(reports)?.body).toContain("Look at the page yourself");
    expect(states.get(LIST.id)).toMatchObject({ failures: ALARM_AFTER, notices: [] });
    const [next] = await watch([LIST], surroundings);
    expect(next?.outcome).toBe("baseline");
  });

  it("keeps an issue short enough for GitHub, and says what it left out", () => {
    const bodyFor = (title: string): string => {
      const notice = { id: "1", title, date: "2083-01-01", url: LIST.url };
      const changes = Array.from({ length: 60 }, () => ({ kind: "new" as const, notice }));
      const state: PageState = { notices: [], failures: 0 };
      return digest([{ page: LIST, outcome: "changed", changes, state }])?.body ?? "";
    };
    expect(bodyFor("कर").includes("10 more to check")).toBe(true);
    const body = bodyFor(`कर ${"*".repeat(290)}`);
    expect(body.length).toBeLessThan(65_536);
    expect(body.includes("The list was cut here")).toBe(true);
  });

  it("goes on with other sites when one fails", async () => {
    const other = { ...LIST, id: "other", url: "https://b.gov.np/list/" };
    const { surroundings } = world({ [ROBOTS]: polite, [LIST.url]: page(tableList) });
    const reports = await watch([other, LIST], surroundings);
    expect(reports.map(({ outcome }) => outcome)).toEqual(["failed", "baseline"]);
  });
});

describe("what is watched", () => {
  it("is on government sites over https, and names real programs", () => {
    const known = new Set<string>(programs.map(({ id }) => id));
    for (const { url, affects } of PAGES) {
      expect(url).toMatch(/^https:\/\/[a-z.]+\.gov\.np\//);
      expect(affects.every((id) => known.has(id))).toBe(true);
    }
    expect(new Set(PAGES.map(({ id }) => id)).size).toBe(PAGES.length);
  });

  it.each([
    ["आयकर ऐन संशोधन", true],
    ["भुक्तानीमा कर कट्टी दर", true],
    ["सामाजिक सुरक्षा कार्यक्रमको सूचना", true],
    ["ज्येष्ठ नागरिक भत्ता सम्बन्धी सूचना", true],
    ["न्यूनतम पारिश्रमिक निर्धारण", true],
    ["दरखास्त फारम (करार सेवा)", false],
    ["सूची दर्ता सम्बन्धी सूचना", false],
  ])("judges the title %s", (title, relevant) => {
    expect(looksRelevant({ id: "1", title, date: "2083-01-01", url: "" })).toBe(relevant);
  });

  it("writes the newest notices and the issue for one round, and says when all pages failed", async () => {
    const folder = await mkdtemp(join(tmpdir(), "watch-"));
    const written = async (name: string) => readFile(join(folder, name), "utf8");
    const { answers, surroundings } = world({ [ROBOTS]: polite, [LIST.url]: page(tableList) });
    const first = await watchOnce([LIST], folder, surroundings);
    expect(first.allFailed).toBe(false);
    expect(JSON.parse(await written("latest.json"))).toHaveLength(3);
    expect(await written("issue.json")).toBe("");

    answers[LIST.url] = page(tableList.replaceAll("13648", "13999"));
    const second = await watchOnce([LIST], folder, surroundings);
    expect(second.lines).toEqual(["changed   law-ordinances (1 changes)"]);
    expect(JSON.parse(await written("issue.json"))).toHaveProperty("title");

    delete answers[LIST.url];
    const third = await watchOnce([LIST], folder, surroundings);
    expect(third.allFailed).toBe(true);
    expect(third.lines[0]).toContain("failed    law-ordinances: Could not be reached");
  });

  it("remembers the state in files", async () => {
    const store = await fileStore(join(await mkdtemp(join(tmpdir(), "watch-")), "state"));
    expect(await store.load("a")).toBeUndefined();
    const state = { notices: [], failures: 2 };
    await store.save("a", state);
    expect(await store.load("a")).toEqual(state);
  });
});
