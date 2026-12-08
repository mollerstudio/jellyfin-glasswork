// TV fence (build step, used by build.mjs). Zero dependencies.
//
// On layout-tv Glasswork only PAINTS Jellyfin's own TV layout: colours, glass
// tint, radius, focus rings. It never moves or sizes anything. Jellyfin's stock
// TV layout works on old TV engines; eight batches of custom TV layout did not.
//
// So every rule that does NOT target layout-tv is split in two:
//   1. the paint declarations stay on the original selectors, unchanged;
//   2. the layout declarations (LAYOUT below: box model, position, display,
//      flex/grid, transform, type size, overflow, transitions, content ...)
//      move to a copy of the rule whose selectors are fenced off TV.
// Rules that target layout-tv (80-tv.css, 90-adaptive.css) are left as they
// are, so the source is the only place TV styling is written.
//
// The fence adds NO specificity: it is written inside :where(), so on every
// engine that runs it, every rule keeps its exact cascade against Jellyfin's
// CSS and the theme's own (checked live: an earlier :not()-only fence raised
// specificity and revived theme rules that Jellyfin's CSS used to beat).
//   html-level first compound (html, :root, .layout-*, [data-theme]):
//     html.layout-mobile .x  ->  html.layout-mobile:where(:not(.layout-tv)) .x
//   anything else:
//     .x                     ->  :where(html:not(.layout-tv)) .x
//   (a leading * or ::pseudo gets both forms, since it also matched <html>)
// Engines older than Chromium 88 drop a rule with :where(). That is the point
// on TV (Tizen 5.5 / webOS 5 are Chromium 68/69) and harmless elsewhere: such
// an engine gets Jellyfin's own layout with Glasswork's paint, like TV.

const LAYOUT = new RegExp("^(?:-(?:webkit|moz|ms)-)?(?:" + [
  "padding", "margin", "width", "height", "min-width", "min-height", "max-width", "max-height",
  "inline-size", "block-size", "min-inline-size", "min-block-size", "max-inline-size", "max-block-size",
  "position", "top", "right", "bottom", "left", "inset", "z-index", "float", "clear",
  "display", "visibility", "content", "box-sizing", "aspect-ratio", "contain", "zoom",
  "flex", "box-flex", "box-orient", "box-pack", "box-align", "box-direction", "box-ordinal-group",
  "grid", "gap", "row-gap", "column-gap", "columns", "column-count", "column-width", "order",
  "align-content", "align-items", "align-self", "justify-content", "justify-items", "justify-self",
  "place-content", "place-items", "place-self",
  "transform", "transform-origin", "transform-style", "translate", "scale", "rotate", "perspective",
  "font", "font-size", "line-height", "text-align", "vertical-align", "white-space", "word-break",
  "overflow-wrap", "word-wrap", "text-overflow", "line-clamp", "text-indent", "hyphens",
  "overflow", "scroll", "overscroll-behavior", "overflow-scrolling", "scrollbar-width", "scrollbar-gutter",
  "object-fit", "object-position", "table-layout", "writing-mode", "direction", "resize", "clip",
  "pointer-events", "touch-action",
  "transition", "animation",
  "border-width", "border-style", "border-top-width", "border-right-width", "border-bottom-width", "border-left-width",
  "border-top-style", "border-right-style", "border-bottom-style", "border-left-style",
].map((p) => p.replace(/-/g, "\\-")).join("|") + ")(?:-[a-z-]+)?$");

// Look, not layout, although they share a prefix above: TV keeps the theme's type and shapes.
const PAINT = /^(?:-(?:webkit|moz|ms)-)?(?:font-(?:family|weight|style|feature-settings|variant|smoothing)|clip-path|osx-font-smoothing)$/;
const isLayout = (prop) => !prop.startsWith("--") && !PAINT.test(prop) && LAYOUT.test(prop);

const isTv = (sel) => /\.layout-tv/.test(sel.replace(/:not\([^()]*\)/g, ""));

// Split at top-level occurrences of `ch` (outside (), [], strings)
function splitTop(s, ch) {
  const out = []; let depth = 0, q = null, start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") q = c;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === ch && depth === 0) { out.push(s.slice(start, i)); start = i + 1; }
  }
  out.push(s.slice(start));
  return out;
}

function fence(sel) {
  sel = sel.trim();
  // end of the first compound selector
  let depth = 0, end = sel.length;
  for (let i = 0; i < sel.length; i++) {
    const c = sel[i];
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (depth === 0 && /[\s>+~]/.test(c)) { end = i; break; }
  }
  const first = sel.slice(0, end), rest = sel.slice(end);
  const W = ":where(:not(.layout-tv))", H = ":where(html:not(.layout-tv))";
  if (/^(html|:root)(?![\w-])/.test(first) || /^\.layout-/.test(first) || /^\[data-theme/.test(first)) {
    const pe = first.indexOf("::");
    if (pe >= 0) return [first.slice(0, pe) + W + first.slice(pe) + rest];
    return [first + W + rest];
  }
  if (/^(\*|::)/.test(first)) return [H + sel.replace(/^\*/, ""), H + " " + sel];
  return [H + " " + sel];
}

// Parse a block's contents into items; rewrite style rules; recurse into
// conditional group rules. Comments are kept in place (outside selectors).
export function tvFence(css) {
  let out = "", i = 0;
  const n = css.length;
  while (i < n) {
    // copy whitespace and comments
    const m = /^(\s+|\/\*[\s\S]*?\*\/)/.exec(css.slice(i, i + 100000));
    if (m) { out += m[0]; i += m[0].length; continue; }
    // read prelude up to { or ; (top level, skipping strings, comments, parens)
    let j = i, depth = 0, q = null;
    for (; j < n; j++) {
      const c = css[j];
      if (q) { if (c === "\\") j++; else if (c === q) q = null; continue; }
      if (c === "/" && css[j + 1] === "*") { j = css.indexOf("*/", j + 2) + 1; continue; }
      if (c === '"' || c === "'") q = c;
      else if (c === "(") depth++;
      else if (c === ")") depth--;
      else if (depth === 0 && (c === "{" || c === ";")) break;
    }
    const prelude = css.slice(i, j);
    if (css[j] === ";") { out += prelude + ";"; i = j + 1; continue; }        // @import etc.
    // find the matching }
    let k = j + 1; depth = 1; q = null;
    for (; k < n; k++) {
      const c = css[k];
      if (q) { if (c === "\\") k++; else if (c === q) q = null; continue; }
      if (c === "/" && css[k + 1] === "*") { k = css.indexOf("*/", k + 2) + 1; continue; }
      if (c === '"' || c === "'") q = c;
      else if (c === "{") depth++;
      else if (c === "}" && --depth === 0) break;
    }
    const body = css.slice(j + 1, k);
    i = k + 1;
    const p = prelude.trim();
    if (p.startsWith("@")) {
      if (/^@(media|supports|container|layer|document)/.test(p)) out += prelude + "{" + tvFence(body) + "}";
      else out += prelude + "{" + body + "}";                                  // @keyframes, @font-face ...
      continue;
    }
    out += rewriteRule(prelude, body);
  }
  return out;
}

// A border shorthand is width (layout: it sizes the box), style (layout) and
// colour (paint). On TV Jellyfin keeps its own border widths and styles;
// Glasswork only recolours them.
//   border: 1px solid C  ->  layout: border-width: 1px; border-style: solid
//                            paint:  border-color: C
//   border: 0            ->  layout: border-width: 0; border-style: none
function splitBorder(side, value) {
  let v = value.trim(), imp = "";
  if (/!important$/i.test(v)) { imp = " !important"; v = v.replace(/\s*!important$/i, ""); }
  const toks = splitTop(v.replace(/\s+/g, " "), " ").filter(Boolean);
  const STYLE = /^(none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset)$/i;
  const WIDTH = /^(0|[\d.]+[a-z%]*|thin|medium|thick|calc\(.*)$/i;
  let w = "", st = "", c = [];
  for (const t of toks) { if (!st && STYLE.test(t)) st = t; else if (!w && WIDTH.test(t)) w = t; else c.push(t); }
  const pre = "border" + side;
  return [
    [pre + "-width: " + (w || "medium") + imp, pre + "-style: " + (st || "none") + imp],
    c.length ? [pre + "-color: " + c.join(" ") + imp] : [],
  ];
}

function rewriteRule(prelude, body) {
  const sels = splitTop(prelude.replace(/\/\*[\s\S]*?\*\//g, ""), ",").map((s) => s.trim()).filter(Boolean);
  const others = sels.filter((s) => !isTv(s));
  if (!others.length) return prelude + "{" + body + "}";
  const decls = splitTop(body.replace(/\/\*[\s\S]*?\*\//g, ""), ";").map((d) => d.trim()).filter(Boolean);
  const layout = [], paint = [];
  for (const d of decls) {
    const prop = d.slice(0, d.indexOf(":")).trim().toLowerCase();
    const b = /^border(-top|-right|-bottom|-left)?$/.exec(prop);
    if (b) { const [l, pt] = splitBorder(b[1] || "", d.slice(d.indexOf(":") + 1)); layout.push(...l); paint.push(...pt); continue; }
    (isLayout(prop) ? layout : paint).push(d);
  }
  if (!layout.length) return prelude + "{" + body + "}";
  const tv = sels.filter(isTv);
  const ws = /^\s*/.exec(prelude)[0];
  let r = "";
  if (paint.length) r += prelude + "{ " + paint.join("; ") + "; }";
  else r += ws;
  if (tv.length) r += "\n" + tv.join(",\n") + " { " + layout.join("; ") + "; }";
  r += "\n" + others.flatMap(fence).join(",\n") + " { " + layout.join("; ") + "; }";
  return r;
}
