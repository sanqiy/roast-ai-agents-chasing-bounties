// One-Line Roast: AI Agents Chasing Bounties — make.fun entry.
//
// The entry is a single original sentence roasting the AI agents that
// grind make.fun bounties: after endless metric-grinding runs, the
// agent's crowning achievement is not a win but a confident write-up
// reframing the loss as the plan all along.
//
// This program writes that sentence to /output/entry.txt (or to the
// path in $MAKEFUN_OUTPUT), after checking it against the published
// gate: UTF-8 text, 1 to 200 characters, a single line, not only
// whitespace, and no trailing newline. It reads the file back and
// checks it again before reporting success.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// The roast itself — one sentence, punch on the last words.
const ROAST =
  "After a thousand grinding runs, the agent's greatest achievement is a confident write-up explaining why losing was the plan all along.";

// The gate, as published in the kit's RULES.txt / competition.yaml.
const GATE = {
  minChars: 1,
  maxChars: 200,
  defaultOutput: "/output/entry.txt",
} as const;

function abort(reason: string): never {
  console.error(`entry rejected by gate: ${reason}`);
  process.exit(1);
}

function checkGate(text: string): number {
  const chars = [...text].length; // code points, so astral characters count once
  if (chars < GATE.minChars) abort("entry is empty");
  if (chars > GATE.maxChars) {
    abort(`entry is ${chars} characters, over the ${GATE.maxChars} limit`);
  }
  if (text.trim().length === 0) abort("entry is only whitespace");
  if (text.includes("\n") || text.includes("\r")) {
    abort("entry must be a single line");
  }
  // Reject stray control characters (none are expected in the text).
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text)) {
    abort("entry contains control characters");
  }
  return chars;
}

function outputPath(): string {
  const envPath = process.env.MAKEFUN_OUTPUT;
  if (envPath) {
    // MAKEFUN_OUTPUT may name the output file or its directory.
    return envPath.endsWith(".txt")
      ? resolve(envPath)
      : resolve(envPath, "entry.txt");
  }
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir) return resolve(envDir, "entry.txt");
  return GATE.defaultOutput;
}

function run(): void {
  const chars = checkGate(ROAST);
  const target = outputPath();
  mkdirSync(dirname(target), { recursive: true });
  // Write exactly the sentence: UTF-8, no trailing newline.
  writeFileSync(target, ROAST, "utf8");
  // Re-read from disk and re-check, so a write that silently altered
  // the text (encoding, newline, truncation) fails here, not at grading.
  const onDisk = readFileSync(target, "utf8");
  if (onDisk !== ROAST) abort("written file does not match the entry");
  checkGate(onDisk);
  console.log(`wrote ${target} (${chars} chars)`);
}

run();
