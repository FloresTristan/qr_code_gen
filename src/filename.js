export function downloadName(input, extension) {
  const base = input
    .replace(/[<>:"/\\|?*\p{Cc}\p{Cf}]/gu, "")
    .replace(/^[.\s]+|[.\s]+$/gu, "")
    .replace(/(?:\s*\.(?:png|svg))+$/i, "")
    .replace(/[.\s]+$/u, "");
  // Windows reserves device names even when an extension is present.
  const reserved = /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³]) *(?:\.|$)/i;
  return (base && !reserved.test(base) ? base : "qr-code") + "." + extension;
}
