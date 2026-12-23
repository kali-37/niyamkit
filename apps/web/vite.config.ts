import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const source = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@niyamkit/engine": source("../../packages/engine/src/index.ts"),
      "@niyamkit/nepal": source("../../packages/nepal/src/index.ts"),
    },
  },
  // Everything in files of our own, because the security policy forbids inline code and styles.
  build: { target: "es2023", assetsInlineLimit: 0, modulePreload: { polyfill: false } },
});
