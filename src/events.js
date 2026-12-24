import { escapeText, fold } from "./content-lines.js";

function invalid(field, message) {
  throw Object.assign(Error(message), { field });
}

export function locationPayload(fields) {
  function coordinate(field, limit) {
    const value = fields.querySelector(field).value.trim();
    const match = /^[+-]?(\d+)(?:\.(\d+))?$/.exec(value);
    if (
      !match ||
      Number(match[1]) > limit ||
      (Number(match[1]) === limit && /[1-9]/.test(match[2] ?? ""))
    )
      invalid(
        field,
        `Enter ${field.slice(1)} between -${limit} and ${limit} in decimal degrees.`,
      );
    return value.replace(/^\+/, "");
  }
  return (
    "geo:" + coordinate("#latitude", 90) + "," + coordinate("#longitude", 180)
  );
}

function utc(date) {
  return date.toISOString().slice(0, 19).replace(/[-:]/g, "") + "Z";
}

export function calendarPayload(fields) {
  const read = (field) => fields.querySelector(field).value.trim();
  const title = read("#event-title");
  if (!title) invalid("#event-title", "Enter an event title.");
  const allDay = fields.querySelector("#all-day").checked;
  function endpoint(field) {
    const value = read(field);
    const date = new Date(allDay ? value : value + "Z");
    if (
      !/^\d{4}-/.test(value) ||
      !Number.isFinite(date.getTime()) ||
      date.getUTCMilliseconds()
    )
      invalid(
        field,
        "Enter a valid " +
          field.slice(1) +
          " date" +
          (allDay ? "." : " and UTC time."),
      );
    return date;
  }
  const start = endpoint("#start");
  const end = endpoint("#end");
  if (allDay) end.setUTCDate(end.getUTCDate() + 1);
  if (end <= start || end.getUTCFullYear() > 9999)
    invalid(
      "#end",
      allDay
        ? "Choose a last day on or after the start and before 9999-12-31."
        : "End time must be after start time.",
    );
  const format = (date) =>
    allDay ? ";VALUE=DATE:" + utc(date).slice(0, 8) : ":" + utc(date);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//QR Code Gen//EN",
    "BEGIN:VEVENT",
    "UID:" + crypto.randomUUID(),
    "DTSTAMP:" + utc(new Date()),
    "SUMMARY:" + escapeText(title),
    "DTSTART" + format(start),
    "DTEND" + format(end),
  ];
  for (const [field, key] of [
    ["#venue", "LOCATION"],
    ["#notes", "DESCRIPTION"],
  ]) {
    const value = read(field);
    if (value) lines.push(key + ":" + escapeText(value));
  }
  return [...lines, "END:VEVENT", "END:VCALENDAR", ""].map(fold).join("\r\n");
}
