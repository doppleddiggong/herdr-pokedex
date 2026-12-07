# Pokémon Pixel Skin

A dark Herdr layout with a solid terminal, a left sidebar with gym badges and Pokémon avatars, and a bottom status bar showing the Herdr Usage Limits mod.

![Pokémon Pixel Skin](preview.png)

## What you see

The 268px sidebar stacks Spaces and Agents between Herdr's header and footer. The main column contains tabs, the active terminal split tree, Files and Changes, and a 28px status bar. The canvas and terminal background are `#161920`, the panel chrome is `#1F242E`, and the status colors are Working `#FFCB05`, Needs you `#EE1515`, and Idle `#4DAD5B`. The sidebar's sprite boxes are 36 logical px, with 28px in the folded rail.

## How it behaves

- A Working card says “in tall grass” and repeats the matching local Black/White front GIF. “wild Pokémon appeared!” indicates blocked. Idle and resting use “at Pokémon Center.” All nonworking states and the picker use the stationary image or built-in marker.
- A left click focuses the agent pane. A right click opens one editor with the display name and the Pokémon icon. The card and the editor show the real qualified terminal address, and the editor can copy it. The picker searches 151 species by Korean name, English name or internal number. Custom names follow the native pane; resetting the name shows the assigned Pokémon's English name.
- A Space right click opens one editor for the name and icon. It also links to the existing Space actions. The Space icon picker shows only the eight Kanto Gym Badges. Its default is the Boulder Badge.
- On hover, the original Usage Limits bar opens usage information and provider, model, window and session settings. The terminal header shows the focused Working agent’s elapsed time and available tokens. The agent card separately shows terminal-reported context usage.

## Built from

Copy `layouts/herdr-pokedex.json`, `themes/herdr-pokedex.json`, and the `pokedex-agents`, `pokedex-spaces`, `pokedex-status`, `pokedex-pane` and `usage-limits` mod folders. The layout uses Herdr's own `workspace-chrome`, `tabs`, `files` and `changes` mods. The avatar loader hands verified local PNG and GIF paths to GPUI `image()` and keys them under the agent row. The selection schema remains `shared("pokedex.agents")` by qualified terminal address and `shared("pokedex.spaces.icons")` by Space ID. Rename calls `pane.rename` and reads `agent.pane_name`.

The bundled Usage Limits mod calls local provider tools, reads session records and uses OpenCode Go authentication for its own usage endpoint. The pane header is based on Herdr’s native pane with its existing controls. The agents mod uses `hc read` to parse model and context markers from terminal text. Spaces uses its existing `hc` and Git access for local and remote Space details.

## Watch out

- Herdr's standard copy avoids clashes. If installing alongside an existing copy, rename the new layout and theme as needed, update both theme references, and rename any colliding mod folder together with its layout references, asset path strings and self-opening overlay names. Preserve the existing mapping keys to use the same choices.
- Use the accompanying theme file with its ANSI palette. The custom layout expects the same theme for light and dark appearance.
- Sprite packs come from the person installing them. With a validated pack, a missing or corrupt GIF falls back to a still, and an unavailable still falls back to the bundled marker. The importer leaves GIF frame timing, compositing and repeat metadata intact. See [README.md](README.md) for the local import.
- Usage data and window reset times depend on the current CLI and account response. When a provider returns no limits, it shows no reading.

## Done when

Run `herdr-app check` on all five mods, then switch to the layout. Verify that Working avatars animate independently and become stationary when their agents stop. Check selection and name reset after UI restart, the supported provider usage against its CLI, Spaces icon selection, and the native terminal and split layout.
