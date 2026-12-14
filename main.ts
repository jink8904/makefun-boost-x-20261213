// Boost X entry checker for 2026-12-14: validates POSTS.json beside this file.
// Node 22+, standard library only, no network access.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8"));

if (!data || !Array.isArray(data.posts)) {
  console.error("POSTS.json must contain a posts array");
  process.exit(1);
}

const posts: unknown[] = data.posts;
if (posts.length < 1 || posts.length > 4) {
  console.error(`expected 1 to 4 posts, got ${posts.length}`);
  process.exit(1);
}

const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/([0-9]+)$/;
const seen = new Set<string>();
let handle: string | null = null;

for (const post of posts) {
  if (typeof post !== "string") {
    console.error("every post must be a string address");
    process.exit(1);
  }
  const match = pattern.exec(post);
  if (!match) {
    console.error(`not an X post address: ${post}`);
    process.exit(1);
  }
  if (handle === null) {
    handle = match[1];
  } else if (match[1] !== handle) {
    console.error(`posts must share one account, saw ${handle} and ${match[1]}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`duplicate post: ${post}`);
    process.exit(1);
  }
  seen.add(post);
}

// All checks passed: 1-4 unique posts from a single account.
console.log(`Boost X entry for @${handle}: ${posts.length} post(s)`);
for (const post of posts) {
  console.log(`- ${post}`);
}
