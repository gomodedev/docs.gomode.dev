# Go Mode documentation website

This repository owns docs.gomode.dev, built with VitePress and hosted as Cloudflare Workers static assets. Documentation covers the reusable Go Mode platform. caic owns coding-agent workflows; its UI and md documentation belong at docs.caic.xyz.

## Source of truth

Read `/home/user/src/gomode/README.md` and the relevant source before updating pages; gomode documents contracts in comments beside the owning source and keeps no user guides. This site owns user and integration guides. Design plans are not shipped behavior. Native external-browser login and progressive skill activation must not be described as implemented until source proves them.

Read current [Cloudflare documentation](https://developers.cloudflare.com/workers/static-assets/) before changing deployment configuration. Configure navigation in `.vitepress/config.ts` and presentation in `.vitepress/theme/`. Keep the theme palette equal to the Brand table in gomode.dev’s README.

## Last synced

The guides and Go Mode screenshots were last reconciled against this upstream version. When updating, review `git log <hash>..HEAD` in gomode, then refresh the screenshots and import them before committing.

| Repo | Tag | Commit | Date |
|---|---|---|---|
| gomode | v0.8.0 | `301cc72fe05220942ff9a0252c45ad73707ee184` | 2026-12-28 |

## Authoring and validation

Each guide page starts with frontmatter that holds a `# purpose` comment for the file index and a `description` for search results: one unique sentence or two, at most 160 characters. One H1 follows. Use H2 and H3 sections, language-tagged code blocks, and relative internal links without `.md`. Check code examples against the actual upstream API.

Install hooks with `scripts/install-git-hooks.sh` before changes. Run `pnpm run fix`, `pnpm run verify`, `pnpm run build`, and `pnpm exec wrangler deploy --dry-run`. This site serves only static files, so it needs no tests and no CI. Add both if it gains Worker code. After a presentation change, look at the page in a browser.

## VitePress patch

`patches/vitepress@1.6.4.patch`, applied through `patchedDependencies` in `pnpm-workspace.yaml`, makes local search return focus to the Search button when Escape closes it. Without it, focus falls to the page body and keyboard users lose their place. Check it by hand after a VitePress update. VitePress 1.6.4 and 2.0.0-alpha.21 still lack the fix. When VitePress changes version, keep the patch only if the new `VPLocalSearchBox.vue` still omits `setReturnFocus`, and regenerate it with `pnpm patch vitepress`.

## Captures

Go Mode produces native WebP captures in `e2e/screenshots/android` and glasses animations in `e2e/screenshots/glasses`; a page shows a still of the latter as `/screenshots/glasses-<scene>.webp`. `GLASSES_FRAMES` in `scripts/publish_screenshots.py` selects the frame. Real host frontend captures come from caic’s `e2e/screenshots/frontend` and mddb’s `e2e/screenshots/docs`; these use sample data from their screenshot suites. Publish the referenced captures with `uv run --locked python scripts/publish_screenshots.py` from this website checkout. `public/favicon.svg` is generated from the Android launcher icon; publish it with `uv run --locked python scripts/publish_favicon.py ../docs.gomode.dev` from the gomode checkout and never edit it by hand. Identify browser frontend captures separately from native Android captures. Do not imply that the glasses capture, which uses fake Bluetooth transports, proves a physical device connection.

Builds use committed captures without a sibling checkout or emulator. Do not hand-edit generated images. External Workers Builds and custom-domain setup is documented in README.md.

## File index

[AGENTS_INDEX.md](AGENTS_INDEX.md) maps source files to their topics. Read it to choose which files to open before you list directories or search the repository.
