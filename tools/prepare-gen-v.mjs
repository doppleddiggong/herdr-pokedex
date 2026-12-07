import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? ".pokedex-sprites");
const output = path.join(root, "gen-v");
fs.mkdirSync(output, { recursive: true });

function pngChunk(type, data) {
  const payload = Buffer.concat([Buffer.from(type), data]);
  let crc = 0xffffffff;
  for (const value of payload) {
    crc ^= value;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  const length = Buffer.alloc(4);
  const checksum = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  checksum.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([length, payload, checksum]);
}

function splitFrames(source) {
  if (source.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") throw new Error("Invalid PNG signature");
  const frames = [];
  let header;
  for (let offset = 8; offset + 12 <= source.length;) {
    const length = source.readUInt32BE(offset);
    const end = offset + 12 + length;
    if (end > source.length) throw new Error("Truncated chunk");
    const type = source.toString("ascii", offset + 4, offset + 8);
    const data = source.subarray(offset + 8, end - 4);
    if (type === "IHDR") header = data;
    if (type === "fcTL") {
      if (data.readUInt32BE(4) !== 32 || data.readUInt32BE(8) !== 32 ||
          data.readUInt32BE(12) !== 0 || data.readUInt32BE(16) !== 0) {
        throw new Error("Expected a complete 32×32 frame");
      }
      frames.push({
        delay: 1000 * data.readUInt16BE(20) / (data.readUInt16BE(22) || 100),
        chunks: [],
      });
    }
    if (type === "IDAT") frames.at(-1).chunks.push(pngChunk("IDAT", data));
    if (type === "fdAT") frames.at(-1).chunks.push(pngChunk("IDAT", data.subarray(4)));
    offset = end;
  }
  if (header?.toString("hex") !== "00000020000000200806000000" ||
      frames.length !== 2 || frames.some(frame => !frame.chunks.length || !frame.delay)) {
    throw new Error("Expected two timed RGBA frames");
  }
  return frames.map(({ delay, chunks }) => ({
    delay,
    png: Buffer.concat([source.subarray(0, 8), pngChunk("IHDR", header), ...chunks, pngChunk("IEND", Buffer.alloc(0))]),
  }));
}

const delays = {};
for (const file of fs.readdirSync(root).filter(name => /^gen-v-import-\d+\.json$/.test(name))) {
  for (const [id, data] of Object.entries(JSON.parse(fs.readFileSync(path.join(root, file), "utf8")))) {
    if (!/^[1-9]\d{0,2}$/.test(id) || Number(id) > 151) continue;
    try {
      const frames = splitFrames(Buffer.from(data, "base64"));
      for (const [index, frame] of frames.entries()) fs.writeFileSync(path.join(output, id + "-" + index + ".png"), frame.png);
      delays[id] = frames.map(frame => frame.delay);
    } catch (error) {
      console.warn("Species " + id + ": " + error.message);
    }
  }
}
fs.writeFileSync(path.join(output, "delays.json"), JSON.stringify(delays, null, 2) + "\n");
console.log("Prepared Gen V animations: " + Object.keys(delays).length + "/151");
