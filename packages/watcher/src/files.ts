// SPDX-License-Identifier: Apache-2.0
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Surroundings } from "./watch.js";

const isMissing = (error: unknown): boolean => (error as NodeJS.ErrnoException).code === "ENOENT";

export const readJson = async (path: string): Promise<unknown> => {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if (isMissing(error)) return undefined;
    throw error;
  }
};

/** Writes a whole file or none of it, so that a stopped run cannot leave half a state behind. */
export const writeJson = async (path: string, value: unknown): Promise<void> => {
  await writeFile(`${path}.new`, `${JSON.stringify(value, null, 2)}\n`);
  await rename(`${path}.new`, path);
};

/** Keeps the state of each page in its own JSON file. */
export const fileStore = async (folder: string): Promise<Pick<Surroundings, "load" | "save">> => {
  await mkdir(folder, { recursive: true });
  const pathOf = (pageId: string): string => join(folder, `${pageId}.json`);
  return {
    load: (pageId) => readJson(pathOf(pageId)),
    save: (pageId, state) => writeJson(pathOf(pageId), state),
  };
};
