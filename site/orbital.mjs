import {
  createCanvas,
  loadImage,
  ImageData,
  GlobalFonts,
} from "@napi-rs/canvas";
import { once } from "node:events";
import { writeFileSync } from "node:fs";
GlobalFonts.registerFromPath(
  "node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  "Geist",
);
const logo = await loadImage("../marks/fusion-graph.png");
const canvas = createCanvas(1920, 1080),
  ctx = canvas.getContext("2d");
const n = 1120,
  layer = createCanvas(n, n),
  field = new Float32Array(n * n);
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
// Smooth union of overlapping beads, with a tapered wake on each trajectory.
function bead(x, y, r) {
  x += n / 2;
  y += n / 2;
  for (
    let j = Math.max(0, Math.floor(y - r));
    j <= Math.min(n - 1, y + r);
    j++
  ) {
    const q = r * r - (j - y) ** 2;
    for (
      let i = Math.max(0, Math.floor(x - r));
      i <= Math.min(n - 1, x + r);
      i++
    ) {
      const v = q - (i - x) ** 2,
        k = j * n + i;
      if (v > 0)
        field[k] =
          Math.max(field[k], v) +
          Math.max(0, 550 - Math.abs(field[k] - v)) ** 2 / 2200;
    }
  }
}
function fluid(t) {
  field.fill(0);
  const p = clamp(t / 1.85);
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 156; b++) {
      const f = b / 155,
        angle = (a * 2 * Math.PI) / 3 + 4.7 * p + 1.7 * p * p - f * 1.72;
      const radius = 495 - 460 * p + f * 190 * p;
      const size =
        (68 + 22 * p) * (1 - f) ** 0.81 * ease((p - 0.31 * f) / 0.19);
      bead(radius * Math.cos(angle), radius * Math.sin(angle), size);
    }
    for (let i = 1; i <= 5; i++) {
      const angle =
        (a * 2 * Math.PI) / 3 + 4.7 * p + 1.7 * p * p - 1.35 - i * 0.128;
      const r = 495 - 270 * p + 33 * Math.sin(i * 9 + a) * p;
      bead(
        r * Math.cos(angle),
        r * Math.sin(angle),
        (14 - 2 * i) * ease((p - 0.24) / 0.22),
      );
    }
  }
  const pixels = new Uint8ClampedArray(n * n * 4);
  for (let k = n; k < n * n - n; k++) {
    if (!field[k]) continue;
    const z = Math.sqrt(field[k]),
      x = (Math.sqrt(field[k - 1]) - Math.sqrt(field[k + 1])) / 2,
      y = (Math.sqrt(field[k - n]) - Math.sqrt(field[k + n])) / 2;
    const m = 1 / Math.sqrt(1 + x * x + y * y),
      v =
        2 * m * m * (0.36 * x - 0.87 * y + 0.21) -
        0.21 +
        0.12 * Math.sin((k % n) * 0.013 + t * 2);
    const light =
      14 +
      245 * Math.exp(-12 * (v - 0.52) ** 2) +
      195 * Math.exp(-35 * (v + 0.58) ** 2);
    const rim = Math.exp(-80 * (m - 0.32) ** 2);
    pixels.set(
      [light + 60 * rim, light + 145 * rim, light * 1.05 + 222 * rim, 255],
      4 * k,
    );
  }
  layer.getContext("2d").putImageData(new ImageData(pixels, n, n), 0, 0);
}
for (let i = 0; i < 144; i++) {
  const t = i / 30,
    blend = ease((t - 1.65) / 0.44),
    settle = ease((t - 1.65) / 1.1);
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.save();
  ctx.translate(960, 540 - 105 * settle);
  if (blend < 1) {
    fluid(t);
    ctx.globalAlpha = 1 - blend;
    ctx.drawImage(layer, -560, -560);
  }
  ctx.globalAlpha = blend;
  ctx.drawImage(logo, -400, -410, 800, 800);
  ctx.globalAlpha = 1;
  const flash = Math.exp(-55 * (t - 1.87) ** 2);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 390);
  glow.addColorStop(0, "rgba(255,255,255," + flash + ")");
  glow.addColorStop(0.33, "rgba(176,222,255," + flash * 0.76 + ")");
  glow.addColorStop(1, "rgba(80,160,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(-400, -400, 800, 800);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = ease((t - 2.3) / 0.64);
  ctx.fillStyle = "white";
  ctx.font = "600 105px Geist";
  ctx.textAlign = "center";
  ctx.fillText("Fusion Graph", 960, 933);
  ctx.restore();
  if (i === 143)
    writeFileSync("../motion/fusion-poster.png", canvas.toBuffer("image/png"));
  if (!process.stdout.write(canvas.data())) await once(process.stdout, "drain");
}
