#!/usr/bin/env node
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const entries = [];
for (const f of readdirSync(join(ROOT, "data", "entries")).filter((x) => x.endsWith(".json")).sort()) {
  entries.push(...JSON.parse(readFileSync(join(ROOT, "data", "entries", f), "utf8")));
}
const urls = new Set();
for (const e of entries) for (const s of e.sources ?? []) urls.add(s.url);

console.log(`Checking ${urls.size} unique source URLs…`);
let bad = 0;
for (const url of urls) {
  try {
    let res = await fetch(url, { method: "HEAD", redirect: "follow" });
    if (!res.ok || res.status === 405) {
      res = await fetch(url, { method: "GET", redirect: "follow" });
    }
    if (!res.ok) {
      // Many legitimate sites (Midjourney docs, vendor blogs) block automated
      // requests with 403/429. Treat those as "not verifiable here" rather than
      // dead links; only 404/410/5xx and network errors count as failures.
      if (res.status === 403 || res.status === 429 || res.status === 999) {
        console.log(`SKIP ${res.status} (bot-blocked) ${url}`);
      } else {
        console.log(`FAIL ${res.status} ${url}`); bad++;
      }
    }
  } catch (e) {
    console.log(`ERR  ${e.message} ${url}`); bad++;
  }
}
console.log(bad ? `${bad} problematic URL(s)` : "All source URLs OK");
process.exit(bad ? 1 : 0);
