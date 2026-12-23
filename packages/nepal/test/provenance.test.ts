import { readdirSync, readFileSync } from "node:fs";
import {
  fiscalYear,
  fiscalYears,
  programs,
  RULES_VERSION,
  rules,
  shortName,
  sources,
  yearsOf,
} from "@niyamkit/nepal";
import { describe, expect, it } from "vitest";
import { writeReference } from "../scripts/reference.js";

const folder = new URL("../src/data/", import.meta.url);
const read = (file: string) =>
  JSON.parse(readFileSync(new URL(file, folder), "utf8")) as Record<string, object>;
const files = readdirSync(folder).filter(
  (name) => !["sources.json", "fiscal-years.json"].includes(name),
);
const params = [...rules.nodes.values()].filter((node) => node.node === "param");

describe("provenance", () => {
  it("uses every parameter in the data files", () => {
    const written = files.flatMap((file) => Object.keys(read(file)));
    expect(params.map(({ id }) => id).toSorted()).toEqual(written.toSorted());
  });

  it("uses every listed source", () => {
    const cited = params.flatMap(({ entries }) =>
      entries.flatMap(({ citations }) => citations.map(({ source }) => source.id)),
    );
    expect(new Set(cited)).toEqual(new Set(sources.keys()));
  });

  const entries = params.flatMap((param) => param.entries.map((entry) => ({ ...entry, param })));

  it("never calls an assumption official, and explains every reading of its own", () => {
    for (const { status, force, note, param } of entries) {
      if (status === "official") expect(force, param.id).not.toBe("assumption");
      if (status === "interpretation") expect(note, param.id).toBeDefined();
    }
  });

  it("writes every note in English and Nepali", () => {
    const words = entries.flatMap(({ note, alternatives = [] }) => [
      ...(note ? [note] : []),
      ...alternatives.map(({ why }) => why),
    ]);
    for (const { en, ne } of words) expect(ne, en).toMatch(/[\u0900-\u097f]/u);
  });

  it("labels everything in English and Nepali", () => {
    for (const node of rules.nodes.values()) {
      const { id, label } = node;
      expect(label.en, id).toBeTruthy();
      expect(label.ne, id).toMatch(/[\u0900-\u097f]/u);
      expect(node.kind === "code", id).toBe(node.choices !== undefined);
    }
  });
});

it("has an up-to-date reference page (run: pnpm reference)", () => {
  const page = readFileSync(new URL("../../../docs/parameters.md", import.meta.url), "utf8");
  expect(page).toBe(writeReference());
});

describe("catalogue", () => {
  it("has unique programs with short input names that do not clash", () => {
    expect(new Set(programs.map(({ id }) => id)).size).toBe(programs.length);
    for (const { inputs } of programs) {
      const names = inputs.map(({ id }) => shortName(id));
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it("has fiscal years that follow each other without a gap", () => {
    const spans = fiscalYears.map(fiscalYear);
    for (const [index, span] of spans.slice(1).entries()) {
      expect(span?.start).toBe(spans[index]?.end);
    }
  });

  it("states the first year of each program truthfully", () => {
    for (const program of programs) {
      expect(fiscalYears).toContain(program.since);
      expect(yearsOf(program)[0]).toBe(program.since);
    }
  });

  it.each([
    ["package.json", `"version": "${RULES_VERSION}"`],
    ["packages/engine/package.json", `"version": "${RULES_VERSION}"`],
    ["packages/nepal/package.json", `"version": "${RULES_VERSION}"`],
    ["apps/api/src/openapi.json", `"version": "${RULES_VERSION}"`],
    ["CITATION.cff", `version: ${RULES_VERSION}\n`],
  ])("has the same version in %s", (file, line) => {
    const text = readFileSync(new URL(`../../../${file}`, import.meta.url), "utf8");
    expect(text.includes(line)).toBe(true);
  });
});
