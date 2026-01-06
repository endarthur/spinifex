// Spinifex - Screenshot Export
// Capture map view as PNG with optional world file for georeferencing

import { getMap } from '../ui/map.js';
import { termPrint } from '../ui/terminal.js';

/**
 * Get the map canvas element
 * @returns {HTMLCanvasElement|null}
 */
function getMapCanvas() {
  const map = getMap();
  if (!map) return null;

  const viewport = map.getTargetElement();
  if (!viewport) return null;

  // OpenLayers renders to canvas elements inside the viewport
  const canvases = viewport.querySelectorAll('canvas');
  if (canvases.length === 0) return null;

  // If multiple canvases, we need to composite them
  // Create a new canvas to merge all layers
  const size = map.getSize();
  const compositeCanvas = document.createElement('canvas');
  compositeCanvas.width = size[0];
  compositeCanvas.height = size[1];
  const ctx = compositeCanvas.getContext('2d');

  // Draw each canvas in order (they're already in z-order in the DOM)
  canvases.forEach(canvas => {
    if (canvas.width > 0 && canvas.height > 0) {
      ctx.drawImage(canvas, 0, 0);
    }
  });

  return compositeCanvas;
}

/**
 * Generate world file content for georeferencing
 * World file format (6 lines):
 *   Line 1: pixel size in x direction (map units per pixel)
 *   Line 2: rotation about y axis (usually 0)
 *   Line 3: rotation about x axis (usually 0)
 *   Line 4: pixel size in y direction (negative, map units per pixel)
 *   Line 5: x coordinate of center of upper left pixel
 *   Line 6: y coordinate of center of upper left pixel
 *
 * @param {Object} options - View parameters
 * @param {Array} options.extent - [minX, minY, maxX, maxY] in map projection
 * @param {Array} options.size - [width, height] in pixels
 * @returns {string} World file content
 */
function generateWorldFile(options) {
  const { extent, size } = options;
  const [minX, minY, maxX, maxY] = extent;
  const [width, height] = size;

  // Calculate pixel size
  const pixelSizeX = (maxX - minX) / width;
  const pixelSizeY = (maxY - minY) / height;

  // Upper left pixel center (half pixel offset from corner)
  const upperLeftX = minX + (pixelSizeX / 2);
  const upperLeftY = maxY - (pixelSizeY / 2);

  // World file lines
  const lines = [
    pixelSizeX.toFixed(10),           // A: pixel size X
    '0.0000000000',                    // D: rotation (usually 0)
    '0.0000000000',                    // B: rotation (usually 0)
    (-pixelSizeY).toFixed(10),        // E: pixel size Y (negative)
    upperLeftX.toFixed(10),           // C: upper left X
    upperLeftY.toFixed(10)            // F: upper left Y
  ];

  return lines.join('\n');
}

/**
 * Get current view parameters for world file
 * @returns {Object} { extent, size, projection }
 */
function getViewParams() {
  const map = getMap();
  if (!map) return null;

  const view = map.getView();
  const size = map.getSize();
  const extent = view.calculateExtent(size);
  const projection = view.getProjection().getCode();

  return { extent, size, projection };
}

/**
 * Download a blob as a file
 * @param {Blob} blob - The blob to download
 * @param {string} filename - The filename
 */
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Capture map screenshot and download as PNG with world file
 * @param {string} [filename='map'] - Base filename (without extension)
 * @param {Object} [options] - Options
 * @param {boolean} [options.worldFile=true] - Include world file (.pgw)
 * @returns {Promise<Object>} { png: Blob, worldFile: string, filename: string }
 */
export async function screenshotToFile(filename = 'map', options = {}) {
  const { worldFile = true } = options;
  const map = getMap();

  if (!map) {
    termPrint('No map available', 'red');
    return null;
  }

  termPrint('Capturing screenshot...', 'dim');

  // Force a render and wait for completion
  return new Promise((resolve) => {
    map.once('rendercomplete', () => {
      const canvas = getMapCanvas();
      if (!canvas) {
        termPrint('Failed to capture map canvas', 'red');
        resolve(null);
        return;
      }

      // Get view parameters for world file
      const viewParams = getViewParams();

      // Convert canvas to blob
      canvas.toBlob((blob) => {
        if (!blob) {
          termPrint('Failed to create PNG', 'red');
          resolve(null);
          return;
        }

        // Download PNG
        const pngFilename = `${filename}.png`;
        downloadBlob(blob, pngFilename);
        termPrint(`Downloaded: ${pngFilename}`, 'green');

        // Generate and download world file
        let worldFileContent = null;
        if (worldFile && viewParams) {
          worldFileContent = generateWorldFile(viewParams);
          const worldBlob = new Blob([worldFileContent], { type: 'text/plain' });
          const pgwFilename = `${filename}.pgw`;
          downloadBlob(worldBlob, pgwFilename);
          termPrint(`Downloaded: ${pgwFilename} (${viewParams.projection})`, 'green');
        }

        resolve({
          png: blob,
          worldFile: worldFileContent,
          filename: pngFilename,
          projection: viewParams?.projection
        });
      }, 'image/png');
    });

    // Trigger render
    map.renderSync();
  });
}

/**
 * Copy map screenshot to clipboard
 * @returns {Promise<boolean>} Success status
 */
export async function screenshotToClipboard() {
  const map = getMap();

  if (!map) {
    termPrint('No map available', 'red');
    return false;
  }

  // Check clipboard API support
  if (!navigator.clipboard || !navigator.clipboard.write) {
    termPrint('Clipboard API not supported in this browser', 'red');
    termPrint('Use screenshotToFile() instead', 'dim');
    return false;
  }

  termPrint('Capturing screenshot...', 'dim');

  return new Promise((resolve) => {
    map.once('rendercomplete', () => {
      const canvas = getMapCanvas();
      if (!canvas) {
        termPrint('Failed to capture map canvas', 'red');
        resolve(false);
        return;
      }

      canvas.toBlob(async (blob) => {
        if (!blob) {
          termPrint('Failed to create PNG', 'red');
          resolve(false);
          return;
        }

        try {
          const item = new ClipboardItem({ 'image/png': blob });
          await navigator.clipboard.write([item]);
          termPrint('Screenshot copied to clipboard', 'green');
          resolve(true);
        } catch (err) {
          termPrint(`Clipboard error: ${err.message}`, 'red');
          termPrint('Use screenshotToFile() instead', 'dim');
          resolve(false);
        }
      }, 'image/png');
    });

    map.renderSync();
  });
}

/**
 * Get map screenshot as data URL
 * @returns {Promise<string|null>} Data URL or null on failure
 */
export async function screenshotToDataUrl() {
  const map = getMap();

  if (!map) {
    return null;
  }

  return new Promise((resolve) => {
    map.once('rendercomplete', () => {
      const canvas = getMapCanvas();
      if (!canvas) {
        resolve(null);
        return;
      }
      resolve(canvas.toDataURL('image/png'));
    });

    map.renderSync();
  });
}

/**
 * Main screenshot function - download PNG + world file
 * Alias for screenshotToFile for simple API
 * @param {string} [filename='map'] - Base filename
 * @returns {Promise<Object>}
 */
export async function screenshot(filename = 'map') {
  return screenshotToFile(filename, { worldFile: true });
}

/**
 * Get screenshot info (extent, size, projection) without capturing
 * @returns {Object|null} View parameters
 */
export function getScreenshotInfo() {
  const params = getViewParams();
  if (!params) return null;

  const [minX, minY, maxX, maxY] = params.extent;
  return {
    width: params.size[0],
    height: params.size[1],
    extent: {
      minX, minY, maxX, maxY,
      width: maxX - minX,
      height: maxY - minY
    },
    projection: params.projection,
    pixelSize: {
      x: (maxX - minX) / params.size[0],
      y: (maxY - minY) / params.size[1]
    }
  };
}
