import { emailAddress, internationalNumber } from "./contact.js";
import { normalize } from "./validation.js";

import { escapeText, fold } from "./content-lines.js";
export function vcardPayload(contact) {
  const lines = ["BEGIN:VCARD", "VERSION:4.0"];
  const name = contact.name?.trim();
  if (!name) throw Error("Enter a full name.");
  lines.push("FN:" + escapeText(name));
  for (const [key, property, encode] of [
    ["organization", "ORG", escapeText],
    ["title", "TITLE", escapeText],
    ["phone", "TEL;VALUE=uri", (value) => "tel:" + internationalNumber(value)],
    ["email", "EMAIL", emailAddress],
    ["website", "URL", normalize],
    ["address", "ADR", (value) => ";;" + escapeText(value) + ";;;;"],
  ]) {
    const value = contact[key]?.trim();
    if (!value) continue;
    try {
      lines.push(property + ":" + encode(value));
    } catch (error) {
      throw Object.assign(error, { field: "#vcard-" + key });
    }
  }
  return [...lines, "END:VCARD"].map(fold).join("\r\n") + "\r\n";
}
