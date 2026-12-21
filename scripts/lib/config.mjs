import path from "node:path";

// · GitHub login and token from the environment
export const USER = process.env.GH_USER;
export const TOKEN = process.env.GH_TOKEN;
export const TZ = process.env.TZ || "Asia/Jakarta";
// · Resolve paths from the project root
const P = (...p) => path.join(process.cwd(), ...p);
// · Inputs and the generated output
export const FILES = {
  base: P("design/base.svg"),
  cat: P("assets/cat.gif"),
  snake: P("dist/snake.svg"),
  out: P("dist/profile.svg"),
};
// * Config
export const MARQUEE_TEXT = "COPYCATCODEX"; // available letters: C O P Y A T D E X
export const MONO = "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
export const SANS = "Segoe UI, Ubuntu, Helvetica, Arial, sans-serif";

// · Palette colors
export const COL = { k: "#dc2b39", f: "#b83871", p: "#fa9621", c: "#a1a192", s: "#35a246", n: "#0078bd", w: "#ffffff" };
// · k=red(keyword) f=pink(function) p=orange(param) c=gray(comment) s=green(string) n=blue(number) w=white
const CODE_KAMU = [
  [["def ", "k"], ["gaslight_the_prod", "f"], ["(", "w"], ["user_raging", "p"], ["):", "w"]],
  [['    # You: "I mixed three languages and a typo, now where are the brackets?"', "c"]],
  [['    # Senior: "Bro... what even is this file?"', "c"]],
  [['    # You: "IDK, it was vibe-coded at 3 AM and somehow passed my vibes."', "c"]],
  [["    ", "w"], ["if ", "k"], ["ain_t_working", "p"], [" == ", "w"], ["False", "k"], [":", "w"]],
  [["        ", "w"], ["# TODO", "k"], [": actually fix this after the sprint (written in 2022, aging like milk)", "c"]],
  [["        skip_ci_lol = ", "w"], ["True", "k"]],
  [["        yeet_slack_alerts = ", "w"], ["True", "k"]],
  [["        ", "w"], ["return ", "k"], ['"Skill issue on the compiler\'s part, fr fr."', "s"]],
  [["    # If prod still catches fire, blame the router", "c"]],
  [["    ", "w"], ["return ", "k"], ['"trust me bro, it compiles in my head"', "s"]],
];

const CODE_CLAUDE = [
  [["def ", "k"], ["gaslight_the_prod", "f"], ["(", "w"], ["user_rage", "p"], ["):", "w"]],
  [['    # "it worked 5 minutes ago" - me, every day', "c"]],
  [["    ", "w"], ["if ", "k"], ["user_rage", "p"], [" > ", "w"], ["9000", "n"], [":", "w"]],
  [["        ", "w"], ["return ", "k"], ['"have you tried turning it off and on?"', "s"]],
  [],
  [["    ", "w"], ["try", "k"], [":", "w"]],
  [["        vibes = ", "w"], ["ask_ai", "f"], ["(", "w"], ['"fix bug pls, no mistakes"', "s"], [")", "w"]],
  [["        ", "w"], ["deploy", "f"], ["(vibes, test=", "w"], ["False", "k"], [", friday=", "w"], ["True", "k"], [")", "w"]],
  [["    ", "w"], ["except ", "k"], ["Exception", "f"], [":", "w"]],
  [["        ", "w"], ["pass", "k"], ["  # TODO: understand this (never)", "c"]],
  [],
  [["    ", "w"], ["return ", "k"], ['"skill issue"', "s"], ["  # not mine, obviously", "c"]],
];

// · Typing order. Want your own? -> [CODE_KAMU]
export const CODE_SETS = [CODE_KAMU, CODE_CLAUDE];

// · Boxes from the original design (coordinates from x.svg)
export const BOX = {
  cat:    { x: 648.683, y: 278.989,  w: 166.422, h: 218.969 },
  stats:  { x: 62.917,  y: 657.003,  w: 310.114, h: 137.041 },
  streak: { x: 444.368, y: 579.632,  w: 360.546, h: 145.891 },
  snake:  { x: 68.63,   y: 1021.369, w: 742.32,  h: 112 },
};
