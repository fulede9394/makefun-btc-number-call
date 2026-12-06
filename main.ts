// Call the Bitcoin number — entry generator.
// Writes one definite Bitcoin price call for 00:00 UTC on 8 December
// 2026, plus one sentence of causal reasoning, to entry.txt inside the
// output directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The whole call in one place: the price, the moment it names, the
// reasoning, and the gate limits the sealed scorer enforces.
const btcCall = {
  price: 48500,
  moment: "00:00 UTC on 8 December 2026",
  // The low held twice on $3.8 billion of forced liquidations, so the
  // bounce keeps grinding toward the $50,000 round number.
  text:
    "Bitcoin at $48,500 at 00:00 UTC on 8 December 2026: the $41,000 low held twice, $3.8 billion of forced selling is spent, and the bounce that already reclaimed a third of the $59,000-to-$41,000 drop keeps grinding toward the $50,000 round number.",
  outFile: "entry.txt",
  lowChars: 1,
  highChars: 280,
};

// Code-point count, so the gate's UTF-8 character measure matches even
// if the text ever holds a non-ASCII character.
function charCount(text: string): number {
  return [...text].length;
}

// A valid call names the price, names the moment, and is exactly one
// line of plain text inside the character cap.
function validateEntry(text: string): boolean {
  if (charCount(text) < btcCall.lowChars) return false;
  if (charCount(text) > btcCall.highChars) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  if (!text.includes("$48,500")) return false;
  if (!text.includes(btcCall.moment)) return false;
  // Guard: a price without its moment would be a guess, not a call.
  return true;
}

async function buildEntry(): Promise<string> {
  const text = btcCall.text;
  if (!validateEntry(text)) {
    throw new Error("Entry failed validation: check price, moment and length");
  }
  return text;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildEntry();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, btcCall.outFile), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
