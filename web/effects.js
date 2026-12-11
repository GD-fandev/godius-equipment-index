// Numerical port of GodiNavi source/catalog_glow.py. Colors use straight RGBA,
// not Canvas' premultiplied interpolation or source-over additive approximation.
const F = Math.fround;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const evenRound = n => {
  const floor = Math.floor(n), fraction = n - floor;
  return fraction === .5 ? floor + (floor % 2) : Math.round(n);
};
const quantize = n => F(evenRound(F(clamp(n, 0, 1) * 255)) / 255);
export function texture(width, height, bytes) {
  return {width, height, pixels: Float32Array.from(bytes, n => n / 255)};
}
export function rgba(rgb, width, height) {
  const bytes = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    for (let c = 0; c < 3; c++) bytes[i * 4 + c] = Math.trunc(clamp(F(rgb[i * 3 + c] * 255), 0, 255));
    bytes[i * 4 + 3] = 255;
  }
  return bytes;
}
function sample(t, x, y, edgeClamp = false) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const out = [0, 0, 0, 0];
  for (let ox = 0; ox < 2; ox++) for (let oy = 0; oy < 2; oy++) {
    let xx = ix + ox, yy = iy + oy;
    if (!edgeClamp && (xx < 0 || xx >= t.width || yy < 0 || yy >= t.height)) continue;
    xx = clamp(xx, 0, t.width - 1); yy = clamp(yy, 0, t.height - 1);
    const weight = (ox ? fx : 1 - fx) * (oy ? fy : 1 - fy), offset = (yy * t.width + xx) * 4;
    for (let c = 0; c < 4; c++) out[c] = F(out[c] + t.pixels[offset + c] * weight);
  }
  return out;
}
function addPixel(rgb, offset, color, opacity, tint) {
  const alpha = F(color[3] * F(opacity));
  for (let c = 0; c < 3; c++) {
    const colored = F(color[c] * F(tint[c]));
    rgb[offset + c] = quantize(F(rgb[offset + c] + F(colored * alpha)));
  }
}
export function outlinePasses(p) {
  if (p.kind !== 'weapon') return [[p.width, p.alpha]];
  const r = Math.max(3.25, p.width);
  return [[1, p.alpha * .95], [r * .55, p.alpha * .65], [r, p.alpha * 1.15], [.5, p.alpha * .55]];
}
export function addOutline(rgb, t, p) {
  if (!p?.enabled) return;
  const tint = p.rgb_float || p.rgb.map(n => n / 255);
  for (const [radius, alpha] of outlinePasses(p)) {
    const diagonal = radius * .7071;
    const offsets = [[-radius, 0], [radius, 0], [0, -radius], [0, radius]];
    if (p.directions === 8) offsets.push([-diagonal, -diagonal], [diagonal, -diagonal], [-diagonal, diagonal], [diagonal, diagonal]);
    for (const [dx, dy] of offsets) {
      for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) {
        const color = sample(t, F(x - F(dx)), F(y - F(dy)));
        if (color[3]) addPixel(rgb, (y * t.width + x) * 3, color, alpha, tint);
      }
    }
  }
}
export function compose(layerTextures, presets, background = [21, 19, 16]) {
  const {width, height} = layerTextures[0], rgb = new Float32Array(width * height * 3);
  for (let i = 0; i < width * height; i++) for (let c = 0; c < 3; c++) {
    rgb[i * 3 + c] = background.pixels ? background.pixels[i * 4 + c] : background[c] / 255;
  }
  // Preserve preset order (body, then weapon), independent of front/back order.
  for (const [index, p] of presets) addOutline(rgb, layerTextures[index], p);
  for (let index = 0; index < layerTextures.length; index++) {
    const t = layerTextures[index], p = presets.get(index);
    for (let i = 0; i < width * height; i++) {
      const a = t.pixels[i * 4 + 3];
      for (let c = 0; c < 3; c++) rgb[i * 3 + c] = quantize(F(F(t.pixels[i * 4 + c] * a) + F(rgb[i * 3 + c] * F(1 - a))));
      if (p?.enabled && p.kind === 'weapon') addPixel(rgb, i * 3, t.pixels.subarray(i * 4, i * 4 + 4), Math.min(.45, p.alpha * .5), p.rgb_float);
    }
  }
  return rgb;
}
export function itemOutline(t, p) {
  if (!p?.enabled) return Uint8ClampedArray.from(t.pixels, n => Math.round(n * 255));
  const bytes = rgba(compose([t], new Map([[0, p]]), [0, 0, 0]), t.width, t.height);
  for (let i = 0; i < t.width * t.height; i++) {
    const k = i * 4, a = Math.max(F(Math.max(bytes[k], bytes[k + 1], bytes[k + 2]) / 255), t.pixels[k + 3]);
    for (let c = 0; c < 3; c++) bytes[k + c] = a ? Math.trunc(clamp(F(bytes[k + c] / a), 0, 255)) : 0;
    bytes[k + 3] = Math.trunc(a * 255);
  }
  return bytes;
}
export function visibility(layers, index) {
  const mask = new Float32Array(layers[0].width * layers[0].height).fill(1);
  for (const t of layers.slice(index + 1)) for (let i = 0; i < mask.length; i++) mask[i] = F(mask[i] * F(1 - t.pixels[i * 4 + 3]));
  return mask;
}
export function weaponSegment(weapon, body, type) {
  const {width: w, height: h} = weapon, points = [];
  const bodyAt = (x, y) => x >= 0 && y >= 0 && x < w && y < h && body.pixels[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (weapon.pixels[(y * w + x) * 4 + 3] > 0 && !bodyAt(x, y) && !bodyAt(x - 1, y) && !bodyAt(x + 1, y) && !bodyAt(x, y - 1) && !bodyAt(x, y + 1)) points.push([w - 1 - x, y]);
  }
  if (points.length < 2) return null;
  const center = [0, 1].map(c => F(points.reduce((sum, p) => sum + p[c], 0) / points.length));
  const delta = points.map(p => [F(p[0] - center[0]), F(p[1] - center[1])]);
  let ends;
  if (String(type) === '27') {
    const radius = Math.max(4, 2 * Math.sqrt(delta.reduce((sum, p) => sum + p[0] ** 2 + p[1] ** 2, 0) / points.length));
    ends = [[center[0] - radius, center[1]], [center[0] + radius, center[1]]];
  } else {
    const cov = (a, b) => delta.reduce((s, p) => s + p[a] * p[b], 0) / points.length;
    const xx = cov(0, 0), xy = cov(0, 1), yy = cov(1, 1);
    const eigen = (xx + yy + Math.sqrt((xx - yy) ** 2 + 4 * xy ** 2)) / 2;
    let axis = Math.abs(xy) > 1e-8 ? [eigen - yy, xy] : xx >= yy ? [1, 0] : [0, 1];
    const length = Math.hypot(...axis); axis = axis.map(n => F(n / length));
    const dot = (a, b) => F(F(a[0] * b[0]) + F(a[1] * b[1]));
    const projection = delta.map(p => dot(p, axis)), low = Math.min(...projection), high = Math.max(...projection);
    const along = v => center.map((n, c) => F(n + F(v * axis[c])));
    ends = [along(low), along(high)];
    if (['2', '3', '4', '5'].includes(String(type))) {
      const outerHigh = dot(ends[1], ends[1]) >= dot(ends[0], ends[0]);
      const outer = projection.map((n, i) => [n, i]).filter(([n]) => outerHigh ? n >= F(high - F(F(high - low) * F(.3))) : n <= F(low + F(F(high - low) * F(.3))));
      const perpendicular = [-axis[1], axis[0]], transverse = outer.map(([, i]) => dot(delta[i], perpendicular));
      const mean = F(outer.reduce((s, [n]) => s + n, 0) / outer.length), anchor = along(mean);
      ends = [Math.min(...transverse), Math.max(...transverse)].map(v => anchor.map((n, c) => F(n + F(perpendicular[c] * v))));
    } else {
      if (dot(ends[0], ends[0]) > dot(ends[1], ends[1])) ends.reverse();
      ends[0] = ends[0].map((n, c) => F(n + F(F(ends[1][c] - n) * F(.1))));
    }
  }
  return ends.flatMap(([x, y]) => [w - 1 - Math.trunc(x + .5), Math.trunc(y + .5)]);
}
export class Sparkles {
  constructor(preset, bounds, segment = null, random = Math.random) {
    this.preset = preset; this.bounds = bounds; this.segment = segment; this.random = random; this.particles = [];
  }
  uniform(low = 0, high = 1) { return low + (high - low) * ((Math.floor(this.random() * 32768) % 10000) / 10000); }
  step(elapsed) {
    const dt = clamp(elapsed, 0, .1), p = this.preset;
    this.particles = this.particles.filter(particle => (particle.remaining -= dt) > 0);
    if (dt * p.rate <= this.uniform() || this.particles.length >= p.count) return;
    let x, y;
    if (this.segment) {
      const [ax, ay, bx, by] = this.segment, dx = bx - ax, dy = by - ay, length = Math.hypot(dx, dy);
      if (length < 2) return;
      const along = this.uniform();
      x = ax + along * dx + this.uniform(-4, 4) * (-dy / length);
      y = ay + along * dy + this.uniform(-4, 4) * (dx / length);
    } else {
      const [x0, y0, x1, y1] = this.bounds;
      x = (x0 + x1) / 2 + this.uniform(-(x1 - x0) * .1, (x1 - x0) * .1);
      y = y0 + (y1 - y0) * .45 + this.uniform(-(y1 - y0) * .1, (y1 - y0) * .1);
    }
    const size = p.size * this.uniform(.6, 1.4), life = p.life * this.uniform(.7, 1.3);
    this.particles.push({x, y, size, life, remaining: life});
  }
  draw(rgb, width, height, t, mask) {
    for (const p of this.particles) {
      const ratio = p.remaining / p.life, size = p.size * ratio;
      if (size <= .5) continue;
      const left = p.x - size / 2, top = p.y - size / 2;
      for (let y = Math.max(0, Math.ceil(top - .5)); y < Math.min(height, Math.ceil(top + size - .5)); y++) {
        for (let x = Math.max(0, Math.ceil(left - .5)); x < Math.min(width, Math.ceil(left + size - .5)); x++) {
          const color = sample(t, (x + .5 - left) / size * t.width - .5, (y + .5 - top) / size * t.height - .5, true);
          if (mask) color[3] = F(color[3] * mask[y * width + x]);
          addPixel(rgb, (y * width + x) * 3, color, .9 * Math.min(1, ratio / .3), this.preset.rgb);
        }
      }
    }
  }
}
