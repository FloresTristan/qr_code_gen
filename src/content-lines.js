export function escapeText(value) {
  return value.replace(/[\\;,]/g, "\\$&").replace(/\r\n?|\n/g, "\\n");
}

// RFC 6350 and RFC 5545 count the continuation space towards the 75-octet line limit.
export function fold(line) {
  const encoder = new TextEncoder();
  let width = 0;
  let result = "";
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (width + bytes > 75) {
      result += "\r\n ";
      width = 1;
    }
    result += character;
    width += bytes;
  }
  return result;
}
