import { chromium } from "@playwright/test";
const browser = await chromium.launch(
  process.env.SITEKIT_CHROME
    ? { executablePath: process.env.SITEKIT_CHROME }
    : {},
);
try {
  await Promise.all(
    [
      "donut-chart",
      "kanban-board",
      "line-chart",
      "command-palette",
      "agent-card",
      "data-table",
    ].map(async (slug) => {
      const p = await browser.newPage({
        viewport: { width: 790, height: 420 },
        deviceScaleFactor: 1.5,
        reducedMotion: "reduce",
      });
      const r = await p.goto(
        "https://sitekit.kujolang.ai/previews/" + slug + "/",
      );
      if (!r.ok()) throw Error(slug);
      await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: "stills/" + slug + ".png" });
      await p.close();
    }),
  );
} finally {
  await browser.close();
}
