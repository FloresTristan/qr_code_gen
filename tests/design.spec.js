import QR from "qrcode";
import { modulePaths } from "../src/render.js";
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
  const shape = page.getByLabel("Module shape");
  const square = await preview();
  await shape.press("ArrowDown");
  await expect(shape).toHaveValue("rounded");
  expect((await preview()) === square).toBe(false);
  await shape.press("ArrowDown");
  await expect(shape).toHaveValue("dotted");
  await page.selectOption("#correction", "H");
  await page.fill("#margin", "12");
  await page.click("#reset-design");
  await expect(shape).toHaveValue("square");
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

test("styles keep every dark reserved cell square across QR versions", () => {
  for (const version of [1, 2, 7, 20, 40]) {
    const { modules } = QR.create("test", { version });
    let expected = "",
      count = 0;
    for (let row = 0; row < modules.size; row++) {
      for (let col = 0; col < modules.size; col++) {
        if (!modules.get(row, col)) continue;
        if (modules.isReserved(row, col))
          expected += `M${col + 4} ${row + 4}h1v1h-1z`;
        else count++;
      }
    }
    for (const shape of ["rounded", "dotted"]) {
      const { squares, curves } = modulePaths(modules, 4, shape);
      expect(squares).toBe(expected);
      expect(curves.split("M").length - 1).toBe(count);
    }
  }
});
