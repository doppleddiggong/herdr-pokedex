# Pokémon Pixel Skin for Herdr

**English** · [한국어](README.ko.md)

A Pokémon pixel skin for Herdr with a solid dark terminal, English names for the original 151 Pokémon, Generation V Black/White front animations, Kanto badge icons for Spaces, agent customization, and usage limits.

Built on Middle-earth for Herdr. The original license notice is preserved in this repository. [Middle-earth for Herdr](https://github.com/joaovitorwoliveira/herdr-middle-earth) · [License](LICENSE)

## Features

- Working agents loop local GIF sprites. Other states and the picker use stationary images.
- Right-click an agent to edit its display name and Pokémon icon in one window.
- Agent cards and the editor show the real `hc` address. **Copy** copies an address such as `t5` or `vps/t7`.
- Right-click a Space to edit its name and choose one of eight colored Kanto Gym Badges.
- The original Herdr Usage Limits mod provides provider and model limits, reset times, display preferences, and session selection.
- Working terminal headers show elapsed time and available token readings.

## Install

Give an agent inside Herdr this prompt:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this layout: https://github.com/doppleddiggong/herdr-pokedex/tree/dev
```

The current development branch is `dev`. Installing from a private repository requires access to it. Local changes become available through this link after they are published to the remote branch.

### Standard Herdr installation

Read your local `~/.config/herdr-app/AGENTS.md` and this repository's recipe first. Copy these files and folders to the same relative paths under the Herdr app home. [RECIPE.md](RECIPE.md)

| Path | Purpose |
| --- | --- |
| `layouts/herdr-pokedex.json` | Window layout |
| `themes/herdr-pokedex.json` | Dark theme and ANSI palette |
| `mods/pokedex-agents/` | Agent cards and name/avatar editor |
| `mods/pokedex-spaces/` | Spaces and Kanto badge picker |
| `mods/pokedex-status/` | Status summary |
| `mods/pokedex-pane/` | Terminal header |
| `mods/usage-limits/` | Original Usage Limits mod |

If a name is already installed, back up the existing files and follow the collision procedure in your current Herdr guide. Renaming a layout or mod also requires updating its theme and mod references, asset paths, and references to its own editor overlays.

Run `herdr-app check <mod folder>` for each of the five installed mods, then switch layouts:

```powershell
herdr-app do layout.switch --name herdr-pokedex
```

The other layouts and mods in this repository are reference files from the base project. This build was verified on Windows with Herdr 0.1.20.

### Node.js helper installer

Use Node.js 22 or later and make the Herdr CLI available on PATH. Run the command you need from the repository root:

```powershell
# New installation
node tools/install-pokedex.mjs install

# Update an existing installation
node tools/install-pokedex.mjs update

# Remove the installation
node tools/install-pokedex.mjs remove
```

The installer copies files, checks all five mods, and records backups. When it detects a running Herdr window, it also records the previous layout. If the layout is not activated automatically, select `herdr-pokedex` in Herdr's layout picker.

| Environment variable | Purpose |
| --- | --- |
| `HERDR_APP_HOME` | App home, overriding `~/.config/herdr-app` |
| `HERDR_APP_EXE` | Herdr CLI executable |
| `POKEDEX_SPRITE_DIR` | PNG/GIF pack to import |
| `POKEDEX_PYTHON` | Python executable for sprite imports |
| `POKEDEX_SPACE_ICON_DIR` | Space icon pack folder |

## Agents and Spaces

Left-click an agent to focus its terminal. Right-click to open the name and Pokémon editor. **Save** applies the changes and **Cancel** discards the edit.

Default names are English, such as `Pikachu`, `Gengar`, and `Eevee`. A custom name survives a Pokémon change. Use **Reset** on the name field and save to restore the selected Pokémon's default name. Search accepts English names, Korean names, and Pokédex numbers such as `#025`.

The address on the card and editor is the actual terminal address used by `hc`. For example, `hc get t5` reads that terminal's details. You can keep using the address when its display name changes.

Right-click a Space to edit its name and icon together. The picker offers Boulder, Cascade, Thunder, Rainbow, Soul, Marsh, Volcano, and Earth badges. Spaces without a badge selection, including older ball or Pokémon selections, display the Boulder Badge. **Space actions** opens Herdr's existing Space menu.

## Local sprite packs

Prepare a local pack of images you have permission to use. The layout also works with its built-in markers.

```text
sprite-pack/
  1.png
  2.png
  ...
  151.png
  animated/
    1.gif
    2.gif
    ...
    151.gif
```

GIFs named `1.gif` through `151.gif` in the pack root also work. Existing PNG-only packs remain usable as fallback images. The intended assets are Generation V Black/White front PNGs and GIFs. [Front PNGs](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/versions/generation-v/black-white) · [Front GIFs](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/versions/generation-v/black-white/animated)

Importing requires Python 3 and Pillow. Prepare a project cache from your downloaded files:

```powershell
python -m pip install Pillow
$env:POKEDEX_SPRITE_DIR = "C:/path/to/sprite-pack"
python tools/prepare-gen-v.py "$env:POKEDEX_SPRITE_DIR" .pokedex-sprites/black-white
```

The prepared pack lives in `.pokedex-sprites/black-white/`, which Git ignores. For a fresh installation, the helper installer uses this cache when available. An update with `POKEDEX_SPRITE_DIR` unset preserves the installed pack. When the variable is set, the installer imports that pack.

For a standard manual installation, copy the prepared `black-white/` folder into `mods/pokedex-agents/black-white/` under the Herdr app home. You can also import directly into the installed mod:

```powershell
python tools/prepare-gen-v.py "$env:POKEDEX_SPRITE_DIR" "$env:USERPROFILE/.config/herdr-app/mods/pokedex-agents/black-white"
```

Adjust the destination for a custom app home. Switch to another layout and back after importing to reload the pack.

The runtime uses local assets. A missing or damaged GIF falls back to a stationary image, then to the default marker if no usable still is available. Imported GIFs retain their original frame timing, compositing, transparency, and repeat information.

### Colored Kanto badges

The helper downloads source pixel art and prepares a local Space pack. Badge colors are applied to the original FireRed/LeafGreen badge pixels.

```powershell
$env:POKEDEX_SPACE_ICON_DIR = Join-Path $env:TEMP "pokedex-space-icons"
python tools/prepare-space-icons.py "$env:POKEDEX_SPACE_ICON_DIR"
node tools/install-pokedex.mjs update
```

The final command updates an installation managed by the helper installer. Use `install` for a fresh installation. The Space editor uses slots 1–8 in the pack. The older `$POKEDEX_SPRITE_DIR/space-icons` location is also supported.

## Usage

The status bar includes the original Herdr Usage Limits mod. Hover over the usage area to see providers, per-model limits, reset times, and the selected session. Open its cog to control which providers, models, limit windows, and session numbers appear in the Bar and Panel. The refresh button requests new readings. Available entries depend on the installed CLIs and service responses. [Original mod](https://github.com/nozikov/herdr-usage-limits)

The mod runs local provider CLIs and reads relevant session records. OpenCode Go uses an existing account or API key to query its usage endpoint. On Windows, Git for Windows supplies the shell, and Python 3 runs the Codex session helper. [Upstream data access notes](https://github.com/nozikov/herdr-usage-limits#what-it-runs) · [MIT license](mods/usage-limits/LICENSE)

Live Codex limit readings were verified in this environment. When Claude Code supplies no limit information, the panel reports that no data is available.

## Terminal header

While an agent is Working, its terminal header shows elapsed time and available token readings. Time is measured from the Working start reported by Herdr.

When a Codex rollout provides a baseline and token count for the current request, the header shows the request's cumulative delta as `tokens`. Session context tokens are labeled `ctx`. An unavailable reading displays `Tokens —`. Header session data follows the focused terminal. On Windows, use **Choose Codex session** in the Usage panel when a conversation needs to be associated with the terminal.

## Update and restore

The helper installer reports a conflict when package files have been edited. To back up and replace those edits, run:

```powershell
node tools/install-pokedex.mjs update --replace-modified
```

Backups live under `backups/herdr-pokedex/` in the app home. To restore a revision, switch to another layout, restore the transaction's `previous/` files and saved installation manifest, then select the layout again. The installer also backs up `settings.json` and `shared.json` when present. Use those copies when restoring the preferences and mappings from that point in time.

## Credits and verification

- Layout base and original notice — [Middle-earth for Herdr](https://github.com/joaovitorwoliveira/herdr-middle-earth), [LICENSE](LICENSE)
- Usage code and included revision — [Upstream repository](https://github.com/nozikov/herdr-usage-limits), [UPSTREAM.md](mods/usage-limits/UPSTREAM.md)
- Pokémon names — [PokéAPI species names](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species_names.csv)
- Image rights notice — [PokéAPI image notice](https://github.com/PokeAPI/sprites/blob/master/LICENCE.txt)
- Badge pixel art — [FireRed/LeafGreen badge sheet](https://github.com/pret/pokefirered/blob/master/graphics/trainer_card/badges.png)
- Implementation and execution checks — [Work report, in Korean](docs/PokemonPixelSkin_Fix1_Report.md)

The code's MIT license and the Pokémon image rights follow their respective notices. Imported Pokémon assets are kept in a local cache.
