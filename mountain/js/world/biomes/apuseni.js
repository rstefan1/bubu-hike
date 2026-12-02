/**
 * @file The landscapes of the Apuseni hike (Padiș): three biomes, each
 * painting one tile of the far, middle and near layers of the shared
 * landscape (see shared/js/world/biomes/index.js for the painters' contract).
 *
 *   plateau  the karst plateau of Padiș: rolling green meadows with dolines
 *            (round hollows where the water sinks into the ground), groups
 *            of spruces, haystacks;
 *   spruce   the dense spruce forest between the meadows;
 *   karst    white limestone cliffs and boulders among the spruces, around
 *            the Ponor Fortresses and the ice caves.
 */

import { between } from '../../../../shared/js/core/random.js';
import { drawNearGround, EDGE_MARGIN, EDGE_Y, TILE_WIDTH, fillUnder, softRidge } from '../../../../shared/js/world/biomes/terrain.js';
import { LIMESTONE, drawBoulder, drawHaystack, drawMeadowFloor, drawRoundedRange, drawSpruce } from './summer.js';

/** Half the width of a spruce (its lowest boughs), per unit of its height (see drawFir). */
const SPRUCE_HALF = 0.46;

/**
 * Spruces along a ridge of the middle layer, in two rows.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {(x: number) => number} ridge
 * @param {number} gap  [min] distance between two trees
 * @param {(x: number) => boolean} [where]  only where this is true
 */
function midSpruces(c, rng, ridge, gap, where = () => true) {
  for (const row of [0, 1]) {
    let x = EDGE_MARGIN - 40 + row * 9;
    while (x < TILE_WIDTH - EDGE_MARGIN + 40) {
      if (where(x)) drawSpruce(c, x, ridge(x) + 8 + row * between(rng, 16, 36), between(rng, 36, 60) + row * 8, row ? 'mid' : 'far');
      x += between(rng, gap, gap * 1.8);
    }
  }
}

/**
 * Big spruces right behind the trail (near layer), whole inside the tile
 * (one sticking out would be cut in half where the tiles meet). The near
 * layer starts at y 480: a spruce taller than about 250 would lose its top.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {number} density  0..1
 * @param {[number, number]} height
 */
function nearSpruces(c, rng, density, height) {
  const ground = EDGE_Y.near;
  let x = EDGE_MARGIN;
  while (x < TILE_WIDTH - EDGE_MARGIN - 60) {
    const h = between(rng, height[0], height[1]);
    x = Math.max(x, h * SPRUCE_HALF + 2);
    if (rng() < density) drawSpruce(c, Math.min(x, TILE_WIDTH - h * SPRUCE_HALF - 2), ground + between(rng, 0, 12), h);
    x += between(rng, h * 0.3, h * 0.7) / Math.max(0.3, density);
  }
}

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const plateau = {
  id: 'plateau',

  far(c, p) {
    drawRoundedRange(c, p, 190);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 120, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    // clumps of spruces on the gentle hills, open meadow between them
    const clumps = Array.from({ length: 3 }, () => [between(rng, 150, TILE_WIDTH - 150), between(rng, 90, 200)]);
    midSpruces(c, rng, ridge, 12, x => clumps.some(([cx, w]) => Math.abs(x - cx) < w));
    // dolines: round hollows in the meadow, darker inside
    const front = softRidge(rng, EDGE_Y.mid + 40, 40, 2);
    fillUnder(c, front, 800, pal.midShade);
    for (let i = 0; i < 3; i++) {
      const x = between(rng, 160, TILE_WIDTH - 160);
      const y = front(x) + between(rng, 20, 50);
      const w = between(rng, 50, 90);
      c.fillStyle = '#6f9d4d';
      c.beginPath();
      c.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#5e8a41';
      c.beginPath();
      c.ellipse(x, y + w * 0.05, w * 0.6, w * 0.12, 0, 0, Math.PI * 2);
      c.fill();
    }
    // haystacks on the meadow
    for (let i = 0; i < 4; i++) {
      const x = between(rng, 120, TILE_WIDTH - 120);
      drawHaystack(c, x, front(x) + between(rng, 6, 30), between(rng, 26, 40));
    }
  },

  near(c, p) {
    const { rng } = p;
    drawNearGround(c, p.pal);
    // the meadow: only a few spruces and haystacks behind the trail
    nearSpruces(c, rng, 0.35, [140, 230]);
    for (let i = 0; i < 2; i++) {
      const x = between(rng, EDGE_MARGIN + 60, TILE_WIDTH - EDGE_MARGIN - 60);
      drawHaystack(c, x, EDGE_Y.near + between(rng, 4, 14), between(rng, 80, 110));
    }
    for (let i = 0; i < 2; i++) drawBoulder(c, between(rng, 120, TILE_WIDTH - 120), between(rng, 870, 960), between(rng, 40, 70), between(rng, 22, 36));
    drawMeadowFloor(c, p, 34, 16);
  },
};

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const spruce = {
  id: 'spruce',

  far(c, p) {
    drawRoundedRange(c, p, 230);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 210, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    midSpruces(c, rng, ridge, 10);
    const front = softRidge(rng, EDGE_Y.mid + 50, 60, 2);
    fillUnder(c, x => Math.min(800, front(x)), 800, '#3e7a4f');
  },

  near(c, p) {
    const { rng } = p;
    drawNearGround(c, { ...p.pal, ground: '#8fbd62' });
    nearSpruces(c, rng, 1, [160, 245]);
    // ferns in the shade of the forest
    for (let i = 0; i < 7; i++) {
      const x = between(rng, EDGE_MARGIN, TILE_WIDTH - EDGE_MARGIN);
      const y = rng() < 0.4 ? EDGE_Y.near + between(rng, 6, 16) : between(rng, 830, 960);
      c.strokeStyle = '#3f8a3a';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath();
      for (let k = -3; k <= 3; k++) {
        c.moveTo(x, y);
        c.quadraticCurveTo(x + k * 7, y - 22, x + k * 13, y - 14 - Math.abs(k) * 2);
      }
      c.stroke();
    }
    drawMeadowFloor(c, p, 8, 14);
  },
};

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const karst = {
  id: 'karst',

  far(c, p) {
    drawRoundedRange(c, p, 230);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 170, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    // white limestone walls rising out of the forest, with spruces on top
    for (let i = 0; i < 3; i++) {
      const x = between(rng, 200, TILE_WIDTH - 260);
      const w = between(rng, 120, 220);
      const top = ridge(x + w / 2) - between(rng, 30, 70);
      const bottom = EDGE_Y.mid + 60;
      c.fillStyle = LIMESTONE.mid;
      c.beginPath();
      c.moveTo(x, bottom);
      c.lineTo(x + w * 0.08, top + 20);
      c.lineTo(x + w * 0.3, top);
      c.lineTo(x + w * 0.75, top + 8);
      c.lineTo(x + w, bottom);
      c.closePath();
      c.fill();
      c.fillStyle = LIMESTONE.shade;
      c.beginPath();
      c.moveTo(x + w * 0.75, top + 8);
      c.lineTo(x + w, bottom);
      c.lineTo(x + w * 0.6, bottom);
      c.closePath();
      c.fill();
      c.strokeStyle = LIMESTONE.crack;
      c.lineWidth = 1.5;
      for (let k = 1; k < 4; k++) {
        c.beginPath();
        c.moveTo(x + w * 0.1, top + k * (bottom - top) / 4);
        c.lineTo(x + w * 0.85, top + k * (bottom - top) / 4 + between(rng, -6, 6));
        c.stroke();
      }
    }
    midSpruces(c, rng, ridge, 14);
    const front = softRidge(rng, EDGE_Y.mid + 50, 50, 2);
    fillUnder(c, x => Math.min(800, front(x)), 800, pal.midShade);
  },

  near(c, p) {
    const { rng } = p;
    drawNearGround(c, { ...p.pal, ground: '#a3c370' });
    nearSpruces(c, rng, 0.6, [140, 235]);
    // limestone boulders behind and in front of the trail
    for (let i = 0; i < 5; i++) {
      const behind = rng() < 0.6;
      drawBoulder(c, between(rng, 100, TILE_WIDTH - 100), behind ? EDGE_Y.near + between(rng, 4, 14) : between(rng, 860, 970),
        between(rng, 50, behind ? 140 : 90), between(rng, 30, behind ? 90 : 50));
    }
    drawMeadowFloor(c, p, 12, 12);
  },
};

/** The biomes of the Apuseni hike, by id (see the segments of its trail data). */
export const APUSENI_BIOMES = Object.freeze({ plateau, spruce, karst });
