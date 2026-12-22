export const defaults = {
  angle: 40,
  radius: 245,
  tube: 62,
  tail: 421,
  bead: 21,
};
const sat = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => sat(x) ** 2 * (3 - 2 * sat(x));
// Smooth union of implicit surfaces. All lengths in 1024-unit artboard coordinates.
function join(a: number, b: number, k: number) {
  return Math.max(a, b) + Math.max(k - Math.abs(a - b), 0) ** 2 / (4 * k);
}
export function draw(n: number, p = defaults, t = 3) {
  const rgba = new Uint8ClampedArray(n * n * 4),
    h = new Float32Array(n * n);
  const c = Math.cos((p.angle * Math.PI) / 180),
    s = Math.sin((p.angle * Math.PI) / 180);
  const hit = t - 0.53,
    release = ease(hit / 0.65),
    extend = ease((hit - 0.39) / 0.48);
  const wobble = hit > 0 ? Math.sin(hit * 17) * Math.exp(-hit * 3.7) : 0;
  const r = p.radius * (1 + 0.19 * wobble),
    w = p.tube * (1 + 0.32 * wobble);
  const drop = -860 + 1160 * t,
    tip = r + (p.tail - r) * extend;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * 1024) / n - 512,
        y = ((j + 0.5) * 1024) / n - 512;
      const u = x * c + y * s,
        v = y * c - x * s,
        d = Math.sqrt(u * u + v * v);
      const ripple = Math.sin(v * 0.031 + hit * 5) * wobble * 22;
      const ring = w - Math.abs(d - r + ripple);
      // Two wave fronts race around the ring from the entry point.
      const front = Math.PI * release;
      const arc =
        u <= -d * Math.cos(front)
          ? ring
          : w -
            Math.hypot(
              u + r * Math.cos(front),
              Math.abs(v) - r * Math.sin(front),
            );
      let f = hit < 0 ? -999 : arc;
      const back = Math.max(0, -u - r);
      const neck = 13 + 38 * Math.exp(-back / 32);
      if (hit >= 0)
        f = join(
          f,
          Math.min(
            neck - Math.abs(v),
            -u - r + 38,
            u + r + 114 - 150 * (1 - ease(hit / 0.14)),
          ),
          37,
        );
      if (hit >= 0)
        f = join(f, 32 * ease(hit / 0.1) - Math.hypot(u + r + 111, v), 22);
      if (hit < 0.2)
        f = join(
          f,
          76 * (1 - ease(hit / 0.2)) - Math.hypot((u - drop) * 0.68, v),
          42,
        );
      if (extend > 0) {
        const width = extend * (12 + 57 * sat((tip - u) / (tip - r + 45)));
        f = join(
          f,
          width - Math.hypot(v, Math.max(0, u - tip, r - 54 - u)),
          32 * extend,
        );
        f = join(f, p.bead * extend - Math.hypot(u - tip, v), 18);
      }
      h[j * n + i] = Math.sqrt(Math.max(0, f * (2 * w - 0.88 * f)));
    }
  // Reflect studio softboxes off the surface normals.
  for (let a = n; a < h.length - n; a++) {
    if (!h[a]) continue;
    const x = ((h[a - 1] - h[a + 1]) * n) / 2048,
      y = ((h[a - n] - h[a + n]) * n) / 2048;
    const z = 1 / Math.sqrt(1 + x * x + y * y);
    const l =
      2 * z * z * (0.37 * x - 0.82 * y + 0.24) -
      0.24 +
      0.09 * Math.sin(((a % n) * 8) / n + Math.min(t, 2.7) * 2);
    const light =
      0.045 +
      0.91 * Math.exp(-((l - 0.55) ** 2) * 8) +
      0.72 * Math.exp(-((l + 0.52) ** 2) * 48);
    const rim = Math.exp(-((z - 0.34) ** 2) * 70);
    rgba.set(
      [
        255 * light + 85 * rim,
        260 * light + 170 * rim,
        269 * light + 235 * rim,
        255,
      ],
      4 * a,
    );
  }
  return rgba;
}
