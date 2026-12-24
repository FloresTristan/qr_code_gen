import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#copy")).toBeDisabled();
  await page.fill("#url", "example.com");
  await page.click("form button");
  await expect(page.locator("#copy")).toBeEnabled();
});

test("copies the selected QR pixels and clears stale feedback", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByText("256 px", { exact: true }).click();
  await page.fill("#ink", "#201044");
  await page.click("#copy");
  await expect(page.locator("#copy-status")).toContainText("copied");
  const matches = await page.evaluate(async () => {
    const [item] = await navigator.clipboard.read();
    const image = await createImageBitmap(await item.getType("image/png"));
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext("2d").drawImage(image, 0, 0);
    return (
      image.width === 256 &&
      canvas.toDataURL() === document.querySelector("canvas").toDataURL()
    );
  });
  expect(matches).toBe(true);
  await page.fill("#url", "example.org");
  await expect(page.locator("#copy")).toBeDisabled();
  await expect(page.locator("#copy-status")).toBeEmpty();
});

for (const mode of ["unsupported", "denied"])
  test(mode + " clipboard offers PNG download", async ({ page }) => {
    await page.evaluate((mode) => {
      Object.defineProperty(navigator, "clipboard", {
        value:
          mode === "unsupported"
            ? undefined
            : {
                write: async () => {
                  throw new DOMException("Denied", "NotAllowedError");
                },
              },
      });
    }, mode);
    await page.click("#copy");
    await expect(page.locator("#copy-status")).toContainText("Download PNG");
    const pending = page.waitForEvent("download");
    await page.click("#png");
    expect((await pending).suggestedFilename()).toBe("qr-code.png");
  });
