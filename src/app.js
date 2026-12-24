import { checkReadability, clearReadability } from "./readability.js";
import { downloadName } from "./filename.js";
import QR from "qrcode";
import { normalize, contrastRatio } from "./validation.js";
const get = (id) => document.getElementById(id);
const form = document.querySelector("form");
const canvas = document.querySelector("canvas");
const ink = get("ink"),
  paper = get("paper"),
  url = get("url");
const transparent = get("transparent");
const margin = get("margin");
const correction = get("correction");
let submittedUrl, current, vector;
let copyVersion = 0;

function clear() {
  clearReadability();
  copyVersion++;
  get("copy-status").textContent = "";
  canvas.hidden = true;
  get("placeholder").hidden = false;
  get("copy").disabled = get("png").disabled = get("svg").disabled = true;
  for (const id of ["destination", "warning", "error", "contrast"])
    get(id).textContent = "";
  url.removeAttribute("aria-invalid");
  vector = null;
}

function render() {
  clear();
  const dark = ink.value,
    light = transparent.checked ? "#ffffff" : paper.value;
  const ratio = contrastRatio(dark, light);
  if (ratio < 4.5) {
    get("contrast").textContent =
      "Use a darker foreground and lighter background for at least 4.5:1 contrast.";
    return;
  }
  if (!current) return;
  const {
    modules: { size, data },
    href,
  } = current;
  const width = Number(form.elements.size.value);
  const border = margin.valueAsNumber;
  const total = size + 2 * border;
  const step = Math.floor(width / total);
  const offset = Math.floor((width - size * step) / 2);
  canvas.width = canvas.height = width;
  const ctx = canvas.getContext("2d");
  let background = "";
  if (!transparent.checked) {
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, width);
    background = `<rect width="100%" height="100%" fill="${light}"/>`;
  }
  ctx.fillStyle = dark;
  let path = "";
  data.forEach((bit, i) => {
    if (!bit) return;
    const x = i % size,
      y = Math.floor(i / size);
    ctx.fillRect(offset + x * step, offset + y * step, step, step);
    path += "M" + (x + border) + " " + (y + border) + "h1v1h-1z";
  });
  vector = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">${background}<path fill="${dark}" d="${path}"/></svg>`;
  canvas.hidden = false;
  get("placeholder").hidden = true;
  get("destination").textContent = "Encoded URL • " + href;
  checkReadability(canvas, href, ratio, step, border);
  if (step < 4)
    get("warning").textContent =
      "Dense QR code. Choose at least " +
      [512, 1024, 2048].find((n) => n >= 4 * total) +
      " px or use SVG for easier scanning.";
  get("copy").disabled = get("png").disabled = get("svg").disabled = false;
}

transparent.onchange = () => {
  paper.disabled = transparent.checked;
  get("surface").hidden = !transparent.checked;
  canvas.classList.toggle("checkerboard", transparent.checked);
  if (current) render();
};

url.oninput = () => {
  submittedUrl = null;
  current = null;
  clear();
};
form.onsubmit = (event) => {
  event.preventDefault();
  submittedUrl = null;
  generate(true);
};
margin.oninput = () => {
  get("margin-value").value = margin.value + " modules";
  if (current) render();
};
correction.onchange = () => {
  if (submittedUrl) generate(false);
};

function generate(focusOnError) {
  current = null;
  clear();
  try {
    const href = normalize(url.value);
    submittedUrl = href;
    // Even a purely numeric symbol cannot exceed 7089 characters.
    if (href.length > 7089) throw Error("too big");
    current = {
      href,
      modules: QR.create(href, { errorCorrectionLevel: correction.value })
        .modules,
    };
  } catch (error) {
    get("error").textContent = error.message.includes("too big")
      ? `This URL exceeds QR capacity at level ${correction.value}. Shorten it${correction.value === "L" ? "" : " or choose a lower level"}.`
      : error.message;
    url.setAttribute("aria-invalid", "true");
    if (focusOnError) url.focus();
    return;
  }
  render();
}
for (const color of [ink, paper]) {
  color.oninput = () => {
    color.nextElementSibling.textContent = color.value.toUpperCase();
    if (current) render();
  };
}
for (const radio of form.elements.size)
  radio.onchange = () => {
    if (current) render();
  };
function download(href, extension) {
  const link = document.createElement("a");
  link.download = downloadName(get("filename").value, extension);
  link.href = href;
  link.click();
}
get("png").onclick = () => download(canvas.toDataURL(), "png");
get("svg").onclick = () => {
  const href = URL.createObjectURL(
    new Blob([vector], { type: "image/svg+xml" }),
  );
  download(href, "svg");
  setTimeout(() => URL.revokeObjectURL(href), 30000);
};

get("copy").onclick = async () => {
  const version = ++copyVersion;
  const status = get("copy-status");
  if (!navigator.clipboard?.write || !window.ClipboardItem) {
    status.textContent =
      "Image copying is unavailable. Use Download PNG instead.";
    return;
  }

  status.textContent = "Copying image…";
  try {
    // Start the write during the click, even when PNG encoding is asynchronous.
    const png = new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) =>
          blob ? resolve(blob) : reject(new Error("PNG encoding failed")),
        "image/png",
      );
    });
    await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
    if (version === copyVersion)
      status.textContent = "QR image copied to clipboard.";
  } catch {
    if (version === copyVersion)
      status.textContent =
        "Could not copy the image. Use Download PNG instead.";
  }
};

get("reset-design").onclick = () => {
  const destination = url.value;
  form.reset();
  url.value = destination;
  paper.disabled = false;
  get("surface").hidden = true;
  canvas.classList.remove("checkerboard");
  get("margin-value").value = margin.value + " modules";
  for (const color of [ink, paper]) {
    color.nextElementSibling.textContent = color.value.toUpperCase();
  }
  if (submittedUrl) generate(false);
  else clear();
};

const theme = get("theme");
const root = document.documentElement;
theme.value = root.dataset.theme || "system";
theme.onchange = () => {
  if (theme.value === "system") delete root.dataset.theme;
  else root.dataset.theme = theme.value;
  try {
    if (theme.value === "system") localStorage.removeItem("linktile-theme");
    else localStorage.setItem("linktile-theme", theme.value);
  } catch {
    // The selected theme still applies for this page.
  }
};
