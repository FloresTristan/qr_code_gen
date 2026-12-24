import {
  emailPayload,
  internationalNumber,
  smsPayload,
  whatsappPayload,
} from "../src/contact.js";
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

test("email omits blank options and blocks header injection", () => {
  const to = "test@example.com";
  expect(emailPayload(to, " ", "")).toBe("mailto:" + to);
  expect(emailPayload(to, "", "a&b")).toBe("mailto:" + to + "?body=a%26b");
  for (const bad of [
    "",
    "a..b@example.com",
    "a@-example.com",
    "test@example.com?cc=a@example.com",
    to + "\r\nBcc:x@example.com",
  ])
    expect(() => emailPayload(bad)).toThrow();
  for (const bad of ["hello\nCc:x", "Hello%0D%0ABcc:x"])
    expect(() => emailPayload(to, bad)).toThrow();
});
test("international numbers require a valid country code and number", () => {
  expect(internationalNumber("+44 20 7946 0123")).toBe("+442079460123");
  for (const bad of [
    "",
    "2025550123",
    "+999123456789",
    "+1 202",
    "++12025550123",
    "+12025550123;ext=5",
  ])
    expect(() => internationalNumber(bad)).toThrow();
});

for (const [encode, base, param] of [
  [smsPayload, "sms:+442079460123", "body"],
  [whatsappPayload, "https://wa.me/442079460123", "text"],
]) {
  test(
    encode.name + " handles optional messages and validates recipients",
    () => {
      const number = "+44 20 7946 0123";
      expect(encode(number, "")).toBe(base);
      expect(encode(number, " %20&x=1 ")).toBe(
        base + "?" + param + "=%20%2520%26x%3D1%20",
      );
      expect(() => encode("123", "Hello")).toThrow();
      expect(() => encode(number + "?body=other")).toThrow();
    },
  );
}
