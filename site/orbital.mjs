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
const n = 1000,
  layer = createCanvas(n, n),
  lc = layer.getContext("2d");
lc.drawImage(logo, 100, 90, 800, 800);
const ref = lc.getImageData(0, 0, n, n).data;
const clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
// Signed chamfer distance gives the resting boundary and the thickness of the metal.
const field = new Float32Array(n * n),
  rest = field.slice(),
  height = field.slice();
function distance(inside) {
  const d = Float32Array.from(field, (_, k) =>
    ref[k * 4 + 3] > 110 === inside ? 999 : 0,
  );
  for (const s of [1, -1])
    for (let j = n + 1; j < n * n - n - 1; j++) {
      const k = s > 0 ? j : d.length - 1 - j;
      d[k] = Math.min(
        d[k],
        d[k - s] + 1,
        d[k - s * n] + 1,
        d[k - s * (n + 1)] + 1.414,
        d[k - s * (n - 1)] + 1.414,
      );
    }
  return d;
}
const inner = distance(true),
  outer = distance(false);
for (let k = 0; k < rest.length; k++) rest[k] = inner[k] - outer[k];
// Rolling spheres form curved liquid branches. Coordinates are in a 400 unit drawing.
const paths = [
  [
    [295, 125],
    [290, 178],
    [247, 212],
    [209, 210],
    [289, 55],
    [196, 54],
    [135, 96],
  ],
  [
    [87, 190],
    [123, 144],
    [188, 149],
    [209, 210],
    [55, 228],
    [82, 306],
    [138, 343],
  ],
  [
    [229, 304],
    [167, 293],
    [151, 240],
    [209, 210],
    [287, 320],
    [338, 285],
    [355, 223],
  ],
];
function bead(x, y, r) {
  x = 100 + 2 * x;
  y = 90 + 2 * y;
  const b = r + 38;
  for (let j = Math.max(0, Math.floor(y - b)); j < Math.min(n, y + b); j++) {
    const q = (j - y) ** 2;
    for (let i = Math.max(0, Math.floor(x - b)); i < Math.min(n, x + b); i++) {
      const k = j * n + i;
      field[k] = Math.max(field[k], r - Math.sqrt((i - x) ** 2 + q));
    }
  }
}
function frame(t) {
  field.fill(-38);
  for (const [index, path] of paths.entries()) {
    const u = t - 0.045 * index,
      fly = 1 - ease(u / 1.48),
      spread = ease((u - 0.55) / 1.45);
    const [a, ...points] = path;
    const dx = (a[0] - 205) * 0.75 * fly,
      dy = (a[1] - 208) * 0.75 * fly;
    for (const end of [0, 3]) {
      const [b, c, d] = points.slice(end, end + 3);
      for (let j = 0; j <= 110; j++) {
        const v = j / 110,
          w = 1 - v;
        const coord = (k) =>
          a[k] * w ** 3 +
          3 * b[k] * v * w * w +
          3 * c[k] * v * v * w +
          d[k] * v ** 3;
        const x = coord(0),
          y = coord(1);
        const radius = 111 - 34 * spread - 69 * v ** 1.45;
        bead(
          a[0] + dx + (x - a[0]) * spread,
          a[1] + dy + (y - a[1]) * spread,
          radius,
        );
      }
    }
  }
  const pixels = new Uint8ClampedArray(ref.length);
  for (let k = 0; k < field.length; k++) {
    const lag =
      0.28 *
      Math.min(1, Math.hypot((k % n) - 516, Math.floor(k / n) - 510) / 320);
    const p = ease((t - 1.64 - lag) / 1.12);
    const h = field[k] * (1 - p) + Math.max(-38, rest[k]) * p;
    height[k] = Math.sqrt(Math.max(0, h * (165 - h)));
    const a = k * 4;
    pixels[a + 3] = 255 * clamp(h + 0.5) * (1 - p ** 8) + ref[a + 3] * p ** 8;
  }
  for (let k = n; k < field.length - n; k++) {
    const a = 4 * k;
    if (!pixels[a + 3]) continue;
    const x = (height[k - 1] - height[k + 1]) / 2,
      y = (height[k - n] - height[k + n]) / 2;
    const m = 1 / Math.sqrt(1 + x * x + y * y);
    const v =
      2 * m * m * (0.36 * x - 0.87 * y + 0.21) -
      0.21 +
      0.12 * Math.sin((k % n) * 0.013 + t * 2);
    const l =
      14 +
      245 * Math.exp(-12 * (v - 0.52) ** 2) +
      195 * Math.exp(-35 * (v + 0.58) ** 2);
    const rim = Math.exp(-80 * (m - 0.32) ** 2);
    // Surface reflections settle from the junction outward as each branch cools.
    const p = ease(
      (t -
        1.55 -
        0.51 *
          Math.min(
            1,
            Math.hypot((k % n) - 516, Math.floor(k / n) - 510) / 340,
          )) /
        1.08,
    );
    pixels[a] = (l + 60 * rim) * (1 - p) + ref[a] * p;
    pixels[a + 1] = (l + 145 * rim) * (1 - p) + ref[a + 1] * p;
    pixels[a + 2] = (l * 1.05 + 222 * rim) * (1 - p) + ref[a + 2] * p;
  }
  lc.putImageData(new ImageData(pixels, n, n), 0, 0);
}
for (let i = 0; i < 288; i++) {
  const t = i / 60;
  if (i <= 190) frame(t);
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.drawImage(layer, 460, 40 - 105 * ease((t - 1.85) / 1.38));
  ctx.save();
  ctx.globalAlpha = ease((t - 2.78) / 0.82);
  ctx.fillStyle = "white";
  ctx.font = "600 105px Geist";
  ctx.textAlign = "center";
  ctx.fillText("Fusion Graph", 960, 933);
  ctx.restore();
  if (i === 287)
    writeFileSync("../motion/fusion-poster.png", canvas.toBuffer("image/png"));
  if (!process.stdout.write(canvas.data())) await once(process.stdout, "drain");
}
