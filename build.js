import { build } from "esbuild";
import { cp, copyFile } from "node:fs/promises";
await cp("public", "dist", { recursive: true });
const font = "node_modules/@fontsource-variable/dm-sans/";
await copyFile(font + "files/dm-sans-latin-wght-normal.woff2", "dist/dm.woff2");
await copyFile(font + "LICENSE", "dist/font-license.txt");
await copyFile("node_modules/qrcode/license", "dist/qrcode-license.txt");
await copyFile("LICENSE", "dist/license.txt");
await build({
  entryPoints: ["src/app.js"],
  outfile: "dist/app.js",
  bundle: true,
  minify: true,
});
await copyFile(
  "node_modules/dijkstrajs/LICENSE.md",
  "dist/dijkstra-license.txt",
);
await copyFile("node_modules/jsqr/LICENSE", "dist/jsqr-license.txt");
for (const file of ["LICENSE", "LICENSE.Apache"]) {
  await copyFile(
    "node_modules/libphonenumber-js/" + file,
    "dist/libphonenumber-" + file + ".txt",
  );
}
