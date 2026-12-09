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
const themeEntries = ["themes/pokemon-black.json", "themes/pokemon-white.json"];
const entries = ["layouts/herdr-pokedex.json", "themes/herdr-pokedex.json", ...themeEntries, "mods/pokedex-agents", "mods/pokedex-status", "mods/pokedex-spaces", "mods/pokedex-pane", "mods/usage-limits"];
const exists = fs.existsSync;
const modNames = ["pokedex-agents", "pokedex-spaces", "pokedex-status", "pokedex-pane", "usage-limits"];
const generated = new Set(["gpui-kit.d.ts", "__pycache__"]);
const localEditorConfig = "jsconfig.json";
const hash = target => {
  const digest = createHash("sha256");
  const mod = modNames.includes(path.basename(target));
  function visit(file, name) {
    const stat = fs.lstatSync(file);
    if (stat.isSymbolicLink()) throw new Error("Unexpected symbolic link: " + file);
    digest.update(JSON.stringify([name, stat.isDirectory()]));
    if (stat.isDirectory()) {
      for (const child of fs.readdirSync(file).sort()) {
        if (mod && name === "" && (generated.has(child) || child === localEditorConfig)) continue;
        if (name === "" && path.basename(target) === "pokedex-agents" && child === "black-white") continue;
        visit(path.join(file, child), name + "/" + child);
      }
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

function stageAgentAssets(staged, old) {
  // Keep an existing index-based PNG pack as the fallback for missing species.
  if (exists(path.join(old, "sprites")) && exists(path.join(old, "sprites.js"))) {
    copy(path.join(old, "sprites"), path.join(staged, "sprites"));
    fs.copyFileSync(path.join(old, "sprites.js"), path.join(staged, "sprites.js"));
  }

  const source = process.env.POKEDEX_SPRITE_DIR;
  const target = path.join(staged, "black-white");
  if (source) {
    const python = process.env.POKEDEX_PYTHON || (process.platform === "win32" ? "python" : "python3");
    const result = spawnSync(python, [path.join(root, "tools", "prepare-gen-v.py"), source, target], { stdio: "inherit" });
    if (result.status !== 0) throw new Error(result.error?.message ?? "Sprite import failed. Check Python and Pillow.");
    return;
  }
  const installed = path.join(old, "black-white");
  const cached = path.join(root, ".pokedex-sprites", "black-white");
  const available = [installed, cached].find(directory => exists(path.join(directory, "index.json")));
  if (available) {
    copy(available, target);
    if (available === cached) console.log("Black/White sprites copied from the local project pack.");
  }
}

function stageSpaceIcons(staged, old) {
  const source = process.env.POKEDEX_SPACE_ICON_DIR ||
    (process.env.POKEDEX_SPRITE_DIR && path.join(process.env.POKEDEX_SPRITE_DIR, "space-icons"));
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
  for (let id = 1; id <= 34; id++) {
    const name = id + ".png";
    const candidates = [path.join(source, name), path.join(old, "imported-icons", name)];
    for (const file of candidates) {
      if (!exists(file)) continue;
      const bytes = fs.readFileSync(file);
      if (!pngDimensions(bytes)) continue;
      index[id] = true;
      fs.writeFileSync(path.join(target, name), bytes);
      break;
    }
  }
  fs.writeFileSync(path.join(staged, "icons.js"), "export const importedIcons = " + JSON.stringify(index) + ";\n");
  console.log("Local Space icon coverage: " + Object.keys(index).length + "/34");
}

// Upgrade the look of an existing standard or development layout without
// replacing its mod references, sprites or local structural changes.
function installThemes() {
  const name = options[0] ?? "herdr-pokedex";
  if (options.length > 1 || !["herdr-pokedex", "herdr-pokedex-dev"].includes(name)) {
    throw new Error("Use install-themes [herdr-pokedex|herdr-pokedex-dev].");
  }
  const layoutEntry = `layouts/${name}.json`;
  const layoutPath = path.join(home, layoutEntry);
  const layout = JSON.parse(fs.readFileSync(layoutPath, "utf8"));
  const sources = themeEntries.map(entry => [entry, fs.readFileSync(path.join(root, entry))]);
  layout.theme = "pokemon-black";
  const writes = [...sources, [layoutEntry, Buffer.from(JSON.stringify(layout, null, 2) + "\n")]];
  fs.mkdirSync(state, { recursive: true });
  const lock = path.join(state, "lock");
  fs.mkdirSync(lock);
  try {
    const backup = fs.mkdtempSync(path.join(state, "themes-"));
    const previous = exists(manifest) ? JSON.parse(fs.readFileSync(manifest, "utf8")) : null;
    const saved = writes.map(([entry]) => [entry, exists(path.join(home, entry))
      ? fs.readFileSync(path.join(home, entry)) : null]);
    // Finish every backup before changing any installed file.
    for (const [entry, bytes] of saved) if (bytes !== null) {
      const target = path.join(backup, entry);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, bytes);
    }
    if (previous) copy(manifest, path.join(backup, "manifest.json"));
    try {
      for (const [entry, bytes] of writes) {
        const target = path.join(home, entry);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, bytes);
        console.log(`install ${entry}`);
      }
      if (previous) {
        const next = { ...previous };
        for (const [entry] of writes) {
          if (entry.startsWith("themes/") || Object.hasOwn(previous, entry)) next[entry] = hash(path.join(home, entry));
        }
        fs.writeFileSync(manifest, JSON.stringify(next, null, 2) + "\n");
      }
    } catch (error) {
      for (const [entry, bytes] of saved) {
        if (bytes === null) fs.rmSync(path.join(home, entry), { force: true });
        else fs.writeFileSync(path.join(home, entry), bytes);
      }
      if (previous) fs.copyFileSync(path.join(backup, "manifest.json"), manifest);
      throw error;
    }
    console.log(`Backup: ${backup}`);
  } finally {
    fs.rmdirSync(lock);
  }
}

function apply() {
  if (action === "install-themes") return installThemes();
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
    const userState = ["settings.json", "shared.json"];
    for (const file of userState) {
      if (exists(path.join(home, file))) copy(path.join(home, file), path.join(backup, file));
    }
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
          const source = path.join(root, entry);
          if (entry.startsWith("mods/")) {
            fs.cpSync(source, staged, { recursive: true, errorOnExist: true, force: false,
              filter: file => file === source || (!generated.has(path.basename(file)) &&
                path.basename(file) !== localEditorConfig && path.basename(file) !== "black-white") });
            const editorConfig = path.join(old, localEditorConfig);
            if (exists(editorConfig)) copy(editorConfig, path.join(staged, localEditorConfig));
          } else {
            copy(source, staged);
          }
          if (entry === "mods/pokedex-agents") stageAgentAssets(staged, old);
          if (entry === "mods/pokedex-spaces") stageSpaceIcons(staged, old);
          fs.mkdirSync(path.dirname(target), { recursive: true });
          fs.renameSync(staged, target);
          installed.push([target, staged]);
          next[entry] = hash(target);
        }
        console.log(action + " " + entry);
      }
      if (action !== "remove") {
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
