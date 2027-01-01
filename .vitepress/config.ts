// Go Mode documentation navigation, local search, metadata, and static-site configuration.
import { createHash } from "node:crypto";
import { glob, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig } from "vitepress";

export default defineConfig({
  title: "Go Mode",
  description: "Native Android and voice for backend-hosted web applications.",
  lang: "en-US",
  cleanUrls: true,
  srcExclude: ["AGENTS.md", "AGENTS_INDEX.md", "README.md", "node_modules/**"],
  sitemap: { hostname: "https://docs.gomode.dev" },
  head: [
    ["link", { rel: "icon", href: "/favicon.svg" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:site_name", content: "Go Mode documentation" }],
    // The gomode.dev repository renders this image. X falls back to it without a twitter:image tag.
    ["meta", { property: "og:image", content: "https://gomode.dev/social/og.png" }],
    ["meta", { property: "og:image:type", content: "image/png" }],
    ["meta", { property: "og:image:width", content: "1200" }],
    ["meta", { property: "og:image:height", content: "630" }],
    [
      "meta",
      {
        property: "og:image:alt",
        content: "Your app. Hands free. A phone with five coding tasks above the Go Mode voice controls",
      },
    ],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
  ],
  transformHead: ({ pageData, description }) => {
    const url = `https://docs.gomode.dev/${pageData.relativePath.replace(/(?:index)?\.md$/, "")}`;
    return [
      ["link", { rel: "canonical", href: url }],
      ["meta", { property: "og:url", content: url }],
      ["meta", { property: "og:title", content: `${pageData.title || "Documentation"} — Go Mode` }],
      ["meta", { property: "og:description", content: description }],
    ];
  },
  // VitePress puts inline scripts in every page, and one changes with the content: allow each by its hash.
  // TODO: Replace this hook with `metaChunk: true` once VitePress no longer marks that option experimental. It moves the
  // script that changes to a file; write the hashes of the remaining ones in public/_headers, and check in a browser
  // that no page violates the policy. Do the same in docs.caic.xyz and docs.mddb.app.
  async buildEnd({ outDir }) {
    const hashes = new Set<string>();
    for await (const page of glob(join(outDir, "**/*.html"))) {
      const html = await readFile(page, "utf8");
      for (const [, script] of html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>(.+?)<\/script>/gs)) {
        hashes.add(`'sha256-${createHash("sha256").update(script).digest("base64")}'`);
      }
    }
    const headers = join(outDir, "_headers");
    const policy = await readFile(headers, "utf8");
    await writeFile(headers, policy.replace("{inline-script-hashes}", [...hashes].sort().join(" ")));
  },
  themeConfig: {
    logo: "/favicon.svg",
    siteTitle: "Go Mode / docs",
    nav: [
      { text: "Android app", link: "/guide/android" },
      { text: "Build a host", link: "/guide/host" },
      { text: "gomode.dev ↗", link: "https://gomode.dev" },
    ],
    sidebar: [
      {
        text: "Get started",
        items: [
          { text: "Overview", link: "/guide/" },
          { text: "Android setup", link: "/guide/android" },
          { text: "Troubleshooting", link: "/guide/troubleshooting" },
        ],
      },
      {
        text: "Build with Go Mode",
        items: [
          { text: "Host integration", link: "/guide/host" },
          { text: "Authentication", link: "/guide/authentication" },
          { text: "MCP and skills", link: "/guide/skills" },
          { text: "Voice gateway", link: "/guide/voice" },
          { text: "Architecture", link: "/guide/architecture" },
          { text: "SDKs and browser integration", link: "/guide/sdk" },
        ],
      },
    ],
    search: { provider: "local" },
    socialLinks: [{ icon: "github", link: "https://github.com/gomodedev/gomode" }],
    editLink: {
      pattern: "https://github.com/gomodedev/docs.gomode.dev/edit/main/:path",
      text: "Edit this page on GitHub",
    },
    footer: {
      message: "Go Mode owns the shell. Your host owns the product.",
      copyright:
        'Open source under the AGPL v3 · <a href="mailto:licensing@gomode.dev">Commercial&nbsp;license</a> · <a href="https://gomode.dev">gomode.dev</a>',
    },
  },
});
