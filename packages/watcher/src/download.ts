// SPDX-License-Identifier: Apache-2.0
import { WatchProblem } from "./model.js";

export type Fetch = (url: string, init: RequestInit) => Promise<Response>;

const MAX_BYTES = 2_000_000;
const TIMEOUT_MS = 20_000;
const MAX_FILE_BYTES = 15_000_000;
/** Scans on government servers can be slow: 1.9 MB once took three minutes. */
const FILE_TIMEOUT_MS = 240_000;
const FILE_TYPES = /^(?:application\/pdf|image\/(?:png|jpeg|webp))$/;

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

/** The bytes of a body, up to a limit. */
const bytesLimited = async (response: Response, most: number): Promise<Uint8Array> => {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    size += chunk.byteLength;
    if (size > most) throw new WatchProblem("The file is larger than 15 MB");
    chunks.push(chunk);
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.byteLength;
  }
  return bytes;
};

/** Downloads an attached PDF or picture, with the same manners as a page. */
export const downloadFile = async (
  get: Fetch,
  url: string,
  agent: string,
): Promise<{ readonly type: string; readonly bytes: Uint8Array }> => {
  const response = await get(url, {
    redirect: "manual",
    headers: { accept: "application/pdf, image/*", "user-agent": agent },
    signal: AbortSignal.timeout(FILE_TIMEOUT_MS),
  });
  const said =
    (response.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
  // Some file servers call every file a stream of bytes.
  const type =
    said === "application/octet-stream" && /\.pdf$/i.test(new URL(url).pathname)
      ? "application/pdf"
      : said;
  if (response.status !== 200 || !FILE_TYPES.test(type)) {
    await response.body?.cancel();
    throw new WatchProblem(
      response.status === 200
        ? `Expected a PDF or a picture, got "${said.slice(0, 60)}"`
        : `The file answered ${response.status}`,
    );
  }
  return { type, bytes: await bytesLimited(response, MAX_FILE_BYTES) };
};
