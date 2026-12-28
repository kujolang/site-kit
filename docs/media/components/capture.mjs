import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("stills", { recursive: true });
const browser = await chromium.launch(
  process.env.SITEKIT_CHROME
    ? { executablePath: process.env.SITEKIT_CHROME }
    : {},
);
const base = "https://sitekit.kujolang.ai/";
try {
  const page = await browser.newPage({
    viewport: { width: 800, height: 520 },
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  async function go(path) {
    const r = await page.goto(base + path, {
      waitUntil: "load",
      timeout: 30000,
    });
    assert(r.ok());
    await page.evaluate(() => document.fonts.ready);
  }
  async function shot(name, element = page) {
    await page.waitForTimeout(300);
    await element.screenshot({
      path: "stills/" + name + ".png",
      animations: "disabled",
    });
    console.log(name);
  }
  await go("previews/calendar/");
  await shot("calendar");
  await page.locator("[data-calendar-next]").click();
  await shot("next");
  await go("previews/accordion/");
  await shot("accordion", page.locator("main"));
  await page.locator("summary").last().click();
  assert.equal(await page.locator("details[open]").count(), 2);
  await shot("expanded", page.locator("main"));
  await go("previews/modal/");
  await page.locator("[data-sk-modal-open]").click();
  await shot("modal", page.locator("dialog[open]"));
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog[open]").count(), 0);
  await page.setViewportSize({ width: 1440, height: 950 });
  await go("playground/");
  await page.locator("[data-component-picker]").selectOption("tabs");
  const frame = page.frameLocator("[data-frame]");
  await frame.getByRole("tab", { name: "Details" }).waitFor();
  await shot("playground");
  await frame.getByRole("tab", { name: "Details" }).click();
  assert.equal(
    await frame
      .getByRole("tab", { name: "Details" })
      .getAttribute("aria-selected"),
    "true",
  );
  await shot("light", frame.locator("main"));
  await page.locator("[data-preview-theme]").selectOption("kujo-dark");
  await frame.locator('html[data-theme="kujo-dark"]').waitFor();
  await shot("dark", frame.locator("main"));
  await page.locator("[data-width]").selectOption("390");
  await page.waitForTimeout(500);
  await frame.getByRole("tab", { name: "Details" }).click();
  console.log(
    "width",
    await frame.locator("html").evaluate((el) => el.clientWidth),
  );
  await shot("mobile", frame.locator("body"));
} finally {
  await browser.close();
}
