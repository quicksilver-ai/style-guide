import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    page.setDefaultTimeout(6000);
    page.on("pageerror", console.error);
    await page.goto(process.argv[2] || "http://localhost:4173");
    await page.waitForSelector("canvas");
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.waitForFunction(
      () => document.querySelector("canvas").toDataURL().length > 100000,
    );
    const before = await page.locator("canvas").evaluate((c) => c.toDataURL());
    await page.getByRole("slider").first().press("ArrowRight");
    await page.getByText("41°").waitFor();
    await page.getByText("Reset").click();
    await page.getByText("40°").waitFor();
    await page.getByRole("switch").click();
    await page.waitForFunction(
      (v) => document.querySelector("canvas").toDataURL() === v,
      before,
    );
    for (const name of ["JSON", "PNG"]) {
      const done = page.waitForEvent("download");
      await page.getByRole("button", { name, exact: true }).click();
      assert.equal(await (await done).failure(), null);
    }
    await page.getByText("Usage").click();
    await page.locator("pre").waitFor();
    for (const player of await page.locator("video").all())
      await player.evaluate((v) => v.play());
    console.log(width, "passed");
  }
} finally {
  await browser.close();
}
