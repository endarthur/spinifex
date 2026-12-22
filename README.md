# Spinifex

An ultrabasic web GIS for geologists. It runs entirely in the browser, with no install, no account and no build step. Your files stay on your machine.

**Try it:** https://endarthur.github.io/spinifex/ and type `load(sample)` in the terminal.

![Spinifex with the sample geology and drillholes over the Dark Gray basemap](docs/screenshot.png)

The terminal is the main way in: it's a JavaScript prompt where every layer is a variable and every operation is a function. The menus, windows and panels drive the same API, so anything you click you can also type, and vice versa.

```js
load(sample)                          // sample geology polygons + drillholes
ly.geology.style({ fillColor: '#c96' })
buffer(ly.drillholes, '500m')
ly.geology.v.where(f => f.properties.age_ma > 1000).save('old_rocks')
gdal.hillshade(await srtm())          // relief for the current view (SRTM)
help('buffer')                        // docs for any command
```

Named after the spinifex texture of komatiites, the ultrabasic lavas.

## What it does

- **Vectors:** GeoJSON, CSV and XLSX with coordinate columns, zipped Shapefiles, KML. Drag a file onto the map or call `open()`.
- **Rasters:** GeoTIFF and Cloud-Optimized GeoTIFF (by URL), band compositing, color ramps and stretches, a raster calculator with `ndvi()`, `threshold()`, `ratio()` shortcuts.
- **Terrain:** SRTM elevation download, hillshade, slope, aspect, TRI, TPI, roughness, contours.
- **Interpolation:** points to rasters with IDW and RBF.
- **Spatial operations:** buffer, intersect, union, dissolve, centroid and more (Turf.js).
- **Styling:** single, categorical, graduated and rule-based styles, labels, blend modes, legend.
- **Attribute table:** sorting, text and expression filters (`r.field > value`), selection linked to the map.
- **Projects:** a project is a folder on your disk (File System Access API) with a `project.json`; snapshots and version history; screenshot export with a world file. A project folder may carry a `startup.js`, which Spinifex shows you and asks about before running.
- **GDAL** (WebAssembly, loaded on demand): COG export, reprojection.
- **Basemaps:** Esri Canvas dark and light gray, OpenStreetMap, OpenTopoMap, Esri imagery, topo and street maps, none of which need an API key. Or `basemap('https://…/{z}/{x}/{y}.png')` for your own.

## Running it locally

Any static file server works:

```bash
python -m http.server 8000      # then open http://localhost:8000
```

Libraries load from jsDelivr at pinned versions, so it needs a network connection.

## Tests

```bash
npm install
npx playwright install chromium
npm test                        # ~650 Playwright tests in real Chromium, no mocks
npm run docs:check              # docs/API.md agrees with the in-app help
```

## Documentation

- [docs/API.md](docs/API.md) — the API reference. The command reference at its end is generated from `src/core/help.js`, the same text `help()` prints.
- [ARCHITECTURE.md](ARCHITECTURE.md) and [docs/DESIGN.md](docs/DESIGN.md) — how it's put together.
- [CONTRIBUTING.md](CONTRIBUTING.md) — adding commands, formats and windows.
- [docs/ROADMAP.md](docs/ROADMAP.md) — what's done and what was planned.

## Status

A personal project from late 2025, now in light maintenance: kept working, not actively developed.

## License

MIT, see [LICENSE](LICENSE).
