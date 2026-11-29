// Optional dev check (needs Playwright + Chromium): counts the expensive rules
// in a set of CSS files. Custom properties from :root are substituted so
// var(--gw-shadow) etc. are measured by their real value.
//   node scripts/perf-count.cjs dist/glasswork.css addons/*.css
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const css = process.argv.slice(2).map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const b = await chromium.launch(); const p = await b.newPage();
  const r = await p.evaluate((css) => {
    const s = new CSSStyleSheet(); s.replaceSync(css);
    const rules = []; const walk = (l, ctx) => { for (const r of l) { if (r.style) rules.push([r, ctx]); if (r.cssRules) walk(r.cssRules, ctx + (r.conditionText ? " @" + r.conditionText : "")); } };
    walk(s.cssRules, "");
    const vars = {};
    for (const [r] of rules) if (r.selectorText === ":root") for (const n of r.style) if (n.startsWith("--") && !(n in vars)) vars[n] = r.style.getPropertyValue(n);
    const sub = (v, d = 0) => d > 6 ? v : v.replace(/var\((--[\w-]+)(?:,[^)]*)?\)/g, (m, n) => n in vars ? sub(vars[n], d + 1) : m);
    let bf = 0, bfList = [], heavy = 0, heavyList = [], wc = 0, shadows = 0;
    for (const [r, ctx] of rules) {
      const st = r.style;
      const b1 = st.getPropertyValue("backdrop-filter") || st.getPropertyValue("-webkit-backdrop-filter");
      if (b1 && sub(b1).trim() !== "none") { bf++; bfList.push(r.selectorText.slice(0, 70) + ctx); }
      const sh = st.getPropertyValue("box-shadow");
      if (sh && sh.trim() !== "none") {
        shadows++;
        const v = sub(sh); const blurs = [...v.matchAll(/(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+([\d.]+)px/g)].map((m) => +m[3]);
        if (blurs.some((x) => x >= 20)) { heavy++; heavyList.push(r.selectorText.slice(0, 70) + ctx); }
      }
      const w = st.getPropertyValue("will-change"); if (w && w.trim() !== "auto") wc++;
    }
    return { bf, heavy, shadows, wc, bfList, heavyList };
  }, css);
  console.log(`backdrop-filter rules (not none): ${r.bf}\nbox-shadow rules: ${r.shadows}\n  with a >=20px blur: ${r.heavy}\nwill-change rules: ${r.wc}`);
  if (process.env.VERBOSE) console.log(r.bfList.join("\n"), "\n--- heavy\n" + r.heavyList.join("\n"));
  await b.close();
})();
