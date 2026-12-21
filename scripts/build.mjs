// * Build profile SVG — builds dist/profile.svg from design/base.svg + GitHub data.
import fs from "node:fs/promises";
import path from "node:path";
import { USER, TOKEN, TZ, FILES, BOX } from "./lib/config.mjs";
import { esc, todayStr, mustReplace, embedImage, dataUri, inlineSvg } from "./lib/util.mjs";
import { fetchStats, fetchCalendar, computeStreaks, calcRank } from "./lib/github.mjs";
import { EXTRA_CSS, marquee, typing, statsCard, streakCard, caption, animateIcons, gitCard, aptCard, VibeCodeCat, headerStatus, typingStatus, firstProgram } from "./lib/cards.mjs";

if (!USER || !TOKEN) throw new Error("GH_USER dan GH_TOKEN wajib diisi"); // required env vars

// * Main
// · Fetch the data, swap every anchor in the base svg, write the result
const today = todayStr();
const stats = await fetchStats();
const days = await fetchCalendar(stats.createdAt);
const streak = computeStreaks(days, today);
const total = days.reduce((s, d) => s + d.count, 0);
const joinDate = new Date(stats.createdAt).toLocaleDateString("en-CA", { timeZone: TZ });
const rank = calcRank(stats);

let svg = await fs.readFile(FILES.base, "utf8");
svg = mustReplace(svg, /<\/style>/, EXTRA_CSS + "</style>", "style");
svg = mustReplace(svg, /<g>\s*<path d="M53\.157 158\.028[\s\S]*?<\/g>/, marquee(), "header pixel");
svg = mustReplace(svg, /(typing\.\.\.<\/tspan><\/text>)[\s\S]*?(<line x1="43\.76")/, (_, a, b) => a + typing() + b, "kode");
svg = mustReplace(svg, /<path d="M658\.579 278\.989[^"]*" class="cls-47"\/>/,
  embedImage("pk-cat", BOX.cat, await dataUri(FILES.cat, "image/gif"), "xMidYMid slice", "assets/cat.gif"), "kotak cat");
svg = mustReplace(svg, /<rect x="62\.917" y="657\.003"[^>]*\/>/, statsCard(BOX.stats, stats, rank), "kotak stats");
svg = mustReplace(svg, /<rect x="444\.368" y="579\.632"[^>]*\/>/, streakCard(BOX.streak, total, joinDate, streak, today), "kotak streak");
// · snk viewBox has empty margin around the grid: crop to the drawn content so the snake renders larger
svg = mustReplace(svg, /<rect x="68\.63" y="1021\.369"[^>]*\/>/,
  await inlineSvg("pk-snake", BOX.snake, FILES.snake, "snake belum digenerate", "0 -17 864 130"), "kotak snake");
svg = svg.replace(/>That’s weak—the streak is short\.</, () => `>${esc(caption(streak.current.len))}<`);
svg = animateIcons(svg);
svg = mustReplace(svg, /<text transform="matrix\(1 0 0 1 57\.073 931\.576\)"[\s\S]*?<\/text>/, gitCard(), "git commit");
svg = mustReplace(svg, /<text transform="matrix\(1 0 0 1 444\.368 828\.09\)"[\s\S]*?<\/text>/, aptCard(), "label apt");
svg = VibeCodeCat(svg);
svg = mustReplace(svg, /<text transform="matrix\(1 0 0 1 67\.359 67\.554\)"[\s\S]*?<\/text>/, headerStatus(), "header label");
svg = mustReplace(svg, /<text transform="matrix\(1 0 0 1 597\.907 271\.957\)"[\s\S]*?<\/text>/, typingStatus(), "typing status");
svg = mustReplace(svg, /<text transform="matrix\(0\.936 0 0 0\.936 56\.668 553\.909\)"[\s\S]*?<\/text>/, firstProgram(), "first program");

await fs.mkdir(path.dirname(FILES.out), { recursive: true });
await fs.writeFile(FILES.out, svg);
console.log(`OK: total=${total} streak=${streak.current.len} longest=${streak.longest.len} rank=${rank.level}`);