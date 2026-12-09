import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

test("theme-only install backs up existing files and preserves development mod references", () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "pokedex-theme-test-"));
  try {
    fs.mkdirSync(path.join(home, "layouts"));
    fs.mkdirSync(path.join(home, "themes"));
    const layout = { id: "root", type: "block", theme: "old", content: { mod: "pokedex-agents-dev" } };
    const original = JSON.stringify(layout);
    fs.writeFileSync(path.join(home, "layouts/herdr-pokedex-dev.json"), original);
    fs.writeFileSync(path.join(home, "themes/pokemon-white.json"), "old theme");
    const result = spawnSync(process.execPath, ["tools/install-pokedex.mjs", "install-themes", "herdr-pokedex-dev"],
      { env: { ...process.env, HERDR_APP_HOME: home }, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    const installed = JSON.parse(fs.readFileSync(path.join(home, "layouts/herdr-pokedex-dev.json")));
    assert.equal(installed.theme, "pokemon-black");
    assert.deepEqual(installed.content, layout.content);
    for (const name of ["pokemon-black", "pokemon-white"]) {
      assert.equal(JSON.parse(fs.readFileSync(path.join(home, `themes/${name}.json`))).ansi.length, 16);
    }
    const state = path.join(home, "backups/herdr-pokedex");
    const backup = path.join(state, fs.readdirSync(state).find(name => name.startsWith("themes-")));
    assert.equal(fs.readFileSync(path.join(backup, "layouts/herdr-pokedex-dev.json"), "utf8"), original);
    assert.equal(fs.readFileSync(path.join(backup, "themes/pokemon-white.json"), "utf8"), "old theme");
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});
