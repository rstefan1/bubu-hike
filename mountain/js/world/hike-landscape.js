/**
 * @file The scrolling landscape of a hike: the shared parallax landscape
 * (shared/js/world/landscape.js: tiles, cache, painting ahead, haze), with
 * the hike's own biomes and the summer palette instead of the train
 * journeys' biomes and their bare and snowy palettes.
 *
 * The shared Landscape looks its biomes up in a fixed registry; only the
 * method that paints a tile is replaced here, so everything else (memory
 * limits, idle-time painting, tinted copies) stays the shared code. If the
 * shared landscape one day takes its biomes as a parameter, this subclass
 * can go.
 *
 * One more difference: the last column of pixels of every tile is made as
 * opaque as the one before it (see fillLastColumn). In the train game the
 * seam it hides cannot be seen on snow; on summer grass it shows as a thin
 * light line. (A fix to bring to the shared landscape.)
 */

import { createOffscreen } from '../../../shared/js/core/canvas-cache.js';
import { rngFor } from '../../../shared/js/core/random.js';
import { Landscape } from '../../../shared/js/world/landscape.js';
import { TILE_WIDTH } from '../../../shared/js/world/biomes/terrain.js';
import { SUMMER } from './biomes/summer.js';

/** A tile painted ahead is kept this many frames, waiting to come into view (as in the shared landscape). */
const AHEAD_KEEP = 60 * 60;

export class HikeLandscape extends Landscape {
  /**
   * @param {import('../../../shared/js/core/stage.js').Stage} stage
   * @param {import('../../../shared/js/gfx/compositor.js').BandCompositor} compositor
   * @param {(distance: number) => string} biomeAt  biome id at a trail distance
   * @param {Readonly<Record<string, import('../../../shared/js/world/biomes/index.js').Biome>>} biomes
   */
  constructor(stage, compositor, biomeAt, biomes) {
    super(stage, compositor, biomeAt);
    this.biomes = biomes;
  }

  /**
   * A tile from the cache, or painted now with the hike's biome and the
   * summer palette (there is no snow on the hikes: `snowy` is ignored).
   * @override
   * @param {import('../../../shared/js/world/landscape.js').LayerSpec} layer
   * @param {string} biomeId
   * @param {number} variant
   * @param {boolean} snowy
   * @param {boolean} [ahead=false]
   */
  tile(layer, biomeId, variant, snowy, ahead = false) {
    const tile = this.cache.get(this.keyOf(layer, biomeId, variant, false), () => {
      const biome = this.biomes[biomeId];
      if (!biome) throw new Error(`Unknown biome "${biomeId}"`);
      const ratio = this.ratioOf(layer);
      const req = { x: 0, y: layer.top, width: TILE_WIDTH, height: layer.bottom - layer.top, ratio };
      const body = createOffscreen(req);
      /** @type {ReturnType<typeof createOffscreen> | null} */
      let lights = null;
      const ctx = {
        rng: rngFor(`${layer.id}|${biomeId}|${variant}`),
        pal: SUMMER,
        lights: () => (lights ??= createOffscreen(req)).ctx,
      };
      biome[layer.id](body.ctx, ctx);
      fillLastColumn(body.canvas);
      const tinted = layer.haze > 0 ? { ...createOffscreen(req), key: '' } : null;
      return { body: body.canvas, lights: lights ? lights.canvas : null, tinted, usedIn: -1, keepUntil: 0 };
    });
    if (ahead) tile.keepUntil = this.frame + AHEAD_KEEP;
    else {
      tile.usedIn = this.frame;
      tile.keepUntil = 0;
    }
    return tile;
  }
}

/**
 * A tile's canvas is a whole number of pixels wide, so its last column is
 * only partly painted (the tile ends inside it); where the next tile begins
 * in the middle of a screen pixel, the two partial coverages leave a faint
 * line through which the sky shows. Copying the column before into the last
 * one closes it.
 * @param {HTMLCanvasElement} canvas
 */
function fillLastColumn(canvas) {
  const c = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
  const w = canvas.width;
  if (w < 2) return;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  // (only inside the last column: "copy" would clear the rest of the canvas)
  c.beginPath();
  c.rect(w - 1, 0, 1, canvas.height);
  c.clip();
  c.globalCompositeOperation = 'copy';
  c.drawImage(canvas, w - 2, 0, 1, canvas.height, w - 1, 0, 1, canvas.height);
  c.restore();
}
