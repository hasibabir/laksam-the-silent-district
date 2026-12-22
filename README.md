# LAKSAM: The Silent District — V2.1.1 clean edition

This folder is the sole active version. Open index.html using VS Code Live Server or `python -m http.server 8000` from this folder. No build step. All game assets are local.

## Controls
WASD walk, Shift sprint, mouse look, E enter/exit or interact, I ignition, L headlights, B siren, C camera, Space brake, Q or left click shoot, R reload, F flashlight, M map, H fog, V sound, Esc pause. Restart is only on death screen.

## Runtime architecture (important for future AI edits)
index.html loads these classic scripts in this exact order: v12.js (vehicle, glass, scene props, audio), chapter.js (missions, weapon state and navigation recovery), combat.js (3D weapon rendering, muzzle flash, hit marker, relay audio and car inspection), game.js (world, main engine, alien, story, initialization), mobile.js (touch controls). Despite its filename, v12.js is a REQUIRED current subsystem, not an obsolete version. Do not delete or reorder scripts. game.css and vehicle.css are both required. Assets under assets/v12/ are active textures and audio, not backups. Do not replace procedural meshes with placeholders or rebuild from older templates. No old source templates are included.

This package uses the exact V2.1.1 runtime from commit b7d6dc637985d6ab30d34bc994374588ebb75ece; only entry paths and documentation have changed. Existing gameplay issues are not fixed by packaging. Real device tests remain required.
