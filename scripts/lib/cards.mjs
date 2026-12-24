import { MARQUEE_TEXT, MONO, SANS, COL, CODE_SETS, TZ } from "./config.mjs";
import { esc, n2, mustReplace, fmt, range, smil, windowVis, typeCycler } from "./util.mjs";

// * Marquee
// · Six-row figlet letters for the marquee text
const ANSI = {
  C: [" ██████╗", "██╔════╝", "██║     ", "██║     ", "╚██████╗", " ╚═════╝"],
  O: [" ██████╗ ", "██╔═══██╗", "██║   ██║", "██║   ██║", "╚██████╔╝", " ╚═════╝ "],
  P: ["██████╗ ", "██╔══██╗", "██████╔╝", "██╔═══╝ ", "██║     ", "╚═╝     "],
  Y: ["██╗   ██╗", "╚██╗ ██╔╝", " ╚████╔╝ ", "  ╚██╔╝  ", "   ██║   ", "   ╚═╝   "],
  A: [" █████╗ ", "██╔══██╗", "███████║", "██╔══██║", "██║  ██║", "╚═╝  ╚═╝"],
  T: ["████████╗", "╚══██╔══╝", "   ██║   ", "   ██║   ", "   ██║   ", "   ╚═╝   "],
  D: ["██████╗ ", "██╔══██╗", "██║  ██║", "██║  ██║", "██████╔╝", "╚═════╝ "],
  E: ["███████╗", "██╔════╝", "█████╗  ", "██╔══╝  ", "███████╗", "╚══════╝"],
  X: ["██╗  ██╗", "╚██╗██╔╝", " ╚███╔╝ ", " ██╔██╗ ", "██╔╝ ██╗", "╚═╝  ╚═╝"],
};
// · Scrolling banner in the header; the second copy makes the loop seamless
export function marquee() {
  const FS = 12, CW = 7.2, LH = 15, Y0 = 118, X0 = 60, GAP = 110;
  const rows = [0, 1, 2, 3, 4, 5].map((i) => [...MARQUEE_TEXT].map((ch) => {
    if (!ANSI[ch]) throw new Error(`Huruf "${ch}" belum ada di tabel ANSI`);
    return ANSI[ch][i];
  }).join(""));
  const width = rows[0].length * CW, span = n2(width + GAP);
  const copy = (x, fill) => `<text fill="${fill}" font-family="${MONO}" font-size="${FS}" xml:space="preserve">${
    rows.map((r, i) => `<tspan x="${x}" y="${n2(Y0 + i * LH)}" textLength="${n2(width)}" lengthAdjust="spacingAndGlyphs">${esc(r)}</tspan>`).join("")}</text>`;
  return `<defs><clipPath id="pk-marquee"><rect x="51.573" y="78" width="782.377" height="145"/></clipPath></defs>
<g clip-path="url(#pk-marquee)"><g>
  <animateTransform attributeName="transform" type="translate" from="0 0" to="-${span} 0" dur="14s" repeatCount="indefinite"/>
  ${copy(X0, "#FAFAFA")}${copy(n2(X0 + span), "#A1A1AA")}
</g></g>`;
}
// * Apt install
// · Fake apt install: progress bar stalls at 99% and the waiting text keeps changing
export function aptCard() {
  const X = 444.368, Y1 = 820, Y2 = 835, BW = 112, BH = 5, PX = X + BW + 8, SX = PX + 26;
  const steps = [[0, 0], [0.6, 14], [1.2, 31], [1.8, 52], [2.4, 70], [3, 84], [3.5, 93], [3.9, 97], [4.3, 98], [4.8, 99]];
  const D = 4.9, k = (v) => (v / D).toFixed(4);
  const once = (attr, kts, vals, mode) =>
    `<animate attributeName="${attr}" dur="${D}s" fill="freeze" calcMode="${mode}" keyTimes="${kts}" values="${vals}"/>`;
  const txt = (x, s, extra = "") => `<text x="${n2(x)}" y="${Y2}" font-family="${MONO}" font-size="9" ${extra}>${s}</text>`;

  const label = `<text x="${X}" y="${Y1}" class="cls-22" xml:space="preserve"><tspan fill="#35a246">$ </tspan>apt get install skill</text>`;
  const bar = `<rect x="${X}" y="${Y2 - BH}" width="${BW}" height="${BH}" rx="1.5" fill="#27272a"/>
<rect x="${X}" y="${Y2 - BH}" width="0" height="${BH}" rx="1.5" fill="#35a246">${
    once("width", [...steps.map(([t]) => k(t)), 1].join(";"), [...steps.map(([, p]) => n2((p / 100) * BW)), n2(0.99 * BW)].join(";"), "linear")}</rect>`;
  const pct = steps.map(([t, p], i) => {
    const next = steps[i + 1];
    const kts = i === 0 ? [0] : [0, k(t)], vals = i === 0 ? ["visible"] : ["hidden", "visible"];
    if (next) { kts.push(k(next[0])); vals.push("hidden"); }
    return `<g visibility="${i === 0 ? "visible" : "hidden"}">${once("visibility", kts.join(";"), vals.join(";"), "discrete")}${
      txt(PX, `${p}%`, `fill="#fafafa" ${next ? "" : 'class="pk-stuck"'}`)}</g>`;
  }).join("");

  const installing = `<g>${once("visibility", `0;${k(4.8)}`, "visible;hidden", "discrete")}${txt(SX, "installing...", 'fill="#a1a1aa"')}</g>`;
  const waits = ["pls wait...", "almost there...", "any sec now...", "trust the process"];
  const EACH = 2, L = waits.length * EACH, kl = (v) => (v / L).toFixed(4);
  const waiting = waits.map((w, i) => {
    const kts = i === 0 ? [0, kl(EACH)] : [0, kl(i * EACH), ...(i < waits.length - 1 ? [kl((i + 1) * EACH)] : [])];
    const vals = i === 0 ? ["visible", "hidden"] : ["hidden", "visible", ...(i < waits.length - 1 ? ["hidden"] : [])];
    return `<g visibility="hidden"><animate attributeName="visibility" begin="4.8s" dur="${L}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${kts.join(";")}" values="${vals.join(";")}"/>${
      txt(SX, esc(w), 'fill="#a1a1aa"')}</g>`;
  }).join("");

  return label + bar + pct + installing + waiting;
}
// * Username and easter egg
// · Status line that depends on the hour in TZ
function easterEgg() {
  const h = Number(new Date().toLocaleString("en-US", { hour: "numeric", hourCycle: "h23", timeZone: TZ }));
  if (h < 5) return { text: "it's late. go to sleep.", color: "#0078bd" };
  if (h < 11) return { text: "coffee: loading...", color: "#a1a1aa" };
  if (h < 15) return { text: "lunch > code", color: "#a1a1aa" };
  if (h < 19) return { text: "standup survived", color: "#a1a1aa" };
  return { text: "night owl mode: on", color: "#b83871" };
}
// · Static username label plus the typing phrases next to it
export function headerStatus() {
  const X = 67.359, Y = 67.554, CW = 9.4, label = "swandiary // username:";
  const lab = `<text x="${X}" y="${Y}" class="cls-22" xml:space="preserve" textLength="${n2(label.length * CW)}" lengthAdjust="spacingAndGlyphs">${esc(label)}</text>`;
  return lab + typeCycler("pk-hdr", {
    x: n2(X + label.length * CW + 8), y: Y, size: 13, cw: CW,
    phrases: [
      { text: "copycatcodex", color: "#fa9621" },
      { text: "status: debugging", color: "#a1a1aa" },
      { text: "mood: 404 not found", color: "#dc2b39" },
      easterEgg(),
    ],
  });
}
// * First program
// · "first program" hook: a red strike-through word and a small correction label
export function firstProgram() {
  const X = 56.668, Y1 = 553.909, Y2 = n2(553.909 + 18 * 0.936), FS = 14.04, CW = 8.42;
  const L1 = 'I vibes my "first" program', L2 = "today — still no idea how it works. :) ";

  // · Texts that alternate (add/remove freely)
  const nums = ["47th", "100th", "50th", "32nd"];

  const per = 9; // 1 cycle per number
  const T = per * nums.length; // total duration
  const a = smil(T);

  const sx = n2(X + 12 * CW), ex = n2(X + 17 * CW), sy = n2(Y1 - 4.6), mx = n2((sx + ex) / 2), my = n2(Y1 - 14);
  const line = (txt, y) => `<text x="${X}" y="${y}" class="cls-20" style="font-size:${FS}px" xml:space="preserve" textLength="${n2([...txt].length * CW)}" lengthAdjust="spacingAndGlyphs">${esc(txt)}</text>`;

  // · Strike line animation, repeated each cycle
  const strikeFrames = [];
  nums.forEach((_, i) => {
    const o = i * per;
    strikeFrames.push(
      { t: o, v: sx },
      { t: o + 1.5, v: sx },
      { t: o + 2, v: ex },
      { t: o + 7.5, v: ex },
      { t: o + 7.51, v: sx }
    );
  });
  strikeFrames.push({ t: T, v: sx });

  const strike = `<line x1="${sx}" y1="${sy}" x2="${sx}" y2="${sy}" stroke="#dc2b39" stroke-width="1.8" stroke-linecap="round">${
    a("x2", strikeFrames, "v", "linear")}</line>`;

  // · Each number animates on its turn
  const fixes = nums.map((num, i) => {
    const o = i * per;
    return `<g visibility="hidden">${windowVis(a, T, o + 2.2, o + 7.5)}<text x="${mx}" y="${my}" text-anchor="middle" font-family="${MONO}" font-size="11" font-weight="800" fill="#dc2b39" transform="rotate(-8 ${mx} ${my})">${num}</text></g>`;
  }).join("");

  return line(L1, Y1) + line(L2, Y2) + strike + fixes;
}
// * Rank slot
// · Rank ring sweep and the letter reel, drawn inside the stats card
function rankSlot(cx, cy, R, C, off, rk) {
  const L = ["S", "A+", "A", "A-", "B+", "B", "B-", "C+", "C"], T = 12;
  const seq = [...L, ...L.slice(0, L.indexOf(rk.level) + 1)];
  let t = 0;
  const ev = seq.map((lv, i) => { const e = { t, lv }; t += 0.05 + i * 0.012; return e; });
  const spinEnd = ev[ev.length - 1].t, a = smil(T);
  const ring = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#fafafa" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off}" transform="rotate(-90 ${cx} ${cy})">${
    a("stroke-dashoffset", [{ t: 0, v: C }, { t: spinEnd, v: off }, { t: T, v: off }], "v", "linear")}</circle>`;
  const letters = ev.map((e, i) => `<g visibility="hidden">${windowVis(a, T, e.t, i < ev.length - 1 ? ev[i + 1].t : T)}<text x="${cx}" y="${n2(cy + 7)}" text-anchor="middle" font-family="${SANS}" font-size="20" font-weight="800" fill="#fafafa">${e.lv}</text></g>`).join("");
  return ring + letters;
}
// * Typing status
// · Short captions cycling near the cat
export function typingStatus() {
  const phrases = ["typing...", "compiling...", "panicking...", "googling...", "asking AI..."];
  const EACH = 2.5, T = phrases.length * EACH, a = smil(T);
  return phrases.map((p, i) => `<g visibility="hidden">${windowVis(a, T, i * EACH, (i + 1) * EACH)}<text transform="matrix(1 0 0 1 597.907 271.957)" class="cls-6">${esc(p)}</text></g>`).join("");
}
// * Typed code
// · Types each code block, clears it, moves the cursor and flashes an error toast
export function typing() {
  const X = 96, Y0 = 311, LH = 14.4, AVAIL = 500;           // code area width
  const CHAR = 0.035, LINE_PAUSE = 0.25, START = 0.8, HOLD = 4, CLEAR = 0.5;
  const len = (segs) => segs.reduce((s, [txt]) => s + txt.length, 0);
  const maxLen = Math.max(...CODE_SETS.flat().map(len));
  const CW = n2(Math.min(6.6, AVAIL / maxLen)), FS = n2(CW / 0.6); // font shrinks automatically for long lines

  // · Cursor path: one entry per typed character and per line jump
  const events = [{ t: 0, x: X, y: Y0 }];
  const blocks = [];
  let t = START;
  CODE_SETS.forEach((code, si) => {
    const s0 = si === 0 ? 0 : t;
    const lines = code.map((segs, i) => {
      const y = n2(Y0 + i * LH), n = len(segs), steps = [];
      events.push({ t, x: X, y });
      for (let c = 1; c <= n; c++) {
        t += CHAR;
        steps.push({ t, w: n2(c * CW + 2) });
        events.push({ t, x: n2(X + c * CW), y });
      }
      t += LINE_PAUSE;
      return { i, y, segs, n, steps };
    });
    const h0 = t;
    t += HOLD;
    const s1 = t;                                  // screen cleared
    events.push({ t: s1, x: X, y: Y0 });
        blocks.push({ si, s0, s1, h0, lines });
    t += CLEAR;
  });

  const T = t, kt = (v) => (v / T).toFixed(5);
  const anim = (attr, list, key) =>
    `<animate attributeName="${attr}" dur="${n2(T)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${list.map((e) => kt(e.t)).join(";")}" values="${list.map((e) => e[key]).join(";")}"/>`;

  let out = "";
  for (const { si, s0, s1, lines } of blocks) {
    const vis = s0 === 0
      ? anim("opacity", [{ t: 0, o: 1 }, { t: s1, o: 0 }], "o")
      : anim("opacity", [{ t: 0, o: 0 }, { t: s0, o: 1 }, { t: s1, o: 0 }], "o");
    out += `<g opacity="${s0 === 0 ? 1 : 0}">${vis}${lines.map(({ i, y }) =>
      `<text x="88" y="${y}" text-anchor="end" fill="${COL.c}" font-family="${MONO}" font-size="${FS}">${i + 1}.</text>`).join("")}</g>`;
    out += lines.filter((l) => l.n).map(({ i, y, segs, n, steps }) => `
<clipPath id="pk-l${si}-${i}"><rect x="${X - 1}" y="${n2(y - FS)}" height="${LH + 2}" width="0">${
      anim("width", [{ t: 0, w: 0 }, ...steps, { t: s1, w: 0 }], "w")}</rect></clipPath>
<text x="${X}" y="${y}" font-family="${MONO}" font-size="${FS}" xml:space="preserve" textLength="${n2(n * CW)}" lengthAdjust="spacingAndGlyphs" clip-path="url(#pk-l${si}-${i})">${
      segs.map(([s, c]) => `<tspan fill="${COL[c]}">${esc(s)}</tspan>`).join("")}</text>`).join("");
  }
    // · Error toast text shown while a block is held on screen
    const TOASTS = ["SyntaxError: vibes not found", "RuntimeError: skill not installed"];
  for (const { si, h0, s1 } of blocks) {
    const msg = TOASTS[si % TOASTS.length], at = h0 + 0.4, tx = 369.5, ty = 476;
    out += `<g visibility="hidden">${anim("visibility", [{ t: 0, v: "hidden" }, { t: at, v: "visible" }, { t: s1, v: "hidden" }], "v")}
<g><animateTransform attributeName="transform" type="translate" dur="${n2(T)}s" repeatCount="indefinite" keyTimes="0;${kt(at)};${kt(at + 0.06)};${kt(at + 0.12)};${kt(at + 0.18)};${kt(at + 0.24)};1" values="0 0;0 0;-4 0;4 0;-2 0;0 0;0 0"/>
<rect x="${tx}" y="${ty}" width="230" height="22" rx="5" fill="#1c1c1f" stroke="#dc2b39"/>
<circle cx="${tx + 12}" cy="${ty + 11}" r="6" fill="#dc2b39"/>
<text x="${tx + 12}" y="${ty + 14.5}" text-anchor="middle" font-family="${SANS}" font-size="10" font-weight="800" fill="#fff">!</text>
<text x="${tx + 24}" y="${ty + 14.5}" font-family="${MONO}" font-size="10" fill="#fafafa">${esc(msg)}</text></g></g>`;
  }
  out += `<rect class="pk-cursor" width="1.6" height="${n2(FS + 1)}" fill="#fafafa" x="${X}" y="${n2(Y0 - FS + 1)}">${
    anim("x", events, "x")}${anim("y", events.map((e) => ({ ...e, y: n2(e.y - FS + 1) })), "y")}</rect>`;
  return out;
}

// * Streak card
// · Three columns: total contributions, current streak, longest streak
export function streakCard({ x, y, w, h }, total, joinDate, s, today) {
  const cx = [x + w / 6, x + w / 2, x + (5 * w) / 6].map(n2);
  const R = 24, cy = n2(y + 48), C = n2(2 * Math.PI * R);
  const txt = (X, Y, size, fill, str, bold = false) =>
    `<text x="${X}" y="${n2(Y)}" text-anchor="middle" font-family="${SANS}" font-size="${size}" ${bold ? 'font-weight="700"' : ""} fill="${fill}">${esc(str)}</text>`;
  const cur = s.current.len ? range(s.current.start, s.current.end) : fmt(today);
  const lng = s.longest.len ? range(s.longest.start, s.longest.end) : "-";
  return `<g class="pk-pop">
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#0d1117" stroke="#27272a"/>
<line x1="${n2(x + w / 3)}" y1="${y + 22}" x2="${n2(x + w / 3)}" y2="${n2(y + h - 22)}" stroke="#3f3f46"/>
<line x1="${n2(x + (2 * w) / 3)}" y1="${y + 22}" x2="${n2(x + (2 * w) / 3)}" y2="${n2(y + h - 22)}" stroke="#3f3f46"/>
${txt(cx[0], y + 66, 24, "#fafafa", total, true)}${txt(cx[0], y + 92, 10, "#fafafa", "Total Contributions")}${txt(cx[0], y + 110, 7.5, "#a1a1aa", `${fmt(joinDate)} - Present`)}
<circle cx="${cx[1]}" cy="${cy}" r="${R}" fill="none" stroke="#fb8c00" stroke-width="4" stroke-dasharray="${C}" stroke-dashoffset="0" transform="rotate(-90 ${cx[1]} ${cy})">
  <animate attributeName="stroke-dashoffset" from="${C}" to="0" dur="1.2s" fill="freeze"/></circle>
<circle cx="${cx[1]}" cy="${cy - R}" r="8" fill="#0d1117"/>
<g transform="translate(${cx[1]} ${cy - R})"><g>
  <animateTransform attributeName="transform" type="scale" values="1 1;1.08 1.14;0.95 0.93;1 1" dur="1.1s" repeatCount="indefinite"/>
  <path d="M0 -7 C3.5 -3 5.5 0 4.5 3.5 C3.7 6.2 1.5 7.5 0 7.5 C-1.5 7.5 -3.7 6.2 -4.5 3.5 C-5.5 0 -2.5 -2 0 -7 Z" fill="#fb8c00"/>
  <path d="M0 0 C1.5 1.5 2 3 1.4 4.6 C1 5.6 0.5 6 0 6 C-0.5 6 -1.4 5.4 -1.6 4.4 C-1.8 3 -1 1.6 0 0 Z" fill="#0d1117"/>
</g></g>
${txt(cx[1], cy + 8, 22, "#fafafa", s.current.len, true)}${txt(cx[1], y + 96, 10, "#fb8c00", "Current Streak", true)}${txt(cx[1], y + 113, 7.5, "#a1a1aa", cur)}
${txt(cx[2], y + 66, 24, "#fafafa", s.longest.len, true)}${txt(cx[2], y + 92, 10, "#fafafa", "Longest Streak")}${txt(cx[2], y + 110, 7.5, "#a1a1aa", lng)}
</g>`;
}

// * Stats card
// · Stat rows on the left, rank ring on the right
export function statsCard({ x, y, w, h }, st, rk) {
  const rows = [
    ["Total Stars Earned:", st.stars], [`Total Commits (${st.year}):`, st.commits],
    ["Total PRs:", st.prs], ["Total Issues:", st.issues], ["Contributed to (last year):", st.contributedTo],
  ];
  const R = 32, cx = n2(x + w - 52), cy = n2(y + h / 2), C = n2(2 * Math.PI * R), off = n2((C * rk.pct) / 100);
  return `<g class="pk-pop">
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#0d1117" stroke="#27272a"/>
${rows.map(([label, val], i) => {
    const ry = n2(y + 28 + i * 21);
    return `<g class="pk-row" style="animation-delay:${(0.3 + i * 0.12).toFixed(2)}s">
  <circle cx="${n2(x + 16)}" cy="${n2(ry - 3.5)}" r="4" fill="none" stroke="#35a246" stroke-width="1.6"/>
  <text x="${n2(x + 28)}" y="${ry}" font-family="${SANS}" font-size="10" font-weight="700" fill="#e4e4e7">${esc(label)}</text>
  <text x="${n2(x + 190)}" y="${ry}" font-family="${SANS}" font-size="10" font-weight="700" fill="#fafafa">${val}</text></g>`;
  }).join("")}
<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#27272a" stroke-width="6"/>
${rankSlot(cx, cy, R, C, off, rk)}
</g>`;
}


// * Common animation
// · Extra css injected into the template style tag (fade, blink, bob, nod)
export const EXTRA_CSS = `
.pk-stuck{animation:pk-blink 1s steps(1) infinite}
@keyframes pk-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes pk-in{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
@keyframes pk-dot{0%,80%,100%{opacity:.25}40%{opacity:1}}
@keyframes pk-blink{0%,49%{opacity:1}50%,100%{opacity:0}}
#Layer_1{animation:pk-fade .8s ease-out both}
.pk-pop{animation:pk-fade .7s ease-out .3s both}
.pk-row{animation:pk-in .5s ease-out both}
.cls-3,.cls-4,.cls-5{animation:pk-dot 1.4s ease-in-out infinite}
.cls-4{animation-delay:.2s}.cls-5{animation-delay:.4s}
.pk-cursor{animation:pk-blink 1s steps(1) infinite}
@keyframes pk-bob{0%,50%,100%{transform:translateY(0)}25%{transform:translateY(-3px)}}
@keyframes pk-nod{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
.pk-tile{animation:pk-bob 2.4s ease-in-out infinite}
.pk-catnod{animation:pk-nod 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.cls-15{fill:#111113;stroke:#27272a}
.cls-20,.cls-23{fill:#fafafa}
`;

// · Streak roast line based on the current streak length
export function caption(len) {
  if (len === 0) return "Streak? What streak?";
  if (len < 7) return "That’s weak—the streak is short.";
  if (len < 30) return "Not bad. Don’t break it now.";
  return "30+ days. Please touch grass.";
}
// * Icon animation
// · Top-left corners of the eight icon tiles (two rows of four)
const TILES = [
  [443.707, 840.113], [505.421, 840.113], [567.705, 840.113], [629.989, 840.113],
  [443.707, 901.983], [505.421, 901.983], [567.705, 901.983], [629.989, 901.983],
];
// * Cat
// · Wraps the cat in a clippable group, slides it down and shows the caption text
export function VibeCodeCat(svg) {
  const T = 9, kt = (v) => (v / T).toFixed(4);

  // · normal position -> slide down slowly -> hold -> back to normal
  const slide = `<animateTransform attributeName="transform" type="translate" dur="${T}s" repeatCount="indefinite"
    calcMode="spline" keyTimes="0;${kt(1)};${kt(3.8)};${kt(6.8)};${kt(7.6)};1"
    values="0 0;0 0;0 45;0 45;0 0;0 0"
    keySplines="0 0 1 1;0.25 0.1 0.25 1;0 0 1 1;0.5 0 0.9 0.5;0 0 1 1"/>`;

  // · Cross-OS mono stack + fixed textLength so the label has the same width on every OS
  const text = `<g visibility="hidden"><animate attributeName="visibility" dur="${T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;${kt(4.1)};${kt(6.6)}" values="hidden;visible;hidden"/>
  <text x="758.7" y="845" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="700" fill="#dc2b39" textLength="116" lengthAdjust="spacingAndGlyphs">IM VIBE CODER !!</text></g>`;

  return mustReplace(svg,
    /<g(?: class="pk-catnod")?>(\s*<path d="M750\.068[\s\S]*?class="cls-46"\/>\s*)<\/g>/,
    (_, cat) => `<defs><clipPath id="pk-catcard"><rect x="695.188" y="814.83" width="127.084" height="139.139" rx="7.26"/></clipPath></defs>
<g clip-path="url(#pk-catcard)"><g>${slide}<g>${cat}</g></g></g>${text}`,
    "grup kucing");
}
// · Turns the icon group into reusable symbols placed on eight bobbing tiles
export function animateIcons(svg) {
  svg = mustReplace(svg, /(<path d="M451\.738 840\.113[\s\S]*?)(<path d="M702\.444 814\.83)/, (_, icons, rest) => {
    const tiles = TILES.map(([x, y], i) => `
<defs><clipPath id="pk-tile${i}"><rect x="${x - 2}" y="${y - 2}" width="56" height="56" rx="10"/></clipPath></defs>
<g class="pk-tile" style="animation-delay:${(i * 0.15).toFixed(2)}s" clip-path="url(#pk-tile${i})"><use href="#pk-icons"/></g>`).join("");
    return `<defs><g id="pk-icons">${icons}</g></defs>${tiles}${rest}`;
  }, "ikon skill");
  return svg;
}
// * Git push card
// · Types a forced git push, then shows the rejected output and a hint line
export function gitCard() {
  const X = 57, Y1 = 917, Y2 = 935, Y3 = 951;
  const FS = 13, CW = 7.8, OFS = 10.5, OCW = 6.3;
  const CHAR = 0.07, START = 0.8, AFTER = 0.7, GAP = 0.5, HOLD = 3.5, CLEAR = 0.6;

  // · edit the text here freely
  const cmd = [["$ ", "#35a246"], ["git push ", "#fafafa"], ["--force ", "#fa9621"], ['"pls work"', "#35a246"]];
  const out = [
    { text: "! [rejected]  main -> main (non-fast-forward)", fill: "#dc2b39", y: Y2, shake: true },
    { text: "hint: skill issue. try again tomorrow.", fill: "#a1a192", y: Y3 },
  ];

  const n = cmd.reduce((s, [t]) => s + t.length, 0);
  let t = START;
  const steps = [], cur = [{ t: 0, x: X }];
  for (let c = 1; c <= n; c++) {
    t += CHAR;
    steps.push({ t, w: n2(c * CW + 2) });
    cur.push({ t, x: n2(X + c * CW) });
  }
  t += AFTER;
  const outAt = out.map(() => { const at = t; t += GAP; return at; });
  t += HOLD;
  const end = t;
  t += CLEAR;
  const T = t, kt = (v) => (v / T).toFixed(5);
  const anim = (attr, list, key, mode = "discrete") =>
    `<animate attributeName="${attr}" dur="${n2(T)}s" repeatCount="indefinite" calcMode="${mode}" keyTimes="${list.map((e) => kt(e.t)).join(";")}" values="${list.map((e) => e[key]).join(";")}"/>`;

  const command = `
<clipPath id="pk-git"><rect x="${X - 1}" y="${Y1 - FS}" height="${FS + 4}" width="0">${
    anim("width", [{ t: 0, w: 0 }, ...steps, { t: end, w: 0 }], "w")}</rect></clipPath>
<text x="${X}" y="${Y1}" font-family="${MONO}" font-size="${FS}" font-weight="500" xml:space="preserve" textLength="${n2(n * CW)}" lengthAdjust="spacingAndGlyphs" clip-path="url(#pk-git)">${
    cmd.map(([s, c]) => `<tspan fill="${c}">${esc(s)}</tspan>`).join("")}</text>`;

  const lines = out.map((o, i) => {
    const at = outAt[i];
    const shake = o.shake
      ? `<animateTransform attributeName="transform" type="translate" dur="${n2(T)}s" repeatCount="indefinite"
          keyTimes="0;${kt(at)};${kt(at + 0.05)};${kt(at + 0.1)};${kt(at + 0.15)};${kt(at + 0.2)};${kt(at + 0.25)};1"
          values="0 0;0 0;-4 0;4 0;-3 0;3 0;0 0;0 0"/>`
      : "";
    return `<g visibility="hidden">${anim("visibility", [{ t: 0, v: "hidden" }, { t: at, v: "visible" }, { t: end, v: "hidden" }], "v")}
  <g>${shake}<text x="${X}" y="${o.y}" font-family="${MONO}" font-size="${OFS}" fill="${o.fill}" xml:space="preserve" textLength="${n2(o.text.length * OCW)}" lengthAdjust="spacingAndGlyphs">${esc(o.text)}</text></g></g>`;
  }).join("");

  // · cursor: visible while typing, hidden when output shows
  const cursor = `<g>${anim("visibility", [{ t: 0, v: "visible" }, { t: outAt[0], v: "hidden" }, { t: end, v: "visible" }], "v")}
  <rect class="pk-cursor" x="${X}" y="${Y1 - FS + 2}" width="1.8" height="${FS}" fill="#fafafa">${anim("x", [...cur, { t: end, x: X }], "x")}</rect></g>`;

  return command + lines + cursor;
}

