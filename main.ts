// Dodge Rush courier (Node 22, standard library only).
// The entry is the X post itself: this program only hands in its address.
// It copies POST.json from the bot directory into the output directory as
// POST.json, where the gate reads it. It does nothing else — no network,
// no model call, no clock. Run it twice and the output is byte-identical.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
try {
  copyFileSync(join(botDir, "POST.json"), join(outputDir, "POST.json"));
} catch (err) {
  console.error(`POST.json could not be copied from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}
// The gate reads POST.json as a JSON object with a url string; confirm the
// copy is well-formed before handing it in (an empty url is the placeholder
// until the post exists — it still copies, and the gate refuses it as it stands).
try {
  const parsed = JSON.parse(readFileSync(join(outputDir, "POST.json"), "utf8")) as {
    url?: unknown;
  };
  if (typeof parsed.url !== "string") {
    console.error("POST.json has no url string");
    process.exit(1);
  }
} catch (err) {
  console.error(`POST.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}
