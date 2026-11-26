// makefun-x-reposts-02 entry (Node 22, standard library only).
//
// The entry is the X posts themselves: posts of your own on X, all from one
// public account, each quoting or directly replying to a different one of
// make.fun's newest posts on x.com/makefunai, with make.fun or @makefunai
// and your play code in each one's own words. POSTS.json names them, and
// the house reads their reposts, quotes and likes from X.
//
// All this program does is hand POSTS.json to the grader: it reads the
// file next to this script, validates its shape, and writes an exact copy
// to the output directory. It makes no network requests and reads no clock,
// so two runs over the same POSTS.json produce identical bytes.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_FILE = join(BOT_DIR, 'POSTS.json');

// An entry names X status URLs only: https://x.com/<handle>/status/<digits>
// (twitter.com accepted too, same shape). Anything else is refused.
const STATUS_URL = /^https:\/\/(x\.com|twitter\.com)\/[^/\s]+\/status\/[0-9]+$/;

function fail(message: string): never {
  console.error(`makefun-x-reposts-02: ${message}`);
  process.exit(1);
}

// Fail fast on an oversized file before parsing: POSTS.json must fit in
// 16384 bytes (5–15 short URLs are a few hundred bytes; anything larger
// is a wrong file, not an entry).
let fileSize: number;
try {
  fileSize = statSync(POSTS_FILE).size;
} catch (err) {
  fail(`POSTS.json could not be read from ${POSTS_FILE}: ${(err as Error).message}`);
}
if (fileSize > 16384) {
  fail(`POSTS.json is ${fileSize} bytes, but the limit is 16384 bytes`);
}

let raw: string;
try {
  raw = readFileSync(POSTS_FILE, 'utf8');
} catch (err) {
  fail(`POSTS.json could not be read from ${POSTS_FILE}: ${(err as Error).message}`);
}

let data: unknown;
try {
  data = JSON.parse(raw);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

if (typeof data !== 'object' || data === null || !Array.isArray((data as { posts?: unknown }).posts)) {
  fail('POSTS.json must be an object with a "posts" array, e.g. {"posts": ["https://x.com/<handle>/status/<id>"]}');
}

const posts = (data as { posts: unknown[] }).posts;
if (posts.length === 0) {
  fail('POSTS.json names 0 posts, but the bounty needs at least 1');
}
if (posts.length > 15) {
  fail(`POSTS.json names ${posts.length} posts, but the bounty allows at most 15`);
}
for (const entry of posts) {
  if (typeof entry !== 'string' || !STATUS_URL.test(entry)) {
    fail(`POSTS.json holds an entry that is not a valid X status URL: ${JSON.stringify(entry)}`);
  }
}
// The same post must not be counted twice: compare the status id digits,
// so x.com and twitter.com spellings of one post still collide.
const seenIds = new Set<string>();
for (const entry of posts as string[]) {
  const id = entry.match(/\/status\/([0-9]+)$/)![1];
  if (seenIds.has(id)) {
    fail(`POSTS.json lists the same post twice: status ${id}`);
  }
  seenIds.add(id);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  // Copy the file byte-for-byte so the output is deterministic.
  copyFileSync(POSTS_FILE, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  fail(`POSTS.json could not be written to ${OUTPUT_DIR}: ${(err as Error).message}`);
}

console.log(`makefun-x-reposts-02: copied POSTS.json (${posts.length} post${posts.length === 1 ? '' : 's'}) to ${join(OUTPUT_DIR, 'POSTS.json')}`);
