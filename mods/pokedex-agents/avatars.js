import { div, image } from "gpui-kit";
import { appHome, checking } from "herdr";
import { readFile } from "fs/promises";
import { sprites } from "./sprites.js";

const MOD = "mods/pokedex-agents";
const BLACK_WHITE = MOD + "/black-white";
const SPRITE_SIZE = 36;
const MAX_DIMENSION = 256;

// Match the importer's Adler-32 of the validated file. This also catches an
// asset deleted or damaged after import, before handing it to GPUI.
function checksum(bytes) {
  let a = 1;
  let b = 0;
  for (const byte of bytes) {
    a = (a + byte) % 65521;
    b = (b + a) % 65521;
  }
  return b * 65536 + a;
}

function validSize(width, height) {
  return [width, height].every(n => Number.isInteger(n) && n >= 1 && n <= MAX_DIMENSION);
}

async function verifiedAsset(path, info) {
  if (!Array.isArray(info) || !validSize(info[0], info[1])) return null;
  const [width, height, expected] = info;
  try {
    const bytes = new Uint8Array(await readFile(appHome() + "/" + path));
    return bytes.length && checksum(bytes) === expected ? { path, width, height } : null;
  } catch {
    return null;
  }
}

function pngChunksAreIntact(bytes, view) {
  let hasData = false;
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = view.getUint32(offset);
    const end = offset + 12 + length;
    if (end > bytes.length) return false;
    let crc = 0xffffffff;
    for (let index = offset + 4; index < end - 4; index++) {
      crc ^= bytes[index];
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    if (((crc ^ 0xffffffff) >>> 0) !== view.getUint32(end - 4)) return false;
    const type = view.getUint32(offset + 4);
    if (type === 0x49444154) hasData = true; // IDAT
    if (type === 0x49454e44) return hasData && end === bytes.length; // IEND
    offset = end;
  }
  return false;
}

async function legacyAsset(id, dimensions) {
  if (!Array.isArray(dimensions) || !validSize(...dimensions)) return null;
  const path = MOD + "/sprites/" + id + ".png";
  try {
    const bytes = new Uint8Array(await readFile(appHome() + "/" + path));
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const [width, height] = dimensions;
    // Legacy packs have no manifest checksum, so verify PNG chunk checksums.
    if (view.getUint32(0) !== 0x89504e47 || view.getUint32(4) !== 0x0d0a1a0a ||
        view.getUint32(16) !== width || view.getUint32(20) !== height ||
        !pngChunksAreIntact(bytes, view)) return null;
    return { path, width, height };
  } catch {
    return null;
  }
}

export async function loadAvatars() {
  if (checking()) return {};
  let index = {};
  try {
    const manifest = JSON.parse(await readFile(appHome() + "/" + BLACK_WHITE + "/index.json", "utf8"));
    if (manifest?.version === 1 && manifest.species) index = manifest.species;
  } catch {
    // A layout installed without a sprite pack still uses its built-in marker.
  }
  const assets = {};
  // Bound parallel disk work even when the picker can show all 151 entries.
  for (let first = 1; first <= 151; first += 12) {
    const ids = Array.from({ length: Math.min(12, 152 - first) }, (_, i) => first + i);
    await Promise.all(ids.map(async id => {
      const files = index[id];
      if (!files && !sprites[id]) return;
      const base = BLACK_WHITE + "/" + id;
      const [animated, still] = await Promise.all([
        verifiedAsset(base + ".gif", files?.gif),
        verifiedAsset(base + ".png", files?.png),
      ]);
      assets[id] = { animated, still: still ?? await legacyAsset(id, sprites[id]) };
    }));
  }
  return assets;
}

export function heroSprite(assets, id, status, size = SPRITE_SIZE) {
  const entry = assets?.[id];
  const source = (status === "working" ? entry?.animated : null) ?? entry?.still;
  if (!source) {
    return div().size(size).flex_none().child(image(MOD + "/default.svg").size(size));
  }
  const scale = size / Math.max(source.width, source.height);
  const width = Math.round(source.width * scale);
  const height = Math.round(source.height * scale);
  return div().size(size).flex_none().relative()
    // GPUI keeps animation state on the image's element ID. The parent row is
    // keyed by agent address, so sorting or a model refresh keeps each phase.
    .child(image(source.path).id(source.path).absolute()
      .left(Math.floor((size - width) / 2)).top(Math.floor((size - height) / 2))
      .w(width).h(height));
}
