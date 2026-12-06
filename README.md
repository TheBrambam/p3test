# Project 3: Textured Model Viewer

A static WebGL2 viewer with Spot the cow and the Utah teapot. No backend or build step is required. Lighting, material, UI and artistic TODOs remain for the assignment.

## Publish with GitHub Pages

1. Create a GitHub repository (public for free GitHub Pages). Check that your course permits public redistribution of the starter code and assets first.
2. Upload the contents of this folder, preserving the folders and filenames. `index.html` must be at the repository root. Include `.nojekyll` if possible.
3. Open repository **Settings → Pages**. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
4. Open the URL shown by Pages, typically `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.

Every asset path is relative, so the site also works under a repository subpath. No npm install or server process is required on GitHub.

## Local development

Run `python3 -m http.server 8000` from this directory and visit `http://localhost:8000/`, or use `npm start` if Node is installed. Opening index.html directly using file:// is not supported.

## Controls

Left-drag: orbit; Shift/right-drag: pan; wheel: zoom; R or Reset view: reset. Use the dropdown to change models. The panel also links to the original code walkthrough and code explorer.

## Files

- `index.html`: viewer and controls
- `main.js`: initialization, model loading, GPU upload, render loop
- `obj-loader.js`: OBJ parsing, triangulation, normals and normalization
- `helpers.js`: WebGL utilities and camera
- `shaders/basic.vert`, `shaders/basic.frag`: editable GLSL shaders
- `lib/gl-matrix-min.js`: bundled gl-matrix 3.4.3
- `models/`: OBJ files and PNG textures (converted from supplied WebP images)
- `walkthrough.html`, `code-explorer.html`: supplied interactive documentation
- `.nojekyll`: disables Jekyll processing on Pages
- `package.json`: optional local server command

## Credits

- Spot: Keenan Crane, public domain, https://www.cs.cmu.edu/~kmcrane/Projects/ModelRepository/
- Teapot and bricks: University of Utah CS 4600 course materials (Cem Yuksel), https://graphics.cs.utah.edu/courses/cs4600/fall2026/?prj=4 ; Martin Newell's 1975 Utah teapot.
- gl-matrix: Brandon Jones and Colin MacKenzie IV, MIT license retained in bundled file.

The course starter and teapot/brick assets have no explicit redistribution license in the supplied materials. Confirm permission before publishing publicly.
