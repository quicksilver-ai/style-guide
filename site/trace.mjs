import {
  createCanvas,
  loadImage,
  ImageData,
  GlobalFonts,
} from "@napi-rs/canvas";
import { once } from "node:events";
GlobalFonts.registerFromPath(
  "node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  "Geist",
);
const logo = await loadImage("../marks/fusion-graph.png");
const canvas = createCanvas(1920, 1080),
  ctx = canvas.getContext("2d");
// Catmull-Rom paths. Incoming jets turn into the three strokes at the narrow tips.
const paths = [
  [
    [-390, 240],
    [-186, 260],
    [-35, 238],
    [66, 171],
    [130, 98],
    [190, 74],
    [251, 85],
    [290, 125],
    [284, 167],
    [249, 200],
    [208, 210],
  ],
  [
    [355, 560],
    [340, 495],
    [280, 414],
    [212, 373],
    [137, 342],
    [93, 298],
    [81, 237],
    [87, 193],
    [130, 167],
    [180, 173],
    [208, 210],
  ],
  [
    [677, -64],
    [544, -55],
    [448, -9],
    [389, 88],
    [352, 217],
    [325, 269],
    [270, 302],
    [211, 298],
    [176, 271],
    [175, 233],
    [208, 210],
  ],
];
const clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
function position(path, v) {
  v = Math.max(0, Math.min(9.99999, v));
  const i = Math.floor(v),
    f = v - i;
  return [0, 1].map((k) => {
    const [a, b, c, d] = [-1, 0, 1, 2].map(
      (j) => path[Math.max(0, Math.min(10, i + j))][k],
    );
    return (
      (2 * b +
        (c - a) * f +
        (2 * a - 5 * b + 4 * c - d) * f * f +
        (3 * b - a - 3 * c + d) * f * f * f) /
      2
    );
  });
}
const n = 960,
  layer = createCanvas(n, n),
  lc = layer.getContext("2d");
lc.drawImage(logo, 80, 80, 800, 800);
const ref = lc.getImageData(0, 0, n, n).data;
// First contact with a moving, round wetting front. No interpolation of silhouettes.
const nearest = new Float32Array(n * n).fill(9999);
const arrival = new Float32Array(n * n).fill(99);
for (const [id, path] of paths.entries()) {
  for (let j = 0; j <= 420; j++) {
    const v = 4 + (j * 6) / 420,
      [x, y] = position(path, v).map((a) => 80 + a * 2);
    for (
      let b = Math.max(0, Math.floor(y - 195));
      b < Math.min(n, y + 195);
      b++
    )
      for (
        let a = Math.max(0, Math.floor(x - 195));
        a < Math.min(n, x + 195);
        a++
      ) {
        const k = b * n + a;
        if (!ref[4 * k + 3]) continue;
        const d = Math.sqrt((x - a) ** 2 + (y - b) ** 2);
        const time = 0.69 + id * 0.072 + (v - 4) * 0.205 + d / 610;
        if (d < nearest[k]) {
          nearest[k] = d;
          arrival[k] = time;
        }
      }
  }
}
const pixels = new Uint8ClampedArray(ref);
function deposit(t) {
  for (let k = 0; k < arrival.length; k++) {
    const age = t - arrival[k],
      a = k * 4;
    if (age < 0) {
      pixels[a + 3] = 0;
      continue;
    }
    const edge = Math.exp(-((age - 0.035) ** 2) / 0.00076);
    for (let j = 0; j < 3; j++)
      pixels[a + j] = ref[a + j] + edge * (235 - ref[a + j]) * 0.72;
    pixels[a + 3] = ref[a + 3] * ease(age / 0.027);
  }
  lc.putImageData(new ImageData(pixels, n, n), 0, 0);
}
const W = 1920,
  H = 1080,
  field = new Float32Array(W * H),
  jets = createCanvas(W, H),
  jc = jets.getContext("2d");
function bead(x, y, r) {
  if (r < 0.5) return;
  for (let j = Math.max(0, Math.floor(y - r)); j < Math.min(H, y + r); j++) {
    const h = r * r - (y - j) ** 2;
    for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(W, x + r); i++) {
      const k = j * W + i,
        v = h - (x - i) ** 2;
      if (v > 0) field[k] = Math.max(field[k], v);
    }
  }
}
function streams(t, cx, cy, scale) {
  field.fill(0);
  let left = W,
    right = 0,
    top = H,
    bottom = 0;
  for (const [id, path] of paths.entries()) {
    for (let j = 0; j < 235; j++) {
      const u = t - id * 0.072 - j * 0.0017;
      const v = 4 + (u - 0.74) * (u < 0.74 ? 5.8 : 4.88);
      if (v < 0 || v > 10.2) continue;
      const [x, y] = position(path, v);
      const tail = 1 - j / 235;
      const radius =
        (47 - 26 * ease((v - 2) / 2) + 36 * ease((v - 4) / 2)) *
        (1 - ease((v - 7.2) / 3)) *
        tail ** 1.35;
      const X = cx + scale * (x - 208),
        Y = cy + scale * (y - 210);
      bead(X, Y, (radius * scale) / 2);
      left = Math.min(left, X - 100);
      right = Math.max(right, X + 100);
      top = Math.min(top, Y - 100);
      bottom = Math.max(bottom, Y + 100);
    }
    for (let j = 0; j < 11; j++) {
      const u = t - id * 0.072 - 0.08 - j * 0.029,
        v = 4 + (u - 0.74) * (u < 0.74 ? 5.8 : 4.88);
      if (v < 0 || v > 8) continue;
      const [x, y] = position(path, v),
        drift = Math.sin(j * 74 + id) * 30;
      bead(
        cx + scale * (x - 208 + drift),
        cy + scale * (y - 210 + Math.cos(j * 17) * 28),
        (4 + (j % 4)) * scale * 0.67 * (1 - ease((v - 4) / 3)),
      );
    }
  }
  const rgba = new Uint8ClampedArray(W * H * 4);
  for (let y = Math.max(1, Math.floor(top)); y < Math.min(H - 1, bottom); y++)
    for (
      let x = Math.max(1, Math.floor(left));
      x < Math.min(W - 1, right);
      x++
    ) {
      const k = y * W + x;
      if (field[k] <= 0) continue;
      const a = (Math.sqrt(field[k - 1]) - Math.sqrt(field[k + 1])) / 2,
        b = (Math.sqrt(field[k - W]) - Math.sqrt(field[k + W])) / 2;
      const z = 1 / Math.sqrt(1 + a * a + b * b),
        v =
          2 * z * z * (0.33 * a - 0.91 * b + 0.38) -
          0.38 +
          0.15 * Math.sin(0.013 * x + t * 4);
      const l =
        14 +
        252 * Math.exp(-11 * (v - 0.48) ** 2) +
        188 * Math.exp(-32 * (v + 0.64) ** 2);
      const rim = Math.exp(-56 * (z - 0.31) ** 2);
      rgba.set([l + 94 * rim, l + 174 * rim, l * 1.06 + 244 * rim, 255], 4 * k);
    }
  jc.putImageData(new ImageData(rgba, W, H), 0, 0);
  ctx.drawImage(jets, 0, 0);
}
for (let i = 0; i < 210; i++) {
  const t = i / 60 + 0.29,
    scale = 2 + 1.25 * (1 - ease(t / 2.25)),
    cy = 540 - 95 * ease((t - 1.74) / 0.83);
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, W, H);
  if (t > 0.6) {
    deposit(t);
    ctx.drawImage(
      layer,
      960 - 248 * scale,
      cy - 250 * scale,
      480 * scale,
      480 * scale,
    );
  }
  if (t < 2.65) streams(t, 960, cy, scale);
  ctx.save();
  ctx.globalAlpha = ease((t - 2.14) / 0.54);
  ctx.font = "600 105px Geist";
  ctx.textAlign = "center";
  ctx.fillStyle = "white";
  ctx.fillText("Fusion Graph", 960, 926 + 28 * (1 - ctx.globalAlpha));
  ctx.restore();
  if (!process.stdout.write(canvas.data())) await once(process.stdout, "drain");
}
