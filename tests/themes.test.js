import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalog, searchPokemon } from "../mods/pokedex-agents/catalog.js";

const json = file => JSON.parse(readFileSync(new URL("../" + file, import.meta.url), "utf8"));
const layout = json("layouts/herdr-pokedex.json");
const theme = json("themes/herdr-pokedex.json");

function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map(channel => parseInt(channel, 16) / 255)
    .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

test("terminal is opaque and its foreground meets 4.5:1 contrast", () => {
  assert.equal(layout.terminal_opacity, 1);
  assert.equal(layout.background, undefined);
  for (const surface of [theme.background, theme.colors.chrome, theme.colors.selected, theme.colors.popover]) {
    assert.ok((luminance(theme.foreground) + 0.05) / (luminance(surface) + 0.05) >= 4.5);
  }
});

test("Korean, English and padded dex numbers find the same species", () => {
  for (const query of ["피카츄", "Pikachu", "pikachu", "25", "025", "#025", "＃０２５"]) {
    assert.deepEqual(searchPokemon(query).map(entry => entry.id), [25]);
  }
  assert.deepEqual(searchPokemon("not-a-species"), []);
});

test("Kanto catalog has a Korean and English name for every species ID", () => {
  assert.equal(catalog.length, 151);
  for (const [index, entry] of catalog.entries()) {
    assert.equal(entry.id, index + 1);
    assert.match(entry.ko, /[가-힣]/);
    assert.match(entry.name, /[A-Za-z]/);
  }
  assert.equal(catalog[24].ko, "피카츄");
  assert.equal(catalog[93].ko, "팬텀");
  assert.equal(catalog[132].ko, "이브이");
});
