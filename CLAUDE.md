# CLAUDE.md - Spinifex

## Project Overview

**Spinifex** is an ultrabasic web-based GIS (Geographic Information System) built with vanilla JavaScript. It runs entirely in the browser with no build step required.

### Philosophy
- **Ultrabasic** — Minimal dependencies, no npm, no bundler, just ES modules via CDN
- **Terminal-first** — JavaScript REPL is the primary API; GUI reacts to state
- **Files stay local** — Uses File System Access API, nothing uploaded to servers
- Named after spinifex texture in komatiites (ultrabasic/ultramafic rock)

## Quick Start

```bash
# Serve locally (any static server works)
python -m http.server 8000
# Open http://localhost:8000
```

## Project Structure

```
spinifex/
├── index.html              # Main entry point
├── styles/
│   └── spinifex.css        # All styling (themes, components, windows)
├── src/
│   ├── main.js             # App initialization
│   ├── core/
│   │   ├── api.js          # Main API namespace (sp.*), command executor
│   │   ├── base-layer.js   # Layer base class, chainable methods
│   │   ├── vector-layer.js # Vector layers + the .v namespace
│   │   ├── raster-layer.js # Raster layers + the .r namespace
│   │   ├── state.js        # Global state management
│   │   ├── commands.js     # Spatial operations (buffer, union, etc.)
│   │   ├── styling.js      # Layer styling & color scales
│   │   ├── help.js         # Built-in API documentation (SOURCE OF TRUTH)
│   │   ├── workspace.js    # Project persistence via File System API
│   │   ├── sample-data.js  # Built-in sample vector datasets
│   │   └── sample-raster.js # Synthetic 4-band satellite imagery generator
│   ├── ui/
│   │   ├── map.js          # OpenLayers map initialization
│   │   ├── terminal.js     # xterm.js terminal & REPL
│   │   ├── windows.js      # WinBox windowing system
│   │   ├── layers-panel.js # Layer list UI
│   │   ├── context-menu.js # Right-click menus & modals
│   │   ├── drag-drop.js    # File drag-drop handling
│   │   └── measure.js      # Measurement tools
│   ├── formats/
│   │   ├── index.js        # Format detection & routing
│   │   ├── geojson.js      # GeoJSON loader
│   │   ├── csv.js          # CSV with coordinates
│   │   ├── xlsx.js         # Excel spreadsheet
│   │   ├── shapefile.js    # Shapefile (.zip)
│   │   └── geotiff.js      # GeoTIFF raster
│   ├── raster/
│   │   ├── algebra.js      # Raster calculator, expression parser, band math
│   │   └── gdal.js         # GDAL.js integration (COG export, reproject)
│   └── lib/
│       └── xterm-kit/      # Terminal utilities
├── tests/                  # Playwright integration tests
│   ├── app.test.js         # App loading, namespaces, help
│   ├── vectors.test.js     # Vector loading, spatial ops, layer management
│   └── rasters.test.js     # Raster generation, algebra, expressions
├── docs/
│   ├── DESIGN.md           # Architecture & design decisions
│   ├── ROADMAP.md          # Planned features & future ideas
│   └── API.md              # API reference (mirrors help.js)
└── test_data/              # Sample geospatial files for testing
```

## Key Technologies (all via jsDelivr CDN)

Every CDN URL pins an exact version — never `@latest` (an unpinned `ol@latest`
once changed the app with no commit here). Bump a version deliberately and run
the test suite.

| Library | Version | Purpose | Loaded from |
|---------|---------|---------|-------------|
| OpenLayers | 10.11.0 | Web mapping, vector/raster display | `index.html` |
| xterm.js (+ fit addon) | 5.3.0 (0.8.0) | Terminal emulator for REPL | `index.html` |
| Turf.js | 7 | Spatial analysis operations | `index.html` |
| proj4.js | 2.9.0 | Coordinate projections | `index.html` |
| chroma.js | 2.4.2 | Color scales for styling | `index.html` |
| WinBox | 0.2.82 | Floating window manager | `index.html` |
| GeoTIFF.js | 2.1.0 | Raster file parsing | on demand, `src/formats/geotiff.js` |
| shpjs | 6.2.0 | Shapefile reading | on demand, `src/formats/shapefile.js` |
| shp-write | 0.4.3 | Shapefile writing | on demand, `src/formats/shapefile.js` |
| SheetJS (xlsx) | 0.18.5 | Excel reading | on demand, `src/formats/xlsx.js` |
| gdal3.js | 2.8.1 | GDAL WebAssembly (COG, reproject) | on demand, `src/raster/gdal.js` |

Basemaps must be keyless (CartoDB and Stadia/Stamen started requiring API keys;
their old names and saved URLs fall back to replacements in `src/ui/map.js`).

## Coding Conventions

### General
- **Vanilla JS only** — No TypeScript, no JSX, no framework
- **ES modules** — Use `import`/`export`, loaded via `<script type="module">`
- **No build step** — Code runs directly in browser
- **CSS variables** — Use `var(--name)` for theming

### Patterns
- **Layer class is chainable** — Methods return `this` for chaining: `layer.show().zoom().style({...})`
- **Type-specific methods are namespaced** — vector-only methods live on `layer.v` (`ly.geology.v.where(f => …)`, `.v.stats()`), raster-only on `layer.r` (`raster.r.bands(4, 3, 2)`), keeping the base layer interface small (see `docs/DESIGN.md`)
- **Layers auto-register to API** — When created, layers become `sp.layerName` and global `layerName`
- **State-driven UI** — Terminal commands update state, UI reacts
- **Dynamic imports** — Use `import()` for lazy loading between modules to avoid circular deps

### Style expressions
- Filter expressions use `r` as shorthand for feature properties: `r.field > value`
- Same syntax in styling rules and attribute table filter

## Common Tasks

### Adding a new spatial operation
1. Add function in `src/core/commands.js`
2. Export from commands.js
3. Add to `sp` namespace in `src/core/api.js`
4. Add documentation in `src/core/help.js`
5. Run `npm run docs` to regenerate the command reference in `docs/API.md`

### Adding a new Layer method
1. Add the method to `src/core/base-layer.js` (all layers), or to the `.v` / `.r` namespace classes in `src/core/vector-layer.js` / `src/core/raster-layer.js` when it only makes sense for one type
2. Add documentation in `src/core/help.js`
3. Run `npm run docs`

### Adding a new file format
1. Create loader in `src/formats/newformat.js`
2. Add detection logic in `src/formats/index.js`
3. Update help.js file formats section

### Adding UI components
1. Use WinBox for new windows (see `src/ui/windows.js`)
2. Add styles in `styles/spinifex.css`
3. Use CSS variables for theme compatibility

## Git Workflow

**Commit regularly** — Don't let changes accumulate. Commit after:
- Completing a feature or fix
- Getting tests passing after changes
- Before switching to a different task
- At natural stopping points in longer work sessions

Small, frequent commits are better than one massive commit with 44k+ lines.

## Documentation Sync

**help.js is the source of truth** for API documentation. When updating:
1. Update `src/core/help.js` first
2. Run `npm run docs` — `scripts/sync-api-docs.mjs` rewrites the generated *Command reference* section at the end of `docs/API.md` from help.js (`npm run docs:check` fails when they disagree)
3. The tables and guides above that section are hand-written: update them too when a command changes shape

## Testing

**Playwright integration tests** run in real Chromium - no mocking of WebGL, Canvas, or OpenLayers.

```bash
npm install              # First time only
npm test                 # Run all tests (headless)
npm run test:headed      # Run with visible browser
npm run test:ui          # Interactive UI mode
```

**Test coverage (~650 tests):**
- `app.test.js` — App loading, sp namespace, help system, basemaps
- `vectors.test.js` — Sample data, where/save, spatial ops (buffer, centroid, dissolve), layer management
- `rasters.test.js` — sampleRaster generation, band compositing, color ramps, WebGL expressions, calc(), algebra shortcuts (ndvi, threshold, ratio), getValue
- `gdal.test.js` — GDAL WebAssembly operations
- `tests/core/` — selection, editing, versioning, widgets, toolbox, interpolation, raster data/tools, serialization, settings, events, …
- `tests/ui/` — menus, style panels, tool panel, layer reordering, versioning window
- `tests/formats/` — exports

After `load(sample)`, wait for the vector layers, not for "any layer": the basemap is in `ly` from startup.

**Sample data for tests:**
- `load(sample)` — Built-in vector data (geology polygons, drillhole points)
- `sampleRaster()` — Generates synthetic 200×200 4-band satellite imagery (Blue, Green, Red, NIR)

**Manual testing:**
1. Run `npx serve -p 3000` or `python -m http.server 3000`
2. Open browser to localhost:3000
3. Run `load(sample)` or `sampleRaster()` to load test data

## File Formats Supported

- **Vector:** GeoJSON, CSV (with coords), XLSX/XLS, Shapefile (.zip)
- **Raster:** GeoTIFF (.tif, .tiff)

All loaded via drag-drop or `open()` file picker.
