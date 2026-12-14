// Validates the Boost X post list for the 14 December 2026 entry.
// Pure Node standard library; reads one JSON file and prints a summary.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type PostList = { posts?: unknown };

function fail(reason: string): never {
  console.error(`POSTS.json rejected: ${reason}`);
  process.exit(1);
}

function parseAddress(value: unknown): { account: string; id: string } {
  if (typeof value !== "string") fail("each entry must be text");
  const parts = value.split("/");
  const shapeOk =
    parts.length === 6 &&
    parts[0] === "https:" &&
    parts[1] === "" &&
    parts[2] === "x.com" &&
    parts[4] === "status";
  if (!shapeOk) fail(`unexpected address shape: ${value}`);
  const account = parts[3];
  const id = parts[5];
  if (!/^[A-Za-z0-9_]+$/.test(account)) fail(`bad account name: ${account}`);
  if (!/^[0-9]+$/.test(id)) fail(`bad post id: ${id}`);
  return { account, id };
}

const folder = dirname(fileURLToPath(import.meta.url));
const document_ = JSON.parse(
  readFileSync(join(folder, "POSTS.json"), "utf8"),
) as PostList;

if (!Array.isArray(document_.posts)) fail("missing posts array");
const entries = document_.posts;
if (entries.length === 0) fail("at least one post is required");
if (entries.length > 4) fail("at most four posts are allowed");

const parsed = entries.map(parseAddress);
const accounts = new Set(parsed.map((entry) => entry.account));
if (accounts.size !== 1) fail("all posts must belong to one account");

const ids = new Set(parsed.map((entry) => entry.id));
if (ids.size !== parsed.length) fail("the same post appears twice");

const [account] = accounts;
console.log(`@${account} contributes ${parsed.length} Boost X post(s):`);
for (const entry of parsed) {
  console.log(`  https://x.com/${entry.account}/status/${entry.id}`);
}
console.log("All checks passed for POSTS.json.");
