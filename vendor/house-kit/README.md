# house-kit (vendored)

A copy of the house kit from `mehtama1234/signal-desk-ui` (`house-kit/`, version in `VERSION`), MIT licensed (`LICENSE`).
Fonts are SIL OFL (licences in `fonts/`). Do not edit these files here; update them from the kit.

- `tokens.css`, `fonts.css`, `components.css`, `drawkit/drawkit.css`: linked by the decks and the booklet (copied to `site/house-kit/`).
- `fonts-ui.css`, `fonts-sd.css`: this project's additions; self-host Inter Tight, JetBrains Mono, Fraunces and IBM Plex (from signal-desk-ui `src/fonts`).
- `drawkit/scene.py`: the isometric drawing library, used at build time by `scripts/build_house_figures.py`.
