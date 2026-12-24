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
