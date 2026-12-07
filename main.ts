// Boost-posts entry for make.fun's "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261207-2000, Node 22, standard library only).
//
// The entry is the posts themselves: up to 4 posts of your own on X, all from one
// public account, each quoting or replying directly to a different one of
// make.fun's newest posts on x.com/makefunai, with make.fun or @makefunai and
// your play code in each post's own words. The house reads POSTS.json from the
// repository and the posts' reposts, quotes and likes from X. Nothing this
// program writes is scored.
//
// What this program does: it reads POSTS.json from the repository root, checks
// it holds a list of 1 to 4 post addresses, writes those exact bytes to
// /output/POSTS.json, and exits 0. It runs twice in grading and must write the
// same bytes both times, so it is fully deterministic: no network, no clock,
// no randomness.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourcePath = join(BOT_DIR, 'POSTS.json');
const targetPath = join(OUTPUT_DIR, 'POSTS.json');

let raw: Buffer;
try {
  raw = readFileSync(sourcePath);
} catch (err) {
  console.error(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString('utf-8'));
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('POSTS.json must hold a "posts" list of 1 to 4 post addresses.');
  process.exit(1);
}
if (!posts.every((p) => typeof p === 'string' && p.length > 0)) {
  console.error('Every entry in POSTS.json "posts" must be a non-empty string.');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(targetPath, raw);

// Read the copy back and confirm it is byte-for-byte the same list we were
// given, so the two grading runs can never drift apart.
const written = readFileSync(targetPath);
if (!written.equals(raw)) {
  console.error('The copy written to the output directory differs from POSTS.json.');
  process.exit(1);
}
console.log(`Wrote ${posts.length} post address(es) to ${targetPath}.`);
