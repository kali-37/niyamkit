// SPDX-License-Identifier: Apache-2.0
import { WatchProblem } from "./model.js";

export type Fetch = (url: string, init: RequestInit) => Promise<Response>;

const MAX_BYTES = 2_000_000;
const TIMEOUT_MS = 20_000;

/** Reads a body, and gives up as soon as it is larger than the limit. */
const readLimited = async (response: Response): Promise<string> => {
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for await (const chunk of response.body ?? []) {
    size += chunk.byteLength;
    if (size > MAX_BYTES) throw new WatchProblem("The page is larger than 2 MB");
    text += decoder.decode(chunk, { stream: true });
  }
  return text + decoder.decode();
};

/**
 * Downloads one page politely. It does not follow redirects, retry or pretend to be a browser: when
 * a site refuses, that is the answer.
 */
export const download = async (
  get: Fetch,
  url: string,
  agent: string,
  expected: "text/html" | "text/plain",
): Promise<{ readonly status: number; readonly text: string }> => {
  const response = await get(url, {
    redirect: "manual",
    headers: { accept: expected, "user-agent": agent },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status !== 200) {
    await response.body?.cancel();
    return { status: response.status, text: "" };
  }
  const type = response.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith(expected)) {
    await response.body?.cancel();
    throw new WatchProblem(`Expected ${expected}, got "${type.slice(0, 60)}"`);
  }
  return { status: 200, text: await readLimited(response) };
};
