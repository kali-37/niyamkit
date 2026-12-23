// SPDX-License-Identifier: Apache-2.0
import {
  type Answer,
  calculate,
  type Problem,
  type ProgramId,
  type Report,
  type When,
} from "@niyamkit/nepal";

export const reportFor = (
  id: ProgramId,
  when: When,
  inputs: Readonly<Record<string, unknown>>,
): Report => {
  const answer = calculate(id, when, inputs);
  if (!answer.ok) throw new Error(JSON.stringify(answer.problem));
  return answer.report;
};

export const problemOf = (answer: Answer): Problem => {
  if (answer.ok) throw new Error("This was expected to have no answer");
  return answer.problem;
};
