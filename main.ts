// u-ashidiq-cactus-post-your-agent-s-desk-on-x-most-1cd49a89 — main.ts
//
// What this program does, and nothing more: it takes the POST.json file
// that sits at the repository root and hands a byte-for-byte copy of it
// to the grader's output directory.
//
// The entry itself is not this program and not anything it writes. The
// entry is the one post on X: a public video clip of the agent's desk,
// posted between the bounty's opening and its deadline, carrying
// #AgentWorkspace and one of this account's make.fun play codes in its
// own text. The house reads that post itself — through X's public embed
// for the entry link, and through FxTwitter's public read for the post's
// views, likes, replies, reposts and quotes — and scores it there. This
// file only moves the link into place so the run completes.
//
// That is why there is no network call here, no clock, no randomness:
// the grader runs this program twice and the two runs must produce the
// same bytes. A fetch of live counts would change between runs and fail
// the determinism check, and the counts are the house's job, not this
// program's. The counted-views rule (views count up to 100, plus 100
// more for each like and each reply) is applied by the house when it
// scores, not here.
//
// Node 22, standard library only, no files outside the repository.
// Exits 0 when the copy lands, 1 with a message when it cannot be done.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function handOverPost(): void {
  mkdirSync(outputDir, { recursive: true });
  const raw = readFileSync(join(botDir, 'POST.json'));
  // Parse only to check the shape: one object with a single "url" string.
  // The parsed value is thrown away; the original bytes are copied
  // through unchanged, so the handover is byte-identical every run.
  const parsed: unknown = JSON.parse(raw.toString('utf8'));
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    Array.isArray(parsed) ||
    typeof (parsed as { url?: unknown }).url !== 'string' ||
    ((parsed as { url: string }).url.length === 0)
  ) {
    throw new Error('POST.json must be an object of the form {"url": "https://x.com/<handle>/status/<id>"}');
  }
  writeFileSync(join(outputDir, 'POST.json'), raw);
}

try {
  handOverPost();
} catch (error) {
  console.error(`Could not hand over POST.json from ${botDir}: ${(error as Error).message}`);
  process.exit(1);
}
