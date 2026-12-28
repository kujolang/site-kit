import { createCanvas, loadImage } from "@napi-rs/canvas";
import { readFileSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { logo } from "./brand.mjs";

const W = 1920,
  H = 1080,
  canvas = createCanvas(W, H),
  c = canvas.getContext("2d");
const hero = await loadImage("hero.webp");
const proof = JSON.parse(readFileSync("proof.json", "utf8"));
const ink = "#090909",
  white = "#fff",
  gray = "#dedede";
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - (1 - clamp(x)) ** 4;
function box(x, y, w, h, col = ink) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function text(str, x, y, size, col = ink, align = "left") {
  c.font = size + 'px "Departure Mono"';
  c.fillStyle = col;
  c.textAlign = align;
  c.fillText(String(str), x, y);
}
function tag(str, x, y, size = 40) {
  c.font = size + 'px "Departure Mono"';
  box(x, y, c.measureText(str).width + 42, size + 32);
  text(str, x + 21, y + size + 8, size, white);
}
function title(t, end) {
  // Reveal the website's print in alternating bands.
  for (let i = 0; i < 54; i++) {
    const x = 1920 * (1 - ease((t - 0.12 * (i % 3) - 0.003 * i) / 0.7));
    c.save();
    c.beginPath();
    c.rect(x, 20 * i, 1920, 20);
    c.clip();
    c.drawImage(hero, 0, 0, W, H);
    c.restore();
  }
  const grad = c.createLinearGradient(920, 0, 1250, 0);
  grad.addColorStop(0, white);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  box(0, 0, 1250, H, grad);
  const y = 439 + 92 * (1 - ease(t / 0.57));
  if (end) logo(c, 112, y - 111, 118);
  else tag("KUJO  /  INTERFACE SYSTEM", 111, 180, 33);
  text("SiteKit", end ? 261 : 103, y, end ? 140 : 167);
  if (t > 0.26) {
    if (end) {
      tag("sitekit.kujolang.ai", 112, 551, 43);
      text("BUILT FOR KUJO", 113, 759, 37);
    } else {
      text("186 components", 111, 600, 73);
      tag("Build with HTML.", 110, 661, 64);
      text("121 design tokens", 111, 884, 40);
    }
  }
}
function heading(a, b) {
  text(a, 107, 114, 37);
  text(b, 1813, 114, 34, ink, "right");
  box(110, 151, 1700, 4);
}
const center = (str, x, y, size, color) =>
  text(str, x, y, size, color, "center");
const images = {};
for (const name of [
  "calendar",
  "next",
  "accordion",
  "expanded",
  "modal",
  "playground",
  "light",
  "dark",
  "mobile",
  "donut-chart",
  "kanban-board",
  "line-chart",
  "agent-card",
  "data-table",
  "command-palette",
])
  images[name] = await loadImage("stills/" + name + ".png");
function place(name, x, y, w) {
  const im = images[name];
  c.drawImage(im, x, y, w, (w * im.height) / im.width);
}
function slide(str, x, y, size, t, color = ink) {
  c.save();
  c.beginPath();
  c.rect(x - 6, y - size, 1820, size * 1.26);
  c.clip();
  text(str, x, y + size * 1.2 * (1 - ease(t / 0.52)), size, color);
  c.restore();
}
async function matrix(t) {
  c.drawImage(await loadImage("frames/" + Math.round(t * 24) + ".png"), 0, 0);
  heading("KUJO    /    SITEKIT", "COMPONENT LIBRARY");
  center("Give your agent", 960, 318, 99);
  if (t > 2.77) center("TABS", 960, 601, 110, white);
  center("just what it needs.", 960, 894, 99);
}
function library(t) {
  box(0, 0, W, H);
  text("KUJO   /   DESIGN SYSTEM", 90, 130, 40, white);
  slide("SiteKit", 80, 354, 156, t + 0.17, white);
  slide(proof.components, 71, 691, 300, t - 0.18, white);
  slide("components", 89, 808, 82, t - 0.42, white);
  text("121 design tokens", 91, 956, 47, white);
  const cards = [
    "agent-card",
    "line-chart",
    "donut-chart",
    "kanban-board",
    "data-table",
    "command-palette",
  ];
  for (let i = 0; i < cards.length; i++) {
    const x = 837 + 530 * (i % 2);
    const y = 68 + 322 * Math.floor(i / 2);
    place(
      cards[i],
      x,
      y + (1 - ease((t - i * 0.13) / 0.73)) * 1050 - 16 * t,
      501,
    );
  }
}
function demo(t) {
  const idx = t < 1.35 ? 0 : t < 2.91 ? 1 : 2;
  heading("SITEKIT   /   LIVE EXAMPLES", "0" + (idx + 1) + "   /   03");
  if (idx === 0) {
    text("Calendar", 107, 522, 116);
    tag(t < 0.74 ? "May 2027" : "June 2027", 110, 594, 58);
    place(t < 0.74 ? "calendar" : "next", 775, 255, 1030);
  } else if (idx === 1) {
    text("Accordion", 104, 352, 109);
    place(t < 2.07 ? "accordion" : "expanded", 119, 462, 1660);
  } else {
    text("Modal", 104, 348, 109);
    box(0, 402, W, 678, gray);
    const p = ease((t - 2.91) / 0.32);
    place("modal", 277, 517 + 450 * (1 - p), 1366);
  }
}
function index(t) {
  heading("01    /    AGENT INDEX", "sitekit.kujolang.ai/llms.txt");
  text("Find Tabs", 105, 377, 142);
  for (let [i, label] of [
    "Table",
    "Table of Contents",
    "Tabs",
    "Tag Input",
    "Team Grid",
  ].entries()) {
    const y = 499 + 111 * i;
    if (i === 2 && t > 0.63)
      box(110, y - 74, 1700 * ease((t - 0.63) / 0.46), 100);
    text(label, 143, y, 60, i === 2 && t > 0.78 ? white : ink);
    if (i === 2 && t > 1.06)
      text("/components/tabs/", 1768, y, 52, white, "right");
  }
}
function contract(t) {
  box(0, 0, W, H);
  text("02    /    COMPONENT CONTRACT", 108, 118, 40, white);
  text("/api/components/tabs.json", 1812, 118, 40, white, "right");
  box(110, 164, 1700, 3, white);
  text("examples[0].html", 106, 302, 57, gray);
  slide('<div class="sk-tabs">', 112, 459, 87, t + 0.15, white);
  slide('  <div role="tablist" ...>', 112, 585, 87, t - 0.03, white);
  slide("accessibility.keyboard", 110, 748, 57, t - 1.45, gray);
  slide(
    "Interactive descendants must be reachable",
    110,
    858,
    55,
    t - 1.6,
    white,
  );
  slide("by keyboard and expose visible focus.", 110, 940, 55, t - 1.75, white);
}
const fmt = (n) => n.toLocaleString("en-US");
function comparison(t) {
  heading("CONTEXT SIZE    /    TABS EXAMPLE", "o200k_base   /   INPUT TOKENS");
  text("Full component catalog", 110, 298, 57);
  text(fmt(proof.full), 1808, 298, 68, ink, "right");
  box(110, 344, 1700 * ease(t / 0.62), 59);
  text("Agent index + Tabs contract", 110, 536, 57);
  text(fmt(proof.combined), 1808, 536, 68, ink, "right");
  box(110, 582, 1700, 59, gray);
  box(110, 582, ((1700 * proof.combined) / proof.full) * ease(t / 0.8), 59);
  slide("99.1% fewer tokens", 97, 857, 137, t - 1.17);
  text("Public files only   /   SiteKit 1.3.1", 109, 976, 42);
}
function play(t) {
  if (t < 1.23) {
    place("playground", 0, -100 * ease(t / 1.4), 1920);
  } else if (t < 2.55) {
    const dark = t > 1.82;
    box(0, 0, W, H, dark ? ink : white);
    text("Playground", 109, 238, 107, dark ? white : ink);
    text(
      dark ? "kujo-dark" : "kujo-light",
      1805,
      230,
      52,
      dark ? white : ink,
      "right",
    );
    const im = images[dark ? "dark" : "light"];
    c.drawImage(im, 0, 0, 784, 232, 110, 398, 1700, 503);
  } else {
    box(0, 0, W, H);
    center("390 px preview", 960, 208, 82, white);
    const w = 1230;
    place("mobile", (W - w) / 2, 299, w);
    box(345, 845, w, 5, white);
    for (const x of [345, 1570]) box(x, 826, 5, 42, white);
  }
}
async function draw(t) {
  box(0, 0, W, H, white);
  if (t < 4) await matrix(t);
  else if (t < 7.87) library(t - 4);
  else if (t < 12.08) demo(t - 7.87);
  else if (t < 15.25) index(t - 12.08);
  else if (t < 19.375) contract(t - 15.25);
  else if (t < 25) comparison(t - 19.375);
  else if (t < 29.1) play(t - 25);
  else title(t - 29.1, true);
}
if (process.argv.includes("preview")) {
  for (const t of [6, 9, 10.5, 11.8, 14, 18, 23, 25.8, 27, 28, 31, 3]) {
    await draw(t);
    writeFileSync("preview" + t + ".png", canvas.toBuffer("image/png"));
  }
} else
  for (let frame = 0; frame < 768; frame++) {
    await draw(frame / 24);
    if (!process.stdout.write(canvas.data()))
      await once(process.stdout, "drain");
  }
