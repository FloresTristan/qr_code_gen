import { wifiPayload } from "../src/wifi.js";
import { test, expect } from "@playwright/test";

test("switching types invalidates output but keeps design settings", async ({
  page,
}) => {
  await page.goto("/");
  const selector = page.getByLabel("QR type");
  await page.fill("#url", "example.com");
  await page.keyboard.press("Enter");
  await page.fill("#ink", "#201044");
  await expect(page.locator("#decode-result")).toContainText("URL matches");
  await selector.selectOption("text");
  await expect(page.locator("#ink")).toHaveValue("#201044");
  for (const id of ["copy", "png", "svg"])
    await expect(page.locator("#" + id)).toBeDisabled();
  await expect(page.locator("#destination")).toBeEmpty();
  await expect(page.locator("#readability")).toBeHidden();
  await page.fill("#text", "Hello");
  await page.click("form button");
  await page.click("#reset-design");
  await expect(page.locator("#ink")).toHaveValue("#000000");
  await expect(selector).toHaveValue("text");
  await expect(page.locator("#text")).toHaveValue("Hello");
  await expect(page.locator("#decode-result")).toContainText("text matches");
  await page.fill("#text", "   ");
  await expect(page.locator("#copy")).toBeDisabled();
  await page.click("form button");
  await expect(page.locator("#error")).toContainText("Enter some text");
  await selector.selectOption("website");
  await expect(page.locator("#error")).toBeEmpty();
  await expect(page.locator("canvas")).toBeHidden();
  await page.click("form button");
  await expect(page.locator("#destination")).toContainText(
    "https://example.com/",
  );
});

test("plain text is literal, preserves whitespace and rejects oversized content", async ({
  page,
}) => {
  await page.goto("/");
  await page.selectOption("#qr-type", "text");
  const text = "  example.com\n<img src=x> 🌿  ";
  await page.fill("#text", text);
  await page.click("form button");
  expect(await page.locator("#destination").textContent()).toBe(
    "Encoded text • " + text,
  );
  await expect(page.locator("#destination img")).toHaveCount(0);
  await page.fill("#text", "🌿".repeat(900));
  await page.click("form button");
  await expect(page.locator("#error")).toContainText("capacity");
  await expect(page.locator("#png")).toBeDisabled();
  await expect(page.locator("#svg")).toBeDisabled();
});

test("Wi-Fi clears secrets on changes and rejects incomplete credentials", async ({
  page,
}) => {
  await page.goto("/");
  const type = page.locator("#qr-type");
  await type.selectOption("wifi");
  const password = page.locator("#wifi-password");
  await expect(password).toHaveAttribute("type", "password");
  await page.fill("#ssid", "Test");
  await page.click("form button");
  await expect(password).toBeFocused();
  await expect(page.locator("#png")).toBeDisabled();
  await password.fill("synthetic");
  await type.selectOption("text");
  await expect(password).toHaveValue("");
  await type.selectOption("wifi");
  await password.fill("synthetic");
  await page.selectOption("#security", "nopass");
  await expect(password).toHaveValue("");
  await expect(password).toBeDisabled();
  await page.click("form button");
  await expect(page.locator("#decode-result")).toContainText("matches");
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
  ).not.toContain("synthetic");
});

test("Wi-Fi format handles escaped fields, open networks and invalid settings", () => {
  expect(wifiPayload('A;B,C:"\\', "WEP", "ab;cd", true)).toBe(
    'WIFI:T:WEP;S:A\\;B\\,C\\:\\"\\\\;P:ab\\;cd;H:true;;',
  );
  expect(wifiPayload("Guest", "nopass", "ignored", false)).toBe(
    "WIFI:T:nopass;S:Guest;;",
  );
  expect(() => wifiPayload("", "WPA", "test", false)).toThrow();
  expect(() => wifiPayload("🌿".repeat(9), "WPA", "test", false)).toThrow();
  expect(() => wifiPayload("Guest", "invalid", "test", false)).toThrow();
  expect(() => wifiPayload("Guest", "WEP", "", false)).toThrow();
});
