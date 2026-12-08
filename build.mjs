// Concatenate src/*.css (in filename order) into dist/glasswork.css and minify
// every bundle. Zero dependencies. Usage: node build.mjs
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tvFence } from "./scripts/tv-fence.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const read = (dir) =>
  readdirSync(join(root, dir)).filter((f) => f.endsWith(".css")).sort()
    .map((f) => `/* ---- ${dir}/${f} ---- */\n` + readFileSync(join(root, dir, f), "utf8"));

const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const banner = `/*! Glasswork v${version} — monochrome glass theme for Jellyfin 12+ · MIT */\n`;

// Safe minifier. The CSS is split into protected tokens (strings, url(...),
// comments) and plain code. Only plain code is touched:
//   - comments are dropped, except /*! licence */ comments
//   - whitespace runs collapse to one space (a space can be a descendant
//     combinator, so it is never removed between two selector parts)
//   - spaces are removed only next to { } ; , > ~ and before !important,
//     where they never carry meaning. "+" and "-" are left alone because
//     calc() needs the spaces around them. ":" is left alone because
//     "a :is(b)" and "a:is(b)" are different selectors.
//   - the last ";" before "}" is dropped (in code parts only: a string or a
//     url() that contains ";}" is never touched)
// Strings and url(...) are copied byte for byte.
export const minify = (css) => {
  const token = /("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\/\*[\s\S]*?\*\/|url\(\s*(?:"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|[^)]*)\s*\))/g;
  const parts = css.split(token);
  let out = "";
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (i % 2 === 1) {                       // protected token
      if (p.startsWith("/*")) { if (p.startsWith("/*!")) out += p + "\n"; }
      else out += p;
      continue;
    }
    out += p.replace(/\s+/g, " ");
  }
  // Second pass over code only (split again so strings stay untouched).
  return out.split(token).map((p, i) => {
    if (i % 2 === 1) return p;
    return p
      .replace(/\s*([{};,>~])\s*/g, "$1")
      .replace(/\s+!important/g, "!important")
      .replace(/;}/g, "}");
  }).join("").replace(/^\s+|\s+$/g, "");
};

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  mkdirSync(join(root, "dist"), { recursive: true });
  // tvFence keeps every layout declaration off layout-tv (scripts/tv-fence.mjs)
  const core = tvFence(read("src").join("\n"));
  writeFileSync(join(root, "dist/glasswork.css"), banner + core);
  writeFileSync(join(root, "dist/glasswork.min.css"), banner + minify(core) + "\n");

  for (const f of readdirSync(join(root, "addons")).filter((f) => f.endsWith(".css"))) {
    const css = tvFence(readFileSync(join(root, "addons", f), "utf8"));
    writeFileSync(join(root, "dist", f.replace(".css", ".min.css")), minify(css) + "\n");
  }
  console.log("built dist/ (v" + version + ") —", (banner + minify(core)).length, "bytes minified core");
}
