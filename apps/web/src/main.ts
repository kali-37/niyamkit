// SPDX-License-Identifier: Apache-2.0
import { mount } from "./page.js";

/** `?lang=ne` in a link wins over the language of the browser. */
const wanted = new URLSearchParams(location.search).get("lang") ?? navigator.language;
const root = document.getElementById("app");
if (root) {
  mount(root, {
    now: new Date(),
    language: wanted.startsWith("ne") ? "ne" : "en",
    repository: import.meta.env.VITE_REPOSITORY,
    // A workflow sets a variable that is not there to empty text.
    payroll: import.meta.env.VITE_PAYROLL || undefined,
  });
}
