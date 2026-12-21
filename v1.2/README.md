# LAKSAM V1.2 — Night Patrol (playtest)

The original V1.1 at the repository root is intentionally unchanged. This version runs at /v1.2/ and reuses the original city and story. Serve from GitHub Pages or a local HTTP server (not file://).

## Controls
E enter/exit near the parked police unit; I ignition; L headlights; B siren; C cabin/chase camera; WASD or arrows/joystick driving; Space or Shift brake. The car is marked in cyan on the map. Stop and switch off engine, lights and siren to conceal yourself; being seen entering the car can compromise hiding. The creature investigates noises and still uses visual detection to acquire targets.

## Third-party assets (CC0)
- Asphalt 03 — Charlotte Baglioni (photography), Dario Barresi (processing): https://polyhaven.com/a/asphalt_03
- Concrete Floor — eye-candy.xyz: https://polyhaven.com/a/concrete_floor
- Both diffuse and normal maps redistributed from https://github.com/AetherRadar/operation-steel-tide/tree/main/assets/textures ; original license: https://polyhaven.com/license
- monster shriek.ogg — Darsycho, Freesound; Werewolf breathing and sniffing — kd_jack, Freesound. CC0 sources credited in https://github.com/Mazzega720/irineu-mod/blob/main/tools/sons_cc0/CREDITOS.md ; audio conversions from that project's assets/irineu/sounds/bestiario. Playback pitch, filtering, spatial attenuation and echo adjusted at runtime.
- CC0 text: https://creativecommons.org/publicdomain/zero/1.0/

Police vehicle geometry and driving simulation are custom-built. No external physics engine, licensed car branding, third-party runtime scripts or remote asset requests.

## Validation
The automated mocked browser/WebGL test in source/test_v12.js passed: map preservation, station/pond routes, story blackout, delayed randomized concealed alien spawn, warning, detection, pursuit, loss of sight, rest, restart, finite animation poses, vehicle forward movement, braking, engine/light/siren/camera toggles, dark concealment, exit and reset. The custom vehicle uses a kinematic bicycle model and substep collision checks, not full rigid-body suspension. Actual rendered appearance, GPU shader compilation on a real browser and decoded audio playback require real-device playtesting.
