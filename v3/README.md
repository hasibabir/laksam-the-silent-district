# Laksam: The Silent District | V3 foundation alpha

This branch preserves the complete V2.1.2 tree. The independent Babylon.js prototype is in `v3/`. Do not delete or replace the V2 scripts or original assets. Main remains the live version.

## Run
Download or clone this branch, start a static HTTP server at the repository root (for example `python -m http.server 8000`), then open `http://localhost:8000/v3/`. Internet is required for the Babylon.js experimental CDN. No separate public preview deployment is configured by this commit.

## Creative direction
Player: Bangladesh police officer, Unit 01. Enemy: extraterrestrial humanoid hunter. Structure: open Laksam district with chapter objectives. Tone: grounded police emergency horror. Intended ending: rescue/extraction followed by a possible sequel cliffhanger.

## Implemented foundation
- Original road centerlines, ponds and building footprints extracted from V2, not a substitute city layout. Roads widened by 55% with minimum width 5.8 world units; roadside clearance filtering and rotated building footprints.
- Five accessible landmark interiors (station, hospital, grocery, fuel station, emergency shelter), varied facades, reused original texture-atlas tiles and normal maps.
- Police-inspired procedural NPCs in teal/grey uniforms; backup squad appears at the late mission stage. Uploaded photographic face assets are not yet applied; these are not final character models.
- First-person controls, basic touch controls, flashlight, driveable police car, tinted windows, minimap, service pistol and unlockable pulse disruptor.
- Mission chain, radio text/available original audio and browser speech fallback, alien patrol/investigation/pursuit/vehicle inspection states and grid pathfinding, hit response, reload, health/death.
- Extraction and cliffhanger are narrative milestones, not full cinematic or survivor-escort simulations.

## Checks
JavaScript syntax compiled successfully. Geometry-only checks found all five entrance paths clear and all six mission destinations connected in the sampled pedestrian grid. These checks do not establish full 3D rendering, vehicle handling, audio playback, mobile performance or AI reliability. No full browser/device playtest has been completed.

## Next milestones
1. Browser and mobile performance profiling, actual asset and lighting comparison against V2, car route and hunter obstacle playtests.
2. Rigged, anatomically improved character and creature meshes; apply user-supplied face assets with appropriate UVs, animations and material work.
3. Better car model, working siren and ignition, headlights, audio and animations; improve building detail and furnishings.
4. Survivor escort, backup arrival sequence, additional special equipment and fully playable rescue/escape ending.
5. Evaluate Havok and pinned/self-hosted Babylon dependencies; configure separate preview deployment without replacing main's Pages site.
