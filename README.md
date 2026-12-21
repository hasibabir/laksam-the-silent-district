# LAKSAM: The Silent District — V1.1: The Hunt

Offline WebGL horror exploration game. Open `index.html` or publish the extracted project root using GitHub Pages. No build step or network dependencies. `game.js` is the canonical editable runtime; `game.css` contains the interface; `assets/` includes source textures and radio audio.

## V1.1
- Original V1.0 city and story preserved.
- After the blackout: randomized 8–20 second delay, then a directional scream and 5–8 second warning before a concealed road spawn at least 55 m away. If the spawn becomes visible, it is deferred.
- Visual acquisition requires 1.25 seconds in the alien's frontal field of view, with unobstructed line of sight. The creature patrols before acquisition.
- Crawl uses two-bone IK, staggered limb contact targets and speed-dependent movement. Maximum pursuit speed 3.35 m/s; player sprint remains 6.3 m/s.
- The alien searches the last visible position, abandons a lost target after 10.5 seconds and rests for 6–9 seconds when exhausted. A sustained visible close encounter is required for capture.
- Single alien per shift. Guns, scanner and dedicated enterable hiding locations are planned, not part of this build. Break line of sight using existing obstacles.

## Validation
Node syntax check and simulated WebGL/runtime tests: station exit, route to crash, story and blackout, random occluded spawn, advance warning, visual acquisition, tracking loss, fatigue/rest, attack delay, 200 animation pose samples, restart. Actual GPU appearance, audio playback and animation feel are not verified. See `source/test_results_v11.json` for the simulated results.
