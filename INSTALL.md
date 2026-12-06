# Four-level WebGL add-on

Upload the contents of this folder to the root of the existing GitHub Pages repository, preserving the `models/` and `shaders/` paths. Replace the previous `open-lighting.js` and `lighting.html` if present. Keep your original index.html, main.js, helpers.js, obj-loader.js, library, models and basic shaders. The old lighting.js and lighting.frag are no longer used by the new pages and can be left in place.

If not already present, add `<script src="open-lighting.js"></script>` before `</body>` in index.html. Add the following inside the header to document the shortcuts and provide a fallback if popups are blocked:

```html
<p>Press 1–4 to open a demo in a new tab:
<a href="lighting.html" target="_blank" rel="noopener">1: Lighting</a> ·
<a href="materials.html" target="_blank" rel="noopener">2: Materials</a> ·
<a href="effects.html" target="_blank" rel="noopener">3: Effects</a> ·
<a href="show.html" target="_blank" rel="noopener">4: Show</a>.</p>
```

Click the page outside any form control before pressing a shortcut. No modifier key needed. GitHub Pages must serve the files, or use a local HTTP server.

## Shader interface
`levels.vert` uses attributes 0 position, 1 normal, 2 UV, 3 barycentric basis vector and 4 spatial flag. `levels.js` expands indexed triangles so each corner receives its own basis vector. The flag is 0 for negative model-space X and 1 otherwise; it is interpolated and thresholded in split.frag. All five fragment programs share the same uniform declarations, but unused uniforms are optimized out and have null locations. Each program's own locations are cached at initialization. `gl.useProgram` selects a precompiled program before setting its uniforms. `vertex.frag` selects the dominant barycentric weight, a vertex-region approximation rather than exact Euclidean nearest-vertex distance. `black.frag` uses texture luminance threshold, not post-lighting pixel brightness. The show cycles five scenes every six seconds at default speed, mixes textures, animates light positions, and lets the pointer steer the point light. Click without dragging or press Space to advance; Pause stops the timeline. No audio required.
