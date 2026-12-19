// scripts/khalai.mjs
import opentype from 'opentype.js';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fontPath = path.join(__dirname, 'Audiowide-Regular.ttf');

// ✅ v1.3+ API: read the file yourself, then parse
const buffer = fs.readFileSync(fontPath);
const font = opentype.parse(
  buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
);

if (!font.unitsPerEm) {
  throw new Error(`Failed to parse font at ${fontPath}`);
}

// scripts/khalai.mjs — inside textToPath, replace the return
function textToPath(text, {fontSize, tracking, originX, baselineY}) {
  const scale = fontSize / font.unitsPerEm;
  let x = originX;
  const d = [];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  for (const ch of text) {
    const glyph = font.charToGlyph(ch);
    const p = glyph.getPath(x, baselineY, fontSize);
    const bb = p.getBoundingBox();
    minX = Math.min(minX, bb.x1);
    minY = Math.min(minY, bb.y1);
    maxX = Math.max(maxX, bb.x2);
    maxY = Math.max(maxY, bb.y2);
    d.push(p.toPathData(2));
    x += glyph.advanceWidth * scale + tracking;
  }
  return {
    d: d.join(' '),
    width: x - originX - tracking,
    bbox: {x: minX, y: minY, w: maxX - minX, h: maxY - minY},
  };
}

const khalai = textToPath('KHALAI', {
  fontSize: 111,
  tracking: 2,
  originX: 20,
  baselineY: 100,
});

const studioFontSize = 22;
const studioTracking = 8;
const studioX = 296;

const probe = textToPath('STUDIO', {
  fontSize: studioFontSize,
  tracking: studioTracking,
  originX: 0,
  baselineY: 116,
});
const studio = textToPath('STUDIO', {
  fontSize: studioFontSize,
  tracking: studioTracking,
  originX: studioX - probe.width,
  baselineY: 116,
});

const out = {
  khalai: {d: khalai.d, width: khalai.width, bbox: khalai.bbox},
  studio: {d: studio.d, width: studio.width, bbox: studio.bbox},
};

fs.writeFileSync(
  path.join(__dirname, 'paths.json'),
  JSON.stringify(out, null, 2),
);

console.log('KHALAI width:', khalai.width.toFixed(1));
console.log('STUDIO width:', studio.width.toFixed(1));
console.log('Wrote scripts/paths.json');