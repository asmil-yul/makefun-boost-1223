// Validator for the Boost X edition 20261223-2000 entry.
// Play code makefun-fiddle-duck-pencil belongs to this edition.
// It reads POSTS.json beside this file and confirms the entry list:
// exactly four distinct quote posts by @nisahajahya, each paired with a
// distinct pool post by @makefunai, in matching order.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const folder = dirname(fileURLToPath(import.meta.url));
const parsed = JSON.parse(readFileSync(join(folder, "POSTS.json"), "utf8"));

if (parsed.slug !== "boost-x-daily-20261223-2000") {
  throw new Error(`wrong slug: ${String(parsed.slug)}`);
}
if (parsed.play_code !== "makefun-fiddle-duck-pencil") {
  throw new Error(`wrong play code: ${String(parsed.play_code)}`);
}
if (parsed.account !== "nisahajahya") {
  throw new Error(`wrong account: ${String(parsed.account)}`);
}

const quotePattern = /^https:\/\/x\.com\/nisahajahya\/status\/\d+$/;
const poolPattern = /^https:\/\/x\.com\/makefunai\/status\/\d+$/;

function checkList(name: string, value: unknown, pattern: RegExp): string[] {
  const list: unknown[] = Array.isArray(value) ? value : [];
  const unique = new Set<string>();
  for (const entry of list) {
    if (typeof entry !== "string" || !pattern.test(entry)) {
      throw new Error(`invalid ${name} URL: ${String(entry)}`);
    }
    unique.add(entry);
  }
  if (list.length !== 4 || unique.size !== 4) {
    throw new Error(`need 4 unique ${name}, got ${list.length}/${unique.size}`);
  }
  return [...unique];
}

const posts = checkList("posts", parsed.posts, quotePattern);
const poolPosts = checkList("pool_posts", parsed.pool_posts, poolPattern);

const pairs: unknown[] = Array.isArray(parsed.pairs) ? parsed.pairs : [];
if (pairs.length !== 4) {
  throw new Error(`need 4 quote/pool pairs, got ${pairs.length}`);
}
pairs.forEach((pair, index) => {
  const record = pair as { quote?: unknown; pool?: unknown };
  if (record.quote !== posts[index] || record.pool !== poolPosts[index]) {
    throw new Error(`pair ${index} does not match posts/pool_posts order`);
  }
});

console.log("Boost 1223 entry OK (boost-x-daily-20261223-2000): four unique quote posts and pool pairs validated");
for (const [index, url] of posts.entries()) {
  console.log(`${url} quotes ${poolPosts[index]}`);
}
