# Spinifex API Reference

> **Note:** `src/core/help.js` is the source of truth. The *Command reference* section at the end of this file is generated from it (`npm run docs`; `npm run docs:check` fails when they disagree). The tables and guides above it are written by hand.

## Quick Reference

### Loading & Management
| Command | Description |
|---------|-------------|
| `open()` | Open file picker |
| `load(sample)` | Load sample data |
| `load(geojson, "name")` | Load GeoJSON |
| `layers()` / `ls()` | List all layers |
| `clear()` | Remove all layers |
| `basemap("dark")` | Change basemap |

### Layer Methods
| Method | Description |
|--------|-------------|
| `layer.show()` | Show layer |
| `layer.hide()` | Hide layer |
| `layer.zoom()` | Zoom to extent |
| `layer.remove()` | Remove layer |
| `layer.style()` | Open style editor |
| `layer.style({...})` | Set style via code |
| `layer.properties()` | Open properties window |
| `layer.table()` | Open attribute table |
| `layer.refresh()` | Re-apply styling |
| `layer.v.where(fn)` | Filter features (vector layers) |
| `layer.v.stats("field")` | Field statistics (vector layers) |
| `layer.zIndex(n)` | Set render order |
| `layer.bringToFront()` | Move to top |
| `layer.sendToBack()` | Move to bottom |

### Layer Properties
| Property | Description |
|----------|-------------|
| `layer.count` | Feature count |
| `layer.fields` | Field names |
| `layer.features` | GeoJSON features |
| `layer.extent` | Bounding box |
| `layer.geomType` | Geometry type |

### Raster Layer Methods
| Method | Description |
|--------|-------------|
| `raster.bands(r,g,b)` | Set RGB band mapping |
| `raster.bands()` | Get current mapping |
| `raster.mode('singleband')` | Single-band mode |
| `raster.colorRamp('viridis')` | Set color ramp |
| `raster.stretch(min, max)` | Set value stretch |
| `raster.expression(expr)` | WebGL band math |
| `raster.getValue(lon,lat,band)` | Query pixel value |

### Spatial Operations
| Function | Description |
|----------|-------------|
| `buffer(layer, "50m")` | Buffer features |
| `intersect(a, b)` | Intersect layers |
| `union(a, b)` | Union layers |
| `centroid(layer)` | Get centroids |
| `clip(layer, mask)` | Clip to boundary |
| `dissolve(layer, field)` | Merge by attribute |
| `voronoi(points)` | Voronoi polygons |

### Spatial Queries
| Function | Description |
|----------|-------------|
| `within(layer, boundary)` | Features within boundary |
| `contains(layer, points)` | Features containing points |
| `selectByLocation(layer, selector)` | Select intersecting features |
| `disjoint(layer, other)` | Features not intersecting |
| `nearest(layer, point)` | Find nearest feature |

### Geoprocessing
| Function | Description |
|----------|-------------|
| `simplify(layer, tolerance)` | Simplify geometries |
| `convexHull(layer)` | Convex hull of features |
| `envelope(layer)` | Bounding box polygon |
| `difference(layer, subtract)` | Subtract geometries |
| `calcArea(layer)` | Calculate areas |
| `calcLength(layer)` | Calculate lengths |
| `pointsAlongLine(layer, dist)` | Points along lines |

### Measurement
| Function | Description |
|----------|-------------|
| `measure.distance()` | Interactive distance |
| `measure.area()` | Interactive area |
| `measure.bearing()` | Interactive bearing |
| `distance(p1, p2)` | Quick distance calc |
| `area(polygon)` | Quick area calc |
| `bearing(p1, p2)` | Quick bearing calc |

### Workspace
| Command | Description |
|---------|-------------|
| `ws.new()` | New project in folder |
| `ws.connect()` | Open existing project |
| `ws.save()` | Save to project folder |
| `ws.reconnect()` | Reconnect to last folder |

### Raster Operations
| Function | Description |
|----------|-------------|
| `sampleRaster()` | Generate test satellite imagery |
| `cog(url)` | Load Cloud-Optimized GeoTIFF |
| `calc(expr, inputs, opts)` | Raster calculator |
| `ndvi(raster)` | NDVI index |
| `threshold(raster, val)` | Binary threshold |
| `ratio(raster, b1, b2)` | Band ratio |

### Utilities
| Function | Description |
|----------|-------------|
| `download(layer, "file")` | Download GeoJSON |
| `json(object)` | Print full JSON |
| `legend()` | Open legend window |
| `help()` | Show this help |
| `help(fn)` | Help for specific function |

### Export
| Function | Description |
|----------|-------------|
| `downloadShapefile(layer, "name")` | Download as Shapefile (zip) |
| `exportShapefile(geojson, "name")` | GeoJSON to Shapefile blob |
| `downloadKml(layer, "name")` | Download as KML |
| `exportKml(geojson, "name")` | GeoJSON to KML blob |
| `geojsonToKml(geojson, "name")` | GeoJSON to KML string |

---

## Detailed Documentation

### open()

Open file picker to load geospatial data.

**Supports:** GeoJSON, CSV, XLSX, Shapefile (.zip), GeoTIFF

```javascript
open()   // Opens system file picker
```

**Alternative:** Drag & drop files onto the map.

---

### basemap()

Change the basemap layer.

**Built-in basemaps:**

| Group | Name | Description |
|-------|------|-------------|
| Esri Canvas | `"dark"` | Dark Gray (default) |
| | `"light"` | Light Gray |
| OpenStreetMap | `"osm"` | OpenStreetMap |
| | `"topo"` | OpenTopoMap |
| ESRI | `"satellite"` | World Imagery |
| | `"esri-topo"` | World Topo |
| | `"esri-street"` | World Street |
| | `"none"` | No basemap |

```javascript
basemap("dark")
basemap("topo")
basemap("none")
```

**Custom basemap (any XYZ tile URL):**
```javascript
basemap("https://tiles.example.com/{z}/{x}/{y}.png", "© Attribution")
```

Also available from **Layer > Basemap** menu.

---

### load()

Load GeoJSON or sample data.

```javascript
load(sample)              // Load built-in sample data
load(myGeojson, "parcels") // Load GeoJSON with name
```

---

### layer.v.where()

Filter a vector layer's features with a function that receives each GeoJSON feature. Returns `{ count, features, save(name) }`.

```javascript
ly.geology.v.where(f => f.properties.age_ma > 2700)
ly.drillholes.v.where(f => f.properties.fe_pct > 60).save("high_grade")
```

---

### layer.style()

Set layer style or open style editor.

**Called without arguments:** Opens Style panel
```javascript
geology.style()  // Opens properties window at Style tab
```

**Style Types:**
- `type: "rules"` — Discrete colors by filter rules (default)
- `type: "graduated"` — Continuous color ramp

**Common Options:**
| Option | Description |
|--------|-------------|
| `stroke` | Stroke color (hex) |
| `width` | Stroke width (px) |
| `opacity` | Fill opacity (0-1) |
| `radius` | Point radius (px) |
| `default` | Fallback color |

**Rules Style (`type: "rules"`):**

```javascript
geology.style({
  type: "rules",
  rules: [
    { filter: "r.unit == 'BIF'", fill: "#e41a1c" },
    { filter: "r['Au (ppm)'] > 1", fill: "#ffd700" },
    { filter: "", fill: "#888888" }  // Default (no filter)
  ]
})
```

Filter expressions use `r` as shorthand for feature properties:
- `r.unit` — Access property named "unit"
- `r["Au (ppm)"]` — Access property with special characters

**Graduated Style (`type: "graduated"`):**

| Option | Description |
|--------|-------------|
| `field` | Numeric field for color ramp |
| `expression` | Custom JS expression returning 0-1 |
| `transform` | Value transformation: linear, log, sqrt, square |
| `scale` | Color scale: viridis, plasma, blues, reds, spectral |
| `min`, `max` | Value range (auto-calculated if omitted) |

```javascript
samples.style({
  type: "graduated",
  field: "grade",
  scale: "viridis",
  transform: "log"
})
```

**Label Options:**

| Option | Description |
|--------|-------------|
| `labelField` | Field name or template expression |
| `labelColor` | Text color (default: white) |
| `labelOutline` | Outline color (default: black) |
| `labelOutlineWidth` | Outline width (default: 3) |
| `labelSize` | Font size (default: 12) |

Template syntax: `"${r.unit} (${r.age_ma} Ma)"`

---

### layer.table()

Open attribute table window for the layer.

**Features:**
- Virtual scrolling (handles large datasets)
- Click column headers to sort
- Filter box for text search
- Expression filter: prefix with `=` for JS expressions (e.g., `=r.age_ma > 2700`)
- Click row to highlight on map
- Double-click row to zoom to feature
- Right-click cell for context menu (Edit in terminal, Copy)
- Bulk Edit button (enabled when using expression filter)
- Refresh button to re-apply styles after edits

```javascript
geology.table()     // Opens attribute table window
drillholes.table()
```

---

### layer.refresh()

Refresh layer display by re-applying current styling. Useful after programmatically editing feature properties.

```javascript
// After editing features
geology.features[0].properties.unit = "BIF"
geology.refresh()

// Or in a bulk edit
geology.features.forEach(f => {
  if (f.properties.age_ma > 2700) f.properties.era = "Archean"
})
geology.refresh()
```

---

### layer.properties()

Open layer properties window.

**Tabs:** `"info"`, `"fields"`, `"style"`, `"labels"`

```javascript
geology.properties()          // Opens Info tab
geology.properties("style")   // Opens Style tab
geology.properties("fields")  // Opens Fields tab
```

---

### layer.v.stats()

Get statistics for a numeric field. Returns `{ min, max, mean, median, sum, count }`.

```javascript
ly.drillholes.v.stats("fe_pct")
```

---

### layer.zIndex()

Get or set layer render order. Higher = on top.

```javascript
layer.zIndex()          // Get current z-index
layer.zIndex(10)        // Set z-index to 10
layer.bringToFront()    // Move to top of stack
layer.sendToBack()      // Move to bottom of stack
```

---

### buffer()

Create buffer around features. Distance can be number (km) or string: "50m", "1km".

```javascript
buffer(geology, "500m")
buffer(drillholes, 2)  // 2 km
```

---

### intersect()

Find intersection of two layers.

```javascript
intersect(geology, buffer_zone)
```

---

### union()

Combine two layers into one.

```javascript
union(zone_a, zone_b)
```

---

### centroid()

Get centroid points from polygons.

```javascript
centroid(geology)
```

---

### clip()

Clip layer features to mask boundary.

```javascript
clip(drillholes, study_area)
```

---

### dissolve()

Merge features by attribute value.

```javascript
dissolve(geology, "unit")
```

---

### voronoi()

Create Voronoi polygons from points.

```javascript
voronoi(drillholes)
```

---

### Measurement

**Interactive tools:**
```javascript
measure.distance()  // Click points, double-click to finish
measure.area()      // Click 3+ points for polygon
measure.bearing()   // Click two points for bearing
measure.stop()      // Cancel measurement
```

**Quick calculations:**
```javascript
distance([118.5, -21.2], [118.6, -21.3])
// Returns: { meters, kilometers, formatted }

area(geology)
area(geology.features[0])
// Returns: { sqMeters, hectares, sqKilometers, formatted }

bearing([118.5, -21.2], [118.6, -21.3])
// Returns: { degrees, formatted }
```

---

### Workspace (ws)

One folder = one project. The folder you pick IS the project.

```javascript
ws.new()            // Clear & start fresh project in new folder
ws.connect()        // Open existing project folder
ws.connectTo(name)  // Connect to workspace by name (from history)
ws.save()           // Save layers & view to project folder
ws.reconnect()      // Reconnect to last used folder
ws.recent()         // Open Recent Workspaces window
ws.export()         // Download project as .spinifex file

workspaces()        // Also opens Recent Workspaces window
```

**Recent Workspaces window:**
- Shows last 10 workspaces you've connected to
- Double-click to connect (usually instant, may prompt for permission)
- Remove from history with × button
- "Connect New..." button to pick a new folder

**Project folder structure:**
```
project.json      # Project manifest (view, layer refs)
vectors/          # Vector data (GeoJSON, CSV, Shapefile, etc.)
rasters/          # Raster data (GeoTIFF)
data/             # Non-spatial data (lookup tables, configs)
scripts/          # Custom JS scripts
startup.js        # Optional auto-run script on project open
```

---

### File System Commands (fs)

Shell-like commands for workspace file management. Requires workspace connection.

Available as `fs.*`, `ws.*`, or as global functions (except `ls` which lists layers globally).

| Command | Description |
|---------|-------------|
| `fs.ls(path?)` | List directory contents |
| `fs.cat(path)` | Print file contents |
| `fs.mkdir(path)` | Create directory |
| `fs.cp(src, dest)` | Copy file |
| `fs.mv(src, dest)` | Move/rename file |
| `fs.rm(path)` | Remove file or directory |
| `pwd()` | Print workspace name |

**Tab completion** works for paths inside these functions.

```javascript
fs.ls()                         // List workspace root
fs.ls("vectors")                // List vectors folder
fs.cat("project.json")          // View project config
fs.mkdir("output")              // Create output folder
fs.cp("data/a.json", "data/b.json")
fs.rm("temp/scratch.json")
```

---

### json()

Print full JSON of an object without truncation. Useful for inspecting GeoJSON.

```javascript
json(sample.geology)
json(geology.features[0])
json(geology.features[0].properties)
json(sample, 0)  // No indentation (compact)
```

---

### legend()

Open the Legend window. Shows styled layers with their colors and labels.

- For Rules-based styles: shows color swatches with labels
- For Graduated styles: shows color ramp with min/max values

The legend automatically updates when styles change.

---

## File Formats

**Drag & drop or use `open()`:**

| Extension | Format |
|-----------|--------|
| `.geojson`, `.json` | GeoJSON vector |
| `.csv`, `.tsv` | CSV with coordinates |
| `.xlsx`, `.xls` | Excel spreadsheet |
| `.zip` (shapefile) | Zipped shapefile |
| `.tif`, `.tiff` | GeoTIFF raster |

---

## Raster Layers

Drop a `.tif`/`.tiff` file onto the map to load, or generate sample data:

```javascript
sampleRaster()                    // Generate 200×200 4-band satellite imagery
sampleRaster({ name: "sat" })     // With custom name
cog("https://example.com/file.tif")  // Load Cloud-Optimized GeoTIFF
```

**Basic Methods:**
```javascript
raster.show()           // Show layer
raster.hide()           // Hide layer
raster.zoom()           // Zoom to extent
raster.opacity(0.5)     // Set opacity (0-1)
raster.remove()         // Remove from map
```

**Properties:**
```javascript
raster.width            // Width in pixels
raster.height           // Height in pixels
raster.extent           // Bounding box [minX, minY, maxX, maxY]
raster.minValue         // Minimum pixel value
raster.maxValue         // Maximum pixel value
```

---

### Band Compositing

For multi-band rasters (satellite imagery):

```javascript
raster.bands()          // Get current RGB mapping, e.g., [3, 2, 1]
raster.bands(4, 3, 2)   // Set NIR false-color composite
raster.bands(3, 2, 1)   // Natural color (Red, Green, Blue)
```

---

### Color Ramps & Stretch

For single-band visualization (DEMs, indices):

```javascript
raster.mode('singleband')     // Switch to single-band mode
raster.colorRamp('terrain')   // Set color ramp
raster.colorRamp()            // Get current ramp name

raster.stretch(0, 1000)       // Set min/max stretch
raster.stretch()              // Get { min, max }
```

**Available ramps:** `viridis`, `plasma`, `terrain`, `ndvi`, `blues`, `reds`, `spectral`

---

### WebGL Expressions

Apply band math expressions rendered via WebGL (real-time):

```javascript
raster.expression('(b4 - b3) / (b4 + b3)', {
  min: -1,
  max: 1,
  colorRamp: 'ndvi'
})

raster.expression(null)  // Clear expression
```

**Band references:** `b1`, `b2`, `b3`, `b4` (1-indexed)

---

### Raster Calculator (calc)

Create new raster layers from expressions:

```javascript
// NDVI calculation
calc('(a.b4 - a.b3) / (a.b4 + a.b3)',
  { a: ly.sat },
  { name: 'ndvi', colorRamp: 'ndvi', min: -1, max: 1 }
)

// Simple arithmetic
calc('a * 2', { a: ly.dem }, { name: 'doubled' })

// Threshold/mask
calc('a.b4 > 2000 ? 1 : 0', { a: ly.sat }, { name: 'veg_mask' })
```

**Expression syntax:**
- `a`, `b`, `c` — Input rasters (from second argument)
- `a.b1`, `a.b4` — Specific band from raster
- Operators: `+`, `-`, `*`, `/`, `>`, `<`, `>=`, `<=`, `==`, `!=`, `&&`, `||`, `? :`

---

### Algebra Shortcuts

Convenience functions for common operations:

```javascript
ndvi(raster)              // NDVI with default bands (NIR=4, Red=3)
ndvi(raster, 4, 3)        // NDVI with custom bands
ndvi(raster, 4, 3, { name: 'my_ndvi' })

threshold(raster, 1000)   // Binary mask where value > threshold
ratio(raster, 4, 3)       // Simple band ratio (b4 / b3)
```

---

### getValue

Query pixel values at coordinates:

```javascript
raster.getValue(lon, lat, band)  // Returns value or null if out of bounds

// Example
const nir = ly.sat.getValue(118.5, -21.2, 4)
```

---

## Spatial Queries

### within()

Find features within a boundary polygon.

```javascript
within(points, boundary)           // Points inside boundary
within(points, boundary, { save: "inside" })  // Save result as new layer
```

---

### contains()

Find features that contain other features.

```javascript
contains(polygons, point)          // Polygons containing the point
contains(polygons, points)         // Polygons containing any points
```

---

### selectByLocation()

Select features that intersect another layer.

```javascript
selectByLocation(layer, selector)  // Features intersecting selector
selectByLocation(geology, buffer_zone, { save: "selected" })
```

---

### disjoint()

Find features that don't intersect another layer.

```javascript
disjoint(layer, other)             // Features not touching other
```

---

### nearest()

Find the nearest feature to a point.

```javascript
nearest(layer, [lon, lat])         // Returns feature with _nearestDist property
nearest(drillholes, [118.5, -21.2], { save: "closest" })
```

---

## Geoprocessing

### simplify()

Simplify geometries using Douglas-Peucker algorithm.

```javascript
simplify(layer, 0.01)              // Tolerance in degrees
simplify(layer, 0.001, { save: "simplified" })
```

---

### convexHull()

Create convex hull polygon around features.

```javascript
convexHull(points)                 // Single hull around all points
convexHull(points, { combine: false })  // Hull for each feature
```

---

### envelope()

Create bounding box polygons.

```javascript
envelope(layer)                    // Single bbox for all features
envelope(layer, { each: true })    // Bbox for each feature
```

---

### difference()

Subtract one geometry from another.

```javascript
difference(layer, subtract)        // Remove overlap from layer
```

---

### calcArea()

Calculate area for polygon features. Adds `_area_m2`, `_area_ha`, `_area_km2` properties.

```javascript
calcArea(polygons)                 // Returns layer with area properties
calcArea(polygons, { save: "with_areas" })
```

---

### calcLength()

Calculate length for line features. Adds `_length_m`, `_length_km` properties.

```javascript
calcLength(lines)                  // Returns layer with length properties
```

---

### pointsAlongLine()

Generate points along line features.

```javascript
pointsAlongLine(lines, 100)        // Point every 100 meters
pointsAlongLine(lines, 1000, { save: "sample_points" })
```

---

## Export Functions

### downloadShapefile()

Download a vector layer as a zipped Shapefile. Uses pure JavaScript (shpwrite library) with GDAL fallback for complex cases.

```javascript
downloadShapefile(layer)           // Downloads as layer_name.shp.zip
downloadShapefile(layer, "export") // Downloads as export.shp.zip
```

---

### exportShapefile()

Convert GeoJSON to Shapefile blob (useful for programmatic export).

```javascript
const blob = await exportShapefile(geojson, "name")
// blob is a Blob containing the zipped shapefile
```

---

### downloadKml()

Download a vector layer as KML (Google Earth format).

```javascript
downloadKml(layer)                 // Downloads as layer_name.kml
downloadKml(layer, "export")       // Downloads as export.kml
```

---

### exportKml()

Convert GeoJSON to KML blob.

```javascript
const blob = exportKml(geojson, "name")
// blob is a Blob with MIME type application/vnd.google-earth.kml+xml
```

---

### geojsonToKml()

Convert GeoJSON to KML string (useful for custom processing).

```javascript
const kmlString = geojsonToKml(geojson, "DocumentName")
// Returns valid KML XML string
```

**Supported geometry types:** Point, LineString, Polygon, MultiPoint, MultiLineString, MultiPolygon, GeometryCollection

**Features:**
- Preserves feature properties as KML ExtendedData
- Escapes XML special characters
- Includes coordinates with altitude (defaults to 0)

---

<!-- BEGIN GENERATED: command reference (scripts/sync-api-docs.mjs) -->

## Command reference

Every entry from the in-app `help()` system, verbatim. Generated from
`src/core/help.js`; edit that file, then run `node scripts/sync-api-docs.mjs`.

### ly

```
ly - Layer namespace
All layers are accessible via the ly object.
Use dot notation for simple names, brackets for others.

Access patterns:
  ly.geology                Simple names
  ly["esri-topo"]           Names with hyphens
  ly["My Layer"]            Names with spaces

Examples:
  ly.geology.zoom()
  ly["dark"].hide()
  ly["esri-topo"].blendMode("multiply")

Tab completion works: type ly. then Tab
```

### open

```
open()
Open file picker to load geospatial data.
Supports: GeoJSON, CSV, XLSX, Shapefile (.zip), GeoTIFF

Example:
  open()   // Opens system file picker

Alternative: drag & drop files onto the map
```

### load

```
load(data, name?)
Load GeoJSON or sample data.

Examples:
  load(sample)
  load(myGeojson, "parcels")
```

### rename

```
rename(layer, newName) or layer.rename(newName)
Rename a layer.

Examples:
  ly.geology.rename("rocks")
  ly["old name"].rename("new name")
  rename(ly.geology, "rocks")  // Also works

Or use context menu: right-click layer > Rename
```

### buffer

```
buffer(layer, distance, opts?)
Create buffer around features.
Distance can be number (km) or string: "50m", "1km"

Example:
  buffer(ly.geology, "500m")
  buffer(ly.drillholes, 2)  // 2 km
```

### where

```
layer.v.where(predicate)
Filter a vector layer's features with a function.
The predicate receives each GeoJSON feature.
Returns { count, features, save(name) }

Examples:
  ly.geology.v.where(f => f.properties.age_ma > 2700)
  ly.drillholes.v.where(f => f.properties.fe_pct > 60).save("high_grade")
```

### style

```
layer.style(options?)
Set layer style or open style editor.

Called without arguments: opens Style panel
  ly.geology.style()  // Opens properties window at Style tab

Style Types:
  type: "rules"       Discrete colors by filter rules (default)
  type: "graduated"   Continuous color ramp

Common Options:
  stroke      Stroke color (hex)
  width       Stroke width (px)
  opacity     Fill opacity (0-1)
  radius      Point radius (px)
  default     Fallback color

Rules Style (type: "rules"):
  rules       Array of { filter, fill }
              First matching filter wins
              Filter uses r.field or r["field"] syntax

  Example rules:
    { filter: "r.unit == 'BIF'", fill: "#e41a1c" }
    { filter: "r['Au (ppm)'] > 1", fill: "#ffd700" }
    { filter: "", fill: "#888888" }  // Default (no filter)

Graduated Style (type: "graduated"):
  field       Numeric field for color ramp
  expression  Custom JS expression returning 0-1 (uses r.field)
  transform   Value transformation: linear, log, sqrt, square
  scale       Color scale: viridis, plasma, blues, reds, spectral
  min, max    Value range (auto-calculated if omitted)

Label options:
  labelField         Field name or template expression
                     Simple: "unit"
                     Template: "${r.unit} (${r.age_ma} Ma)"
  labelColor         Text color (default: white)
  labelOutline       Outline color (default: black)
  labelOutlineWidth  Outline width (default: 3)
  labelSize          Font size (default: 12)

Examples:
  ly.geology.style()  // Open style editor
  ly.geology.style({ type: "rules", rules: [
    { filter: "r.unit == 'BIF'", fill: "#e41a1c" },
    { filter: "", fill: "#888888" }
  ]})
  ly.samples.style({
    type: "graduated",
    field: "grade",
    scale: "viridis",
    transform: "log"
  })
```

### properties

```
layer.properties(tab?)
Open layer properties window.

Tabs: "info", "fields", "style", "labels"

Examples:
  ly.geology.properties()          // Opens Info tab
  ly.geology.properties("style")   // Opens Style tab
  ly.geology.properties("fields")  // Opens Fields tab
```

### table

```
layer.table()
Open attribute table window for the layer.

Features:
  - Virtual scrolling (handles large datasets)
  - Click column headers to sort
  - Filter box for text search
  - Expression filter: prefix with = for JS expressions
    Example: =r.age_ma > 2700
  - Click row to highlight on map
  - Double-click row to zoom to feature
  - Right-click cell for context menu (Edit in terminal, Copy)
  - Bulk Edit button (when using expression filter)
  - Refresh button to re-apply styles after edits

Examples:
  ly.geology.table()
  ly.drillholes.table()
```

### refresh

```
layer.refresh()
Refresh layer display by re-applying current styling.
Useful after programmatically editing feature properties.

Examples:
  // After editing features
  ly.geology.features[0].properties.unit = "BIF"
  ly.geology.refresh()

  // Or in a bulk edit
  ly.geology.features.forEach(f => {
    if (f.properties.age_ma > 2700) f.properties.era = "Archean"
  })
  ly.geology.refresh()
```

### stats

```
layer.v.stats(field)
Get statistics for a numeric field.
Returns: { min, max, mean, median, sum, count }

Example:
  ly.drillholes.v.stats("fe_pct")
```

### zIndex

```
layer.zIndex(value?)
Get or set layer render order. Higher = on top.
Layers can also be reordered by dragging in the panel.

Methods:
  layer.zIndex()          Get current z-index
  layer.zIndex(10)        Set z-index to 10
  layer.bringToFront()    Move to top of stack
  layer.sendToBack()      Move to bottom of stack

Examples:
  ly.geology.zIndex(5)
  ly.drillholes.bringToFront()
```

### blendMode

```
layer.blendMode(mode?)
Get or set layer blend mode (compositing).
Uses Canvas 2D globalCompositeOperation.

Available modes:
  source-over   Normal (default)
  multiply      Darken by multiplying colors
  screen        Lighten by inverting multiply
  overlay       Multiply/screen based on base
  darken        Keep darker of two colors
  lighten       Keep lighter of two colors
  color-dodge   Brighten to reflect blend
  color-burn    Darken to reflect blend
  hard-light    Multiply or screen based on blend
  soft-light    Softer version of hard-light
  difference    Subtract colors
  exclusion     Like difference but lower contrast
  hue           Use hue of blend color
  saturation    Use saturation of blend color
  color         Use hue and saturation of blend
  luminosity    Use luminosity of blend color

Examples:
  ly.geology.blendMode("multiply")
  ly.satellite.blendMode("soft-light")
  ly.dark.blendMode()  // Returns current mode
```

### intersect

```
intersect(layer1, layer2, opts?)
Find intersection of two layers.

Example:
  intersect(ly.geology, ly.buffer_zone)
```

### union

```
union(layer1, layer2, opts?)
Combine two layers into one.

Example:
  union(ly.zone_a, ly.zone_b)
```

### centroid

```
centroid(layer, opts?)
Get centroid points from polygons.

Example:
  centroid(ly.geology)
```

### clip

```
clip(layer, mask, opts?)
Clip layer features to mask boundary.

Example:
  clip(ly.drillholes, ly.study_area)
```

### dissolve

```
dissolve(layer, field, opts?)
Merge features by attribute value.

Example:
  dissolve(ly.geology, "unit")
```

### voronoi

```
voronoi(points, opts?)
Create Voronoi polygons from points.

Example:
  voronoi(ly.drillholes)
```

### measure

```
measure.distance() / measure.area() / measure.bearing()
Interactive measurement tools.

Examples:
  measure.distance()  // Click points, double-click to finish
  measure.area()      // Click 3+ points for polygon
  measure.bearing()   // Click two points for bearing
  measure.stop()      // Cancel measurement
```

### distance

```
distance(point1, point2)
Calculate distance between two points.
Returns: { meters, kilometers, formatted }

Example:
  distance([118.5, -21.2], [118.6, -21.3])
  distance(ly.drillholes.features[0], ly.drillholes.features[1])
```

### area

```
area(polygon)
Calculate area of polygon(s).
Returns: { sqMeters, hectares, sqKilometers, formatted }

Example:
  area(ly.geology)
  area(ly.geology.features[0])
```

### bearing

```
bearing(point1, point2)
Calculate bearing from point1 to point2.
Returns: { degrees, formatted }

Example:
  bearing([118.5, -21.2], [118.6, -21.3])
```

### workspace

```
ws (or sp.workspace) - Project persistence

One folder = one project. The folder you pick IS the project.

ws.new()            Clear & start fresh project in new folder
ws.connect()        Open existing project folder
ws.connectTo(name)  Connect to workspace by name (from history)
ws.save()           Save layers & view to project folder
ws.reconnect()      Reconnect to last used folder
ws.recent()         Open Recent Workspaces window
ws.export()         Download project as .spinifex file

Or use: workspaces()  Open Recent Workspaces window

Recent Workspaces window:
  - Shows last 10 workspaces you've connected to
  - Double-click to connect (usually instant, may prompt for permission)
  - Remove from history with × button
  - "Connect New..." button to pick a new folder

Project folder structure:
  project.json      Project manifest (view, layer refs)
  vectors/          Vector data (GeoJSON, CSV, Shapefile, etc.)
  rasters/          Raster data (GeoTIFF)
  data/             Non-spatial data (lookup tables, configs)
  scripts/          Custom JS scripts
  startup.js        Optional auto-run script on project open

Files are stored in their original format - no conversion needed.
```

### raster

```
Raster Layers (GeoTIFF, SRTM)

All rasters use WebGL rendering (GPU-accelerated).
Drop a .tif/.tiff file onto the map to load.

Raster layer methods:
  raster.show()           Show layer
  raster.hide()           Hide layer
  raster.zoom()           Zoom to extent
  raster.opacity(0.5)     Set opacity (0-1)
  raster.rename("name")   Rename layer
  raster.remove()         Remove from map

Styling methods:
  raster.mode("mode")      Set render mode
  raster.colorRamp("name") Set color ramp (single-band)
  raster.stretch(min, max) Adjust value range
  raster.bands(r, g, b)    Set RGB band mapping
  raster.expression(expr)  Apply WebGL expression

Expressions (GPU-accelerated):
  raster.expression("(b4 - b3) / (b4 + b3)")  // NDVI
  raster.expression("b1 > 100 ? 1 : 0")      // Threshold
  raster.expression(null)                     // Clear expression

See help("algebra") for full expression syntax.

Render modes:
  "singleband"   Single band with color ramp
  "rgb"          RGB composite (3+ bands)
  "grayscale"    Single band black-to-white

Color ramps (for singleband mode):
  "terrain"      Green-tan-brown-white (elevation)
  "grayscale"    Black to white
  "viridis"      Purple-blue-green-yellow
  "plasma"       Purple-red-orange-yellow
  "inferno"      Black-purple-red-yellow
  "spectral"     Rainbow (diverging)
  "bluered"      Blue-white-red (diverging)
  "bathymetry"   Deep blue to brown
  "ndvi"         Red-yellow-green (vegetation)

Data access:
  raster.getValue(lon, lat)      Get value at point
  raster.getValue(lon, lat, 2)   Get band 2 value
  raster.getElevation(lon, lat)  Alias for band 1

Raster properties:
  raster.width            Width in pixels
  raster.height           Height in pixels
  raster.bands            Number of bands
  raster.extent           Bounding box [minX, minY, maxX, maxY]
  raster.minValue         Minimum value
  raster.maxValue         Maximum value

Examples:
  ly.dem.colorRamp("viridis")
  ly.dem.stretch(0, 500)
  ly.satellite.mode("rgb")
  ly.landsat.bands(4, 3, 2)    // NIR false-color
  ly.landsat.bands(5, 4, 3)    // SWIR composite
  elev = ly.dem.getElevation(151.2, -33.9)
```

### srtm

```
srtm(target?, name?)
Download SRTM elevation data from AWS Terrain Tiles.
Data: 30m resolution, coverage -60° to 60° latitude.
Source: NASA SRTM via AWS (public, no auth required)

Usage:
  srtm()                            Current map extent
  srtm([south, west, north, east])  Bounding box
  srtm(ly.myLayer)                  Layer extent
  srtm([-33.5, 150, -33, 151])      Sydney area

Returns a standard WebGL raster layer with terrain color ramp.
See help("raster") for all raster methods.

Quick examples:
  dem = srtm([-33.9, 151.1, -33.8, 151.3])
  dem.colorRamp("viridis")
  dem.stretch(0, 500)  // Emphasize 0-500m range
  elev = dem.getElevation(151.2, -33.9)

Note: Large areas require multiple tiles (~3MB each).
```

### sampleRaster

```
sampleRaster(options?)
Generate synthetic multi-band satellite imagery for testing.
Creates a 200x200 pixel, 4-band raster simulating real satellite data.

Bands:
  1 = Blue
  2 = Green
  3 = Red
  4 = NIR (Near-Infrared)

Features simulated:
  - Vegetation (high NIR, low Red - for NDVI testing)
  - Water bodies (low NIR, moderate Blue)
  - Bare ground (brownish, moderate reflectance)
  - Urban areas (high reflectance, low NIR)

Options:
  width     Raster width (default 200)
  height    Raster height (default 200)
  name      Layer name (default "sample_satellite")
  extent    [west, south, east, north] in WGS84

Examples:
  sat = sampleRaster()
  sat.bands(4, 3, 2)                    // NIR false-color
  sat.expression("(b4 - b3) / (b4 + b3)")  // NDVI display
  ndvi(sat)                              // Calculate NDVI

Use this for testing raster algebra without downloading real data.
```

### cog

```
cog(url, name?, options?)
Load a Cloud Optimized GeoTIFF (COG) from a URL.
Uses HTTP range requests for efficient streaming.

Usage:
  cog("https://example.com/raster.tif")
  cog("https://example.com/raster.tif", "mydem")
  cog(url, "name", { colorRamp: "viridis" })

COG features:
  - Streams data using range requests (no full download)
  - Automatically uses overviews for large rasters
  - Returns a standard WebGL raster layer

Options:
  colorRamp   Initial color ramp for single-band
  mode        Render mode: "singleband", "rgb", "grayscale"

Example with public COG:
  cog("https://opentopography.s3.sdsc.edu/dem/SRTM90/n00e100_dem.tif")

See help("raster") for all raster layer methods.
```

### calc

```
calc(expression, inputs, options?)
Full raster calculator - creates new datasets from expressions.
Uses JavaScript for pixel-by-pixel calculation.

Expressions:
  "a"                     Single input
  "a + b"                 Add two rasters
  "a.b4 - a.b3"           Band math (b1, b2, etc)
  "(a.b4 - a.b3) / (a.b4 + a.b3)"   Normalized difference
  "a > 100 ? 1 : 0"       Threshold/classify
  "sqrt(a)"               Math functions

Functions:
  abs, floor, ceil, round, sin, cos, tan, sqrt, pow, exp,
  log, log10, min, max, clamp, asin, acos, atan

Examples:
  // NDVI from multi-band raster
  calc("(a.b4 - a.b3) / (a.b4 + a.b3)", {a: landsat}, {
    name: "ndvi",
    colorRamp: "ndvi",
    min: -1, max: 1
  })

  // Difference between two DEMs
  calc("a - b", {a: dem2020, b: dem2010}, {name: "elevation_change"})

  // Classify elevation
  calc("a > 500 ? 1 : 0", {a: dem}, {name: "highlands"})

See also: ndvi(), ndwi(), difference(), ratio(), threshold()
```

### algebra

```
Raster Algebra - Expression-based raster calculations

Two approaches available:

1. WebGL Expressions (display-time, GPU)
   raster.expression("(b4 - b3) / (b4 + b3)")
   - Fast GPU rendering
   - No new data created
   - For visualization only
   - Updates instantly

2. Raster Calculator (creates new dataset)
   calc("(a.b4 - a.b3) / (a.b4 + a.b3)", {a: landsat})
   - Creates new layer with computed values
   - Can combine multiple rasters
   - Saves to workspace as COG

Shortcuts:
  ndvi(layer, nirBand?, redBand?)     NDVI (default bands 4, 3)
  ndwi(layer, greenBand?, nirBand?)   NDWI (default bands 2, 4)
  difference(layer1, layer2)          Raster difference
  ratio(layer, band1, band2)          Band ratio
  threshold(layer, value)             Binary threshold

Expression syntax:
  b1, b2, b3...         Band references
  a, b, c...            Input rasters (for calc)
  a.b4                  Band 4 of input 'a'
  + - * / ^ %           Arithmetic
  > < >= <= == !=       Comparison
  condition ? a : b     Ternary/conditional
  sqrt() abs() etc      Functions

Examples:
  ly.landsat.expression("(b4 - b3) / (b4 + b3)", {min: -1, max: 1, colorRamp: "ndvi"})
  ndvi(ly.landsat)
  ndvi(ly.landsat, 5, 4)  // Custom bands
  difference(ly.dem2020, ly.dem2010)
  threshold(ly.dem, 1000)  // Areas above 1000m
```

### gdal

```
gdal - GDAL WebAssembly Operations
Full GDAL compiled to WebAssembly for browser-side processing.
First use downloads ~10MB WASM bundle (cached after).

COG Export:
  gdal.toCOG(layer)                 Create COG blob
  gdal.toCOG(layer, {compress: "JPEG", quality: 85})
  gdal.downloadCOG(layer)           Download as COG
  gdal.downloadCOG(layer, "dem.cog.tif")

GeoTIFF Export:
  gdal.toGeoTiff(layer)             Create GeoTIFF blob
  gdal.toGeoTiff(layer, {compress: "LZW", tiled: true})

Reprojection:
  gdal.reproject(layer, "EPSG:32755")
  gdal.reproject(layer, "EPSG:32755", {resampling: "cubic"})

Info:
  gdal.info(file)                   Get GDAL metadata
  gdal.load()                       Pre-load GDAL (optional)

COG Options:
  compress    "DEFLATE" (default), "LZW", "JPEG", "WEBP", "NONE"
  blockSize   512 (default), 256, 1024
  overviews   true (default) or false
  resampling  "AVERAGE" (default), "NEAREST", "BILINEAR", "CUBIC"
  quality     1-100 (for JPEG/WEBP)

Examples:
  dem = srtm([-33.9, 151.1, -33.8, 151.3])
  gdal.downloadCOG(dem)
  gdal.downloadCOG(dem, "sydney.cog.tif", {compress: "LZW"})

  // Reproject to UTM
  dem_utm = gdal.reproject(dem, "EPSG:32756")
```

### json

```
json(object, indent?)
Print full JSON of an object without truncation.
Useful for inspecting GeoJSON or complex objects.

Examples:
  json(sample.geology)
  json(sample.geology.features[0])
  json(geology.features[0].properties)
  json(sample, 0)  // No indentation (compact)
```

### legend

```
legend()
Open the Legend window.
Shows styled layers with their colors and labels.

For Rules-based styles: shows color swatches with labels
For Graduated styles: shows color ramp with min/max values

The legend automatically updates when styles change.
Labels in the Style panel appear in the legend.
```

### fs

```
fs - File System Commands

Shell-like commands for workspace file management.
Requires workspace connection (ws.connect() first).

Commands (available as fs.*, ws.*, or globals):
  ls(path?)           List directory contents
  cat(path)           Print file contents
  mkdir(path)         Create directory
  cp(src, dest)       Copy file
  mv(src, dest)       Move/rename file
  rm(path)            Remove file or directory
  pwd()               Print workspace name

Tab completion works for paths inside these functions.

Examples:
  ls()                    // List workspace root
  ls("vectors")           // List vectors folder
  cat("project.json")     // View project config
  mkdir("output")         // Create output folder
  cp("data/a.json", "data/b.json")
  rm("temp/scratch.json")

Also available as fs.ls(), ws.ls(), etc.
```

### versioning

```
v (or sp.versioning) - Lightweight git-like versioning

Save snapshots of your project state and restore them later.
All versions stored in .versions/ folder in workspace.

Core Commands:
  v.save("message")           Create version (lightweight)
  v.save("msg", {full:true})  Create full snapshot
  v.snapshot("message")       Alias for full snapshot
  v.list()                    List all versions
  v.show(id)                  Show version details
  v.restore(id)               Restore to version
  v.remove(id)                Delete a version
  v.diff(id1, id2)            Compare two versions

Two Storage Modes:
  Lightweight (default):
    - Vector data compressed inline
    - Rasters stored as references to source files
    - Fast, minimal disk space
    - Requires original source files

  Full Snapshot (full: true):
    - All data stored in version folder
    - Rasters exported as COG
    - Self-contained, portable
    - Larger disk footprint

Examples:
  v.save("Initial load")
  v.save("After buffer analysis")
  v.list()
  v.show(2)
  v.restore(1)
  v.diff(1, 2)
  v.save("Pre-export archive", {full: true})

Storage Structure:
  .versions/
  ├── manifest.json
  ├── v001/
  │   ├── version.json
  │   ├── geology.geojson.gz
  │   └── ...
  └── v002/
      └── ...

Legend:
  ● Full snapshot (self-contained)
  ○ Lightweight (references)

Requires workspace connection (ws.connect() first).
```

### basemap

```
basemap(name, attribution?)
Add a basemap layer. Multiple basemaps can be stacked.

Built-in basemaps (free with attribution, no API key):
  Esri Canvas:    "dark", "light"
  OpenStreetMap:  "osm", "topo"
  ESRI:           "satellite", "esri-topo", "esri-street"

CartoDB and Stamen/Stadia now need API keys. Their old names
("voyager", "stamen-*") fall back to the nearest basemap above.

Custom basemap (any XYZ tile URL):
  basemap("https://tiles.example.com/{z}/{x}/{y}.png", "© Attribution")

Examples:
  basemap("dark")              // Add dark basemap
  basemap("satellite")         // Add satellite (under dark)
  basemap("topo")              // Add OpenTopoMap

Basemap layer methods:
  dark.opacity(0.5)     Set opacity (0-1)
  dark.hide()           Hide basemap
  dark.show()           Show basemap
  dark.rename("name")   Rename basemap
  dark.remove()         Remove basemap

basemap("none") / basemaps.clear() - Remove all basemaps

Basemaps appear in the Layers panel with opacity sliders.

Licensing note:
  Built-in basemaps are free for most uses with attribution.
  ESRI basemaps are widely used but technically require an
  ArcGIS account for commercial use.

  For custom URLs, ensure you comply with the provider's
  terms of service. Some providers (Google, Bing, Mapbox)
  require API keys and have commercial use restrictions.

Also available from Layer > Basemap menu.
```

### within

```
within(layer, boundary, opts?)
Find features within a boundary polygon.

Examples:
  within(points, boundary)
  within(points, boundary, { save: "inside" })
```

### contains

```
contains(layer, points, opts?)
Find features that contain other features.

Examples:
  contains(polygons, point)
  contains(polygons, points)
```

### selectByLocation

```
selectByLocation(layer, selector, opts?)
Select features that intersect another layer.

Examples:
  selectByLocation(layer, selector)
  selectByLocation(geology, buffer_zone, { save: "selected" })
```

### disjoint

```
disjoint(layer, other, opts?)
Find features that don't intersect another layer.

Example:
  disjoint(layer, other)
```

### nearest

```
nearest(layer, point, opts?)
Find the nearest feature to a point.
Returns feature with _nearestDist and _nearestProps properties.

Examples:
  nearest(layer, [lon, lat])
  nearest(drillholes, [118.5, -21.2], { save: "closest" })
```

### simplify

```
simplify(layer, tolerance, opts?)
Simplify geometries using Douglas-Peucker algorithm.

Examples:
  simplify(layer, 0.01)
  simplify(layer, 0.001, { save: "simplified" })
```

### convexHull

```
convexHull(layer, opts?)
Create convex hull polygon around features.

Examples:
  convexHull(points)
  convexHull(points, { combine: false })  // Hull for each feature
```

### envelope

```
envelope(layer, opts?)
Create bounding box polygons.

Examples:
  envelope(layer)
  envelope(layer, { each: true })  // Bbox for each feature
```

### difference

```
difference(layer, subtract, opts?)
Subtract one geometry from another.

Example:
  difference(layer, subtract)
```

### calcArea

```
calcArea(layer, opts?)
Calculate area for polygon features.
Adds _area_m2, _area_ha, _area_km2 properties.

Examples:
  calcArea(polygons)
  calcArea(polygons, { save: "with_areas" })
```

### calcLength

```
calcLength(layer, opts?)
Calculate length for line features.
Adds _length_m, _length_km properties.

Example:
  calcLength(lines)
```

### pointsAlongLine

```
pointsAlongLine(layer, distance, opts?)
Generate points along line features.

Examples:
  pointsAlongLine(lines, 100)        // Point every 100 meters
  pointsAlongLine(lines, 1000, { save: "sample_points" })
```

### downloadShapefile

```
downloadShapefile(layer, filename?)
Download vector layer as zipped Shapefile.
Uses pure JS (shpwrite) with GDAL fallback.

Examples:
  downloadShapefile(layer)           // layer_name.shp.zip
  downloadShapefile(layer, "export") // export.shp.zip
```

### exportShapefile

```
exportShapefile(geojson, name?)
Convert GeoJSON to Shapefile blob.

Example:
  const blob = await exportShapefile(geojson, "name")
```

### downloadKml

```
downloadKml(layer, filename?)
Download vector layer as KML (Google Earth format).

Examples:
  downloadKml(layer)
  downloadKml(layer, "export")
```

### exportKml

```
exportKml(geojson, name?)
Convert GeoJSON to KML blob.

Example:
  const blob = exportKml(geojson, "name")
```

### geojsonToKml

```
geojsonToKml(geojson, name?)
Convert GeoJSON to KML string.

Example:
  const kmlString = geojsonToKml(geojson, "DocumentName")

Supports: Point, LineString, Polygon, Multi* geometries
Preserves properties as KML ExtendedData
```

### screenshot

```
screenshot(filename?)
Download map view as PNG with world file (.pgw) for georeferencing.

Examples:
  screenshot()              // Downloads map.png + map.pgw
  screenshot("mymap")       // Downloads mymap.png + mymap.pgw

The world file contains georeference info (extent, pixel size)
in Web Mercator (EPSG:3857) projection.
```

### screenshotToFile

```
screenshotToFile(filename?, options?)
Download map view as PNG with optional world file.

Options:
  worldFile: true    Include .pgw world file (default: true)

Examples:
  screenshotToFile("map")
  screenshotToFile("map", { worldFile: false })  // PNG only
```

### screenshotToClipboard

```
screenshotToClipboard()
Copy map view as PNG image to clipboard.

Example:
  screenshotToClipboard()

Note: Requires browser clipboard API support.
Falls back with helpful message if not available.
```

### shortcuts

```
Keyboard Shortcuts

Terminal:
  Tab             Autocomplete (cycle through matches)
  Up / Down       Command history navigation
  Home / End      Jump to start/end of line
  Ctrl+C          Cancel current input / Copy selection
  Ctrl+V          Paste from clipboard
  Ctrl+L          Clear terminal screen

General:
  Escape          Close menus, dialogs, and cancel operations
  Delete          Remove selected features (in edit mode)

Map:
  Double-click    Zoom in at point
  Scroll          Zoom in/out
  Drag            Pan map
  Shift+Drag      Zoom to box

Measurement:
  Click           Add point
  Double-click    Finish measurement
  Escape          Cancel measurement

Attribute Table:
  Click row       Select & highlight on map
  Double-click    Zoom to feature
  Ctrl+C          Copy selected cell
```

### ramps

```
sp.ramps - Custom Color Ramp Functions
Create, manage, and use color ramps for visualization.

Functions:
  sp.ramps.add(name, colors)       Add custom ramp
  sp.ramps.remove(name)            Remove custom ramp
  sp.ramps.get(name)               Get ramp by name
  sp.ramps.list()                  List all ramps
  sp.ramps.create(colors, stops?)  Create ramp object
  sp.ramps.reverse(name)           Create reversed ramp
  sp.ramps.interpolate(ramp, t)    Get color at position (0-1)
  sp.ramps.palette(name, n)        Generate n RGB colors
  sp.ramps.paletteHex(name, n)     Generate n hex colors

Built-in ramps:
  terrain, viridis, plasma, inferno, magma, grayscale,
  bluered, bathymetry, ndvi, hot, cool, spectral

Examples:
  // Create custom ramp
  addColorRamp("myRamp", ["#ff0000", "#ffffff", "#0000ff"])

  // With custom stop positions
  addColorRamp("asymmetric", ["#ff0000", "#fff", "#00f"], [0, 0.3, 1])

  // Reverse existing ramp
  sp.ramps.reverse("viridis")  // Creates viridis_r

  // Get palette for legends
  sp.ramps.paletteHex("plasma", 5)  // 5 hex colors
```

### addColorRamp

```
addColorRamp(name, colors, stops?)
Add a custom color ramp.

Parameters:
  name     Unique name (alphanumeric + underscore)
  colors   Array of colors (hex, rgb, or named)
  stops    Optional array of positions (0-1)

Colors can be:
  "#ff0000"           Hex (6-digit)
  "#f00"              Hex (3-digit)
  "rgb(255, 0, 0)"    RGB string
  "red"               Named color
  [255, 0, 0]         RGB array

Examples:
  addColorRamp("fire", ["#000", "#f00", "#ff0", "#fff"])
  addColorRamp("custom", ["blue", "white", "red"], [0, 0.5, 1])
  addColorRamp("geo", [[139,90,43], [34,139,34], [255,255,255]])
```

### createRamp

```
createRamp(colors, stops?)
Create a color ramp object (without registering it).

Parameters:
  colors   Array of 2+ colors
  stops    Optional positions (0-1), defaults to even spacing

Returns: { stops: [...], colors: [[r,g,b], ...] }

Examples:
  const ramp = createRamp(["#000", "#fff"])
  // { stops: [0, 1], colors: [[0,0,0], [255,255,255]] }

  const ramp = createRamp(["#f00", "#fff", "#00f"], [0, 0.3, 1])
  // Asymmetric stops
```

### listColorRamps

```
listColorRamps(customOnly?)
List available color ramp names.

Parameters:
  customOnly   If true, only return user-created ramps

Examples:
  listColorRamps()       // All ramps
  listColorRamps(true)   // Only custom ramps
```

### colorScales

```
sp.ramps.scales - Color Scale Generators
Create common scientific color scales.

sp.ramps.scales.sequential(hue, light?)
  Single-hue gradient from white to color.
  hue: Base color (hex or named)
  light: If true (default), white to color; if false, color to white

sp.ramps.scales.diverging(low, high, mid?)
  Two-hue gradient with neutral center.
  low: Color for low values
  high: Color for high values
  mid: Center color (default white)

sp.ramps.scales.categorical(n?)
  Maximally distinct colors for categories.
  n: Number of colors (default 8)

Examples:
  sp.ramps.scales.sequential("#0066cc")
  sp.ramps.scales.diverging("#ff0000", "#0000ff")
  sp.ramps.scales.categorical(6)
```

<!-- END GENERATED -->
