import fs from "node:fs";

export function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map(c => parseInt(c, 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return rgb.reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
}
export function contrast(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}
for (const name of ["pokemon-black", "pokemon-white"]) {
  const t = JSON.parse(fs.readFileSync(new URL(`../themes/${name}.json`, import.meta.url)));
  if (t.ansi.length !== 16) throw new Error(`${name}: expected 16 ANSI colors`);
  const roles = { text: t.foreground, muted: t.colors.muted, ok: t.colors.idle,
    warn: t.colors.working, err: t.colors.blocked, accent: t.colors.accent,
    brightBlack: t.ansi[8], white: t.ansi[7], brightWhite: t.ansi[15] };
  for (const [role, color] of Object.entries(roles)) {
    const minimum = role === "text" ? 7 : ["brightBlack", "white", "brightWhite"].includes(role) ? 3 : 4.5;
    const ratio = contrast(color, t.background);
    console.log(`${name}\t${role}\t${color}\t${ratio.toFixed(2)}\t${ratio >= minimum ? "PASS" : "FAIL"}`);
    if (ratio < minimum) process.exitCode = 1;
  }
}
