import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const demo = mkdtempSync(join(tmpdir(), "sitekit-preview-"));
const base = pathToFileURL(resolve("../../../dist")).href;
const sources = { "/home": "/start", "/docs": "/start", "/guide": "/setup" };
const renames = { "/start": "/intro", "/setup": "/install" };
const reason = "Update all three links first.";
const capture = process.argv.includes("--capture");
let browser;
try {
  const template = readFileSync(
    "../../../components/approval-panel/example.html",
    "utf8",
  )
    .replace("Review the documentation rename", "Review page renames")
    .replace("Rename two locally drafted pages.", "Rename /start and /setup.")
    .replace(
      "Onboarding documentation in the preview workspace.",
      "Documentation preview",
    )
    .replace(
      "Existing links need updates before any production change.",
      "Three links still use the old paths.",
    )
    .replace("Preview approval", "Approve")
    .replace("Preview rejection", "Reject")
    .replace("Decision preview", "Your decision");
  const html = join(demo, "index.html");
  writeFileSync(
    html,
    `<!doctype html><html lang="en" data-theme="kujo-light"><meta charset="utf-8"><title>SiteKit review demo</title><link rel="stylesheet" href="${base}/sitekit.css"><main>${template}</main><script src="${base}/modules/approval-panel.js"></script></html>`,
  );
  browser = await chromium.launch(
    process.env.SITEKIT_CHROME
      ? { executablePath: process.env.SITEKIT_CHROME }
      : {},
  );
  const page = await browser.newPage({
    viewport: { width: 656, height: 1300 },
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  await page.goto(pathToFileURL(html).href);
  const panel = page.locator(".sk-approval-panel"),
    buttons = panel.locator("button");
  const locked = () =>
    buttons.evaluateAll(
      (nodes) => nodes.filter((b) => b.matches(":disabled")).length,
    );
  assert.equal(await locked(), 2);
  const links = await page.evaluate(
    ({ sources, renames }) => {
      const root = document.querySelector(".sk-approval-panel");
      const links = Object.entries(sources).filter(([, dest]) =>
        Object.hasOwn(renames, dest),
      );
      root.querySelector("details p").textContent = links
        .map(([page, dest]) => page + " → " + dest)
        .join("   ·   ");
      window.calls = [];
      window.SiteKitModules["approval-panel"](root, {
        canDecide: true,
        decide: ({ decision, reason }) =>
          new Promise((resolve) => {
            window.calls.push({ decision, reason });
            window.confirmReview = () =>
              resolve({
                state: decision === "reject" ? "rejected" : "approved",
              });
          }),
      });
      return links;
    },
    { sources, renames },
  );
  assert.equal(links.length, 3);
  assert.equal(await locked(), 0);
  await page.evaluate(() => document.fonts.ready);
  const shots = {};
  async function snap(name) {
    if (!capture) return;
    await panel.screenshot({ path: name + ".png", animations: "disabled" });
    const rect = await panel.boundingBox();
    const coords = {};
    for (const [key, sel] of Object.entries({
      toggle: "summary",
      field: "textarea",
      reject: "button[value=reject]",
      status: "[role=status]",
      badge: "[data-sk-approval-badge]",
    })) {
      const b = await panel.locator(sel).first().boundingBox();
      coords[key] = [b.x - rect.x, b.y - rect.y, b.width, b.height];
    }
    shots[name] = coords;
  }
  await snap("pending");
  await panel.locator("summary").first().click();
  await snap("evidence");
  const reject = panel.getByRole("button", { name: "Reject" });
  await reject.click();
  const emptyCalls = await page.evaluate(() => window.calls.length);
  assert.equal(emptyCalls, 0);
  await panel.locator("textarea").fill(reason);
  await reject.focus();
  await snap("reason");
  await reject.click();
  const inFlight = await locked();
  assert.equal(inFlight, 2);
  await snap("waiting");
  await page.evaluate(() => window.confirmReview());
  await page
    .locator(".sk-approval-panel[data-state=rejected]")
    .waitFor({ timeout: 3000 });
  await snap("rejected");
  const calls = await page.evaluate(() => window.calls);
  assert.deepEqual(calls, [{ decision: "reject", reason }]);
  const state = await panel.getAttribute("data-state"),
    disabled = await locked();
  assert.equal(state, "rejected");
  assert.equal(disabled, 2);
  if (capture)
    writeFileSync("shots.json", JSON.stringify(shots, null, 2) + "\n");
  console.log(
    JSON.stringify(
      { renames, links, emptyCalls, calls, inFlight, state, disabled },
      null,
      2,
    ),
  );
} finally {
  await browser?.close();
  rmSync(demo, { recursive: true, force: true });
}
