import jsQR from "jsqr";

// Work on a copy so the white test surface never reaches transparent exports.
export function verifyImage(canvas, expected) {
  const { width, height } = canvas;
  const sample = document.createElement("canvas");
  sample.width = width;
  sample.height = height;
  const context = sample.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(canvas, 0, 0);
  const pixels = context.getImageData(0, 0, width, height);
  const result = jsQR(pixels.data, width, height, {
    inversionAttempts: "dontInvert",
  });
  if (!result) return "unreadable";
  return result.data === expected ? "match" : "mismatch";
}

function messages(label) {
  return {
    match: `Decoded ${label} matches exactly.`,
    mismatch: `Decoded ${label} differs. Regenerate before sharing.`,
    unreadable: "Could not decode. Try a larger PNG or stronger contrast.",
    unavailable: "Readability check unavailable. Test with a phone.",
  };
}

let pending;
const panel = document.getElementById("readability");
const result = document.getElementById("decode-result");

export function clearReadability() {
  clearTimeout(pending);
  panel.hidden = true;
  result.textContent = "";
  document.getElementById("metrics").textContent = "";
}

export function checkReadability(canvas, expected, ratio, step, border, label) {
  panel.hidden = false;
  document.getElementById("metrics").textContent =
    `Contrast ${ratio.toFixed(1)}:1 · ${step} px per module · Margin ${border} modules`;
  result.dataset.state = "pending";
  result.textContent = "Checking QR image…";
  // Avoid decoding every intermediate color or slider position.
  pending = setTimeout(() => {
    let state;
    try {
      state = verifyImage(canvas, expected);
    } catch {
      state = "unavailable";
    }
    result.dataset.state = state;
    result.textContent = messages(label)[state];
  }, 200);
}
