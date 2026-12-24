import { test, expect } from "@playwright/test";
import { downloadName } from "../src/filename.js";

test("sanitize base names and replace repeated extensions", () => {
  for (const input of ["   ", "...", "CON", "nul.txt", "LPT1", "/\\:*?"]) {
    expect(downloadName(input, "png")).toBe("qr-code.png");
  }
  expect(downloadName("../My\\ Menu?.SVG.png ", "svg")).toBe("My Menu.svg");
  expect(downloadName("Café 2.0", "png")).toBe("Café 2.0.png");
});

test("custom filenames apply to both downloads", async ({ page }) => {
  await page.goto("/");
  await page.fill("#url", "example.com");
  await page.keyboard.press("Enter");
  for (const type of ["png", "svg"]) {
    await page.fill("#filename", "../Menu?.PNG.svg");
    const pending = page.waitForEvent("download");
    await page.click("#" + type);
    expect((await pending).suggestedFilename()).toBe("Menu." + type);
  }
});

test("reset restores design while keeping the destination and filename", async ({
  page,
}) => {
  await page.goto("/");
  const url = "example.com/shop?q=1#menu";
  await page.fill("#url", url);
  await page.keyboard.press("Enter");
  const preview = () => page.locator("canvas").evaluate((c) => c.toDataURL());
  const original = await preview();
  await page.fill("#filename", "Menu");
  await page.fill("#ink", "#201044");
  await page.fill("#paper", "#fffdee");
  await page.check("#transparent");
  await page.getByText("256 px", { exact: true }).click();
  await page.click("summary");
  await page.selectOption("#correction", "H");
  await page.fill("#margin", "12");
  await page.click("#reset-design");
  await expect(page.locator("#url")).toHaveValue(url);
  await expect(page.locator("#filename")).toHaveValue("Menu");
  await expect(page.locator("#ink")).toHaveValue("#000000");
  await expect(page.locator("#paper")).toHaveValue("#ffffff");
  await expect(page.locator("#paper")).toBeEnabled();
  await expect(page.locator("#transparent")).not.toBeChecked();
  await expect(page.locator("#correction")).toHaveValue("M");
  await expect(page.locator("#margin-value")).toHaveText("4 modules");
  await expect(page.locator("[name=size]:checked")).toHaveValue("1024");
  expect((await preview()) === original).toBe(true);
  await page.fill("#url", "example.org");
  await page.click("#reset-design");
  await expect(page.locator("#png")).toBeDisabled();
});
