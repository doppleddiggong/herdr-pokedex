import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { inflateSync } from "node:zlib";

const root = fileURLToPath(new URL("../", import.meta.url));
const home = path.resolve(process.env.HERDR_APP_HOME || path.join(os.homedir(), ".config", "herdr-app"));
const state = path.join(home, "backups", "herdr-pokedex");
const manifest = path.join(state, "manifest.json");
const action = process.argv[2] ?? "install";
const options = process.argv.slice(3);
const replaceAgents = action === "update" && options.length === 1 && options[0] === "--replace-modified-agents";
const replaceModified = action === "update" && options.length === 1 && options[0] === "--replace-modified";
const application = process.env.HERDR_APP_EXE || "herdr-app";
const activeRecord = path.join(state, "previous-layout.json");
const entries = ["layouts/herdr-pokedex.json", "themes/herdr-pokedex.json", "mods/pokedex-agents", "mods/pokedex-status", "mods/pokedex-spaces"];
const exists = fs.existsSync;
const hash = target => {
  const digest = createHash("sha256");
  function visit(file, name) {
    const stat = fs.lstatSync(file);
    if (stat.isSymbolicLink()) throw new Error("Unexpected symbolic link: " + file);
    digest.update(JSON.stringify([name, stat.isDirectory()]));
    if (stat.isDirectory()) {
      for (const child of fs.readdirSync(file).sort()) visit(path.join(file, child), name + "/" + child);
    } else {
      digest.update(createHash("sha256").update(fs.readFileSync(file)).digest());
    }
  }
  if (!exists(target)) return null;
  visit(target, "");
  return digest.digest("hex");
};
const copy = (from, to) => fs.cpSync(from, to, { recursive: true, errorOnExist: true, force: false });

function cli(args) {
  const result = spawnSync(application, args, {
    env: { ...process.env, HERDR_APP_HOME: home }, encoding: "utf8", timeout: 10000,
  });
  if (result.status !== 0) throw new Error(result.error?.message ?? result.stderr?.trim() ?? "Herdr command failed");
  return result.stdout;
}

function activeLayout() {
  try {
    const { layout } = JSON.parse(cli(["status"]));
    return typeof layout === "string" && layout ? layout : null;
  } catch {
    return null;
  }
}

function switchLayout(name) {
  cli(["do", "layout.switch", JSON.stringify({ name })]);
}

function pngDimensions(bytes) {
  if (bytes.length < 45 || bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") return null;
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (!width || !height || width > 256 || height > 256) return null;
  const data = [];
  let transparency = [4, 6].includes(bytes[25]);
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = bytes.readUInt32BE(offset);
    const end = offset + length + 12;
    if (end > bytes.length) return null;
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    if (type === "IDAT") data.push(bytes.subarray(offset + 8, end - 4));
    if (type === "tRNS") transparency = true;
    if (type === "IEND" && transparency && data.length) {
      try {
        if (inflateSync(Buffer.concat(data), { maxOutputLength: 1024 * 1024 }).length) return [width, height];
      } catch {
        return null;
      }
    }
    offset = end;
  }
  return null;
}

function stageSprites(staged, old) {
  const directory = process.env.POKEDEX_SPRITE_DIR;
  if (!directory) {
    if (exists(path.join(old, "sprites"))) {
      copy(path.join(old, "sprites"), path.join(staged, "sprites"));
      fs.copyFileSync(path.join(old, "sprites.js"), path.join(staged, "sprites.js"));
    }
    return;
  }
  if (!fs.statSync(directory, { throwIfNoEntry: false })?.isDirectory()) throw new Error("Invalid POKEDEX_SPRITE_DIR");
  const target = path.join(staged, "sprites");
  fs.mkdirSync(target);
  const index = {};
  for (let id = 1; id <= 151; id++) {
    const filename = id + ".png";
    const source = path.join(directory, filename);
    if (!exists(source)) continue;
    const bytes = fs.readFileSync(source);
    const dimensions = pngDimensions(bytes);
    if (!dimensions) {
      console.warn("Using default avatar for invalid sprite " + filename);
      continue;
    }
    index[id] = dimensions;
    fs.writeFileSync(path.join(target, filename), bytes);
  }
  fs.writeFileSync(path.join(staged, "sprites.js"), "export const sprites = " + JSON.stringify(index) + ";\n");
  console.log("Local sprite coverage: " + Object.keys(index).length + "/151");
}

function stageGenV(staged, old) {
  const configured = process.env.POKEDEX_SPRITE_DIR || path.join(root, ".pokedex-sprites");
  const candidates = [path.join(configured, "gen-v"), path.join(old, "gen-v")];
  const source = candidates.find(directory => exists(path.join(directory, "delays.json")));
  if (!source) return;
  const delays = JSON.parse(fs.readFileSync(path.join(source, "delays.json"), "utf8"));
  const target = path.join(staged, "gen-v");
  fs.mkdirSync(target);
  const index = {};
  for (let id = 1; id <= 151; id++) {
    const timing = delays?.[id];
    const names = [id + "-0.png", id + "-1.png"];
    if (!Array.isArray(timing) || timing.length !== 2 || !timing.every(ms => Number.isFinite(ms) && ms > 0)) continue;
    const frames = names.map(name => path.join(source, name));
    if (!frames.every(file => exists(file) && pngDimensions(fs.readFileSync(file))?.join("x") === "32x32")) continue;
    for (const [frame, name] of names.entries()) fs.copyFileSync(frames[frame], path.join(target, name));
    index[id] = timing;
  }
  fs.writeFileSync(path.join(target, "delays.json"), JSON.stringify(index) + "\n");
  fs.writeFileSync(path.join(staged, "gen-v.js"), "export const genVDelays = " + JSON.stringify(index) + ";\n");
  console.log("5th-generation animation coverage: " + Object.keys(index).length + "/151");
}

function stageSpaceIcons(staged, old) {
  const source = process.env.POKEDEX_SPRITE_DIR && path.join(process.env.POKEDEX_SPRITE_DIR, "space-icons");
  if (!source || !exists(source)) {
    if (exists(path.join(old, "imported-icons"))) {
      copy(path.join(old, "imported-icons"), path.join(staged, "imported-icons"));
      fs.copyFileSync(path.join(old, "icons.js"), path.join(staged, "icons.js"));
    }
    return;
  }
  const target = path.join(staged, "imported-icons");
  fs.mkdirSync(target);
  const index = {};
  for (let id = 1; id <= 12; id++) {
    const name = id + ".png";
    const file = path.join(source, name);
    if (!exists(file)) continue;
    const bytes = fs.readFileSync(file);
    if (!pngDimensions(bytes)) continue;
    index[id] = true;
    fs.writeFileSync(path.join(target, name), bytes);
  }
  fs.writeFileSync(path.join(staged, "icons.js"), "export const importedIcons = " + JSON.stringify(index) + ";\n");
  console.log("Local Space icon coverage: " + Object.keys(index).length + "/12");
}

function apply() {
  if (!["install", "update", "remove"].includes(action)) throw new Error("Use install, update or remove.");
  if (options.length && !replaceAgents && !replaceModified) throw new Error("Unknown option. Use update --replace-modified to back up and replace modified package files.");
  if (!fs.statSync(home, { throwIfNoEntry: false })?.isDirectory()) throw new Error("Herdr home missing: " + home);
  if (action !== "remove") for (const entry of entries) {
    if (!hash(path.join(root, entry))) throw new Error("Package file missing: " + entry);
  }
  fs.mkdirSync(state, { recursive: true });
  const lock = path.join(state, "lock");
  fs.mkdirSync(lock);
  try {
    const previous = exists(manifest) ? JSON.parse(fs.readFileSync(manifest, "utf8")) : {};
    if (action === "remove" && !exists(manifest)) {
      console.log("No Pokémon Pixel Skin installation recorded.");
      return;
    }
    for (const entry of entries) {
      if (hash(path.join(home, entry)) !== (previous[entry] ?? null)) {
        if (previous[entry] && (replaceModified || (replaceAgents && entry === "mods/pokedex-agents"))) {
          continue;
        }
        throw new Error("Existing or modified path preserved: " + entry + ". Backup directory: " + state);
      }
    }
    const backup = fs.mkdtempSync(path.join(state, "transaction-"));
    const active = activeLayout();
    let switched = false;
    if (exists(manifest) && action !== "remove") copy(manifest, path.join(backup, "manifest.json"));
    const next = {};
    const moved = [];
    const installed = [];
    try {
      if (action === "remove" && active === "herdr-pokedex") {
        if (!exists(activeRecord)) throw new Error("Switch to your previous layout before removing the skin.");
        switchLayout(JSON.parse(fs.readFileSync(activeRecord, "utf8")));
        switched = true;
      }
      for (const entry of entries) {
        const target = path.join(home, entry);
        const old = path.join(backup, "previous", entry);
        if (exists(target)) {
          fs.mkdirSync(path.dirname(old), { recursive: true });
          fs.renameSync(target, old);
          moved.push([old, target]);
          if (replaceModified || replaceAgents) console.log("Saved previous " + entry);
        }
        if (action !== "remove") {
          const staged = path.join(backup, "staged", entry);
          fs.mkdirSync(path.dirname(staged), { recursive: true });
          copy(path.join(root, entry), staged);
          if (entry === "mods/pokedex-agents") stageSprites(staged, old);
          if (entry === "mods/pokedex-agents") stageGenV(staged, old);
          if (entry === "mods/pokedex-spaces") stageSpaceIcons(staged, old);
          fs.mkdirSync(path.dirname(target), { recursive: true });
          fs.renameSync(staged, target);
          installed.push([target, staged]);
          next[entry] = hash(target);
        }
        console.log(action + " " + entry);
      }
      if (action !== "remove" && active) {
        for (const mod of entries.filter(entry => entry.startsWith("mods/"))) {
          cli(["check", path.join(home, mod)]);
        }
      }
      if (action === "install" && active && active !== "herdr-pokedex") {
        fs.writeFileSync(activeRecord, JSON.stringify(active) + "\n");
        switchLayout("herdr-pokedex");
        switched = true;
      }
      if (action === "remove") fs.renameSync(manifest, path.join(backup, "manifest.json"));
      else {
        const stagedManifest = path.join(backup, "manifest.next.json");
        fs.writeFileSync(stagedManifest, JSON.stringify(next, null, 2) + "\n");
        fs.renameSync(stagedManifest, manifest);
      }
    } catch (error) {
      console.error("Recovery directory: " + backup);
      for (const [from, to] of installed.reverse()) fs.renameSync(from, to);
      for (const [from, to] of moved.reverse()) fs.renameSync(from, to);
      if (switched) switchLayout(active);
      throw error;
    }
    console.log("Backup: " + backup);
  } finally {
    fs.rmdirSync(lock);
  }
}

try {
  apply();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
