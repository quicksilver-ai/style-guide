import { createCanvas, ImageData, GlobalFonts } from "@napi-rs/canvas";
import { draw, defaults } from "./src/metal.ts";
import fs from "node:fs";
import { once } from "node:events";
GlobalFonts.registerFromPath(
  "node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  "Geist",
);
const canvas = createCanvas(1920, 1080),
  ctx = canvas.getContext("2d");
const mark = createCanvas(1024, 1024);
for (let i = 0; i < 120; i++) {
  const t = process.argv[2] ? 3 : i / 30;
  mark
    .getContext("2d")
    .putImageData(new ImageData(draw(1024, defaults, t), 1024, 1024), 0, 0);
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, 1920, 1080);
  if (t < 0.53) {
    const u = -860 + 1160 * t;
    const shift = Math.floor(Math.max(0, -u - 370));
    ctx.save();
    ctx.translate(-shift * 0.766, -shift * 0.643);
    mark
      .getContext("2d")
      .putImageData(
        new ImageData(draw(1024, defaults, t + shift / 1160), 1024, 1024),
        0,
        0,
      );
  }
  ctx.drawImage(mark, 448, -75);
  if (t < 0.53) ctx.restore();
  ctx.fillStyle = "white";
  ctx.font = "600 105px Geist";
  ctx.textAlign = "center";
  ctx.globalAlpha = Math.min(1, Math.max(0, (t - 1.2) * 2));
  ctx.fillText("Quicksilver", 960, 926);
  ctx.globalAlpha = 1;
  if (process.argv[2]) {
    fs.writeFileSync("../marks/axis.png", mark.toBuffer("image/png"));
    fs.writeFileSync("../motion/poster.png", canvas.toBuffer("image/png"));
    break;
  }
  if (!process.stdout.write(canvas.data())) await once(process.stdout, "drain");
}
