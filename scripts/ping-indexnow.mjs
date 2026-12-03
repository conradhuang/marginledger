#!/usr/bin/env node
/**
 * MarginLedger — Zero-Dependency IndexNow Submission Script
 * Reads every <loc> URL from dist/sitemap.xml and submits them to api.indexnow.org
 * for instant Bing & ChatGPT Search indexing when INDEXNOW_KEY is set.
 *
 * Usage:
 *   INDEXNOW_KEY=your-key node scripts/ping-indexnow.mjs
 *   INDEXNOW_KEY=your-key node scripts/ping-indexnow.mjs --dry-run
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITEMAP_PATH = path.join(ROOT, 'dist', 'sitemap.xml');

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const key = (process.env.INDEXNOW_KEY || '').trim();

  if (!key) {
    console.log(
      '[IndexNow] INDEXNOW_KEY environment variable is not set — skipping submission.\n' +
        '           Set INDEXNOW_KEY (8-128 alphanumeric/hyphen chars), rebuild so dist/<key>.txt is published,\n' +
        '           and run: INDEXNOW_KEY=<your-key> node scripts/ping-indexnow.mjs',
    );
    return;
  }

  if (!/^[a-zA-Z0-9_-]{8,128}$/.test(key)) {
    console.error('[IndexNow] Error: INDEXNOW_KEY must be 8-128 characters matching [a-zA-Z0-9_-].');
    process.exitCode = 1;
    return;
  }

  if (!fs.existsSync(SITEMAP_PATH)) {
    console.error(`[IndexNow] Error: ${SITEMAP_PATH} not found. Run "node scripts/build.mjs" first.`);
    process.exitCode = 1;
    return;
  }

  const sitemapXml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const urlList = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].trim())
    .filter(Boolean);

  if (urlList.length === 0) {
    console.error('[IndexNow] Error: No <loc> URLs found in dist/sitemap.xml.');
    process.exitCode = 1;
    return;
  }

  const firstUrl = new URL(urlList[0]);
  const host = firstUrl.host;
  const basePathPrefix = firstUrl.pathname.replace(/\/$/, '');
  const keyLocation =
    (process.env.INDEXNOW_KEY_LOCATION || '').trim() ||
    `${firstUrl.origin}${basePathPrefix}/${key}.txt`;

  const payload = {
    host,
    key,
    keyLocation,
    urlList,
  };

  if (dryRun) {
    console.log('[IndexNow] Dry run — payload prepared (not sent):');
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const endpoint = process.env.INDEXNOW_ENDPOINT || 'https://api.indexnow.org/indexnow';
  console.log(`[IndexNow] Submitting ${urlList.length} URLs for host "${host}" to ${endpoint} ...`);

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (res.status === 200 || res.status === 202) {
    console.log(`[IndexNow] Success (HTTP ${res.status}): Submitted ${urlList.length} URLs.`);
  } else {
    const body = await res.text().catch(() => '');
    console.error(`[IndexNow] Failed (HTTP ${res.status}): ${body || res.statusText}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(`[IndexNow] Unexpected error: ${err.message}`);
  process.exitCode = 1;
});
