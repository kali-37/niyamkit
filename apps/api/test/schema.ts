// SPDX-License-Identifier: Apache-2.0
import openapi from "../src/openapi.json" with { type: "json" };

interface Schema {
  readonly $ref?: string;
  readonly type?: string | readonly string[];
  readonly enum?: readonly unknown[];
  readonly anyOf?: readonly Schema[];
  readonly required?: readonly string[];
  readonly properties?: Readonly<Record<string, Schema>>;
  readonly additionalProperties?: Schema | boolean;
  readonly items?: Schema;
}
const SCHEMAS = openapi.components.schemas as unknown as Readonly<Record<string, Schema>>;

const typeOf = (value: unknown): string => {
  if (value === null) return "null";
  return Array.isArray(value) ? "array" : typeof value;
};

const checkObject = (value: Readonly<Record<string, unknown>>, schema: Schema, at: string) => {
  const { required = [], properties, additionalProperties: more } = schema;
  const missing = required
    .filter((name) => !(name in value))
    .map((name) => `${at}.${name} missing`);
  const nested = Object.entries(value).flatMap(([name, child]) => {
    const known = properties?.[name] ?? (typeof more === "object" ? more : undefined);
    if (known) return mismatches(child, known, `${at}.${name}`);
    // An undocumented field is a fault too, except where the description says nothing at all.
    return properties ? [`${at}.${name} is not in the description`] : [];
  });
  return [...missing, ...nested];
};

/**
 * Where an answer differs from the API description. Covers only the words of JSON Schema that the
 * description uses, so that the tests need no library for it.
 */
export const mismatches = (value: unknown, schema: Schema, at = "$"): string[] => {
  if (schema.$ref) return mismatches(value, SCHEMAS[schema.$ref.split("/").at(-1) ?? ""] ?? {}, at);
  if (schema.anyOf) {
    const fits = schema.anyOf.some((option) => mismatches(value, option, at).length === 0);
    return fits ? [] : [`${at} fits no option`];
  }
  const type = typeOf(value);
  if (schema.type && ![schema.type].flat().includes(type)) return [`${at} is ${type}`];
  if (schema.enum && !schema.enum.includes(value)) return [`${at} is ${String(value)}`];
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => mismatches(item, schema.items ?? {}, `${at}[${index}]`));
  }
  return type === "object" ? checkObject(value as Record<string, unknown>, schema, at) : [];
};

export const named = (name: string): Schema => ({ $ref: `#/components/schemas/${name}` });
