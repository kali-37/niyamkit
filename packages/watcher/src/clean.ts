// SPDX-License-Identifier: Apache-2.0
const MAX_TITLE = 300;

/**
 * Titles come from other people's websites, so they are treated as hostile: no control characters,
 * no characters that reverse the text direction, no line breaks and a limited length.
 */
export const cleanText = (raw: string, most = MAX_TITLE): string => {
  const text = raw
    .normalize("NFC")
    .replace(/[\p{Cc}\s]+/gu, " ")
    .replace(/[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069\ufeff\p{Co}\p{Cs}]/gu, "")
    .trim();
  const letters = [...text];
  return letters.length <= most ? text : `${letters.slice(0, most - 1).join("")}…`;
};

/** Makes text inert in Markdown, so that a title cannot tag people, add links or run HTML. */
export const inertMarkdown = (text: string, most?: number): string =>
  cleanText(text, most)
    .replace(/[\\`*_{}[\]()<>#+!|~$&]/g, (mark) => `&#${mark.codePointAt(0)};`)
    .replace(/@/g, "@\u200b")
    .replace(/:\/\//g, ":&#47;&#47;")
    // A bare "www." becomes a link on GitHub.
    .replace(/\bwww\./gi, (start) => `${start.slice(0, -1)}&#46;`);
