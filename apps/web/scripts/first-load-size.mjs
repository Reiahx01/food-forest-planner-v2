/* global process, console, fetch, setTimeout */
/**
 * First-load JS budget for the web app (`pnpm size`, run after `next build`).
 *
 * Collects every /_next/static JS chunk the home page loads and sums their
 * gzipped sizes. Fails above the 140 KB budget: React and Next.js alone are
 * about 130 KB gzipped, so this leaves a small margin and fails if app code
 * starts shipping to the home page. Override with SIZE_BUDGET_KB.
 * This replaces size-limit, which cannot resolve App Router route trees.
 *
 * Source of the home page HTML, in order:
 *   1. the prerendered file in .next/server/app (static home page), or
 *   2. a short-lived `next start` on a spare port, fetching "/".
 * Both describe exactly what a first-time visitor downloads.
 */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(here, "..");
const nextDir = path.join(webRoot, ".next");
const budgetKb = Number(process.env.SIZE_BUDGET_KB ?? 140);
const budgetBytes = budgetKb * 1024;
const port = Number(process.env.SIZE_PORT ?? 3999);

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!existsSync(nextDir)) fail("No .next build found. Run `pnpm build` first.");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Read the prerendered home page, if Next wrote one. */
function prerenderedHtml() {
  const candidates = [
    path.join(nextDir, "server", "app", "index.html"),
    path.join(nextDir, "server", "app", "page.html"),
  ];
  const file = candidates.find((candidate) => existsSync(candidate));
  return file ? { html: readFileSync(file, "utf8"), source: path.relative(webRoot, file) } : null;
}

/** Start the production server briefly and fetch "/" from it. */
async function servedHtml() {
  const require = createRequire(import.meta.url);
  const nextBin = require.resolve("next/dist/bin/next", { paths: [webRoot] });
  const server = spawn(process.execPath, [nextBin, "start", "-p", String(port)], {
    cwd: webRoot,
    env: { ...process.env, NODE_ENV: "production" },
    stdio: "ignore",
  });
  try {
    for (let attempt = 0; attempt < 60; attempt += 1) {
      try {
        const response = await fetch(`http://127.0.0.1:${port}/`);
        if (response.ok) return { html: await response.text(), source: `next start :${port} /` };
      } catch {
        // Server not listening yet.
      }
      await sleep(500);
    }
    fail(`next start did not answer on port ${port} within 30 seconds.`);
  } finally {
    server.kill();
  }
  return null;
}

/** Every distinct JS chunk path the page references, minus legacy nomodule polyfills. */
function chunkFiles(html) {
  // Modern browsers skip <script nomodule>; the attribute can come before or
  // after src, so check each script tag as a whole.
  const noModule = new Set();
  for (const [tag] of html.matchAll(/<script\b[^>]*>/gi)) {
    const src = /\bsrc="([^"]+)"/i.exec(tag)?.[1];
    if (src && /\bnomodule\b/i.test(tag)) noModule.add(src);
  }
  const urls = [...html.matchAll(/\/_next\/static\/[^"'\\\s]+?\.js/g)]
    .map((m) => m[0])
    .filter((url) => !noModule.has(url));
  return [...new Set(urls)]
    .map((url) => path.join(nextDir, ...url.replace(/^\/_next\//, "").split("/")))
    .filter((file) => existsSync(file));
}

const page = prerenderedHtml() ?? (await servedHtml());
const files = chunkFiles(page.html);
if (files.length === 0) fail(`No client JS chunks found in ${page.source}.`);

let total = 0;
const rows = [];
for (const file of files) {
  const raw = readFileSync(file);
  const gz = gzipSync(raw).length;
  total += gz;
  rows.push({ file: path.relative(nextDir, file), gz, raw: raw.length });
}

rows.sort((a, b) => b.gz - a.gz);
for (const row of rows) {
  console.log(`  ${(row.gz / 1024).toFixed(1).padStart(6)} KB gz  ${(row.raw / 1024).toFixed(1).padStart(7)} KB raw  ${row.file}`);
}
const kb = (total / 1024).toFixed(1);
const used = Math.round((total / budgetBytes) * 100);
console.log(
  `First-load JS (gzipped): ${kb} KB of a ${budgetKb} KB budget (${used}% used), ` +
    `${files.length} chunk(s), from ${page.source}.`,
);
if (total > budgetBytes) fail("First-load JS budget exceeded.");
