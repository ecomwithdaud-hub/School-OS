const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

function createPng(width, height, pixelFn) {
  const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type, 'ascii');
    const body = Buffer.concat([t, data]);

    const crcTable = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      crcTable[n] = c;
    }
    let crc = 0xffffffff;
    for (let i = 0; i < body.length; i++) {
      crc = crcTable[(crc ^ body[i]) & 0xff] ^ (crc >>> 8);
    }
    crc = (crc ^ 0xffffffff) >>> 0;
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc, 0);
    return Buffer.concat([len, body, crcBuf]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit
  ihdr[9] = 6; // RGBA

  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 4);
    row[0] = 0; // Filter none
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = pixelFn(x, y, width, height);
      const offset = 1 + x * 4;
      row[offset] = r;
      row[offset + 1] = g;
      row[offset + 2] = b;
      row[offset + 3] = a;
    }
    rows.push(row);
  }

  const idat = zlib.deflateSync(Buffer.concat(rows));
  return Buffer.concat([
    header,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

// Icon generator (Deep navy #0f172a with indigo #4f46e5 shield and gold #fbbf24 graduation/book emblem)
function iconPixel(x, y, w, h) {
  const cx = w / 2;
  const cy = h / 2;
  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const rMax = w * 0.42;

  // Outer circular/rounded badge
  if (dist < rMax) {
    // Shield inner highlight
    if (dist < rMax * 0.85) {
      // Center 'S' / Book icon area
      const nx = dx / (rMax * 0.85);
      const ny = dy / (rMax * 0.85);
      // Book / Open pages motif
      if (Math.abs(ny) < 0.35 && Math.abs(nx) < 0.55 && !(Math.abs(nx) < 0.06 && ny > -0.2)) {
        return [255, 255, 255, 255]; // Crisp white pages
      }
      // Graduation cap diamond
      if (Math.abs(nx) + Math.abs(ny + 0.35) < 0.35) {
        return [251, 191, 36, 255]; // Gold cap
      }
      return [79, 70, 229, 255]; // Indigo shield #4f46e5
    }
    return [30, 41, 59, 255]; // Slate ring #1e293b
  }
  return [15, 23, 42, 255]; // Navy base #0f172a
}

// Splash pixel: White background with centered emblem
function splashPixel(x, y, w, h) {
  const cx = w / 2;
  const cy = h / 2;
  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const rMax = Math.min(w, h) * 0.18;

  if (dist < rMax) {
    if (dist < rMax * 0.85) {
      const nx = dx / (rMax * 0.85);
      const ny = dy / (rMax * 0.85);
      if (Math.abs(ny) < 0.35 && Math.abs(nx) < 0.55 && !(Math.abs(nx) < 0.06 && ny > -0.2)) {
        return [255, 255, 255, 255];
      }
      if (Math.abs(nx) + Math.abs(ny + 0.35) < 0.35) {
        return [251, 191, 36, 255];
      }
      return [79, 70, 229, 255];
    }
    return [30, 41, 59, 255];
  }
  return [255, 255, 255, 255]; // White splash background
}

const assetsDir = path.resolve(__dirname, '../apps/mobile/assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

fs.writeFileSync(path.join(assetsDir, 'icon.png'), createPng(512, 512, iconPixel));
fs.writeFileSync(path.join(assetsDir, 'adaptive-icon.png'), createPng(512, 512, iconPixel));
fs.writeFileSync(path.join(assetsDir, 'splash.png'), createPng(1024, 1024, splashPixel));
fs.writeFileSync(path.join(assetsDir, 'favicon.png'), createPng(48, 48, iconPixel));

console.log('Successfully generated icon.png, adaptive-icon.png, splash.png, and favicon.png!');
