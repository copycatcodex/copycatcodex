import fs from "node:fs/promises";
import { MONO, TZ } from "./config.mjs";

// * Util
// · XML-escape a string for svg text
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const n2 = (v) => Number(v.toFixed(2)); // round to 2 decimals
export const exists = (f) => fs.access(f).then(() => true, () => false); // file check without throwing
// · Replace a region of the template and throw when the anchor is missing
export function mustReplace(svg, re, rep, name) {
  if (!re.test(svg)) throw new Error(`Anchor "${name}" tidak ditemukan di design/base.svg`);
  return svg.replace(re, typeof rep === "function" ? rep : () => rep);
}
// · Dates: today in TZ, short date format, and a start - end range
export const todayStr = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });
export const fmt = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
export const range = (a, b) => (a === b ? fmt(a) : `${fmt(a)} - ${fmt(b)}`);

// · SMIL repeat animation helper with total duration T
export const smil = (T) => {
  const kt = (v) => (v / T).toFixed(5);
  return (attr, list, key, mode = "discrete") =>
    `<animate attributeName="${attr}" dur="${n2(T)}s" repeatCount="indefinite" calcMode="${mode}" keyTimes="${list.map((e) => kt(e.t)).join(";")}" values="${list.map((e) => e[key]).join(";")}"/>`;
};
// · Visible only in the [from, to) range
export function windowVis(a, T, from, to) {
  const list = from <= 0 ? [{ t: 0, v: "visible" }] : [{ t: 0, v: "hidden" }, { t: from, v: "visible" }];
  if (to < T) list.push({ t: to, v: "hidden" });
  return a("visibility", list, "v");
}
// · type -> hold -> delete -> next phrase
export function typeCycler(id, { x, y, size, cw, phrases, char = 0.07, hold = 2.2, del = 0.03, gap = 0.4 }) {
  let t = 0.6;
  const items = phrases.map((p) => {
    const n = p.text.length, steps = [];
    for (let c = 1; c <= n; c++) { t += char; steps.push({ t, w: n2(c * cw + 2) }); }
    t += hold;
    for (let c = n - 1; c >= 0; c--) { t += del; steps.push({ t, w: c ? n2(c * cw + 2) : 0 }); }
    t += gap;
    return { ...p, n, steps };
  });
  const T = t, a = smil(T), cur = [{ t: 0, x }];
  let out = "";
  items.forEach((it, i) => {
    it.steps.forEach((s) => cur.push({ t: s.t, x: n2(x + Math.max(0, s.w - 2)) }));
    out += `<clipPath id="${id}-${i}"><rect x="${x - 1}" y="${n2(y - size)}" height="${size + 4}" width="0">${a("width", [{ t: 0, w: 0 }, ...it.steps], "w")}</rect></clipPath>
<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" font-weight="700" fill="${it.color}" xml:space="preserve" textLength="${n2(it.n * cw)}" lengthAdjust="spacingAndGlyphs" clip-path="url(#${id}-${i})">${esc(it.text)}</text>`;
  });
  return out + `<rect class="pk-cursor" x="${x}" y="${n2(y - size + 2)}" width="1.8" height="${size}" fill="#fafafa">${a("x", cur, "x")}</rect>`;
}

// * Embed image
// · Clipped image, or a dashed placeholder when the asset is missing
export function embedImage(id, { x, y, w, h }, dataUri, fit, label) {
  if (!dataUri)
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="#3f3f46" stroke-dasharray="6 6"/>
<text x="${n2(x + w / 2)}" y="${n2(y + h / 2)}" text-anchor="middle" font-family="${MONO}" font-size="11" fill="#71717a">${label}</text>`;
  return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath></defs>
<image href="${dataUri}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit}" clip-path="url(#${id})"/>`;
}
// · File to base64 data URI (null when the file does not exist)
export async function dataUri(file, mime) {
  if (!(await exists(file))) return null;
  return `data:${mime};base64,${(await fs.readFile(file)).toString("base64")}`;
}
// · Inline an SVG file so its CSS/SMIL animations run: an SVG inside <image> renders static in browsers
export async function inlineSvg(id, { x, y, w, h }, file, label, viewBox) {
  if (!(await exists(file)))
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="#3f3f46" stroke-dasharray="6 6"/>
<text x="${n2(x + w / 2)}" y="${n2(y + h / 2)}" text-anchor="middle" font-family="${MONO}" font-size="11" fill="#71717a">${label}</text>`;
  const raw = await fs.readFile(file, "utf8");
  const head = raw.match(/<svg[^>]*>/)?.[0];
  if (!head || !raw.trimEnd().endsWith("</svg>")) throw new Error(`${file} bukan SVG valid`);
  const inner = raw.slice(raw.indexOf(head) + head.length, raw.lastIndexOf("</svg>"));
  const vb = viewBox ?? head.match(/viewBox="([^"]*)"/)?.[1];
  return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath></defs>
<g clip-path="url(#${id})"><svg x="${x}" y="${y}" width="${w}" height="${h}"${vb ? ` viewBox="${vb}" preserveAspectRatio="xMidYMid meet"` : ""}>${inner}</svg></g>`;
}

