/**
 * Generates Ninaivu PWA PNG icons (192x192, 512x512, and 512x512 maskable)
 * using the exact 3x3 sikku kolam geometry with zero external dependencies.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const OUTPUT_DIR = path.resolve(process.cwd(), 'public', 'icons');
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter None
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function cubicPoint(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  };
}

function sampleSegment(p0, p1, p2, p3, steps = 40) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    pts.push(cubicPoint(p0, p1, p2, p3, i / steps));
  }
  return pts;
}

function buildSikkuKolamPolylines() {
  // Exact 3x3 sikku kolam normalized coordinates [0, 1] with C1-smooth tangents
  // Loop 1: Outer corners + inner edges
  const loop1Segments = [
    // Top-left corner outer cap: (0.25, 0.375) -> (0.375, 0.25)
    [{ x: 0.25, y: 0.375 }, { x: 0.03, y: 0.239 }, { x: 0.239, y: 0.03 }, { x: 0.375, y: 0.25 }],
    // Top edge inner trough: (0.375, 0.25) -> (0.625, 0.25)
    [{ x: 0.375, y: 0.25 }, { x: 0.44, y: 0.355 }, { x: 0.56, y: 0.355 }, { x: 0.625, y: 0.25 }],
    // Top-right corner outer cap: (0.625, 0.25) -> (0.75, 0.375)
    [{ x: 0.625, y: 0.25 }, { x: 0.761, y: 0.03 }, { x: 0.97, y: 0.239 }, { x: 0.75, y: 0.375 }],
    // Right edge inner arc: (0.75, 0.375) -> (0.75, 0.625)
    [{ x: 0.75, y: 0.375 }, { x: 0.645, y: 0.44 }, { x: 0.645, y: 0.56 }, { x: 0.75, y: 0.625 }],
    // Bottom-right corner outer cap: (0.75, 0.625) -> (0.625, 0.75)
    [{ x: 0.75, y: 0.625 }, { x: 0.97, y: 0.761 }, { x: 0.761, y: 0.97 }, { x: 0.625, y: 0.75 }],
    // Bottom edge inner peak: (0.625, 0.75) -> (0.375, 0.75)
    [{ x: 0.625, y: 0.75 }, { x: 0.56, y: 0.645 }, { x: 0.44, y: 0.645 }, { x: 0.375, y: 0.75 }],
    // Bottom-left corner outer cap: (0.375, 0.75) -> (0.25, 0.625)
    [{ x: 0.375, y: 0.75 }, { x: 0.239, y: 0.97 }, { x: 0.03, y: 0.761 }, { x: 0.25, y: 0.625 }],
    // Left edge inner arc: (0.25, 0.625) -> (0.25, 0.375)
    [{ x: 0.25, y: 0.625 }, { x: 0.355, y: 0.56 }, { x: 0.355, y: 0.44 }, { x: 0.25, y: 0.375 }],
  ];

  // Loop 2: Outer edges + inner corners
  const loop2Segments = [
    // Top edge outer peak: (0.375, 0.25) -> (0.625, 0.25)
    [{ x: 0.375, y: 0.25 }, { x: 0.44, y: 0.145 }, { x: 0.56, y: 0.145 }, { x: 0.625, y: 0.25 }],
    // Top-right inner corner: (0.625, 0.25) -> (0.75, 0.375)
    [{ x: 0.625, y: 0.25 }, { x: 0.67, y: 0.323 }, { x: 0.677, y: 0.33 }, { x: 0.75, y: 0.375 }],
    // Right edge outer arc: (0.75, 0.375) -> (0.75, 0.625)
    [{ x: 0.75, y: 0.375 }, { x: 0.855, y: 0.44 }, { x: 0.855, y: 0.56 }, { x: 0.75, y: 0.625 }],
    // Bottom-right inner corner: (0.75, 0.625) -> (0.625, 0.75)
    [{ x: 0.75, y: 0.625 }, { x: 0.677, y: 0.67 }, { x: 0.67, y: 0.677 }, { x: 0.625, y: 0.75 }],
    // Bottom edge outer trough: (0.625, 0.75) -> (0.375, 0.75)
    [{ x: 0.625, y: 0.75 }, { x: 0.56, y: 0.855 }, { x: 0.44, y: 0.855 }, { x: 0.375, y: 0.75 }],
    // Bottom-left inner corner: (0.375, 0.75) -> (0.25, 0.625)
    [{ x: 0.375, y: 0.75 }, { x: 0.33, y: 0.677 }, { x: 0.323, y: 0.67 }, { x: 0.25, y: 0.625 }],
    // Left edge outer arc: (0.25, 0.625) -> (0.25, 0.375)
    [{ x: 0.25, y: 0.625 }, { x: 0.145, y: 0.56 }, { x: 0.145, y: 0.44 }, { x: 0.25, y: 0.375 }],
    // Top-left inner corner: (0.25, 0.375) -> (0.375, 0.25)
    [{ x: 0.25, y: 0.375 }, { x: 0.323, y: 0.33 }, { x: 0.33, y: 0.323 }, { x: 0.375, y: 0.25 }],
  ];

  const poly1 = loop1Segments.flatMap((s) => sampleSegment(s[0], s[1], s[2], s[3], 32));
  const poly2 = loop2Segments.flatMap((s) => sampleSegment(s[0], s[1], s[2], s[3], 32));

  const centerCircle = [];
  const r = 0.112;
  for (let i = 0; i <= 96; i += 1) {
    const a = (i / 96) * Math.PI * 2;
    centerCircle.push({ x: 0.5 + r * Math.cos(a), y: 0.5 + r * Math.sin(a) });
  }

  return [poly1, poly2, centerCircle];
}

function distToSegmentSq(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return (px - ax) ** 2 + (py - ay) ** 2;
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return (px - cx) ** 2 + (py - cy) ** 2;
}

function renderIcon(size, maskable) {
  const rgba = Buffer.alloc(size * size * 4);
  const bg = { r: 28, g: 36, b: 51 }; // #1C2433 navy
  const line = { r: 248, g: 244, b: 234 }; // #F8F4EA warm cream
  const dot = { r: 212, g: 155, b: 42 }; // #D49B2A gold

  const pad = maskable ? size * 0.16 : size * 0.08;
  const span = size - 2 * pad;
  const strokeRadius = size * (maskable ? 0.012 : 0.014);
  const dotRadius = size * (maskable ? 0.021 : 0.025);

  const polylines = buildSikkuKolamPolylines().map((poly) =>
    poly.map((p) => ({ x: pad + p.x * span, y: pad + p.y * span })),
  );

  const dots = [];
  for (const ry of [0.25, 0.5, 0.75]) {
    for (const rx of [0.25, 0.5, 0.75]) {
      dots.push({ x: pad + rx * span, y: pad + ry * span });
    }
  }

  const cornerRadius = maskable ? 0 : size * 0.2;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      // Rounded icon mask for non-maskable icons
      let alpha = 255;
      if (cornerRadius > 0) {
        const cx = Math.max(cornerRadius, Math.min(size - cornerRadius, x + 0.5));
        const cy = Math.max(cornerRadius, Math.min(size - cornerRadius, y + 0.5));
        const dist = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (dist > cornerRadius + 0.5) {
          rgba[idx] = 0;
          rgba[idx + 1] = 0;
          rgba[idx + 2] = 0;
          rgba[idx + 3] = 0;
          continue;
        }
        if (dist > cornerRadius - 0.5) {
          alpha = Math.round(255 * Math.max(0, Math.min(1, cornerRadius + 0.5 - dist)));
        }
      }

      let r = bg.r;
      let g = bg.g;
      let b = bg.b;

      // Minimum distance to kolam curves
      let minLineDistSq = Infinity;
      for (const poly of polylines) {
        for (let i = 0; i < poly.length - 1; i += 1) {
          const d2 = distToSegmentSq(
            x + 0.5,
            y + 0.5,
            poly[i].x,
            poly[i].y,
            poly[i + 1].x,
            poly[i + 1].y,
          );
          if (d2 < minLineDistSq) minLineDistSq = d2;
        }
      }
      const lineDist = Math.sqrt(minLineDistSq);
      if (lineDist < strokeRadius + 1) {
        const t = Math.max(0, Math.min(1, strokeRadius + 0.5 - lineDist));
        r = Math.round(r * (1 - t) + line.r * t);
        g = Math.round(g * (1 - t) + line.g * t);
        b = Math.round(b * (1 - t) + line.b * t);
      }

      // Dots on top
      let minDotDist = Infinity;
      for (const d of dots) {
        const dist = Math.hypot(x + 0.5 - d.x, y + 0.5 - d.y);
        if (dist < minDotDist) minDotDist = dist;
      }
      if (minDotDist < dotRadius + 1) {
        const t = Math.max(0, Math.min(1, dotRadius + 0.5 - minDotDist));
        r = Math.round(r * (1 - t) + dot.r * t);
        g = Math.round(g * (1 - t) + dot.g * t);
        b = Math.round(b * (1 - t) + dot.b * t);
      }

      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = alpha;
    }
  }

  return encodePng(size, size, rgba);
}

fs.writeFileSync(path.join(OUTPUT_DIR, 'icon-192.png'), renderIcon(192, false));
fs.writeFileSync(path.join(OUTPUT_DIR, 'icon-512.png'), renderIcon(512, false));
fs.writeFileSync(path.join(OUTPUT_DIR, 'icon-maskable-512.png'), renderIcon(512, true));
console.log('Generated Ninaivu PWA icons in', OUTPUT_DIR);
