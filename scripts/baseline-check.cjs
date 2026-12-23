// Old-engine baseline check (no dependencies). Reads the SOURCE files (not the
// CSSOM, which keeps only the last of two declarations and so hides fallbacks)
// and fails (exit 1) where a rule would break on the TV baseline: Samsung
// Tizen 5.5 ~ Chromium 69, LG webOS 5 ~ Chromium 68. See DESIGN.md
// "Browser baseline".
//   node scripts/baseline-check.cjs            (src/*.css + Media Bar + Enhanced)
//   node scripts/baseline-check.cjs file.css …
//
// Fails on:
//   - min() / max() / clamp() / dvh / svh in a declaration with no plain
//     declaration of the same property earlier in the same rule (a custom
//     property cannot fall back by repetition: it must sit inside an
//     @supports block, with the plain value outside it)
//   - inset: (Chromium 87)
//   - the padding-/margin-inline / -block SHORTHANDS (Chromium 87; the
//     -start / -end longhands are fine from 69) with no physical
//     left/right/top/bottom declaration earlier in the same rule
//   - a selector list that mixes :focus-visible (86) with other selectors: old
//     engines drop the WHOLE rule, including the plain parts
//   - :is( / :where( in a rule that targets layout-tv or layout-mobile
// Lists (does not fail): :has( rules (each needs a plain fallback, checked by
// eye), and flex rules with gap (spacing that matters lives in src/95-compat.css as child margins).
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
let files = process.argv.slice(2);
if (!files.length) {
  files = fs.readdirSync(path.join(root, "src")).filter((f) => f.endsWith(".css")).sort().map((f) => path.join(root, "src", f));
  files.push(path.join(root, "addons/mediabar.css"), path.join(root, "addons/enhanced.css"));
}

// Minimal brace parser: yields { file, line, prelude (selector), ctx (at-rule stack), decls: [[prop, value, line]] }
function parse(css, file) {
  const out = [];
  css = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  const stack = [];
  let buf = "", bufLine = 1, line = 1, inStr = null;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === "\n") line++;
    if (inStr) { buf += c; if (c === inStr && css[i - 1] !== "\\") inStr = null; continue; }
    if (c === '"' || c === "'") { inStr = c; buf += c; continue; }
    if (c === "{") {
      const prelude = buf.trim();
      stack.push({ prelude, line: bufLine, decls: [], isAt: prelude.startsWith("@") });
      buf = ""; bufLine = line; continue;
    }
    if (c === ";" || c === "}") {
      const d = buf.trim();
      const top = stack[stack.length - 1];
      if (d && top && !top.isAt) {
        const k = d.indexOf(":");
        if (k > 0) top.decls.push([d.slice(0, k).trim().toLowerCase(), d.slice(k + 1).trim(), line]);
      }
      buf = ""; bufLine = line;
      if (c === "}") {
        const r = stack.pop();
        if (r && !r.isAt) out.push({ file, line: r.line, prelude: r.prelude, ctx: stack.filter((s) => s.isAt).map((s) => s.prelude), decls: r.decls });
      }
      continue;
    }
    if (!buf.trim()) bufLine = line;
    buf += c;
  }
  return out;
}

const errors = [], hasList = [], gapList = [];
const physical = (p) => {
  const m = p.match(/^(padding|margin)-(inline|block)$/); // the -start / -end longhands are Chromium 69+
  if (!m) return null;
  const sides = m[2] === "inline" ? ["left", "right"] : ["top", "bottom"];
  return m[3] ? [`${m[1]}-${m[3] === "-start" ? sides[0] : sides[1]}`, `${m[1]}-${m[3] === "-start" ? sides[1] : sides[0]}`] : sides.map((s) => `${m[1]}-${s}`);
};
for (const f of files) {
  const name = path.relative(root, f);
  for (const r of parse(fs.readFileSync(f, "utf8"), name)) {
    if (r.prelude.startsWith("@") || /^(from|to|\d+%)/.test(r.prelude)) continue;
    const at = `${name}:${r.line} ${r.prelude.replace(/\s+/g, " ").slice(0, 80)}`;
    const inSupports = r.ctx.some((c) => /^@supports\s*\(/.test(c));
    const sels = r.prelude.split(/,(?![^(]*\))/).map((s) => s.trim());
    if (sels.length > 1 && sels.some((s) => s.includes(":focus-visible")) && sels.some((s) => !s.includes(":focus-visible")))
      errors.push(`:focus-visible mixed into a selector list: ${at}`);
    if (/layout-(tv|mobile)/.test(r.prelude) && /:(is|where)\(/.test(r.prelude)) errors.push(`:is/:where in a TV/phone rule: ${at}`);
    if (r.prelude.includes(":has(")) hasList.push(at);
    const seen = new Set();
    const display = r.decls.filter(([p]) => p === "display").map(([, v]) => v).join(" ");
    for (const [p, v, ln] of r.decls) {
      const where = `${name}:${ln} ${p}: ${v.slice(0, 60)}  (${r.prelude.replace(/\s+/g, " ").slice(0, 60)})`;
      const modern = /\b(min|max|clamp)\(|\d(dvh|svh|lvh)\b/.test(v);
      if (modern) {
        if (p.startsWith("--")) { if (!inSupports) errors.push(`custom property with min/max/clamp/dvh outside @supports: ${where}`); }
        else if (!seen.has(p)) errors.push(`no plain fallback before: ${where}`);
      }
      if (p === "contain" && /scrollSlider/.test(r.prelude) && v !== "none") errors.push(`contain on a row slider stops horizontal scrolling: ${where}`);
      if (p === "inset") errors.push(`inset (Chromium 87): ${where}`);
      const phys = physical(p);
      if (phys && !phys.some((q) => seen.has(q) || seen.has(q.split("-")[0])) && !/^(scroll-)/.test(p)) errors.push(`logical property without a physical fallback: ${where}`);
      if ((p === "gap" || p === "column-gap" || p === "row-gap") && v !== "0" && !/grid/.test(display)) gapList.push(where);
      if (!modern) seen.add(p);
    }
  }
}
console.log(`:has() rules (each needs a plain fallback): ${hasList.length}`);
for (const h of hasList) console.log("  " + h);
console.log(`flex/unknown-display gap declarations (spacing: 95-compat child margins): ${gapList.length}`);
if (process.env.GAPS) for (const g of gapList) console.log("  " + g);
for (const e of errors) console.log("FAIL " + e);
console.log(errors.length ? `${errors.length} baseline failure(s)` : "baseline: 0 failures");
process.exit(errors.length ? 1 : 0);
