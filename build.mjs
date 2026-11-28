// Concatenate src/*.css (in filename order) into dist/glasswork.css.
// Zero dependencies. Usage: node build.mjs
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const read = (dir) =>
  readdirSync(join(root, dir)).filter((f) => f.endsWith(".css")).sort()
    .map((f) => `/* ---- ${dir}/${f} ---- */\n` + readFileSync(join(root, dir, f), "utf8"));

const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const banner = `/*! Glasswork v${version} — monochrome glass theme for Jellyfin 12+ · MIT */\n`;

const minify = (css) =>
  css.replace(/\/\*(?!!)[\s\S]*?\*\//g, "").replace(/\s+/g, " ")
     .replace(/\s*([{};,>])\s*/g, "$1").replace(/;}/g, "}").trim();

mkdirSync(join(root, "dist"), { recursive: true });
const core = read("src").join("\n");
writeFileSync(join(root, "dist/glasswork.css"), banner + core);
writeFileSync(join(root, "dist/glasswork.min.css"), banner + minify(core));

for (const f of readdirSync(join(root, "addons")).filter((f) => f.endsWith(".css"))) {
  const css = readFileSync(join(root, "addons", f), "utf8");
  writeFileSync(join(root, "dist", f.replace(".css", ".min.css")), minify(css));
}
console.log("built dist/ —", (banner + minify(core)).length, "bytes minified core");
