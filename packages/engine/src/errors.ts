// SPDX-License-Identifier: Apache-2.0
import type { Label } from "./model.js";
import type { Period } from "./period.js";

export type EngineError =
  | { readonly code: "UNKNOWN_ID"; readonly ids: readonly string[] }
  | { readonly code: "MISSING_INPUT"; readonly ids: readonly string[] }
  | { readonly code: "INVALID_INPUT"; readonly id: string; readonly reason: Label }
  | {
      readonly code: "NO_LAW_FOR_PERIOD";
      readonly id: string;
      readonly period: Period;
      readonly reason: Label;
    }
  | { readonly code: "LAW_CHANGES_WITHIN_PERIOD"; readonly id: string; readonly period: Period }
  | { readonly code: "UNSUPPORTED_CASE"; readonly id: string; readonly reason: Label };

/** Carries an expected failure out of a formula. `evaluate` turns it into a result. */
export class EvaluationStop extends Error {
  override readonly name = "EvaluationStop";
  constructor(readonly detail: EngineError) {
    super(detail.code);
  }
}
