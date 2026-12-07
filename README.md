# Pokémon Pixel Skin for Herdr

Herdr desktop layout with a dark solid terminal, Korean Kanto aliases, pixel markers and themed status labels. Based on [Middle-earth for Herdr](https://github.com/joaovitorwoliveira/herdr-middle-earth). See [LICENSE](LICENSE) for the original notice.

## Install and switch

Download and extract the source archive for the desired GitHub version. With Node.js 22 or later, run these commands from the extracted directory. The installer was exercised in Windows PowerShell against an isolated settings home. The mod structure is based on Herdr 0.1.16.

```powershell
node tools/install-pokedex.mjs install
```

When the running Herdr CLI reports its active layout, the installer checks the three mods, records the previous layout and activates the skin. Otherwise, note your current layout and select **herdr-pokedex** in Herdr's layout picker. Set `HERDR_APP_HOME` to override the default `~/.config/herdr-app`. Set `HERDR_APP_EXE` to the executable path when it is outside PATH. Bash users can invoke `bash install.sh install`.

## Update and remove

Run `node tools/install-pokedex.mjs update` from the new version. Run `node tools/install-pokedex.mjs remove` to remove it. If the CLI detects the skin is active, removal switches back to the recorded layout. For a manual activation, select the previous layout before removal. The installer keeps displaced revisions under the printed path in `backups/herdr-pokedex/`. For manual recovery, switch away first and copy the needed files from the transaction's `previous/` directory together with its installation manifest. If a package path was edited, the installer reports the conflict and preserves the current files.

## Assets and limitations

Right-click an agent to open the Pokémon picker. Search by Korean or English name, or by Pokédex number such as `#025`. Choose an entry, review the preview, and use Apply to save or Cancel to close. Right-click a Space to choose an icon or open its existing Space actions menu.

The bundled markers are original geometric pixel art. The local Kanto names come from [PokéAPI's species names data](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species_names.csv). The [PokéAPI image notice](https://github.com/PokeAPI/sprites/blob/master/LICENCE.txt) identifies The Pokémon Company as the copyright owner of the images, so the package uses original markers by default.

To use sprite files you are authorized to use, set `POKEDEX_SPRITE_DIR` to a directory containing transparent PNGs named `1.png` through `151.png`, then run install or update. The source format is the [Sword & Shield menu icon set](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/versions/generation-viii/sword-shield/icons). The installer reports coverage, uses the default marker for missing or invalid files and preserves the imported pack through updates. The running skin reads its assets locally. Herdr runtime behavior and Windows application compatibility are pending live checks.

The same directory can contain `space-icons/1.png` through `space-icons/12.png` to override the menu and sidebar icons. Slots 1–8 follow the [FireRed and LeafGreen badge sheet](https://github.com/pret/pokefirered/blob/master/graphics/trainer_card/badges.png). Slots 9–12 are Poké Ball, Great Ball, Ultra Ball, and Master Ball from [PokéAPI item sprites](https://github.com/PokeAPI/sprites/tree/master/sprites/items). The Poké Ball is the default for Spaces. Existing ball selections carry over, and badges can be selected again from the Space menu.
