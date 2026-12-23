import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const output = "public/resized";
await mkdir(output, { recursive: true });
const manifest = {};
for (const dir of ["assets", "give"]) {
  for (const file of (await readdir("public/" + dir)).sort()) {
    if (!/\.(avif|webp|jpe?g|png)$/i.test(file)) continue;
    const src = "/" + dir + "/" + file;
    const input = await readFile("public" + src);
    if (input.length < 32000) continue;
    const { width, pages } = await sharp(input).metadata();
    if (!width || pages > 1) continue;
    const variants = {};
    for (const size of [640, 750, 828, 1080, 1200, 1600, 1920]) {
      if (size > width) break;
      const resized = sharp(input).rotate().resize({ width: size, withoutEnlargement: true });
      const data = await resized.avif({ quality: 56, effort: 4 }).toBuffer();
      if (data.length >= input.length) continue;
      const hash = createHash("sha256").update(data).digest("hex").slice(0, 16);
      const name = hash + ".avif";
      await writeFile(output + "/" + name, data);
      variants[size] = "/resized/" + name;
    }
    if (Object.keys(variants).length) manifest[src] = variants;
  }
}
await writeFile("src/lib/image-variants.json", JSON.stringify(manifest, null, 2) + "\n");
console.log("Generated responsive images for", Object.keys(manifest).length, "sources");
