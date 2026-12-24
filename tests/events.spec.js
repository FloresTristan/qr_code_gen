import { test, expect } from "@playwright/test";
import { locationPayload } from "../src/events.js";

test("location validates decimal limits without rounding", () => {
  const geo = (lat, lon) =>
    locationPayload({
      querySelector: (field) => ({ value: field === "#latitude" ? lat : lon }),
    });
  expect(geo("-90", "+180")).toBe("geo:-90,180");
  expect(geo("90", "-180")).toBe("geo:90,-180");
  expect(geo("0", "0")).toBe("geo:0,0");
  for (const value of [
    "",
    "Infinity",
    "NaN",
    "1e1",
    "-91",
    "90.00000000000000001",
    "12,3",
  ])
    expect(() => geo(value, "0")).toThrow("latitude");
  expect(() => geo("0", "-180.001")).toThrow("longitude");
});

test.use({ timezoneId: "America/New_York" });
test("calendar validates ranges and retains UTC across the repeated hour", async ({
  page,
}) => {
  await page.goto("/");
  await page.selectOption("#qr-type", "calendar");
  const submit = () => page.click("form button");
  await submit();
  await expect(page.locator("#event-title")).toBeFocused();
  await page.fill("#event-title", "Demo");
  await page.fill("#start", "2026-11-01T05:30");
  await page.fill("#end", "2026-11-01T05:30");
  await submit();
  await expect(page.locator("#end")).toBeFocused();
  await page.fill("#end", "2026-11-01T06:30");
  await page.fill("#notes", "界".repeat(35));
  await submit();
  const preview = page.locator("#destination");
  const original = await preview.textContent();
  expect(original).toContain("DTSTART:20261101T053000Z");
  expect(original).toContain("DTEND:20261101T063000Z");
  expect(original).toContain(
    "DESCRIPTION:" + "界".repeat(21) + "\r\n " + "界".repeat(14),
  );
  await page.click("summary");
  await page.selectOption("#correction", "Q");
  expect(await preview.textContent()).toBe(original);
  await page.check("#all-day");
  await expect(page.locator("#png")).toBeDisabled();
  await page.fill("#start", "2026-12-02");
  await page.fill("#end", "2026-12-01");
  await submit();
  await expect(page.locator("#end")).toBeFocused();
});
