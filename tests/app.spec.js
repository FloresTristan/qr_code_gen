import { trackRequests } from "./network.js";
import QR from "qrcode";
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
    await expect(page.locator("#theme")).toBeFocused();
    await page.keyboard.press("Tab");
    const selector = page.getByLabel("QR type");
    await expect(selector).toBeFocused();
    await expect(selector).toHaveValue("website");
    await selector.press("ArrowDown");
    await expect(page.locator("#text")).toBeVisible();
    await selector.press("ArrowUp");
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

for (const [level, transparent, mode = "URL", shape = "square"] of [
  ["M", false],
  ["M", true],
  ["M", true, "text"],
  ["M", false, "wifi"],
  ["M", false, "location"],
  ["M", false, "calendar"],
  ["M", false, "calendar-day"],
  ["M", false, "vcard"],
  ["M", false, "email"],
  ["M", false, "phone"],
  ["M", false, "sms"],
  ["M", false, "whatsapp"],
  ["M", false, "phone", "rounded"],
  ["M", false, "phone", "dotted"],
  ["M", false, "vcard", "rounded"],
  ["M", false, "vcard", "dotted"],
  ["L", false],
  ["Q", false],
  ["H", false],
]) {
  test(`Level ${level} ${transparent ? "transparent" : "opaque"} downloads encode exact ${mode} locally (${shape})`, async ({
    page,
  }) => {
    // Finish loading static assets before observing QR generation traffic.
    await page.goto("/", { waitUntil: "networkidle" });
    const decoder = await page.context().newPage();
    // Allow for serial downloads and independent decoding on busy runners.
    test.setTimeout(90000);
    await page.bringToFront();
    await decoder.addScriptTag({ path: "node_modules/jsqr/dist/jsQR.js" });
    const requests = trackRequests(page);
    let href =
      mode === "wifi"
        ? "WIFI:T:WPA;S:Demo\\;Guest;P:sample\\:123;H:true;;"
        : mode === "text"
          ? "  Café 🌿\n<hello>  "
          : "https://example.com/a?x=1&y=%20#section";
    if (["email", "phone", "sms", "whatsapp"].includes(mode)) {
      await page.selectOption("#qr-type", mode);
      if (mode === "email") {
        await page.fill("#recipient", "test+qr@example.com");
        await page.fill("#subject", "Café & tea");
        await page.fill("#message", "Hello 🌿\n50% + #1");
        href =
          "mailto:test%2Bqr@example.com?subject=Caf%C3%A9%20%26%20tea&body=Hello%20%F0%9F%8C%BF%0D%0A50%25%20%2B%20%231";
      } else if (mode === "sms" || mode === "whatsapp") {
        await page.fill("#" + mode + "-phone", "+1 (202) 555-0123");
        await page.fill("#" + mode + "-message", "Café 🌿\n50% & + #1?");
        const prefix =
          mode === "sms"
            ? "sms:+12025550123?body="
            : "https://wa.me/12025550123?text=";
        href =
          prefix + "Caf%C3%A9%20%F0%9F%8C%BF%0A50%25%20%26%20%2B%20%231%3F";
      } else {
        await page.fill("#phone", "+1 (202) 555-0123");
        href = "tel:+12025550123";
      }
      await page.click("form button");
      await expect(page.locator("#decode-result")).toContainText("matches");
    } else if (mode === "location") {
      await page.selectOption("#qr-type", mode);
      await page.fill("#latitude", "-33.555");
      await page.fill("#longitude", "0");
      await page.click("form button");
      href = "geo:-33.555,0";
    } else if (mode.startsWith("calendar")) {
      await page.clock.setFixedTime(new Date("2026-01-01T12:00:00Z"));
      const uid = "11111111-1111-4111-8111-111111111111";
      await page.evaluate((id) => (crypto.randomUUID = () => id), uid);
      await page.selectOption("#qr-type", "calendar");
      await page.fill("#event-title", "Café, Demo");
      const day = mode === "calendar-day";
      if (day) await page.check("#all-day");
      await page.fill("#start", day ? "2028-02-29" : "2026-03-08T06:30");
      await page.fill("#end", day ? "2028-02-29" : "2026-03-08T07:30");
      await page.fill("#venue", "A;B");
      await page.fill("#notes", "One\nTwo");
      await page.click("form button");
      href = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//QR Code Gen//EN",
        "BEGIN:VEVENT",
        "UID:" + uid,
        "DTSTAMP:20260101T120000Z",
        "SUMMARY:Café\\, Demo",
        day ? "DTSTART;VALUE=DATE:20280229" : "DTSTART:20260308T063000Z",
        day ? "DTEND;VALUE=DATE:20280301" : "DTEND:20260308T073000Z",
        "LOCATION:A\\;B",
        "DESCRIPTION:One\\nTwo",
        "END:VEVENT",
        "END:VCALENDAR",
        "",
      ].join("\r\n");
    } else if (mode === "vcard") {
      await page.selectOption("#qr-type", mode);
      const contact = {
        name: "Zoë Li",
        organization: "Lab, Inc.",
        title: "Lead; QA",
        phone: "+1 202 555 0123",
        email: "zoe@example.com",
        website: "example.com",
        address: "Suite 1\nTest City",
      };
      for (const [key, value] of Object.entries(contact))
        await page.fill("#vcard-" + key, value);
      await page.click("form button");
      href = [
        "BEGIN:VCARD",
        "VERSION:4.0",
        "FN:Zoë Li",
        "ORG:Lab\\, Inc.",
        "TITLE:Lead\\; QA",
        "TEL;VALUE=uri:tel:+12025550123",
        "EMAIL:zoe@example.com",
        "URL:https://example.com/",
        "ADR:;;Suite 1\\nTest City;;;;",
        "END:VCARD",
        "",
      ].join("\r\n");
      await expect(page.locator("#decode-result")).toContainText("matches");
    } else if (mode === "wifi") {
      await page.selectOption("#qr-type", "wifi");
      await page.fill("#ssid", "Demo;Guest");
      await page.fill("#wifi-password", "sample:123");
      await page.check("#hidden-network");
      await page.click("form button");
      await expect(page.locator("#decode-result")).toContainText("matches");
      await expect(page.locator("body")).not.toContainText("sample:123");
    } else if (mode === "text") {
      await page.selectOption("#qr-type", "text");
      await page.fill("#text", href);
      await page.click("form button");
    } else {
      await page.fill("#url", href);
      await page.keyboard.press("Enter");
    }
    await expect(page.locator("#destination")).toContainText(
      mode === "wifi" ? "Wi-Fi connection details encoded" : href,
    );
    await page.fill("#ink", "#cccccc");
    await expect(page.locator("#png")).toBeDisabled();
    await page.fill("#ink", "#201044");
    await page.fill("#paper", "#fffdee");
    const toggle = page.getByLabel("Transparent background");
    if (transparent) {
      await toggle.check();
      await expect(page.locator("#paper")).toBeDisabled();
      await expect(page.locator("#surface")).toBeVisible();
      await expect(page.locator("canvas")).toHaveClass("checkerboard");
    }
    await page.locator("summary").click();
    const correction = page.getByLabel("Error correction");
    await expect(correction).toHaveValue("M");
    await correction.selectOption(level);
    const margin = transparent ? 12 : 4;
    if (transparent) await page.locator("#margin").fill(String(margin));
    const styles = page.getByLabel("Module shape");
    await expect(styles).toHaveValue("square");
    if (shape !== "square") {
      await styles.selectOption(shape);
      await expect(page.locator("#decode-result")).toContainText("matches");
    }
    const formats =
      shape !== "square"
        ? [
            ["png", 256],
            ["svg", 256],
          ]
        : transparent || mode !== "URL" || level !== "M"
          ? [
              ["png", 512],
              ["svg", 512],
            ]
          : [
              ["png", 1024],
              ["png", 256],
              ["png", 512],
              ["png", 2048],
              ["svg", 512],
            ];
    for (const [type, size] of formats) {
      await page.getByText(size + " px", { exact: true }).click();
      const pending = page.waitForEvent("download");
      await page.click("#" + type);
      const download = await pending;
      expect(download.suggestedFilename()).toBe("qr-code." + type);
      const bytes = await readFile(await download.path());
      if (type === "svg") {
        expect(bytes.toString()).toContain("viewBox");
        if (shape !== "square")
          expect(bytes.toString()).toContain(
            shape === "rounded" ? "q.25" : "a.5",
          );
      }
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
          const pixel = Array.from(ctx.getImageData(0, 0, 1, 1).data);
          ctx.globalCompositeOperation = "destination-over";
          ctx.fillStyle = "#fffdee";
          ctx.fillRect(0, 0, 512, 512);
          const raw = ctx.getImageData(0, 0, 512, 512).data;
          return {
            pixel,
            decoded: window.jsQR(raw, 512, 512),
          };
        },
        { data: bytes.toString("base64"), type, size },
      );
      expect(pixel).toEqual(transparent ? [0, 0, 0, 0] : [255, 253, 238, 255]);
      expect(decoded?.data).toBe(href);
      expect(decoded.version).toBe(
        QR.create(href, { errorCorrectionLevel: level }).version,
      );
      const modules = 17 + 4 * decoded.version;
      const total = modules + 2 * margin;
      const inset =
        type === "svg"
          ? (margin * size) / total
          : Math.floor((size - modules * Math.floor(size / total)) / 2);
      // The decoder inspects a 512px raster of each downloaded file.
      const expected = (inset * 512) / size;
      for (const edge of [
        decoded.location.topLeftCorner.x,
        decoded.location.topLeftCorner.y,
      ]) {
        expect(Math.abs(edge - expected)).toBeLessThan(3);
      }
    }
    if (transparent) {
      await toggle.uncheck();
      await expect(page.locator("#paper")).toHaveValue("#fffdee");
      await expect(page.locator("#paper")).toBeEnabled();
      await expect(page.locator("#surface")).toBeHidden();
      expect(
        await page
          .locator("canvas")
          .evaluate((c) =>
            Array.from(c.getContext("2d").getImageData(0, 0, 1, 1).data),
          ),
      ).toEqual([255, 253, 238, 255]);
    }
    expect(requests).toEqual([]);
    if (
      [
        "sms",
        "whatsapp",
        "vcard",
        "location",
        "calendar",
        "calendar-day",
      ].includes(mode)
    ) {
      const stored = await page.evaluate(() =>
        JSON.stringify([localStorage, sessionStorage]),
      );
      expect(stored).not.toMatch(/555|Café|Caf%C3%A9|Zoë|zoe@example/);
    }
  });
}

test("Vercel publishes the built site with its QR handler", async ({
  page,
}) => {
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

test("capacity failure disables stale exports and recovers on level change", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("summary").click();
  const level = page.getByLabel("Error correction");
  await page.fill("#url", "example.com/" + "a".repeat(1500));
  await page.click("form button");
  await expect(page.locator("#png")).toBeEnabled();
  await level.selectOption("H");
  await expect(page.locator("#error")).toContainText("capacity at level H");
  await expect(page.locator("canvas")).toBeHidden();
  for (const id of ["png", "svg", "copy"])
    await expect(page.locator("#" + id)).toBeDisabled();
  await level.selectOption("L");
  await expect(page.locator("#png")).toBeEnabled();
  await expect(page.locator("#error")).toBeEmpty();
  await page.fill("#url", "example.org");
  await level.selectOption("Q");
  await expect(page.locator("#png")).toBeDisabled();
});

test("quiet zone updates preview density and stops at four modules", async ({
  page,
}) => {
  await page.goto("/");
  await page.fill("#url", "example.com/" + "a".repeat(100));
  await page.click("form button");
  await page.getByText("256 px", { exact: true }).click();
  await page.locator("summary").click();
  const margin = page.getByRole("slider", { name: "Quiet zone (margin)" });
  const preview = () => page.locator("canvas").evaluate((c) => c.toDataURL());
  await expect(margin).toHaveValue("4");
  const initial = await preview();
  await expect(page.locator("#warning")).toBeEmpty();
  await margin.press("End");
  await expect(page.locator("#margin-value")).toHaveText("16 modules");
  await expect(page.locator("#warning")).toContainText("512 px");
  expect((await preview()) === initial).toBe(false);
  await margin.press("Home");
  await margin.press("ArrowLeft");
  await expect(margin).toHaveValue("4");
  await expect(page.locator("#warning")).toBeEmpty();
  expect((await preview()) === initial).toBe(true);
});
