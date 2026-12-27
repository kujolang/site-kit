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
      text("Review changes.", 111, 600, 73);
      tag("See the evidence.", 110, 661, 64);
      text("Approval Panel", 111, 884, 40);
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
const shots = JSON.parse(readFileSync("shots.json"));
const panels = {};
for (const name in shots) panels[name] = await loadImage(name + ".png");
function pointer(x, y, click = false) {
  c.save();
  c.translate(x, y);
  c.scale(click ? 0.82 : 1, click ? 0.82 : 1);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(9, 67);
  c.lineTo(26, 49);
  c.lineTo(44, 80);
  c.lineTo(58, 71);
  c.lineTo(40, 42);
  c.lineTo(66, 37);
  c.closePath();
  c.strokeStyle = white;
  c.lineWidth = 8;
  c.stroke();
  c.fillStyle = ink;
  c.fill();
  c.restore();
}
function hook(t) {
  box(0, 0, W, H);
  text("AGENT REQUEST   /   DOCS", 105, 127, 40, white);
  text("02 PAGES", 1815, 127, 40, white, "right");
  box(110, 186, 1700 * ease((t + 0.12) / 0.6), 5, white);
  text("Rename pages?", 97, 451, 170, white);
  const p = ease((t - 0.35) / 0.6);
  box(109, 554, 587 * p, 148, white);
  if (p > 0.91) center("Approve", 402, 655, 77);
  box(744, 554, 587 * p, 148, white);
  box(749, 559, 577 * p, 138);
  if (p > 0.91) center("Reject", 1037, 655, 77, white);
  if (t > 1.28) {
    const w = 1700 * ease((t - 1.28) / 0.65);
    box(110, 790, w, 177, white);
    if (w > 1590) center("What could break?", 960, 914, 110);
  }
  pointer(1560 - 989 * ease(t / 1.48), 780 - 158 * ease(t / 1.48));
}
async function routes(t) {
  c.drawImage(await loadImage("frames/" + Math.round(t * 24) + ".png"), 0, 0);
  for (const [i, label] of ["LINK FROM", "CURRENT PATH", "PROPOSED"].entries())
    center(label, [280, 1021, 1576][i], 134, 39);
  for (const [i, [old, next]] of Object.entries(proof.renames).entries()) {
    center(old, 1021, 357 + i * 356, 59);
    if (t > 1.16) center(next, 1576, 357 + i * 356, 59, white);
  }
  for (const [i, [src]] of proof.links.entries())
    if (t > 1.95 + 0.46 * i) text(src, 389, 305 + 203 * i, 55, ink, "right");
  if (t > 3.85) tag("3 links still use the old paths.", 278, 872, 62);
}
function review(t) {
  const key =
    t < 0.97
      ? "pending"
      : t < 5
        ? "evidence"
        : t < 7.28
          ? "reason"
          : t < 9.52
            ? "waiting"
            : "rejected";
  const img = panels[key],
    data = shots[key];
  const label =
    t < 4.35
      ? "01   /   REVIEW EVIDENCE"
      : t < 8.2
        ? "02   /   GIVE A REASON"
        : t < 11.9
          ? "03   /   APP RESPONSE"
          : "04   /   CONTROLS LOCKED";
  heading("SITEKIT   /   APPROVAL PANEL", label);
  const pan = ease((t - 3.94) / 1.22);
  const scale = 2.46,
    x = (W - 656 * scale) / 2,
    y = 202 - 654 * pan;
  c.save();
  c.beginPath();
  c.rect(x, 191, 656 * scale, 816);
  c.clip();
  c.drawImage(img, x, y, 656 * scale, (img.height * scale) / 2);
  if (key === "reason") {
    const [fx, fy, fw, fh] = data.field;
    const p = clamp((t - 5) / 1.1);
    if (p < 1)
      box(
        x + (fx + 10 + 310 * p) * scale,
        y + (fy + 5) * scale,
        (fw - 19 - 310 * p) * scale,
        (fh - 10) * scale,
        white,
      );
  }
  if (t < 2.6) {
    const p = ease(t / 0.91);
    pointer(1520 - 270 * p, 850 - 185 * p, t > 0.84 && t < 1.05);
  } else if (t > 6.3 && t < 8.1) {
    const p = ease((t - 6.3) / 1.08);
    pointer(1525 - 150 * p, 450 + 187 * p, t > 7.15 && t < 7.39);
  }
  c.restore();
  if (t > 9.55) {
    const [sx, sy, sw, sh] = data.status;
    box(
      x + sx * scale,
      y + (sy + sh + 4) * scale,
      654 * ease((t - 9.55) / 0.67),
      6,
    );
  }
}
async function draw(t) {
  box(0, 0, W, H, white);
  if (t < 4.46) hook(t);
  else if (t < 8.5) title(t - 4.46, false);
  else if (t < 14.25) await routes(t - 8.5);
  else if (t < 29.125) review(t - 14.25);
  else title(t - 29.125, true);
}
if (process.argv.includes("preview")) {
  for (const t of [3, 6, 15, 17, 21, 25, 31, 13]) {
    await draw(t);
    writeFileSync("preview" + t + ".png", canvas.toBuffer("image/png"));
  }
} else
  for (let frame = 0; frame < 768; frame++) {
    await draw(frame / 24);
    if (!process.stdout.write(canvas.data()))
      await once(process.stdout, "drain");
  }
