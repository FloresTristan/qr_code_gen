import { test, expect } from "@playwright/test";
import { normalize } from "../src/validation.js";
import { readFile } from "node:fs/promises";

test("website validation", () => {
  for (const bad of [
    "",
    "not a url",
    "ftp://example.com",
    "javascript:alert(1)",
    "https:///broken.com",
    "https://",
    "a..com",
    "-foo.com",
    "example.com:99999",
    "https://user:pass@example.com",
  ])
    expect(() => normalize(bad)).toThrow();
  for (const link of [
    "google.com",
    "example.com/contact",
    "example.com?id=123",
    "example.com/a?x=1#section",
    "example.com:8080/a",
  ])
    expect(normalize(" " + link + " ")).toBe(new URL("https://" + link).href);
  expect(normalize("http://example.com")).toBe("http://example.com/");
});

for (const width of [360, 768, 1280])
  test("keyboard and layout " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.locator("#url")).toBeFocused();
    await page.keyboard.type("example.com/");
    await page.keyboard.insertText("a".repeat(900));
    await page.keyboard.press("Enter");
    await expect(page.locator("#svg")).toBeEnabled();
    await page.getByText("256 px", { exact: true }).click();
    await expect(page.locator("#warning")).toContainText("Dense");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.fill("#url", "example.com");
    await expect(page.locator("#svg")).toBeDisabled();
    await page.fill("#url", "example.com/" + "a".repeat(3000));
    await page.keyboard.press("Enter");
    await expect(page.locator("#error")).toContainText("capacity");
    await expect(page.locator("#png")).toBeDisabled();
  });

test("downloads encode the exact URL locally", async ({ page }) => {
  await page.goto("/");
  const decoder = await page.context().newPage();
  await decoder.addScriptTag({ path: "node_modules/jsqr/dist/jsQR.js" });
  const requests = [];
  page.on("request", (req) => {
    if (/^https?:/.test(req.url())) requests.push(req.url());
  });
  const href = "https://example.com/a?x=1&y=%20#section";
  await page.fill("#url", href);
  await page.keyboard.press("Enter");
  await expect(page.locator("#destination")).toContainText(href);
  await page.fill("#ink", "#cccccc");
  await expect(page.locator("#png")).toBeDisabled();
  await page.fill("#ink", "#201044");
  await page.fill("#paper", "#fffdee");
  for (const [type, size] of [
    ["png", 1024],
    ["png", 256],
    ["png", 512],
    ["png", 2048],
    ["svg", 512],
  ]) {
    await page.getByText(size + " px", { exact: true }).click();
    const pending = page.waitForEvent("download");
    await page.click("#" + type);
    const download = await pending;
    expect(download.suggestedFilename()).toBe("qr-code." + type);
    const bytes = await readFile(await download.path());
    if (type === "svg") expect(bytes.toString()).toContain("viewBox");
    const { pixel, decoded } = await decoder.evaluate(
      async ({ data, type, size }) => {
        const img = new Image();
        img.src =
          "data:image/" +
          (type === "svg" ? "svg+xml" : "png") +
          ";base64," +
          data;
        await img.decode();
        if (img.width !== size || img.height !== size)
          throw Error("wrong dimensions");
        const c = document.createElement("canvas");
        c.width = c.height = 512;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, 512, 512);
        const raw = ctx.getImageData(0, 0, 512, 512).data;
        return {
          pixel: Array.from(raw.slice(0, 4)),
          decoded: window.jsQR(raw, 512, 512),
        };
      },
      { data: bytes.toString("base64"), type, size },
    );
    expect(pixel).toEqual([255, 253, 238, 255]);
    expect(decoded?.data).toBe(href);
    expect(decoded.location.topLeftCorner.x).toBeGreaterThan(45);
  }
  expect(requests).toEqual([]);
});

test("Vercel publishes the built site with its QR handler", async ({ page }) => {
  const config = JSON.parse(await readFile("vercel.json", "utf8"));
  expect(config.buildCommand).toBe("npm run build");
  expect(config.outputDirectory).toBe("dist");
  const bundle = page.waitForResponse("**/app.js");
  await page.goto("/");
  expect((await bundle).status()).toBe(200);
  await page.fill("#url", "example.com");
  await page.click("form button");
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page).toHaveURL("/");
});
