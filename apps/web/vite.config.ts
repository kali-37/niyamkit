import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, type Plugin } from "vite";

const source = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

/**
 * Tags for search engines, robots.txt and sitemap.xml, only when VITE_SITE names the public
 * address. Without it a build has none, so a copy elsewhere does not point at our address.
 */
const forSearch = (site: string | undefined): Plugin => {
  const home = site ? `${site.replace(/\/+$/, "")}/` : "";
  const nepali = `${home}?lang=ne`;
  return {
    name: "niyamkit-search",
    apply: "build",
    transformIndexHtml(html) {
      if (!home) return html;
      const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "";
      const description = /name="description"\s+content="([^"]*)"/.exec(html)?.[1] ?? "";
      const meta = (property: string, content: string) => ({
        tag: "meta",
        attrs: { property, content },
        injectTo: "head" as const,
      });
      const alternate = (hreflang: string, href: string) => ({
        tag: "link",
        attrs: { rel: "alternate", hreflang, href },
        injectTo: "head" as const,
      });
      return {
        html,
        tags: [
          alternate("en", home),
          alternate("ne", nepali),
          alternate("x-default", home),
          meta("og:type", "website"),
          meta("og:site_name", "Niyamkit"),
          meta("og:title", title),
          meta("og:description", description),
          meta("og:url", home),
          meta("og:locale", "en_US"),
          meta("og:locale:alternate", "ne_NP"),
          { tag: "meta", attrs: { name: "twitter:card", content: "summary" }, injectTo: "head" },
        ],
      };
    },
    generateBundle() {
      if (!home) return;
      const url = (loc: string) =>
        `  <url>\n    <loc>${loc.replace("&", "&amp;")}</loc>\n` +
        `    <xhtml:link rel="alternate" hreflang="en" href="${home}"/>\n` +
        `    <xhtml:link rel="alternate" hreflang="ne" href="${nepali}"/>\n  </url>\n`;
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source:
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
          `${url(home)}${url(nepali)}</urlset>\n`,
      });
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\n\nSitemap: ${home}sitemap.xml\n`,
      });
    },
  };
};

export default defineConfig(({ mode }) => ({
  resolve: {
    alias: {
      "@niyamkit/engine": source("../../packages/engine/src/index.ts"),
      "@niyamkit/nepal": source("../../packages/nepal/src/index.ts"),
    },
  },
  plugins: [forSearch(loadEnv(mode, process.cwd(), "VITE_").VITE_SITE)],
  // Everything in files of our own, because the security policy forbids inline code and styles.
  build: { target: "es2023", assetsInlineLimit: 0, modulePreload: { polyfill: false } },
}));
