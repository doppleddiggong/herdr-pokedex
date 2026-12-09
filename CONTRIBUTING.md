# Contributing

Bug reports, fixes, new art and cross-platform testing for Pokémon Pixel Skin are welcome.

## Reporting a bug

Open an issue with the bug template. Include your Herdr version (`herdr-app --version`), operating system, selected theme and a screenshot. The current build has been verified on Windows; macOS and Linux testing is welcome.

## Making a change

1. Fork the repo and create a branch.
2. Make your change. Where things live:
   - `layouts/herdr-pokedex.json`: the window layout, defaulting to `pokemon-black`.
   - `themes/pokemon-black.json`, `themes/pokemon-white.json`: dark and light colors, including all 16 ANSI colors. `themes/herdr-pokedex.json` is retained for compatibility.
   - `mods/pokedex-agents`, `pokedex-spaces`, `pokedex-status`, `pokedex-pane`: agent cards, Spaces, status summary and terminal headers. `mods/usage-limits` provides usage and session settings.
   - `tools/prepare-gen-v.py`, `tools/prepare-space-icons.py`: local Pokémon sprite and ball-icon preparation; see `RECIPE.md` for inputs.
   - Keep unrelated layouts and local backups out of the package. The README and LICENSE retain the base project's attribution.
3. Run the relevant checks:

   ```sh
   node --test tests/*.test.js
   node tools/check-theme-contrast.mjs
   ```

4. Read the destination's `AGENTS.md` and `AGENTS.local.md` first. Use `node tools/install-pokedex.mjs install` for a new installation or `update` for an existing managed installation. The installer checks each mod and keeps backups under the app home's `backups/herdr-pokedex/`. For themes only, use `install-themes` (append `herdr-pokedex-dev` for that local development layout).
5. Try it in Herdr: start an agent and watch it work, wait, finish and need you, in both light and dark mode.
6. If you changed how the layout looks or behaves, update `RECIPE.md` too. The Herdr gallery and other people's agents build from it.
7. Open a pull request and fill in the checklist.

## Style

- Match the code around your change. The mods started as clones of Herdr's own `agents`, `toast`, `workspace-status` and `spaces`.
- Name constants instead of writing magic numbers, and comment why, not what.
- Don't swallow errors: log them with `console.error`.
