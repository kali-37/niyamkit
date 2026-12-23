// SPDX-License-Identifier: Apache-2.0
export {
  type Answer,
  calculate,
  type OtherReading,
  type Report,
  type ReportedValue,
} from "./calculate.js";
export { fiscalYear, fiscalYears } from "./fiscal-year.js";
export { sources } from "./load.js";
export { explain, type Problem } from "./problem.js";
export {
  findProgram,
  type Program,
  type ProgramId,
  programs,
  shortName,
} from "./programs.js";
export { rules, yearsOf } from "./rules.js";
export { DISCLAIMER, RULES_VERSION } from "./version.js";
export { type Comparison, whatIf } from "./what-if.js";
export type { Per, When } from "./when.js";
