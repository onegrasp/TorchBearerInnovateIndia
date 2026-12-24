// Replaces the web copies in public/media with full-size originals from onegrasp.com.
// Usage: npm run media:fetch   (run on a machine that can reach onegrasp.com)
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const src = await readFile(new URL("../src/lib/media.ts", import.meta.url), "utf8");
const WP = "https://onegrasp.com/wp-content/uploads/2026/12/";
const pairs = [...src.matchAll(/["'`](?:\/media\/)?([a-z]+\/[a-z0-9-]+)["'`],\s*["'`]([^"'`]+\.(?:jpe?g|png))["'`]/gi)].map((m) => [m[1], m[2]]);
pairs.push(...[...src.matchAll(/press\("([a-z-]+)",\s*"([^"]+)"/g)].map((m) => [`press/${m[1]}`, m[2]]));
let ok = 0;
for (const [local, file] of pairs) {
  const url = WP + file;
  const res = await fetch(url);
  if (!res.ok) { console.warn("skip", url, res.status); continue; }
  const buf = Buffer.from(await res.arrayBuffer());
  const out = await sharp(buf).resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 84 }).toBuffer();
  await writeFile(new URL(`../public/media/${local}.webp`, import.meta.url), out);
  ok++; console.log("saved", local);
}
console.log(`${ok} of ${pairs.length} photos replaced with originals.`);
