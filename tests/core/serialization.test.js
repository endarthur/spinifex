// Spinifex - Layer Serialization Tests
// Tests for serialize(), deserialize(), and applySerializedState() methods

import { test, expect } from '@playwright/test';

test.describe('Layer Serialization', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => window.sp !== undefined, { timeout: 10000 });
  });

  test.describe('VectorLayer.serialize()', () => {
    test('serialize() returns object with required fields', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        const serialized = layer.serialize();
        return {
          hasType: 'type' in serialized,
          hasName: 'name' in serialized,
          hasVisible: 'visible' in serialized,
          hasZIndex: 'zIndex' in serialized,
          hasOpacity: 'opacity' in serialized,
          type: serialized.type,
          name: serialized.name
        };
      });

      expect(result.hasType).toBe(true);
      expect(result.hasName).toBe(true);
      expect(result.hasVisible).toBe(true);
      expect(result.hasZIndex).toBe(true);
      expect(result.hasOpacity).toBe(true);
      expect(result.type).toBe('vector');
      expect(result.name).toBe('geology');
    });

    test('serialize() excludes default values', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        const serialized = layer.serialize();
        return {
          // blendMode should be undefined when default (source-over)
          hasBlendMode: 'blendMode' in serialized,
          // showInLegend should be undefined when true (default)
          hasShowInLegend: 'showInLegend' in serialized
        };
      });

      expect(result.hasBlendMode).toBe(false);
      expect(result.hasShowInLegend).toBe(false);
    });

    test('serialize() includes non-default blendMode', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        layer.blendMode('multiply');
        const serialized = layer.serialize();
        return {
          hasBlendMode: 'blendMode' in serialized,
          blendMode: serialized.blendMode
        };
      });

      expect(result.hasBlendMode).toBe(true);
      expect(result.blendMode).toBe('multiply');
    });

    test('serialize() includes style options when set', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        layer.style({ fill: '#ff0000', stroke: '#000000' });
        const serialized = layer.serialize();
        return {
          hasStyle: 'style' in serialized,
          styleFill: serialized.style?.fill
        };
      });

      expect(result.hasStyle).toBe(true);
      expect(result.styleFill).toBe('#ff0000');
    });

    test('serialize() with includeData includes GeoJSON', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        // Set a fake source path to test the includeData flag
        layer._sourcePath = 'test/geology.geojson';
        const withData = layer.serialize({ includeData: true });
        const withoutData = layer.serialize();
        return {
          withDataHasGeojson: 'geojson' in withData,
          withoutDataHasGeojson: 'geojson' in withoutData,
          geojsonType: withData.geojson?.type,
          featureCount: withData.geojson?.features?.length
        };
      });

      expect(result.withDataHasGeojson).toBe(true);
      expect(result.withoutDataHasGeojson).toBe(false);
      expect(result.geojsonType).toBe('FeatureCollection');
      expect(result.featureCount).toBeGreaterThan(0);
    });

    test('serialize() includes GeoJSON when no sourcePath', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        // Buffer creates a layer without sourcePath
        const buffered = buffer(ly.drillholes, 100);
        const serialized = buffered.serialize();
        return {
          hasGeojson: 'geojson' in serialized,
          geojsonType: serialized.geojson?.type,
          featureCount: serialized.geojson?.features?.length
        };
      });

      // Buffered layer should always include geojson (no source file)
      expect(result.hasGeojson).toBe(true);
      expect(result.geojsonType).toBe('FeatureCollection');
      expect(result.featureCount).toBeGreaterThan(0);
    });
  });

  test.describe('RasterLayer.serialize()', () => {
    test('serialize() returns object with raster-specific fields', async ({ page }) => {
      const result = await page.evaluate(() => {
        const raster = sampleRaster();
        const serialized = raster.serialize();
        return {
          type: serialized.type,
          hasColorRamp: 'colorRamp' in serialized,
          hasMode: 'mode' in serialized,
          mode: serialized.mode
        };
      });

      expect(result.type).toBe('raster');
      expect(result.hasColorRamp).toBe(true);
      expect(result.hasMode).toBe(true);
    });

    test('serialize() includes band mapping for RGB mode', async ({ page }) => {
      const result = await page.evaluate(() => {
        const raster = sampleRaster();
        raster.r.bands(3, 2, 1); // Set RGB bands via raster API namespace
        const serialized = raster.serialize();
        return {
          mode: serialized.mode,
          hasBandMapping: 'bandMapping' in serialized,
          bandMapping: serialized.bandMapping
        };
      });

      expect(result.mode).toBe('rgb');
      expect(result.hasBandMapping).toBe(true);
      expect(result.bandMapping).toEqual([3, 2, 1]);
    });

    test('serialize() includes metadata', async ({ page }) => {
      const result = await page.evaluate(() => {
        const raster = sampleRaster();
        const serialized = raster.serialize();
        return {
          hasMin: 'min' in serialized,
          hasMax: 'max' in serialized,
          hasNodata: 'nodata' in serialized
        };
      });

      expect(result.hasMin).toBe(true);
      expect(result.hasMax).toBe(true);
      expect(result.hasNodata).toBe(true);
    });
  });

  test.describe('applySerializedState()', () => {
    test('applySerializedState() restores visibility', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        layer.applySerializedState({ visible: false });
        return { visible: layer.visible };
      });

      expect(result.visible).toBe(false);
    });

    test('applySerializedState() restores zIndex', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        layer.applySerializedState({ zIndex: 999 });
        return { zIndex: layer.zIndex() };
      });

      expect(result.zIndex).toBe(999);
    });

    test('applySerializedState() restores opacity', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        layer.applySerializedState({ opacity: 0.5 });
        return { opacity: layer.opacity() };
      });

      expect(result.opacity).toBe(0.5);
    });

    test('applySerializedState() restores blendMode', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        layer.applySerializedState({ blendMode: 'screen' });
        return { blendMode: layer.blendMode() };
      });

      expect(result.blendMode).toBe('screen');
    });

    test('applySerializedState() restores vector style', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        layer.applySerializedState({
          style: { fill: '#00ff00', stroke: '#ff0000' }
        });
        return {
          hasStyleOpts: layer._styleOpts !== undefined,
          fill: layer._styleOpts?.fill
        };
      });

      expect(result.hasStyleOpts).toBe(true);
      expect(result.fill).toBe('#00ff00');
    });
  });

  test.describe('VectorLayer.deserialize()', () => {
    test('deserialize() creates layer from serialized data', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(async () => {
        // Get serialized data from existing layer
        const original = ly.geology;
        const serialized = original.serialize({ includeData: true });
        serialized.name = 'deserialized_layer';

        // Clear and deserialize
        clear();

        // Import VectorLayer dynamically
        const { VectorLayer } = await import('/src/core/vector-layer.js');
        const restored = await VectorLayer.deserialize(serialized);

        return {
          exists: restored !== undefined,
          name: restored?.name,
          type: restored?.type,
          featureCount: restored?.geojson?.features?.length
        };
      });

      expect(result.exists).toBe(true);
      expect(result.name).toBe('deserialized_layer');
      expect(result.type).toBe('vector');
      expect(result.featureCount).toBeGreaterThan(0);
    });

    test('deserialize() restores style settings', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(async () => {
        const original = ly.geology;
        original.style({ fill: '#123456' });
        original.opacity(0.7);

        const serialized = original.serialize({ includeData: true });
        serialized.name = 'styled_deserialized';

        clear();

        const { VectorLayer } = await import('/src/core/vector-layer.js');
        const restored = await VectorLayer.deserialize(serialized);

        return {
          opacity: restored?.opacity(),
          fill: restored?._styleOpts?.fill
        };
      });

      expect(result.opacity).toBe(0.7);
      expect(result.fill).toBe('#123456');
    });

    test('deserialize() throws without geojson data', async ({ page }) => {
      const result = await page.evaluate(async () => {
        const { VectorLayer } = await import('/src/core/vector-layer.js');
        try {
          await VectorLayer.deserialize({ name: 'no-data', type: 'vector' });
          return { threw: false };
        } catch (e) {
          return { threw: true, message: e.message };
        }
      });

      expect(result.threw).toBe(true);
      expect(result.message).toContain('geojson');
    });
  });

  test.describe('Round-trip Serialization', () => {
    test('vector layer survives serialize → deserialize round-trip', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(async () => {
        const original = ly.geology;
        original.style({ fill: '#aabbcc', stroke: '#112233', strokeWidth: 2 });
        original.opacity(0.8);
        original.blendMode('overlay');
        original.zIndex(50);

        const originalFeatureCount = original.geojson.features.length;
        const serialized = original.serialize({ includeData: true });
        serialized.name = 'roundtrip_test';

        clear();

        const { VectorLayer } = await import('/src/core/vector-layer.js');
        const restored = await VectorLayer.deserialize(serialized);

        return {
          featureCountMatch: restored.geojson.features.length === originalFeatureCount,
          opacityMatch: restored.opacity() === 0.8,
          blendModeMatch: restored.blendMode() === 'overlay',
          zIndexMatch: restored.zIndex() === 50,
          fillMatch: restored._styleOpts?.fill === '#aabbcc'
        };
      });

      expect(result.featureCountMatch).toBe(true);
      expect(result.opacityMatch).toBe(true);
      expect(result.blendModeMatch).toBe(true);
      expect(result.zIndexMatch).toBe(true);
      expect(result.fillMatch).toBe(true);
    });

    test('raster layer serialize preserves display settings', async ({ page }) => {
      const result = await page.evaluate(() => {
        const raster = sampleRaster();
        raster.r.bands(3, 2, 1); // Use raster API namespace
        raster.opacity(0.6);
        raster.blendMode('multiply');

        const serialized = raster.serialize();

        return {
          mode: serialized.mode,
          bandMapping: serialized.bandMapping,
          opacity: serialized.opacity,
          blendMode: serialized.blendMode
        };
      });

      expect(result.mode).toBe('rgb');
      expect(result.bandMapping).toEqual([3, 2, 1]);
      expect(result.opacity).toBe(0.6);
      expect(result.blendMode).toBe('multiply');
    });
  });

  test.describe('Edge Cases', () => {
    test('serialize() includes style when explicitly set', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        // Clear any existing style
        layer._styleOpts = null;
        const serializedNoStyle = layer.serialize();

        // Set a style
        layer.style({ fill: '#ff0000' });
        const serializedWithStyle = layer.serialize();

        return {
          noStyleHasStyle: serializedNoStyle.style !== undefined,
          withStyleHasStyle: serializedWithStyle.style !== undefined,
          styleFill: serializedWithStyle.style?.fill
        };
      });

      expect(result.noStyleHasStyle).toBe(false);
      expect(result.withStyleHasStyle).toBe(true);
      expect(result.styleFill).toBe('#ff0000');
    });

    test('serialize() handles label style when set', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        // Set label style directly on the internal property
        layer._labelStyle = { field: 'unit', color: '#ffffff' };
        const serialized = layer.serialize();
        return {
          hasLabels: 'labels' in serialized,
          labelField: serialized.labels?.field
        };
      });

      expect(result.hasLabels).toBe(true);
      expect(result.labelField).toBe('unit');
    });

    test('applySerializedState() ignores undefined values', async ({ page }) => {
      await page.evaluate(() => load(sample));
      await page.waitForTimeout(300);

      const result = await page.evaluate(() => {
        const layer = ly.geology;
        const originalOpacity = layer.opacity();

        // Apply state with only visibility - opacity should remain unchanged
        layer.applySerializedState({ visible: true });

        return {
          opacityUnchanged: layer.opacity() === originalOpacity
        };
      });

      expect(result.opacityUnchanged).toBe(true);
    });
  });
});
