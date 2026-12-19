export function normalize(input) {
  const value = input.trim();
  if (!value) throw Error("Enter a website URL first.");
  const invalid = () => {
    throw Error("Enter a valid HTTP or HTTPS address, such as example.com.");
  };
  if (/[\\\x00-\x1f\x7f]/.test(value)) invalid();
  const explicit = /^https?:\/\//i.test(value);
  const authority = value.replace(/^https?:\/\//i, "").split(/[/?#]/)[0];
  if (!authority || /[@\s]/.test(authority) || authority.endsWith(":"))
    invalid();
  if (
    !explicit &&
    /^[a-z][a-z0-9+.-]*:/i.test(value) &&
    !/^[^:]+\.[^:]+:\d+$/.test(authority)
  )
    invalid();
  let url;
  try {
    url = new URL(explicit ? value : "https://" + value);
  } catch {
    invalid();
  }
  const host = url.hostname.replace(/\.$/, "");
  if (!host.startsWith("[")) {
    if (
      host.length > 253 ||
      (!host.includes(".") && !(explicit && host === "localhost"))
    )
      invalid();
    if (
      host
        .split(".")
        .some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
    )
      invalid();
    if (
      /^\d+\.\d+\.\d+\.\d+$/.test(host) &&
      authority.split(":")[0].replace(/\.$/, "") !== host
    )
      invalid();
  }
  return url.href;
}

function luminance(hex) {
  const channels = hex
    .slice(1)
    .match(/../g)
    .map((pair) => {
      const c = parseInt(pair, 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
export function readable(ink, paper) {
  return (luminance(paper) + 0.05) / (luminance(ink) + 0.05) >= 4.5;
}
