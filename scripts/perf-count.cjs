// Optional dev check (needs Playwright + Chromium): counts the expensive rules
// in a set of CSS files and FAILS (exit 1) on rules the design forbids.
// Custom properties from :root are substituted so var(--gw-shadow) etc. are
// measured by their real value.
//   node scripts/perf-count.cjs dist/glasswork.css addons/*.css
//
// Fails on:
//   - transition: all (or a transition-property of all)
//   - will-change other than auto
//   - :is( / :where( in a rule that targets layout-tv or layout-mobile (old TV
//     Chromium < 88 drops the whole rule; write a plain selector list)
//   - a literal blur( in backdrop-filter outside the liquid-glass add-on (every
//     blur reads var(--gw-backdrop) or var(--gw-backdrop-minor))
// Warns on :has( in a layout-tv rule (needs an unconditional fallback; check by eye).
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
(async () => {
  const files = process.argv.slice(2).map((f) => ({ name: path.basename(f), css: fs.readFileSync(f, "utf8") }));
  const b = await chromium.launch(); const p = await b.newPage();
  const r = await p.evaluate((files) => {
    const rules = [];
    const walk = (l, ctx, file) => { for (const r of l) {
      if (r instanceof CSSStyleRule) rules.push([r, ctx, file]);
      if (r.cssRules) walk(r.cssRules, ctx + (r.conditionText ? " @" + r.conditionText : ""), file);
    } };
    for (const f of files) { const s = new CSSStyleSheet(); s.replaceSync(f.css); walk(s.cssRules, "", f.name); }
    const vars = {};
    for (const [r] of rules) if (r.selectorText === ":root") for (const n of r.style) if (n.startsWith("--") && !(n in vars)) vars[n] = r.style.getPropertyValue(n);
    const sub = (v, d = 0) => d > 6 ? v : v.replace(/var\((--[\w-]+)(?:,[^)]*)?\)/g, (m, n) => n in vars ? sub(vars[n], d + 1) : m);
    let bf = 0, bfList = [], heavy = 0, heavyList = [], wc = 0, shadows = 0; const errors = [], warnings = [];
    const where = (r, ctx, file) => `${file}: ${r.selectorText.slice(0, 90)}${ctx}`;
    for (const [r, ctx, file] of rules) {
      const st = r.style, sel = r.selectorText;
      const b1 = st.getPropertyValue("backdrop-filter") || st.getPropertyValue("-webkit-backdrop-filter");
      if (b1 && sub(b1).trim() !== "none") { bf++; bfList.push(where(r, ctx, file)); }
      if (b1 && /blur\(/.test(b1) && !/liquid-glass/.test(file)) errors.push("literal blur() in backdrop-filter: " + where(r, ctx, file));
      const sh = st.getPropertyValue("box-shadow");
      if (sh && sh.trim() !== "none") {
        shadows++;
        const v = sub(sh); const blurs = [...v.matchAll(/(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+([\d.]+)px/g)].map((m) => +m[3]);
        if (blurs.some((x) => x >= 20)) { heavy++; heavyList.push(where(r, ctx, file)); }
      }
      const w = st.getPropertyValue("will-change"); if (w && w.trim() !== "auto") { wc++; errors.push("will-change: " + w + ": " + where(r, ctx, file)); }
      const tp = st.getPropertyValue("transition-property"), t = st.getPropertyValue("transition");
      if (/(^|[\s,])all([\s,]|$)/.test(tp) || /(^|,)\s*all(\s|,|$)/.test(t)) errors.push("transition: all: " + where(r, ctx, file));
      // the build's TV fence (:where(html:not(.layout-tv)), scripts/tv-fence.mjs) does not make a rule a TV rule
      // (it is written in :where() on purpose: old engines drop the fenced layout rules)
      const tsel = sel.replace(/:where\((?:html)?:not\(\.layout-tv\)\)/g, "");
      if (/layout-(tv|mobile)/.test(tsel) && /:(is|where)\(/.test(tsel)) errors.push(":is()/:where() in a TV/phone rule: " + where(r, ctx, file));
      if (/layout-tv/.test(tsel) && /:has\(/.test(sel)) warnings.push(":has() in a TV rule (needs a fallback): " + where(r, ctx, file));
    }
    return { bf, heavy, shadows, wc, bfList, heavyList, errors, warnings };
  }, files);
  console.log(`backdrop-filter rules (not none): ${r.bf}\nbox-shadow rules: ${r.shadows}\n  with a >=20px blur: ${r.heavy}\nwill-change rules (not auto): ${r.wc}`);
  if (process.env.VERBOSE) console.log(r.bfList.join("\n"), "\n--- heavy\n" + r.heavyList.join("\n"));
  if (r.warnings.length) console.log("\nwarnings:\n  " + r.warnings.join("\n  "));
  if (r.errors.length) console.log("\nFAIL:\n  " + r.errors.join("\n  "));
  await b.close();
  process.exit(r.errors.length ? 1 : 0);
})();
