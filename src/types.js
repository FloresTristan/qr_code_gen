import { calendarPayload, locationPayload } from "./events.js";
import { vcardPayload } from "./vcard.js";
import {
  emailPayload,
  internationalNumber,
  smsPayload,
  whatsappPayload,
} from "./contact.js";
import { wifiPayload } from "./wifi.js";
import { normalize } from "./validation.js";

function messagingType(name, encode) {
  return {
    name,
    label: name + " link",
    serialize(fields) {
      return encode(
        fields.querySelector("input").value,
        fields.querySelector("textarea").value,
      );
    },
  };
}

// Each type owns its input panel and converts its fields to an exact QR payload.
export const types = {
  website: {
    name: "Website",
    label: "URL",
    serialize: (fields) => normalize(fields.querySelector("#url").value),
  },
  text: {
    name: "Plain text",
    label: "text",
    serialize(fields) {
      const value = fields.querySelector("#text").value;
      if (!value.trim()) throw Error("Enter some text first.");
      return value;
    },
  },
  wifi: {
    name: "Wi-Fi",
    label: "network",
    preview: () => "Wi-Fi connection details encoded",
    serialize(fields) {
      return wifiPayload(
        fields.querySelector("#ssid").value,
        fields.querySelector("#security").value,
        fields.querySelector("#wifi-password").value,
        fields.querySelector("#hidden-network").checked,
      );
    },
  },
  email: {
    name: "Email",
    label: "email",
    serialize(fields) {
      return emailPayload(
        fields.querySelector("#recipient").value,
        fields.querySelector("#subject").value,
        fields.querySelector("#message").value,
      );
    },
  },
  phone: {
    name: "Phone",
    label: "phone number",
    serialize: (fields) =>
      "tel:" + internationalNumber(fields.querySelector("#phone").value),
  },
  sms: messagingType("SMS", smsPayload),
  whatsapp: messagingType("WhatsApp", whatsappPayload),
  vcard: {
    name: "Contact (vCard)",
    label: "contact",
    serialize(fields) {
      const inputs = fields.querySelectorAll("[data-contact]");
      return vcardPayload(
        Object.fromEntries(
          Array.from(inputs, (input) => [input.dataset.contact, input.value]),
        ),
      );
    },
  },

  location: { name: "Location", label: "location", serialize: locationPayload },
  calendar: {
    name: "Calendar event",
    label: "event",
    serialize: calendarPayload,
  },
};
