import { isValidPhoneNumber } from "libphonenumber-js/min";

export function internationalNumber(input) {
  const formatted = input.trim();
  const number = formatted.replace(/[ ().-]/g, "");
  if (
    !/^\+[1-9]\d{1,14}$/.test(number) ||
    !/^\+(?:[\d .-]|\(\d+\))+$/.test(formatted) ||
    !isValidPhoneNumber(number)
  )
    throw Error("Include +, the country code and a valid phone number.");
  return number;
}

const unsafeHeader = /[\p{Cc}\u2028\u2029]|%0[ad]/iu;
export function emailAddress(recipient) {
  const address = recipient.trim();
  const [local, domain] = address.split("@");
  if (
    unsafeHeader.test(recipient) ||
    address.length > 254 ||
    local.length > 64 ||
    !/^[a-z0-9_+'-]+(?:\.[a-z0-9_+'-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(
      address,
    )
  )
    throw Error("Enter one email address, such as name@example.com.");
  return address;
}

export function emailPayload(recipient, subject = "", body = "") {
  const [local, domain] = emailAddress(recipient).split("@");
  if (unsafeHeader.test(subject))
    throw Object.assign(Error("Use a single line for the subject."), {
      field: "#subject",
    });
  const params = [];
  if (subject.trim()) params.push("subject=" + encodeURIComponent(subject));
  if (body.trim())
    params.push(
      "body=" + encodeURIComponent(body.replace(/\r\n?|\n/g, "\r\n")),
    );
  return (
    "mailto:" +
    encodeURIComponent(local) +
    "@" +
    domain +
    (params.length ? "?" + params.join("&") : "")
  );
}

export function smsPayload(phone, message = "") {
  const number = internationalNumber(phone);
  return (
    "sms:" + number + (message ? "?body=" + encodeURIComponent(message) : "")
  );
}

export function whatsappPayload(phone, message = "") {
  const digits = internationalNumber(phone).slice(1);
  return (
    "https://wa.me/" +
    digits +
    (message ? "?text=" + encodeURIComponent(message) : "")
  );
}
