// SPDX-License-Identifier: Apache-2.0
import type { Choice, Label } from "@niyamkit/engine";

/** The same words in English and Nepali. Everything a person may read is written this way. */
export const say = (en: string, ne: string): Label => ({ en, ne });
export const choice = <const C extends string>(
  code: C,
  en: string,
  ne: string,
): Choice & { readonly code: C } => ({ code, label: { en, ne } });
