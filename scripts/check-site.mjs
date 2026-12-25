// Validate VitePress output, including custom heading IDs and old application help paths.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../docs/.vitepress/dist/", import.meta.url));
const published = JSON.parse(readFileSync(new URL("../tests/published-routes.json", import.meta.url)));
const origin = "https://bobdyn.org";
const robots = readFileSync(path.join(root, "robots.txt"), "utf8");
const sitemap = readFileSync(path.join(root, "sitemap.xml"), "utf8");
const locations = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
const pages = new Map();
const errors = new Set();
if (!robots.split("\n").includes(`Sitemap: ${origin}/sitemap.xml`)) errors.add("Incorrect sitemap in robots.txt");
let checked = 0;
for (const name of readdirSync(root, { recursive: true })) {
  if (!name.endsWith(".html")) continue;
  const url = "/" + name.split(path.sep).join("/").replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "");
  const html = readFileSync(path.join(root, name), "utf8");
  const redirects = html.match(/<script id="redirect-data" type="application\/json">([^<]+)<\/script>/);
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  pages.set(url, { html, ids, redirect: redirects && JSON.parse(redirects[1]) });
}

function check(from, href, direct = false) {
  if (!href || /^(?:[a-z]+:|\/\/)/i.test(href)) return;
  const url = new URL(href, origin + from);
  const key = decodeURIComponent(url.pathname).replace(/\.html$/, "");
  const page = pages.get(key);
  checked++;
  if (!page) {
    if (!direct && /\.[a-z0-9]+$/i.test(key) && existsSync(path.join(root, key))) return;
    errors.add(`${from} links to missing path ${href}`);
  } else if (direct && page.redirect) {
    errors.add(`${from} redirects to another redirect at ${href}`);
  } else if (url.hash && !page.ids.has(decodeURIComponent(url.hash.slice(1)))) {
    errors.add(`${from} links to missing anchor ${href}`);
  }
}

for (const route of published) {
  if (!pages.has(route)) errors.add(`Missing published route ${route}`);
}
for (const [from, { html, redirect }] of pages) {
  if (from !== "/404") {
    const target = redirect ? redirect.to.split("#")[0] : from;
    const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
    if (canonical.length !== 1 || canonical[0][1] !== origin + target) errors.add(`Incorrect canonical URL for ${from}`);
    if (!redirect && !locations.delete(origin + from)) errors.add(`Missing sitemap URL for ${from}`);
  }
  if (redirect) {
    for (const href of new Set([redirect.to, ...Object.values(redirect.anchors)])) check(from, href, true);
  } else {
    for (const m of html.matchAll(/<(?:a|img|source|video)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
      check(from, m[1]);
    }
  }
}
for (const extra of locations) errors.add(`Unexpected sitemap URL ${extra}`);
console.log(`Checked ${published.length} published routes and ${checked} links and redirect destinations.`);
if (errors.size) {
  console.error([...errors].join("\n"));
  process.exitCode = 1;
}
