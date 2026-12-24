import { test, expect } from "@playwright/test";

test("local readability follows the rendered image and clears stale checks", async ({
  page,
}) => {
  // Let startup requests, including the favicon, settle before tracking QR activity.
  await page.goto("/", { waitUntil: "networkidle" });
  const requests = [];
  page.on("request", (request) => requests.push(request.url()));
  const status = page.locator("#decode-result");
  const panel = page.locator("#readability");
  await expect(panel).toBeHidden();
  await page.fill("#url", "example.com/?x=1#one");
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("Decoded URL matches exactly.");
  await expect(panel).toContainText(
    /Contrast 21.0:1 .*px per module .*Margin 4 modules/,
  );
  await page.check("#transparent");
  await expect(status).toHaveText("Decoded URL matches exactly.");
  expect(
    await page
      .locator("canvas")
      .evaluate((c) => c.getContext("2d").getImageData(0, 0, 1, 1).data[3]),
  ).toBe(0);

  // Substitute real pixels synchronously before the scheduled decoder runs.
  await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    const previous = document.createElement("canvas");
    previous.width = previous.height = canvas.width;
    previous.getContext("2d").drawImage(canvas, 0, 0);
    document.querySelector("#url").value = "example.com/?x=1#two";
    document.querySelector("form").requestSubmit();
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(previous, 0, 0);
  });
  await expect(status).toContainText("differs");
  await page.evaluate(() => {
    document.querySelector("form").requestSubmit();
    const c = document.querySelector("canvas");
    c.getContext("2d").clearRect(0, 0, c.width, c.height);
  });
  await expect(status).toContainText("Could not decode");
  await page.evaluate(() => {
    document.querySelector("form").requestSubmit();
    document.querySelector("#url").dispatchEvent(new Event("input"));
  });
  await page.waitForTimeout(350);
  await expect(panel).toBeHidden();
  await expect(status).toBeEmpty();
  expect(requests).toEqual([]);
});
