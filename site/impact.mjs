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
// Impact redirects the incoming radial speed into a traveling liquid front.
const spray = Array.from({ length: 132 }, (_, i) => ({
  a: [-1.78, 0.14, 2.18][i % 3] + (rand() - 0.5) * 0.72,
  speed: 860 + rand() * 1440,
  delay: rand() * 0.072,
  size: 1 + rand() ** 3 * 10,
  life: 0.27 + rand() * 0.66,
}));
const wet = createCanvas(N, N),
  wc = wet.getContext("2d"),
  ink = wc.createImageData(N, N);
function jet(x, y, dx, dy, r, i) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(dy, dx));
  const length = r + Math.min(42, Math.hypot(dx, dy) * 0.34);
  ctx.drawImage(sprites[i % 24], -length, -r, length * 2, 2 * r);
  ctx.restore();
}
for (let f = 0; f < 222; f++) {
  const t = f / 60,
    dt = t - 1.43;
  const cy = 540 - 97 * smooth((dt - 0.25) / 0.94);
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, 1920, 1080);
  const tilt = 1.23 * (1 - smooth(t / 1.48));
  if (dt > 0) {
    const front = 32 + 1940 * dt - 1380 * dt * dt;
    for (const p of particles) {
      const depth = dt > 0.32 ? 100 : front - p.r;
      const alpha = smooth((depth + 12) / 38);
      if (!alpha) continue;
      for (let j = 0; j < 10; j++)
        for (let i = 0; i < 10; i++) {
          const k = ((p.y + j) * 800 + p.x + i) * 4;
          ink.data[k] = data[k];
          ink.data[k + 1] = data[k + 1];
          ink.data[k + 2] = data[k + 2];
          ink.data[k + 3] =
            data[k + 3] *
            (dt > 0.32
              ? 1
              : smooth(
                  (front - Math.hypot(p.dx + i - 5, p.dy + j - 5) + 8) / 25,
                ));
        }
    }
    if (dt < 0.37) wc.putImageData(ink, 0, 0);
    ctx.drawImage(wet, 550, cy - 418);
    for (const [i, p] of spray.entries()) {
      const u = dt - p.delay;
      if (u < 0 || u >= p.life) continue;
      const r = 30 + (p.speed * u) / (1 + 1.25 * u),
        a = p.a + 1.65 * u;
      const x = 960 + r * Math.cos(a),
        y = cy + r * Math.sin(a) + 120 * u * u;
      const size = p.size * (1 - smooth((u / p.life - 0.45) / 0.55));
      jet(x, y, x - (p.x ?? x), y - (p.y ?? y), size, i + f);
      p.x = x;
      p.y = y;
    }
  }
  for (const p of particles) {
    const u = dt - 0.065 * (p.lag - 0.32);
    if (u > 0.68) continue;
    let r, a, loose;
    if (u < 0) {
      const q = sat(1 + u / 1.5);
      loose = 1 - q ** 3;
      r = loose * p.orbit + 42 * loose * Math.sin(p.phase + t * 3);
      a =
        p.a -
        0.82 +
        1.8 * u -
        1.6 * (1 - q ** 4) +
        (p.phase - 3.14) * loose ** 2;
    } else {
      loose = 0;
      const travel = Math.min(1, u / 0.255);
      const wave = 1 - Math.exp(-9 * u) * Math.cos(11 * u);
      r = p.r * wave;
      a = p.a - 0.82 * (1 - travel) ** 2;
    }
    const b = r * Math.sin(a),
      w = loose * p.z * 320,
      z = b * Math.sin(tilt) + w * Math.cos(tilt);
    const scale = 1550 / (1550 - z * 0.68 + 200 * loose);
    const x = 960 + scale * r * Math.cos(a),
      y = cy + scale * (b * Math.cos(tilt) - w * Math.sin(tilt));
    const fade = smooth((u - 0.1 - 0.00054 * p.r) / 0.31);
    const size =
      p.size *
      scale *
      (1 - fade) *
      (0.5 + 0.5 * loose + 0.32 * smooth(u / 0.13));
    if (size > 0.3 && x > -60 && x < 1980 && y > -60 && y < 1140)
      jet(
        x,
        y,
        x - (p.lastX ?? x),
        y - (p.lastY ?? y),
        size,
        Math.floor(p.phase * 4 + t * 12),
      );
    p.lastX = x;
    p.lastY = y;
  }
  ctx.globalAlpha = smooth((dt - 0.63) / 0.48);
  ctx.fillStyle = "white";
  ctx.font = "600 105px Geist";
  ctx.textAlign = "center";
  ctx.fillText("Fusion Graph", 960, 928 + 25 * (1 - ctx.globalAlpha));
  ctx.globalAlpha = 1;
  if (!process.stdout.write(canvas.data())) await once(process.stdout, "drain");
}
