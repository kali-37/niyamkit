// SPDX-License-Identifier: Apache-2.0
import type { Band, Kind, Value, ValueMap } from "./model.js";
import { formatMoney, parseMoney } from "./money.js";
import { formatRatio, parseRatio } from "./ratio.js";

/** JSON form of a value. Numbers travel as text, because JSON numbers lose precision. */
export type Encoded = string | boolean | readonly { upTo: string | null; rate: string }[];

const text = (raw: unknown): string => {
  if (typeof raw !== "string") throw new TypeError("Expected text; send numbers in quotes");
  return raw;
};

const decodeBand = (raw: unknown): Band => {
  const { upTo, rate } = raw as { upTo?: unknown; rate?: unknown };
  return { upTo: upTo === null ? null : parseMoney(text(upTo)), rate: parseRatio(text(rate)) };
};

const decoders: { readonly [K in Kind]: (raw: unknown) => ValueMap[K] } = {
  money: (raw) => parseMoney(text(raw)),
  ratio: (raw) => parseRatio(text(raw)),
  int: (raw) => {
    const digits = text(raw);
    if (!/^\d{1,9}$/.test(digits))
      throw new SyntaxError("Expected a whole number of up to 9 digits");
    return BigInt(digits);
  },
  bool: (raw) => {
    if (typeof raw !== "boolean") throw new TypeError("Expected true or false");
    return raw;
  },
  code: (raw) => {
    const code = text(raw);
    if (code.length > 64) throw new SyntaxError("Code is too long");
    return code;
  },
  bands: (raw) => {
    if (!Array.isArray(raw)) throw new TypeError("Expected a list of bands");
    return raw.map(decodeBand);
  },
};

const encoders: { readonly [K in Kind]: (value: ValueMap[K]) => Encoded } = {
  money: formatMoney,
  ratio: formatRatio,
  int: (value) => value.toString(),
  bool: (value) => value,
  code: (value) => value,
  bands: (value) =>
    value.map(({ upTo, rate }) => ({
      upTo: upTo === null ? null : formatMoney(upTo),
      rate: formatRatio(rate),
    })),
};

export const decode = <K extends Kind>(kind: K, raw: unknown): ValueMap[K] => decoders[kind](raw);
export const encode = <K extends Kind>(kind: K, value: ValueMap[K]): Encoded =>
  encoders[kind](value);
/** For callers that hold a kind and a value whose link the type system no longer knows. */
export const encodeAny = (kind: Kind, value: Value): Encoded =>
  (encoders[kind] as (value: Value) => Encoded)(value);
