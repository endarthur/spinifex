# Contributing to Spinifex

This guide is for developers working on Spinifex, including Claude AI sessions.

## Development Setup

```bash
# Clone and serve (no build step needed)
git clone https://github.com/endarthur/spinifex.git
cd spinifex
python -m http.server 8000
# Open http://localhost:8000

# Run tests
npm install          # First time only
npm test             # Run all tests headless
npm run test:headed  # Run with visible browser
npm run test:ui      # Interactive mode
```

## Project Structure

```
src/
├── core/           # Core logic - layers, state, commands
│   ├── api.js          # Main sp.* namespace
│   ├── base-layer.js   # Abstract base for all layers
│   ├── vector-layer.js # Vector layer (GeoJSON)
│   ├── raster-layer.js # Raster layer (GeoTIFF)
│   ├── group-layer.js  # Layer groups
│   ├── state.js        # Global state
│   ├── commands.js     # Spatial operations (buffer, union, etc.)
│   └── workspace.js    # Project persistence
├── ui/             # UI components
│   ├── windows.js      # Window manager (delegates to windows/)
│   ├── windows/        # Extracted window modules
│   ├── layers-panel.js # Layer list
│   └── terminal.js     # REPL
├── formats/        # File format loaders
├── raster/         # Raster processing (algebra, GDAL)
└── lib/            # Vendored utilities
```

## Coding Conventions

### JavaScript
- **Vanilla JS only** - No TypeScript, no JSX, no framework
- **ES modules** - Use `import`/`export`
- **Dynamic imports** - Use `import()` for lazy loading and avoiding circular deps
- **Async/await** - For file operations and async methods

### Chainable Methods
Layer methods return `this` for chaining:
```javascript
geology.show().zoom().style({ fill: '#ff0000' })
```

### Filter Expressions
Use `r` as shorthand for feature properties:
```javascript
{ filter: "r.unit == 'BIF'", fill: "#e41a1c" }
{ filter: "r.age_ma > 2700", fill: "#377eb8" }
```

## Architecture Patterns

### Layer Hierarchy
All layers extend `BaseLayer`:
```
BaseLayer (abstract)
├── VectorLayer    - GeoJSON features
├── RasterLayer    - GeoTIFF/WebGL rendering
├── TileLayer      - XYZ/WMS tile sources
├── BasemapLayer   - Named basemap presets
└── GroupLayer     - Layer container
```

### Serialization Pattern
Layers implement `serialize()` for project persistence:

```javascript
// BaseLayer provides base implementation
serialize() {
  return {
    type: this.type,
    name: this._name,
    visible: this._visible,
    zIndex: this._zIndex,
    opacity: this._olLayer.getOpacity(),
    blendMode: this._blendMode !== 'source-over' ? this._blendMode : undefined,
    source: this._sourcePath,
    format: this._sourceFormat
  };
}

// Subclasses extend with their specific properties
// VectorLayer adds:
serialize(options = {}) {
  const base = super.serialize();
  return {
    ...base,
    style: this._styleOpts,
    labels: this._labelStyle,
    geojson: options.includeData || !this._sourcePath ? this._geojson : undefined
  };
}

// RasterLayer adds:
serialize() {
  const base = super.serialize();
  return {
    ...base,
    colorRamp: this._colorRamp,
    mode: this._mode,
    bandMapping: this._bandMapping,
    min: this._metadata.min,
    max: this._metadata.max
  };
}
```

For restoring state:
```javascript
// applySerializedState() restores settings after layer creation
layer.applySerializedState({
  visible: false,
  opacity: 0.5,
  blendMode: 'multiply'
});

// VectorLayer has static deserialize() for full reconstruction
const layer = await VectorLayer.deserialize(serializedData);
```

### Raster API Namespace
Raster methods are accessed via `.r`:
```javascript
const raster = sampleRaster();
raster.r.bands(3, 2, 1);     // Set RGB bands
raster.r.colorRamp('viridis'); // Set color ramp
raster.r.stretch(0, 1000);   // Set min/max
```

### Event Bus
Use `events` for pub/sub:
```javascript
import { events } from './state.js';
events.on('layer:added', handler);
events.emit('layer:added', layerData);
```

### Toolbox Registration
Register tools for GUI integration:
```javascript
toolbox.register({
  id: 'myTool',
  name: 'My Tool',
  category: 'Vector',
  params: [
    { name: 'layer', type: 'layer', required: true },
    { name: 'distance', type: 'number', default: 100 }
  ],
  execute: async (params) => { /* implementation */ }
});
```

## Common Tasks

### Adding a Layer Method
1. Add method to appropriate layer class (`vector-layer.js`, `raster-layer.js`, or `base-layer.js`)
2. Ensure method returns `this` for chaining
3. Add to `serialize()` if state should persist
4. Add to `applySerializedState()` if needed
5. Update `help.js` and `docs/API.md`
6. Add tests in `tests/core/`

### Adding a Spatial Operation
1. Add function to `src/core/commands.js`
2. Export from commands.js
3. Add to `sp` namespace in `src/core/api.js`
4. Register as tool in `toolbox.register()`
5. Update `help.js` and `docs/API.md`
6. Add tests

### Adding a File Format
1. Create loader in `src/formats/newformat.js`
2. Add detection logic in `src/formats/index.js`
3. Update help.js file formats section

### Splitting a Large Module
When extracting from a large file (like windows.js):
1. Create new file in appropriate subfolder
2. Move functions/classes to new file
3. Export from new file
4. Add delegating wrappers in original for backwards compat
5. Re-export from original file

## Testing

### Test Structure
Tests use Playwright with real Chromium - no mocking of WebGL/Canvas:

```javascript
test.describe('My Feature', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => window.sp !== undefined);
  });

  test('does something', async ({ page }) => {
    await page.evaluate(() => load(sample));
    await page.waitForTimeout(300);

    const result = await page.evaluate(() => {
      return ly.geology.someMethod();
    });

    expect(result).toBe(expected);
  });
});
```

### Test Patterns
- Load sample data: `await page.evaluate(() => load(sample));`
- Wait for async: `await page.waitForTimeout(300);`
- Access layers: `ly.geology`, `ly.drillholes`
- Create raster: `sampleRaster()`

## Documentation

### Source of Truth
`src/core/help.js` is the source of truth for API docs.

When updating:
1. Update `help.js` first
2. Mirror changes to `docs/API.md`
3. Keep both in sync

## Git Workflow

**Commit regularly** - Don't let changes accumulate. Commit after:
- Completing a feature or fix
- Getting tests passing
- Before switching tasks

Use descriptive commit messages:
```
Add serialize() method to BaseLayer

- Implements serialization for project persistence
- Subclasses extend with layer-specific properties
```

## For Claude AI Sessions

When working on this codebase:

1. **Read before editing** - Always read files before modifying
2. **Check existing patterns** - Look at similar code for conventions
3. **Run tests** - Verify changes don't break existing functionality
4. **Update docs** - Keep help.js and API.md in sync
5. **Commit often** - Small, focused commits are better
6. **Use the todo list** - Track progress on multi-step tasks

### Key Files to Know
- `CLAUDE.md` - Project-specific instructions
- `docs/DESIGN.md` - Architecture decisions
- `src/core/help.js` - API documentation source
- `src/core/api.js` - Main namespace, see what's exposed
- `src/core/base-layer.js` - Layer interface contract
