# Pokémon Pixel Skin

A dark Herdr layout with a solid terminal surface, Korean Kanto aliases, pixel markers, and status labels.

## What you see

Spaces and Agents are stacked in the left sidebar. Tabs, terminal panes, Files and Changes, and the status bar remain in the work column. Both system appearances use the same blue-gray palette.

## How it behaves

- Right-click an agent to search by a Korean or English name or by Pokédex number. Apply persists the pending selection, and Cancel dismisses it.
- Right-click a Space to select a marker. The same popup opens the built-in Space actions menu.
- New agents are assigned an available species first. Spaces use the Poké Ball by default. Herdr saves assignments and icon choices in its shared state.

## Built from

The package installs one layout, one theme, and the `pokedex-agents`, `pokedex-spaces`, and `pokedex-status` mods. It derives the layout tree and sidebar behavior from Middle-earth for Herdr 0.1.16. See [README](README.md) for asset sources, installation, and recovery.

## Done when

The palette and catalog tests pass, installation and rollback leave unrelated data intact, and the target Herdr build passes its mod checks and live UI regression checks.
