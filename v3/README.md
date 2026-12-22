# Laksam: The Silent District | V3 alpha 2

Development is isolated in `babylon-v3`. The complete V2.1.2 tree is retained. V3 entry is `v3/index.html`; main is unchanged.

## Launch
Download or clone this branch, start a static server at the repository root (for example `python -m http.server 8000`), then open `http://localhost:8000/v3/`. Babylon.js is loaded from its public CDN. A separate live preview is not configured; the GitHub source page is not a playable deployment.

## Controls
WASD walk/drive, mouse or touch drag look, Shift sprint, E interact/enter/exit, F flashlight, Q/click fire, R timed reload, 1/2 weapon, C camera (first/third person or car view), I ignition, L headlights, B siren, Space brake, V audio. Touch buttons provide the equivalent actions.

## Current systems
- Original Laksam roads/ponds/footprints, wider roads, collision-safe building placement, five enterable landmarks, repeated original albedo and normal texture tiles, static geometry batching.
- Procedural articulated human bodies and Bangladesh police-inspired uniforms. Three user-supplied faces are cropped into a compact photo atlas and mapped onto curved head geometry. Not production-quality rigged character models.
- Police vehicle with lights, siren, ignition, two camera modes and revised spawn clearance.
- Eight narrative stages, two actual following/boarding survivors, rescue-gated extraction, backup officers, cliffhanger.
- Alien long-finger silhouette, eyes, pursuit, noise investigation, A* grid routing, safe spawn, stuck detection, vehicle inspection and cooldown.
- Timed weapon reload, hit feedback, muzzle flash, browser speech fallback and synthesized audio.

## Verification
All source files passed JavaScript syntax checks. Earlier geometry checks found clear landmark entrances and connected mission destinations. Alpha 2 logic test with Babylon rendering mocked passed 13/13 assertions: station/crash progression, clear alien spawn, rescue-stage advancement, rescue gating/completion, vehicle spawn clearance, entering vehicle, ignition toggle, forward travel, ignition off, exit vehicle, and reload completion. This test moved the actual game logic car 3.36 world units in one simulated second. It does NOT verify WebGL rendering, actual audio, full survivor navigation, real-device performance or visual quality.

## Pending
- Actual browser/phone playtesting; refine materials, shadows, models, character animation, environmental details.
- Higher resolution face assets/UV refinement, polished realistic car and alien models, better audio.
- Havok physics evaluation (currently custom collision and grid navigation).
- Separate public preview deployment that does not replace existing V2.
