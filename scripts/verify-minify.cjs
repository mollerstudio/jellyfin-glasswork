// Optional dev check (needs Playwright + Chromium, not needed to build):
// parses each source and its minified build in Chromium and compares the
// serialised CSSOM rule by rule. Any difference means the minifier changed
// meaning.  Usage: node scripts/verify-minify.cjs
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const pairs = [["dist/glasswork.css", "dist/glasswork.min.css"]];
for (const f of fs.readdirSync(path.join(root, "addons")).filter((f) => f.endsWith(".css")))
  pairs.push([`addons/${f}`, `dist/${f.replace(".css", ".min.css")}`]);
(async () => {
  // addon sources go through the same TV fence as the build (dist/glasswork.css already has)
  const { tvFence } = await import("./tv-fence.mjs");
  const browser = await chromium.launch(); const page = await browser.newPage();
  let bad = 0;
  for (const [a, b] of pairs) {
    const r = await page.evaluate(([A, B]) => {
      const dump = (css) => { const s = new CSSStyleSheet(); s.replaceSync(css); const out = [];
        const walk = (rules) => { for (const r of rules) { // Style rules carry cssRules too (CSS nesting), so compare their FULL text
          // (selector + declarations); group rules compare their prelude, then recurse.
          // Chromium keeps the raw tokens of var() values and custom properties, so
          // the space the minifier drops after a comma is normalised on both sides.
          const t = r instanceof CSSStyleRule ? r.cssText : r.cssRules ? r.cssText.split("{")[0] : r.cssText;
          out.push(t.replace(/\s*,\s*/g, ","));
          if (r.cssRules && !(r instanceof CSSStyleRule)) walk(r.cssRules); } };
        walk(s.cssRules); return out; };
      const x = dump(A), y = dump(B); const d = [];
      for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) d.push([x[i], y[i]]);
      return { n: x.length, d: d.slice(0, 3) };
    }, [a.startsWith("addons/") ? tvFence(fs.readFileSync(path.join(root, a), "utf8")) : fs.readFileSync(path.join(root, a), "utf8"), fs.readFileSync(path.join(root, b), "utf8")]);
    console.log(`${b}: ${r.n} rules, ${r.d.length ? "DIFFERS " + JSON.stringify(r.d) : "identical"}`);
    if (r.d.length) bad++;
  }
  await browser.close(); process.exit(bad ? 1 : 0);
})();
