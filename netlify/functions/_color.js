// netlify/functions/_color.js
// Extract a dominant/representative color from a PNG using only Node built-ins
// (zlib). No native deps. Non-PNG / unusual PNGs -> null (caller falls back to
// brand color). Handles 8-bit, non-interlaced PNGs (color types 0,2,3,4,6).

const zlib = require('zlib');

const SIG = [137, 80, 78, 71, 13, 10, 26, 10];

function dominantColorFromPng(buf) {
  try {
    for (let i = 0; i < 8; i++) if (buf[i] !== SIG[i]) return null;

    let off = 8, width = 0, height = 0, bitDepth = 0, colorType = 0, interlace = 0;
    let palette = null;
    const idat = [];

    while (off < buf.length) {
      const len = buf.readUInt32BE(off); off += 4;
      const type = buf.toString('ascii', off, off + 4); off += 4;
      const data = buf.subarray(off, off + len); off += len + 4; // skip CRC

      if (type === 'IHDR') {
        width = data.readUInt32BE(0);
        height = data.readUInt32BE(4);
        bitDepth = data[8]; colorType = data[9]; interlace = data[12];
      } else if (type === 'PLTE') {
        palette = data;
      } else if (type === 'IDAT') {
        idat.push(data);
      } else if (type === 'IEND') {
        break;
      }
    }

    if (bitDepth !== 8 || interlace !== 0 || !width || !height) return null;

    const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
    if (!channels) return null;

    const raw = zlib.inflateSync(Buffer.concat(idat));
    const stride = width * channels;
    const px = Buffer.alloc(height * stride);

    // unfilter scanlines
    let pos = 0;
    for (let y = 0; y < height; y++) {
      const filter = raw[pos++];
      const rowStart = y * stride;
      for (let x = 0; x < stride; x++) {
        const rawByte = raw[pos++];
        const a = x >= channels ? px[rowStart + x - channels] : 0;
        const b = y > 0 ? px[rowStart - stride + x] : 0;
        const c = (x >= channels && y > 0) ? px[rowStart - stride + x - channels] : 0;
        let val = rawByte;
        if (filter === 1) val = rawByte + a;
        else if (filter === 2) val = rawByte + b;
        else if (filter === 3) val = rawByte + ((a + b) >> 1);
        else if (filter === 4) val = rawByte + paeth(a, b, c);
        px[rowStart + x] = val & 0xff;
      }
    }

    // sample pixels for a saturated average
    let r = 0, g = 0, b = 0, n = 0;
    let ar = 0, ag = 0, ab = 0, an = 0; // plain-average fallback
    const step = Math.max(1, Math.floor((width * height) / 4000)); // cap samples
    for (let p = 0, i = 0; p < width * height; p += step, i += step * channels) {
      let R, G, B, A = 255;
      if (colorType === 3) {
        const idx = px[i] * 3;
        if (!palette) return null;
        R = palette[idx]; G = palette[idx + 1]; B = palette[idx + 2];
      } else if (colorType === 0) { R = G = B = px[i]; }
      else if (colorType === 4) { R = G = B = px[i]; A = px[i + 1]; }
      else if (colorType === 2) { R = px[i]; G = px[i + 1]; B = px[i + 2]; }
      else { R = px[i]; G = px[i + 1]; B = px[i + 2]; A = px[i + 3]; }

      if (A < 128) continue;
      ar += R; ag += G; ab += B; an++;
      const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
      if (mx < 30 || mn > 232 || (mx - mn) < 26) continue; // skip dark/light/gray
      r += R; g += G; b += B; n++;
    }

    if (n >= 8) return toHex(Math.round(r / n), Math.round(g / n), Math.round(b / n));
    if (an > 0) return toHex(Math.round(ar / an), Math.round(ag / an), Math.round(ab / an));
    return null;
  } catch (_) {
    return null;
  }
}

function paeth(a, b, c) {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}
function toHex(r, g, b) {
  return [r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}

module.exports = { dominantColorFromPng };
