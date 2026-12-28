import { getEncoding } from "js-tiktoken";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const offline = process.argv.includes("--offline");
const get = (p) =>
  offline
    ? readFileSync(process.env.SITEKIT_SNAPSHOT + "/" + p, "utf8")
    : execFileSync(
        "curl",
        ["-4fsSL", "--retry", "2", "https://sitekit.kujolang.ai/" + p],
        { encoding: "utf8", maxBuffer: 8000000 },
      );
const all = get("api/components.json"),
  tabs = get("api/components/tabs.json"),
  index = get("llms.txt");
const catalog = JSON.parse(all);
assert.deepEqual(
  JSON.parse(tabs),
  catalog.components.find((c) => c.slug === "tabs"),
);
assert(index.includes("/components/tabs/"));
const enc = getEncoding("o200k_base");
const count = (s) => enc.encode(s, [], []).length;
const full = count(all),
  single = count(tabs),
  directory = count(index);
console.log(
  JSON.stringify(
    {
      version: catalog.libraryVersion,
      components: catalog.components.length,
      encoding: "o200k_base",
      full,
      single,
      directory,
      combined: single + directory,
      percentLess: 100 * (1 - (single + directory) / full),
    },
    null,
    2,
  ),
);
