import { normalize } from "./validation.js";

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
};
