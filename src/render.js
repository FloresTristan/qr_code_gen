// Paths use QR module units. The encoder marks function cells for every version.
export function modulePaths(modules, border, style) {
  const { size, data } = modules;
  let squares = "",
    curves = "";
  data.forEach((bit, i) => {
    if (!bit) return;
    const col = i % size,
      row = Math.floor(i / size);
    const x = col + border,
      y = row + border;
    if (style === "square" || modules.isReserved(row, col)) {
      squares += "M" + x + " " + y + "h1v1h-1z";
    } else if (style === "dotted") {
      curves += `M${x} ${y + 0.5}a.5 .5 0 1 0 1 0a.5 .5 0 1 0-1 0z`;
    } else {
      curves += `M${x + 0.25} ${y}h.5q.25 0 .25 .25v.5q0 .25-.25 .25h-.5q-.25 0-.25-.25v-.5q0-.25 .25-.25z`;
    }
  });
  return { squares, curves };
}

export function drawQR(
  canvas,
  modules,
  { width, border, dark, background, style },
) {
  const total = modules.size + 2 * border;
  const step = Math.floor(width / total);
  const inset = Math.floor((width - total * step) / 2);
  const { squares, curves } = modulePaths(modules, border, style);
  canvas.width = canvas.height = width;
  const ctx = canvas.getContext("2d");
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width}" viewBox="0 0 ${total} ${total}">`;
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, width);
    svg += `<rect width="100%" height="100%" fill="${background}"/>`;
  }
  // Snap raster cells to whole pixels while retaining scalable vector coordinates.
  ctx.save();
  ctx.setTransform(step, 0, 0, step, inset, inset);
  ctx.fillStyle = dark;
  ctx.fill(new Path2D(squares));
  svg += `<path shape-rendering="crispEdges" fill="${dark}" d="${squares}"/>`;
  if (curves) {
    ctx.fill(new Path2D(curves));
    svg += `<path fill="${dark}" d="${curves}"/>`;
  }
  ctx.restore();
  return { step, total, svg: svg + "</svg>" };
}
