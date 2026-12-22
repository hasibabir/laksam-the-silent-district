# V3 visual recovery

This isolated build uses the original V2 WebGL renderer, original materials and vehicle and gameplay scripts. It adds wider roads, cutout foliage, reduced fog, a station with four static officers using supplied photo textures, three enterable landmarks, and brighter alien eyes. The original root and Babylon prototype are untouched.

Validation: original and recovery world geometry exported and original GLSL shaders compiled and rendered using native offline GLES. The recovery has 1,712,178 vertices, 332 building footprints, 595 trees, and a generated shelter. Browser WebGL is unavailable in the testing environment; a full browser playthrough and performance testing have not been completed. Road footprint sampling still identifies some obstructions. The new landmarks and officers are not yet a complete rescue campaign or animated characters. No claims of production readiness.
