import { test, expect } from "@playwright/test";
import { vcardPayload } from "../src/vcard.js";

test("vCard requires a name and omits empty properties", () => {
  expect(() => vcardPayload({ name: " " })).toThrow("full name");
  expect(vcardPayload({ name: "Alex", title: "  " })).toBe(
    "BEGIN:VCARD\r\nVERSION:4.0\r\nFN:Alex\r\nEND:VCARD\r\n",
  );
  for (const key of ["phone", "website", "email"])
    expect(() => vcardPayload({ name: "Alex", [key]: "invalid" })).toThrow();
});

test("folds UTF-8 safely and escapes property injection", () => {
  const name = "界🌿".repeat(40);
  const card = vcardPayload({ name, organization: "A\\B\r\nTEL:123;C,D" });
  for (const line of card.split("\r\n"))
    expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
  expect(card.replaceAll("\r\n ", "")).toContain(
    "FN:" + name + "\r\nORG:A\\\\B\\nTEL:123\\;C\\,D\r\n",
  );
});
