# Alvin Reji
### Ambient space art
The original portfolio and existing chopstick booster scroll indicator are retained.
`assets/space-backgrounds.js` draws original, low-resolution 2D canvas animations in
decorative layers behind the six main sections. They use separate light/dark palettes,
pause when off-screen and respect reduced-motion preferences. No external animation
assets, WebGL, or sound are required. Positions and opacity can be changed in the
"Ambient 2D space animation" block at the end of styles.css.

### Final artwork
Home uses the approved Earth-and-comet fragment scene with pre-rendered transparent theme-specific Earth textures; Education uses cinematic lensing option 1. The four other scenes and booster scrollbar are unchanged. The home and education art are smooth; the other scenes retain their original pixel aesthetic.

### ATLAS interactive simulator
Open the ATLAS project details to use the two-station direction-finding demo.
The simulator is mounted only when ATLAS opens and follows the portfolio's theme.
It is illustrative, not measured RF system performance. The custom element lives
in `assets/atlas-signal.js`; its CSS and IDs are scoped via Shadow DOM.

### GN&C satellite simulator
The GN&C Satellite Simulation project details include an interactive detumbling
demo using a three-axis rigid body, quaternion integration, proportional
angular-rate feedback, and torque saturation. It follows the portfolio theme,
suspends computation off-screen, and releases its animation and observers on
close. This is an illustrative model, separate from the project results.
