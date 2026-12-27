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
const N = 800,
  plate = createCanvas(N, N),
  pc = plate.getContext("2d");
pc.drawImage(logo, 0, 0, N, N);
const data = pc.getImageData(0, 0, N, N).data;
let seed = 347;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const particles = [],
  tau = Math.PI * 2;
const sat = (x) => Math.min(1, Math.max(0, x)),
  smooth = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
for (let y = 0; y < N; y += 10)
  for (let x = 0; x < N; x += 10) {
    let mass = 0;
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 10; i++) mass += data[4 * ((y + j) * N + x + i) + 3];
    if (mass < 60) continue;
    const dx = x + 5 - 410,
      dy = y + 5 - 418,
      r = Math.hypot(dx, dy);
    particles.push({
      x,
      y,
      dx,
      dy,
      r,
      a: Math.atan2(dy, dx),
      orbit: 180 + rand() * 1060,
      z: rand() * 2 - 1,
      phase: rand() * tau,
      spin: rand() * 0.95 + 0.62,
      size: 1.4 + rand() ** 5 * 13,
      lag: 0.28 * rand() + (0.49 * r) / 380,
    });
  }
const sprites = [];
for (let i = 0; i < 24; i++) {
  const ball = createCanvas(80, 80),
    b = ball.getContext("2d"),
    im = b.createImageData(80, 80);
  for (let k = 0; k < 6400; k++) {
    const x = ((k % 80) - 39.5) / 39,
      y = (Math.floor(k / 80) - 39.5) / 39;
    const z = Math.sqrt(1 - x * x - y * y);
    if (!z) continue;
    const v =
      2 * z * (0.4 * x - 0.84 * y + 0.3 * z) -
      0.3 +
      0.22 * Math.sin((i * tau) / 24 + x * 3);
    const l =
        8 +
        248 * Math.exp(-10 * (v - 0.45) ** 2) +
        210 * Math.exp(-25 * (v + 0.62) ** 2),
      rim = Math.exp(-45 * (z - 0.29) ** 2);
    im.data.set(
      [l + 100 * rim, l + 165 * rim, l * 1.1 + 220 * rim, 255],
      k * 4,
    );
  }
  b.putImageData(im, 0, 0);
  sprites.push(ball);
}
for (let f = 0; f < 264; f++) {
  const t = f / 60;
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, 1920, 1080);
  const cy = 540 - 97 * smooth((t - 2.1) / 1.1);
  const tilt = 1.27 * (1 - smooth((t - 0.6) / 2.25));
  for (const p of particles) {
    const q = sat((t - p.lag) / 2.63),
      loose = 1 - smooth(q);
    const angle =
      p.a - (2.63 + p.lag - t) * loose * 2.45 - p.phase * loose ** 3;
    const radius =
      p.r + loose * (p.orbit - p.r) + Math.sin(2 * t + p.phase) * loose * 54;
    const u = radius * Math.cos(angle),
      v = radius * Math.sin(angle),
      w = loose * p.z * 335;
    const depth = v * Math.sin(tilt) + w * Math.cos(tilt);
    const perspective = 1550 / (1750 - depth * 0.68 + 200 * loose - 200);
    p.X = 960 + u * perspective;
    p.Y = cy + (v * Math.cos(tilt) - w * Math.sin(tilt)) * perspective;
    p.depth = depth;
    p.scale = perspective;
    p.q = q;
  }
  particles.sort((a, b) => a.depth - b.depth);
  for (const p of particles) {
    const { X, Y, q } = p;
    const join = smooth((q - 0.76) / 0.24);
    const x = X + (970 - 10 + p.dx - X) * join,
      y = Y + (cy + p.dy - Y) * join;
    if (x < -100 || x > 2020 || y < -100 || y > 1180) continue;
    const size = (p.size * (1 - join) + 6 * join) * p.scale;
    if (join < 1) {
      const vx = x - (p.lastX ?? x),
        vy = y - (p.lastY ?? y);
      const steps = f
        ? Math.min(10, 1 + Math.floor(Math.hypot(vx, vy) / 6))
        : 1;
      ctx.globalAlpha = (1 - join) / Math.sqrt(steps);
      const ball = sprites[Math.floor(((p.phase + t * 3) * 24) / tau) % 24];
      for (let j = 0; j < steps; j++)
        ctx.drawImage(
          ball,
          x - size - (vx * j * 0.55) / steps,
          y - size - (vy * j * 0.55) / steps,
          size * 2,
          size * 2,
        );
    }
    if (join > 0) {
      ctx.globalAlpha = join;
      ctx.drawImage(
        plate,
        p.x,
        p.y,
        10,
        10,
        Math.round(x - 5),
        Math.round(y - 5),
        10,
        10,
      );
    }
    p.lastX = x;
    p.lastY = y;
  }
  ctx.globalAlpha = smooth((t - 2.86) / 0.63);
  ctx.fillStyle = "white";
  ctx.font = "600 105px Geist";
  ctx.textAlign = "center";
  ctx.fillText("Fusion Graph", 960, 928 + 25 * (1 - ctx.globalAlpha));
  ctx.globalAlpha = 1;
  if (!process.stdout.write(canvas.data())) await once(process.stdout, "drain");
}
