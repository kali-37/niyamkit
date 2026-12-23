// SPDX-License-Identifier: Apache-2.0
import { type AnyNode, type Citation, encodeAny, type Input, type Param } from "@niyamkit/engine";
import { fiscalYear, fiscalYears, type Program, rules, shortName, yearsOf } from "@niyamkit/nepal";

const describeNode = ({ id, kind, label, choices }: AnyNode) => ({
  name: shortName(id),
  kind,
  label,
  ...(choices && { choices }),
});

const describeInput = (input: Input) => ({
  ...describeNode(input),
  required: input.ifOmitted === undefined,
  ...(input.help && { help: input.help }),
  ...(input.ifOmitted && {
    ifOmitted: {
      value: encodeAny(input.kind, input.ifOmitted.value),
      note: input.ifOmitted.note,
    },
  }),
});

export const describeProgram = (program: Program) => ({
  id: program.id,
  title: program.title,
  per: program.per,
  fiscalYears: yearsOf(program),
  inputs: program.inputs.map(describeInput),
  outputs: program.outputs.map(describeNode),
  limits: program.limits,
});

export const describeYears = () =>
  fiscalYears.map((name) => {
    const year = fiscalYear(name);
    return { name, from: year?.start, to: year?.end };
  });

const describeCitation = ({ source, locator, method }: Citation) => ({
  title: source.title,
  publisher: source.publisher,
  url: source.url,
  locator,
  method,
  readOn: source.readOn,
});

const describeParameter = ({ id, kind, label, entries, gaps = [] }: Param) => ({
  id,
  kind,
  label,
  entries: entries.map((entry) => ({
    from: entry.period.start,
    to: entry.period.end,
    value: encodeAny(kind, entry.value),
    status: entry.status,
    force: entry.force,
    checkedBy: entry.checked?.by ?? null,
    ...(entry.note && { note: entry.note }),
    alternatives: (entry.alternatives ?? []).map(({ value, why }) => ({
      value: encodeAny(kind, value),
      why,
    })),
    citations: entry.citations.map(describeCitation),
  })),
  gaps: gaps.map(({ period, reason }) => ({ from: period.start, to: period.end, reason })),
});

/** Every value of the law that the rules use, with its dates and where it was read. */
export const describeParameters = () =>
  [...rules.nodes.values()].filter((node) => node.node === "param").map(describeParameter);
