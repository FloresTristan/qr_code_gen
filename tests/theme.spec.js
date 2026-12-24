import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function download(page, format) {
  const pending = page.waitForEvent("download");
  await page.click("#" + format);
  const file = await pending;
  return readFile(await file.path());
}

for (const width of [360, 1280]) {
  test(
    "theme follows system and preserves exports at " + width,
    async ({ page }) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: "dark" });
      await page.goto("/");
      const theme = page.getByLabel("Theme");
      const body = page.locator("body");
      await expect(theme).toHaveValue("system");
      await expect(body).toHaveCSS("background-color", "rgb(17, 17, 29)");
      await page.emulateMedia({ colorScheme: "light" });
      await expect(body).toHaveCSS("background-color", "rgb(248, 248, 252)");
      await page.fill("#url", "example.com");
      await page.keyboard.press("Enter");
      await page.fill("#ink", "#201044");
      await page.fill("#paper", "#fffdee");
      const original = {};
      for (const format of ["png", "svg"])
        original[format] = await download(page, format);
      for (const mode of ["dark", "light"]) {
        await theme.selectOption(mode);
        await page.emulateMedia({
          colorScheme: mode === "dark" ? "light" : "dark",
        });
        await expect(body).toHaveCSS(
          "background-color",
          mode === "dark" ? "rgb(17, 17, 29)" : "rgb(248, 248, 252)",
        );
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        for (const format of ["png", "svg"])
          expect(original[format].equals(await download(page, format))).toBe(
            true,
          );
      }
      await page.reload();
      await expect(theme).toHaveValue("light");
      await theme.selectOption("system");
      await expect(body).toHaveCSS("background-color", "rgb(17, 17, 29)");
    },
  );
}
