/**
 * @file The things along a hike's trail, drawn in the near layer: a trail
 * sign at every stop (with the stop's name), the trail markings painted on
 * rocks along the way, and the places of the hike (a mountain hut, a cave
 * portal, a viewpoint railing, a camping meadow, the mouth of an ice cave,
 * a footbridge over a stream; in the high mountains the top station of a
 * chairlift, glacial lakes, summits and a camp of tents).
 *
 * On a sloping trail every place stands on the trail where it is: it is
 * drawn as on level ground and moved up or down with the trail (see
 * trail.js). The stops are level, so the big places (huts, stations)
 * stand there.
 *
 * The hike's data says where they are (stops by id, the rest as a fraction
 * of a segment); this module turns that into trail positions and paints
 * only what is on screen. Everything is plain canvas drawing in stage
 * units, a few dozen shapes each, so it can be drawn every frame.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { EDGE_Y } from '../../../shared/js/world/biomes/terrain.js';
import { drawConglomerateTower } from './biomes/spring.js';
import { LIMESTONE, drawBoulder, drawSpruce } from './biomes/summer.js';
import { ALPINE_SLOPE, TRAIL_Y, trailYAt } from './trail.js';

/**
 * A trail marking: a white square with a coloured sign.
 * @typedef {{shape: 'band' | 'dot' | 'cross' | 'triangle', color: 'red' | 'blue' | 'yellow'}} Mark
 */

/**
 * The places of a hike, as written in its data.
 * @typedef {object} PlaceData
 * @property {'hut' | 'snowy-hut' | 'portal' | 'railing' | 'camp' | 'ice-cave' | 'footbridge' | 'chairlift' | 'cable-car' | 'cable-car-top' | 'lake' | 'summit' | 'tents' | 'waterfall' | 'rock-tower'} type
 * @property {string} [stop]      at a stop (by id) …
 * @property {number} [segment]   … or on a segment …
 * @property {number} [at]        … at this fraction of it
 * @property {number} [offset=0]  moved by this much along the trail
 */

/**
 * @typedef {object} TrailFeaturesData
 * @property {Mark[]} marks          the marking of every segment
 * @property {PlaceData[]} places
 * @property {import('./profile.js').ProfileData} [profile]  the altitudes (a trail that climbs);
 *           they are also written on the trail signs
 */

/**
 * @typedef {object} Placed
 * @property {string} type
 * @property {number} x          trail position (view units)
 * @property {string} [name]     a sign's text
 * @property {number} [altitude] written on a sign, in metres
 * @property {Mark} [mark]
 */

/** The paint colours of the markings. */
const MARK_COLORS = { red: '#d32f2f', blue: '#1f5fbf', yellow: '#f2c014' };
/** Distance between two markings painted along the trail. */
const MARK_STEP = 1300;
/** A stop's trail sign stands this far ahead of the hiker who stops there. */
const SIGN_AHEAD = 330;
/** The tents of a camp: [offset, height]. */
const TENTS = [[-150, 120], [130, 100]];
/** How far beyond the screen edges a place may start and still be partly seen. */
const MARGIN = 900;
/**
 * Where each kind of place stands, from the point the data gives (a stop):
 * a hut behind the hiker who stops there, a cave or a lake ahead…
 * @type {Record<string, number>}
 */
const PLACE_AT = { hut: -150, 'snowy-hut': -150, 'cable-car': -360, 'cable-car-top': -170, portal: 60, 'ice-cave': 330, camp: -420, tents: -380, railing: 70, chairlift: -330, lake: 150, summit: 120, waterfall: 260, 'rock-tower': 260 };

export class TrailFeatures {
  /**
   * @param {import('../../../shared/js/journey/route.js').Route} route
   * @param {TrailFeaturesData} data
   * @param {number} [scale=1]  view units per journey unit (see PACE in trail-view.js)
   */
  constructor(route, data, scale = 1) {
    this.route = route;
    /** @type {Placed[]} */
    this.items = [];
    /**
     * Stretches of the trail (from, to, in view units) where the rocks with
     * the trail's markings are left out: a mission puts signs of its own there.
     * @type {Array<[number, number]>}
     */
    this.quiet = [];
    // a trail sign a little ahead of every stop, with the stop's name and the marking that leads on
    route.stations.forEach((st, i) => {
      const mark = data.marks[Math.min(i, data.marks.length - 1)];
      this.items.push({ type: 'sign', x: st.distance * scale + SIGN_AHEAD, name: st.short, mark, altitude: data.profile?.altitudes[i] });
    });
    // the markings painted on rocks along every segment
    route.segments.forEach((seg, i) => {
      const start = seg.start * scale;
      const end = (seg.start + seg.length) * scale;
      for (let x = start + 700; x < end - 700; x += MARK_STEP) {
        this.items.push({ type: 'marker', x, mark: data.marks[i] });
      }
    });
    for (const place of data.places) {
      let x;
      if (place.stop) {
        const st = route.stations.find(s => s.id === place.stop);
        if (!st) throw new Error(`Unknown stop "${place.stop}"`);
        x = st.distance * scale;
      } else {
        const seg = route.segments[place.segment ?? 0];
        x = (seg.start + (place.at ?? 0.5) * seg.length) * scale;
      }
      this.items.push({ type: place.type, x: x + (place.offset ?? 0) });
    }
    // the bigger places first, so the signs and markings stand in front of them
    const order = ['waterfall', 'rock-tower', 'portal', 'ice-cave', 'lake', 'hut', 'snowy-hut', 'chairlift', 'cable-car', 'cable-car-top', 'camp', 'tents', 'summit', 'railing', 'footbridge', 'marker', 'sign'];
    this.items.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  }

  /**
   * The kind of place at a trail position (for the sounds, later): the
   * cave portal, or the open trail.
   * @param {number} distance  in view units
   * @returns {string}
   */
  placeAt(distance) {
    const portal = this.items.find(i => i.type === 'portal' && Math.abs(distance - i.x) < 500);
    return portal ? 'cave' : 'trail';
  }

  /**
   * The items on screen, with their screen x.
   * @private
   * @param {import('./trail.js').TrailView} v
   */
  *visible(v) {
    const offset = v.distance - v.anchorX;
    for (const item of this.items) {
      const x = item.x - offset;
      if (x > v.left - MARGIN && x < v.right + MARGIN) yield { item, x };
    }
  }

  /**
   * Everything behind the trail (and the streams that cross under it).
   * @param {CanvasRenderingContext2D} c
   * @param {import('./trail.js').TrailView} v
   */
  drawBack(c, v) {
    for (const { item, x } of this.visible(v)) {
      // where the place stands, and how far the trail there is above or below the hiker's
      const at = x + (PLACE_AT[item.type] ?? 0);
      const dy = trailYAt(v, at) - TRAIL_Y;
      // a marked rock leans with the slope under it: its foot follows the
      // trail, instead of a flat base hanging over the low side
      const slope = item.type === 'marker' ? (trailYAt(v, at + 45) - trailYAt(v, at - 45)) / 90 : 0;
      if (dy || slope) {
        c.save();
        c.translate(0, dy);
        if (slope) c.transform(1, slope, 0, 1, 0, -slope * at);
      }
      switch (item.type) {
        case 'hut': drawHut(c, at); break;
        case 'snowy-hut': drawHut(c, at); drawHutSnow(c, at); break;
        case 'cable-car': drawCableCarStation(c, at, 1); break;
        case 'cable-car-top': drawCableCarStation(c, at, -1); break;
        case 'portal': drawPortal(c, at); break;
        case 'ice-cave': drawIceCave(c, at); break;
        case 'camp': drawCamp(c, at); break;
        case 'tents': drawTents(c, at, v.glow ?? 0); break;
        case 'railing': drawRailing(c, at - 450, at + 450); break;
        case 'chairlift': drawChairlift(c, at); break;
        case 'lake': drawLake(c, at, !!v.profile && !v.profile.flat); break;
        case 'summit': drawSummit(c, at); break;
        case 'waterfall': drawWaterfall(c, at, v.time ?? 0); break;
        case 'rock-tower': drawConglomerateTower(c, at, EDGE_Y.near + 14, 560, 1500, 7); break;
        case 'marker':
          if (!this.quiet.some(([a, b]) => item.x >= a && item.x <= b)) drawMarkedRock(c, at, /** @type {Mark} */ (item.mark));
          break;
        case 'sign': drawSign(c, at, /** @type {string} */ (item.name), /** @type {Mark} */ (item.mark), item.altitude); break;
        default: break;
      }
      if (dy || slope) c.restore();
    }
  }

  /**
   * What glows at night (drawn over the tint of the night): the lanterns
   * in the tents of a camp.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./trail.js').TrailView} v
   * @param {number} strength  0 by day … 1 at night
   */
  drawLights(c, v, strength) {
    if (strength <= 0.01) return;
    for (const { item, x } of this.visible(v)) {
      if (item.type !== 'tents') continue;
      const at = x + PLACE_AT.tents;
      const y = trailYAt(v, at) - TRAIL_Y + EDGE_Y.near;
      c.globalAlpha = strength;
      for (const [dx, h] of TENTS) {
        const g = c.createRadialGradient(at + dx, y - h * 0.4, 4, at + dx, y - h * 0.4, h * 1.3);
        g.addColorStop(0, 'rgba(255,214,130,0.75)');
        g.addColorStop(1, 'rgba(255,190,90,0)');
        c.fillStyle = g;
        c.fillRect(at + dx - h * 1.3, y - h * 1.7, h * 2.6, h * 2.6);
      }
      c.globalAlpha = 1;
    }
  }

  /**
   * What lies on the trail, over it (the planks of a footbridge).
   * @param {CanvasRenderingContext2D} c
   * @param {import('./trail.js').TrailView} v
   */
  drawOverTrail(c, v) {
    for (const { item, x } of this.visible(v)) {
      if (item.type !== 'footbridge') continue;
      const dy = trailYAt(v, x) - TRAIL_Y;
      c.save();
      c.translate(0, dy);
      // the brook runs down the slope in front, under the footbridge
      drawStream(c, x);
      drawFootbridge(c, x);
      c.restore();
    }
  }
}

/* ---------------------------------------------------------------------------
 * The painters (x is the screen x of the place, in stage units)
 * ------------------------------------------------------------------------ */

/**
 * A trail marking on a white square.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x  left
 * @param {number} y  top
 * @param {number} s  side
 * @param {Mark} mark
 */
function drawMark(c, x, y, s, mark) {
  c.fillStyle = '#ffffff';
  c.fillRect(x, y, s, s);
  c.fillStyle = MARK_COLORS[mark.color];
  c.strokeStyle = MARK_COLORS[mark.color];
  switch (mark.shape) {
    case 'band': c.fillRect(x, y + s / 3, s, s / 3); break;
    case 'dot': c.beginPath(); c.arc(x + s / 2, y + s / 2, s * 0.27, 0, Math.PI * 2); c.fill(); break;
    case 'cross':
      c.lineWidth = s * 0.2;
      c.beginPath();
      c.moveTo(x + s / 2, y + s * 0.15); c.lineTo(x + s / 2, y + s * 0.85);
      c.moveTo(x + s * 0.15, y + s / 2); c.lineTo(x + s * 0.85, y + s / 2);
      c.stroke();
      break;
    default:
      c.beginPath(); c.moveTo(x + s / 2, y + s * 0.15); c.lineTo(x + s * 0.85, y + s * 0.8); c.lineTo(x + s * 0.15, y + s * 0.8); c.closePath(); c.fill();
  }
}

/** A grey rock beside the trail with the marking painted on it. */
function drawMarkedRock(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {Mark} */ mark) {
  drawBoulder(c, x, TRAIL_Y - 18, 90, 64);
  drawMark(c, x - 22, TRAIL_Y - 66, 30, mark);
}

/**
 * A trail sign on a wooden post, as the signs of the national parks (Piatra
 * Craiului's, say): a plain rectangle of wooden planks, no arrow, in a
 * darker wooden frame, nailed at its corners; the name of the stop (and its
 * altitude, in the high mountains) carved into it and painted cream, and
 * the marking of the trail that goes on from it painted on a white square.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x       the post
 * @param {string} name
 * @param {Mark} mark
 * @param {number | undefined} altitude
 */
function drawSign(c, x, name, mark, altitude) {
  drawPlankSign(c, x, TRAIL_Y - 20, name, mark, altitude ? `${altitude} m` : undefined);
}

/**
 * The same trail sign standing anywhere (a mission's own sign on the way):
 * the name, and under it a smaller line (an altitude, a walking time).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x      the post
 * @param {number} foot   the ground under the post
 * @param {string} name
 * @param {Mark} mark
 * @param {string} [sub]
 */
export function drawPlankSign(c, x, foot, name, mark, sub) {
  const altitude = sub;
  c.font = '800 28px "Baloo 2", system-ui, sans-serif';
  const w = Math.max(220, c.measureText(name).width + 104);
  // (taller with the altitude carved under the name, as on the real signs)
  const h = altitude ? 92 : 68;
  const top = foot - 340;
  // (fixed to its post: it comes onto the screen with it and goes on with it)
  const l = x - w / 2;
  // the post: a round log, lit on the left, its bark darker on the right
  const log = c.createLinearGradient(x - 9, 0, x + 9, 0);
  log.addColorStop(0, '#9a6a40');
  log.addColorStop(0.45, '#7a5030');
  log.addColorStop(1, '#4e321c');
  c.fillStyle = log;
  c.fillRect(x - 9, top + 10, 18, foot - top - 10);
  c.fillStyle = '#4e321c';
  c.beginPath();
  c.ellipse(x, top + 10, 9, 3.5, 0, 0, Math.PI * 2);
  c.fill();
  // its shadow on the board's back, and the board's frame
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.fillRect(l + 5, top + 6, w, h);
  c.fillStyle = '#4a2f1a';
  c.fillRect(l, top, w, h);
  // the planks, each with its own grain
  const planks = altitude ? 3 : 2;
  const ph = (h - 12) / planks;
  for (let k = 0; k < planks; k++) {
    const py = top + 6 + k * ph;
    const g = c.createLinearGradient(0, py, 0, py + ph);
    g.addColorStop(0, k % 2 ? '#94643c' : '#9c6b41');
    g.addColorStop(1, k % 2 ? '#7d522f' : '#845833');
    c.fillStyle = g;
    c.fillRect(l + 6, py, w - 12, ph - 1.5);
    c.strokeStyle = 'rgba(60,35,15,0.35)';
    c.lineWidth = 1.5;
    c.beginPath();
    for (let gx = 0; gx < 3; gx++) {
      const gy = py + ph * (0.3 + gx * 0.22);
      c.moveTo(l + 12 + gx * 30, gy);
      c.bezierCurveTo(l + w * 0.35, gy - 2, l + w * 0.6, gy + 3, l + w - 14 - gx * 20, gy);
    }
    c.stroke();
  }
  // the nails at the corners
  c.fillStyle = '#2b2b2b';
  for (const [nx, ny] of [[l + 12, top + 12], [l + w - 12, top + 12], [l + 12, top + h - 12], [l + w - 12, top + h - 12]]) {
    c.beginPath();
    c.arc(nx, ny, 2.6, 0, Math.PI * 2);
    c.fill();
  }
  // the marking, painted on a white square at the left
  drawMark(c, l + 22, top + h / 2 - 17, 34, mark);
  // the carved letters: a dark groove under the cream paint
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  const tx = l + 70;
  const ny = top + (altitude ? 32 : h / 2 + 1);
  c.fillStyle = 'rgba(40,22,8,0.7)';
  c.fillText(name, tx + 1.5, ny + 2, w - 84);
  c.fillStyle = '#f6e7c4';
  c.fillText(name, tx, ny, w - 84);
  if (altitude) {
    c.font = '700 22px "Baloo 2", system-ui, sans-serif';
    c.fillStyle = 'rgba(40,22,8,0.7)';
    c.fillText(altitude, tx + 1.5, top + 64 + 2);
    c.fillStyle = '#efdcb2';
    c.fillText(altitude, tx, top + 64);
  }
}

/**
 * The mountain hut (Cabana Padiș): a big wooden chalet on a stone base,
 * with a steep shingle roof, balconies and windows, behind the trail.
 */
function drawHut(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x) {
  const g = EDGE_Y.near + 8;
  const w = 520;
  // stone base
  c.fillStyle = '#9a9a96';
  c.fillRect(x - w / 2, g - 70, w, 70);
  c.fillStyle = '#85857f';
  for (let i = 0; i < 9; i++) c.fillRect(x - w / 2 + 14 + i * 56, g - 50 + (i % 2) * 22, 34, 6);
  // wooden walls with planks
  c.fillStyle = '#7a4b2a';
  c.fillRect(x - w / 2 + 10, g - 250, w - 20, 182);
  c.fillStyle = '#5f3a20';
  for (let y = g - 240; y < g - 70; y += 16) c.fillRect(x - w / 2 + 10, y, w - 20, 2);
  // windows with green shutters, in two rows
  for (const row of [0, 1]) {
    for (let i = 0; i < 4; i++) {
      const wx = x - w / 2 + 70 + i * 120;
      const wy = g - 222 + row * 86;
      c.fillStyle = '#2e6b3f';
      c.fillRect(wx - 34, wy, 14, 50);
      c.fillRect(wx + 20, wy, 14, 50);
      c.fillStyle = '#ffe7a8';
      c.fillRect(wx - 20, wy, 40, 50);
      c.fillStyle = '#4a2c18';
      c.fillRect(wx - 1.5, wy, 3, 50);
      c.fillRect(wx - 20, wy + 23, 40, 3);
    }
  }
  // the balcony in front of the upper floor
  c.fillStyle = '#5f3a20';
  c.fillRect(x - w / 2 - 6, g - 160, w + 12, 8);
  for (let bx = x - w / 2; bx <= x + w / 2; bx += 18) c.fillRect(bx, g - 190, 4, 32);
  c.fillRect(x - w / 2 - 6, g - 194, w + 12, 6);
  // steep shingle roof with a gable window
  c.fillStyle = '#6b2f22';
  c.beginPath();
  c.moveTo(x - w / 2 - 40, g - 244);
  c.lineTo(x, g - 420);
  c.lineTo(x + w / 2 + 40, g - 244);
  c.closePath();
  c.fill();
  c.strokeStyle = '#55241a';
  c.lineWidth = 3;
  for (let k = 1; k < 5; k++) {
    const y = g - 244 - k * 35;
    const half = (w / 2 + 40) * (1 - (k * 35) / 176);
    c.beginPath();
    c.moveTo(x - half, y);
    c.lineTo(x + half, y);
    c.stroke();
  }
  c.fillStyle = '#ffe7a8';
  c.beginPath();
  c.arc(x, g - 320, 22, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#4a2c18';
  c.lineWidth = 4;
  c.stroke();
  // chimney
  c.fillStyle = '#8c8f94';
  c.fillRect(x + 110, g - 400, 30, 90);
}

/**
 * Draws a closed outline of points [dx, y] around x.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {ReadonlyArray<readonly [number, number]>} pts
 */
function outlinePath(c, x, pts) {
  c.beginPath();
  for (const [dx, y] of pts) c.lineTo(x + dx, y);
  c.closePath();
}

/** The cliff of the Ponor Fortresses round the portal (dx, y; its foot at TRAIL_Y − 10). */
const PORTAL_CLIFF = [
  [-1060, 772], [-1000, 690], [-960, 600], [-900, 540], [-860, 450], [-790, 400], [-740, 310], [-660, 270],
  [-600, 200], [-500, 170], [-420, 120], [-300, 104], [-180, 80], [-40, 92], [80, 70], [220, 96], [340, 110],
  [450, 150], [560, 180], [640, 250], [720, 290], [780, 380], [850, 430], [900, 520], [960, 580], [1010, 680], [1080, 772],
];
/** The sunlit face of the cliff, left of the portal. */
const PORTAL_LIGHT = [
  [-1060, 772], [-1000, 690], [-960, 600], [-900, 540], [-860, 450], [-790, 400], [-740, 310], [-660, 270],
  [-600, 200], [-500, 170], [-420, 120], [-380, 300], [-440, 520], [-420, 772],
];
/** The mouth of the cave: an uneven arch, wider at the bottom. */
const PORTAL_ARCH = [
  [-300, 772], [-290, 640], [-280, 480], [-250, 380], [-190, 290], [-110, 225], [-10, 205], [90, 215],
  [170, 255], [235, 330], [270, 430], [285, 560], [300, 772],
];

/**
 * The portal of the Ponor Fortresses (Cetățile Ponorului): one of the
 * largest cave entrances in Europe, a dark arch about 76 m high in a white
 * limestone cliff. The cliff rises in uneven steps from the meadow, with
 * spruces on its top, moss and grass on its ledges, long vertical streaks
 * where the water runs down, and fallen boulders at its foot.
 */
function drawPortal(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x) {
  const g = TRAIL_Y - 10;
  // spruces on the top of the cliff, behind its edge
  for (const [dx, y, h] of [[-560, 205, 110], [-470, 175, 90], [-330, 112, 120], [-230, 96, 100], [300, 112, 115], [420, 140, 95], [600, 215, 120]]) {
    drawSpruce(c, x + dx, y + 14, h, 'mid');
  }
  // the cliff
  c.fillStyle = LIMESTONE.mid;
  outlinePath(c, x, PORTAL_CLIFF);
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = LIMESTONE.light;
  outlinePath(c, x, PORTAL_LIGHT);
  c.fill();
  // the shaded right flank
  c.fillStyle = LIMESTONE.shade;
  c.beginPath();
  c.moveTo(x + 560, 180);
  c.quadraticCurveTo(x + 600, 500, x + 700, g);
  c.lineTo(x + 1100, g);
  c.lineTo(x + 1100, 180);
  c.closePath();
  c.fill();
  // streaks where the rain runs down the rock
  c.strokeStyle = 'rgba(140,130,110,0.35)';
  c.lineWidth = 10;
  c.lineCap = 'round';
  c.beginPath();
  for (const [dx, top, len] of [[-820, 430, 220], [-700, 300, 300], [-560, 230, 190], [-360, 160, 260], [380, 150, 250], [480, 190, 330], [700, 320, 240], [860, 470, 150]]) {
    c.moveTo(x + dx, top);
    c.quadraticCurveTo(x + dx + 8, top + len / 2, x + dx - 4, top + len);
  }
  c.stroke();
  // the ledges: thin cracks with moss and grass along them
  c.strokeStyle = LIMESTONE.crack;
  c.lineWidth = 3;
  c.beginPath();
  for (const [a, b, y] of [[-880, -560, 470], [-760, -420, 330], [380, 700, 300], [560, 900, 500], [-600, -380, 600]]) {
    c.moveTo(x + a, y);
    c.quadraticCurveTo(x + (a + b) / 2, y + 10, x + b, y - 6);
  }
  c.stroke();
  c.fillStyle = '#6f9a4c';
  for (const [a, b, y] of [[-860, -600, 466], [-740, -470, 326], [400, 640, 296], [580, 860, 496], [-590, -400, 596]]) {
    c.beginPath();
    c.moveTo(x + a, y);
    c.quadraticCurveTo(x + (a + b) / 2, y - 22, x + b, y - 6);
    c.quadraticCurveTo(x + (a + b) / 2, y + 6, x + a, y);
    c.fill();
  }
  c.restore();
  // the arch: dark, darker deep inside, a lighter rim of rock round it
  c.fillStyle = '#463f37';
  outlinePath(c, x, PORTAL_ARCH);
  c.fill();
  const deep = c.createLinearGradient(0, 260, 0, g);
  deep.addColorStop(0, '#15120f');
  deep.addColorStop(1, '#2c2621');
  c.fillStyle = deep;
  c.beginPath();
  c.moveTo(x - 200, g);
  c.lineTo(x - 196, 520);
  c.quadraticCurveTo(x - 150, 330, x + 10, 300);
  c.quadraticCurveTo(x + 170, 330, x + 200, 520);
  c.lineTo(x + 210, g);
  c.closePath();
  c.fill();
  c.strokeStyle = LIMESTONE.light;
  c.lineWidth = 7;
  c.lineJoin = 'round';
  c.beginPath();
  for (const [dx, y] of PORTAL_ARCH.slice(1, 8)) c.lineTo(x + dx - 4, y - 4);
  c.stroke();
  // fallen blocks and scree at its foot
  c.fillStyle = 'rgba(207,201,185,0.9)';
  c.beginPath();
  c.moveTo(x - 520, g);
  c.quadraticCurveTo(x - 440, g - 90, x - 360, g);
  c.closePath();
  c.fill();
  drawBoulder(c, x - 700, g + 2, 150, 80);
  drawBoulder(c, x + 420, g + 2, 120, 64);
  drawBoulder(c, x + 620, g + 2, 190, 96);
}

/** The hill of the ice cave (dx, y). */
const ICE_HILL = [
  [-470, 0], [-430, -90], [-380, -170], [-300, -230], [-230, -300], [-140, -330], [-40, -350], [60, -342],
  [150, -360], [240, -320], [320, -250], [380, -170], [430, -80], [470, 0],
];

/**
 * The mouth of the ice cave (Ghețarul Focul Viu): a wooded limestone hill,
 * its rock showing in layers, a dark opening with a breath of cold blue
 * light deep inside, wooden stairs going down into it and a railing.
 */
function drawIceCave(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x) {
  const g = EDGE_Y.near + 10;
  // spruces on the hill, behind its top
  for (const [dx, dy, h] of [[-300, -220, 150], [-180, -320, 130], [190, -340, 140], [320, -240, 150]]) {
    drawSpruce(c, x + dx, g + dy + 20, h, 'mid');
  }
  c.save();
  c.translate(0, g);
  // the hill: limestone, its top and sides grassy
  c.fillStyle = LIMESTONE.mid;
  outlinePath(c, x, ICE_HILL);
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = LIMESTONE.shade;
  c.fillRect(x + 140, -400, 400, 400);
  c.fillStyle = LIMESTONE.light;
  c.beginPath();
  c.moveTo(x - 480, 0);
  c.lineTo(x - 480, -400);
  c.lineTo(x - 140, -400);
  c.quadraticCurveTo(x - 260, -200, x - 220, 0);
  c.closePath();
  c.fill();
  // the layers of the rock
  c.strokeStyle = LIMESTONE.crack;
  c.lineWidth = 3;
  c.beginPath();
  for (const [y, a, b] of [[-90, -440, -170], [-170, -360, -150], [-120, 170, 420], [-230, 150, 330], [-40, 200, 460]]) {
    c.moveTo(x + a, y);
    c.quadraticCurveTo(x + (a + b) / 2, y + 8, x + b, y - 4);
  }
  c.stroke();
  // the grass over the top of the hill
  c.fillStyle = '#7fab55';
  c.beginPath();
  for (const [dx, y] of ICE_HILL) c.lineTo(x + dx, y - 2);
  for (let i = ICE_HILL.length - 1; i >= 0; i--) {
    const [dx, y] = ICE_HILL[i];
    c.lineTo(x + dx, y + 26 + 10 * Math.sin(i * 1.9));
  }
  c.closePath();
  c.fill();
  c.restore();
  // the dark mouth, uneven, with a breath of cold blue light deep inside
  c.fillStyle = '#1f2228';
  c.beginPath();
  c.moveTo(x - 160, 0);
  c.quadraticCurveTo(x - 170, -120, x - 100, -180);
  c.quadraticCurveTo(x - 20, -215, x + 60, -196);
  c.quadraticCurveTo(x + 150, -160, x + 165, 0);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(160,210,240,0.35)';
  c.beginPath();
  c.ellipse(x + 10, -30, 80, 26, 0, 0, Math.PI * 2);
  c.fill();
  // wooden stairs going down into it, with a railing
  c.fillStyle = '#8a5a35';
  for (let k = 0; k < 6; k++) c.fillRect(x - 70 + k * 6, -18, 140 - k * 12, 7);
  c.fillStyle = '#6b4528';
  c.fillRect(x - 120, -90, 8, 90);
  c.fillRect(x - 120, -92, 90, 7);
  c.restore();
  // boulders at the foot of the hill
  drawBoulder(c, x - 360, g + 4, 110, 56);
  drawBoulder(c, x + 300, g + 4, 90, 46);
}

/** The camping meadow of Glăvoi: two small tents and a wooden table, behind the trail. */
function drawCamp(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x) {
  const g = EDGE_Y.near + 10;
  const tent = (/** @type {number} */ tx, /** @type {number} */ s, /** @type {string} */ color, /** @type {string} */ shade) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(tx - 110 * s, g);
    c.lineTo(tx - 10 * s, g - 100 * s);
    c.lineTo(tx + 110 * s, g);
    c.closePath();
    c.fill();
    c.fillStyle = shade;
    c.beginPath();
    c.moveTo(tx - 10 * s, g - 100 * s);
    c.lineTo(tx + 110 * s, g);
    c.lineTo(tx + 46 * s, g);
    c.closePath();
    c.fill();
    c.fillStyle = '#4a2410';
    c.beginPath();
    c.moveTo(tx - 46 * s, g);
    c.lineTo(tx - 10 * s, g - 78 * s);
    c.lineTo(tx + 24 * s, g);
    c.closePath();
    c.fill();
  };
  tent(x - 160, 1, '#e8662c', '#c74f1d');
  tent(x + 160, 0.85, '#3f8fd6', '#2f6fb0');
  // the table with its benches
  c.fillStyle = '#8a5a35';
  c.fillRect(x - 70, g - 52, 140, 10);
  c.fillRect(x - 60, g - 42, 8, 42);
  c.fillRect(x + 52, g - 42, 8, 42);
  c.fillRect(x - 90, g - 26, 180, 7);
}

/** A wooden railing along the edge of the viewpoint (the "balconies" over the Ponor Fortresses). */
function drawRailing(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x0, /** @type {number} */ x1) {
  const g = TRAIL_Y - 20;
  c.fillStyle = '#7a5235';
  for (let x = x0; x <= x1; x += 110) c.fillRect(x - 5, g - 96, 10, 96);
  c.fillRect(x0 - 8, g - 100, x1 - x0 + 16, 9);
  c.fillRect(x0 - 8, g - 58, x1 - x0 + 16, 7);
  // the planks of the platform under it
  c.fillStyle = '#9a6a42';
  c.fillRect(x0 - 20, g - 4, x1 - x0 + 40, 8);
}

/** A mountain stream crossing under the trail, from the back to the front. */
function drawStream(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x) {
  c.fillStyle = '#5fb4e6';
  c.beginPath();
  c.moveTo(x - 40, EDGE_Y.near);
  c.quadraticCurveTo(x - 60, TRAIL_Y, x - 110, 1000);
  c.lineTo(x + 70, 1000);
  c.quadraticCurveTo(x + 50, TRAIL_Y, x + 30, EDGE_Y.near);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.7)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x - 30, 850);
  c.lineTo(x + 10, 846);
  c.moveTo(x - 60, 930);
  c.lineTo(x - 10, 925);
  c.stroke();
}

/** The planks of a footbridge, over the stream, on the trail. */
function drawFootbridge(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x) {
  for (let k = -4; k <= 4; k++) fillRoundRect(c, x + k * 22 - 10, TRAIL_Y - 26, 19, 52, 3, k % 2 ? '#a0703f' : '#8f6236');
  c.fillStyle = '#6b4528';
  c.fillRect(x - 104, TRAIL_Y - 30, 208, 6);
  c.fillRect(x - 104, TRAIL_Y + 24, 208, 6);
}

/**
 * The top station of a chairlift (Telescaunul Parâng): a concrete platform
 * under a roof, with the big wheel the cable turns round, the cable going
 * down the mountain on its pylons, and a few chairs hanging from it.
 */
function drawChairlift(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x) {
  const g = EDGE_Y.near + 10;
  // the cable and its chairs, going down to the left (behind the station)
  c.strokeStyle = '#3b3f45';
  c.lineWidth = 4;
  for (const dy of [0, 26]) {
    c.beginPath();
    c.moveTo(x + 40, g - 250 + dy);
    c.lineTo(x - 1400, g + 260 + dy);
    c.stroke();
  }
  for (const k of [0.25, 0.55, 0.85]) {
    const cx = x + 40 - 1440 * k;
    const cy = g - 250 + 510 * k;
    c.strokeStyle = '#3b3f45';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx, cy + 70);
    c.stroke();
    c.fillStyle = '#2f6fb5';
    c.fillRect(cx - 26, cy + 66, 52, 9);
    c.fillRect(cx + 18, cy + 40, 8, 32);
  }
  // a pylon below the station
  c.fillStyle = '#7d848c';
  c.fillRect(x - 700, g - 40, 14, 140);
  c.fillRect(x - 724, g - 44, 62, 8);
  // the station: pillars, a platform, a sloping roof
  c.fillStyle = '#b9b5ab';
  c.fillRect(x - 170, g - 120, 300, 120);
  c.fillStyle = '#a19c92';
  for (let i = 0; i < 4; i++) c.fillRect(x - 160 + i * 92, g - 120, 18, 120);
  c.fillStyle = '#d6d2c8';
  c.fillRect(x - 190, g - 132, 340, 14);
  c.fillStyle = '#2e5f8a';
  c.beginPath();
  c.moveTo(x - 210, g - 290);
  c.lineTo(x + 180, g - 320);
  c.lineTo(x + 180, g - 300);
  c.lineTo(x - 210, g - 270);
  c.closePath();
  c.fill();
  c.fillStyle = '#7d848c';
  c.fillRect(x - 180, g - 280, 12, 150);
  c.fillRect(x + 150, g - 306, 12, 176);
  // the big wheel, seen from the side
  c.strokeStyle = '#3b3f45';
  c.lineWidth = 8;
  c.beginPath();
  c.ellipse(x + 20, g - 238, 70, 14, 0, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = '#e53935';
  c.fillRect(x + 12, g - 270, 16, 30);
}

/**
 * The snowy mountain hut, anywhere (as in a mission's scene): its middle
 * at x, its foot on groundY, drawn `k` times its size on the trail.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} [k=1]
 */
export function drawSnowyHutAt(c, x, groundY, k = 1) {
  c.save();
  c.translate(x, groundY);
  c.scale(k, k);
  c.translate(0, -(EDGE_Y.near + 8));
  drawHut(c, 0);
  drawHutSnow(c, 0);
  c.restore();
}

/**
 * The snow on a mountain hut in winter (over {@link drawHut}): a thick
 * layer on the roof, overhanging its edges, icicles under the eaves, a
 * drift against the stone base and smoke from the chimney.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 */
function drawHutSnow(c, x) {
  const g = EDGE_Y.near + 8;
  const w = 520;
  c.fillStyle = '#f7faff';
  c.beginPath();
  c.moveTo(x - w / 2 - 48, g - 238);
  c.lineTo(x, g - 428);
  c.lineTo(x + w / 2 + 48, g - 238);
  c.quadraticCurveTo(x + w / 2 + 20, g - 262, x + w / 2 - 20, g - 262);
  c.lineTo(x, g - 380);
  c.lineTo(x - w / 2 + 20, g - 262);
  c.quadraticCurveTo(x - w / 2 - 20, g - 262, x - w / 2 - 48, g - 238);
  c.closePath();
  c.fill();
  // icicles under the eaves
  c.fillStyle = 'rgba(220,235,250,0.95)';
  c.beginPath();
  for (let i = 0; i < 9; i++) {
    for (const side of [-1, 1]) {
      const ix = x + side * (w / 2 + 34 - i * 14);
      const iy = g - 240 - i * 8.5;
      c.moveTo(ix - 4, iy);
      c.lineTo(ix, iy + 14 + (i % 3) * 8);
      c.lineTo(ix + 4, iy);
    }
  }
  c.fill();
  // the drift along the base, the snow on the balcony rail
  c.fillStyle = '#f7faff';
  c.beginPath();
  c.ellipse(x, g + 2, w * 0.62, 34, 0, Math.PI, Math.PI * 2);
  c.fill();
  c.fillRect(x - w / 2 - 6, g - 200, w + 12, 7);
  // the chimney's smoke
  c.fillStyle = 'rgba(235,240,248,0.75)';
  c.beginPath();
  c.ellipse(x + 150, g - 400, 22, 14, 0, 0, Math.PI * 2);
  c.moveTo(x + 170 + 30, g - 440);
  c.ellipse(x + 170, g - 440, 30, 18, 0, 0, Math.PI * 2);
  c.moveTo(x + 196 + 38, g - 488);
  c.ellipse(x + 196, g - 488, 38, 22, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#6a6460';
  c.fillRect(x + 136, g - 392, 26, 60);
  c.fillStyle = '#f7faff';
  c.fillRect(x + 132, g - 396, 34, 8);
}

/**
 * A station of the cable car (telecabina): a concrete building with tall
 * windows, the big wheel turning the cable under its roof, and the two
 * cables leaving it across the sky, a cabin on each. `up` 1: the lower
 * station (the cables rise to the right, towards the mountain); −1: the
 * upper station (they come up from the valley on the left).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {1 | -1} up
 */
function drawCableCarStation(c, x, up) {
  const g = EDGE_Y.near + 10;
  const w = 380;
  // the cables, and a cabin hanging on each
  const from = x + up * w * 0.42;
  const fy = g - 270;
  const run = up * 2200;
  const rise = up === 1 ? -900 : 900;
  c.strokeStyle = '#3b3f45';
  c.lineWidth = 3;
  c.beginPath();
  for (const dy of [0, 22]) {
    c.moveTo(from, fy + dy);
    c.lineTo(from + run, fy + dy + rise);
  }
  c.stroke();
  for (const [k, dy] of [[0.18, 0], [0.42, 22]]) {
    const cx = from + run * k;
    const cy = fy + dy + rise * k;
    c.strokeStyle = '#3b3f45';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx, cy + 40);
    c.stroke();
    fillRoundRect(c, cx - 46, cy + 40, 92, 62, 10, '#d8392b');
    c.fillStyle = '#bfe0f5';
    c.fillRect(cx - 38, cy + 50, 76, 26);
    c.fillStyle = '#f7faff';
    c.fillRect(cx - 48, cy + 36, 96, 7);
  }
  // the building: grey concrete, tall windows, the platform where the cabins stop
  c.fillStyle = '#b8bcc2';
  c.fillRect(x - w / 2, g - 230, w, 230);
  c.fillStyle = '#a3a8af';
  c.fillRect(x + w * 0.2, g - 230, w * 0.3, 230);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = '#7fa8c9';
    c.fillRect(x - w / 2 + 24 + i * 70, g - 200, 44, 110);
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillRect(x - w / 2 + 24 + i * 70, g - 200, 16, 50);
  }
  c.fillStyle = '#5d4a3c';
  c.fillRect(x - 30, g - 80, 60, 80);
  // the roof over the wheel, sloping towards the cables, snow on it
  c.fillStyle = '#58606b';
  c.beginPath();
  c.moveTo(x - up * (w / 2 + 30), g - 236);
  c.lineTo(x - up * (w / 2 + 30), g - 268);
  c.lineTo(x + up * (w / 2 + 40), g - 300);
  c.lineTo(x + up * (w / 2 + 40), g - 236);
  c.closePath();
  c.fill();
  c.fillStyle = '#f7faff';
  c.beginPath();
  c.moveTo(x - up * (w / 2 + 34), g - 266);
  c.lineTo(x + up * (w / 2 + 44), g - 298);
  c.lineTo(x + up * (w / 2 + 44), g - 286);
  c.lineTo(x - up * (w / 2 + 34), g - 256);
  c.closePath();
  c.fill();
  // the big wheel
  c.strokeStyle = '#3b3f45';
  c.lineWidth = 7;
  c.beginPath();
  c.ellipse(x + up * w * 0.3, g - 262, 60, 12, 0, 0, Math.PI * 2);
  c.stroke();
  // the drift along its wall
  c.fillStyle = '#f7faff';
  c.beginPath();
  c.ellipse(x, g + 2, w * 0.62, 26, 0, Math.PI, Math.PI * 2);
  c.fill();
}

/**
 * A glacial lake beside the trail: the water lies in a hollow of the meadow,
 * its far shore uneven, with stones, a clump of dwarf pine and its dark
 * reflection in the water; its near shore is the trail itself (the water
 * comes up to the trail and tapers into the grass at both ends). On a
 * sloping trail the level floor of the cirque goes on under the lake, its
 * sides falling away to the slope.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {boolean} sloped
 */
function drawLake(c, x, sloped) {
  const y = TRAIL_Y - HALF_TRAIL;
  const w = 600;
  if (sloped) {
    c.fillStyle = ALPINE_SLOPE.back;
    c.beginPath();
    c.moveTo(x - w - 120, y - 40);
    c.quadraticCurveTo(x, y - 140, x + w + 120, y - 40);
    c.quadraticCurveTo(x + w + 240, y + 60, x + w + 460, y + 700);
    c.lineTo(x - w - 460, y + 700);
    c.quadraticCurveTo(x - w - 240, y + 60, x - w - 120, y - 40);
    c.closePath();
    c.fill();
  }
  // the outline of the far shore (the water's top edge), a point every 40 units
  const n = LAKE_POINTS;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * 2 - 1;
    lakeX[i] = x + u * w;
    lakeY[i] = y - LAKE_DEPTH * Math.pow(1 - u * u, 0.55) * (1 + 0.14 * Math.sin(u * 4.2 + 1)) - 4 * Math.sin(u * 17);
  }
  // the far bank: the meadow a little darker where it dips to the water
  c.fillStyle = '#8fb262';
  c.beginPath();
  c.moveTo(lakeX[0] - 40, y);
  for (let i = 0; i <= n; i++) c.lineTo(lakeX[i], lakeY[i] - 16 - 6 * Math.sin(i * 1.7));
  c.lineTo(lakeX[n] + 40, y);
  c.closePath();
  c.fill();
  // the water: deep blue far away, lighter towards the trail
  const water = c.createLinearGradient(0, y - LAKE_DEPTH, 0, y);
  water.addColorStop(0, '#2d6a8e');
  water.addColorStop(1, '#6eaecb');
  c.fillStyle = water;
  c.beginPath();
  c.moveTo(lakeX[0], y);
  for (let i = 0; i <= n; i++) c.lineTo(lakeX[i], lakeY[i]);
  c.lineTo(lakeX[n], y);
  c.closePath();
  c.fill();
  // the far shore reflected in the still water, and a pale line of pebbles along it
  c.fillStyle = 'rgba(30,70,45,0.32)';
  c.beginPath();
  for (let i = 0; i <= n; i++) c.lineTo(lakeX[i], lakeY[i]);
  for (let i = n; i >= 0; i--) c.lineTo(lakeX[i], lakeY[i] + (lakeY[i] < y - 10 ? 12 : 0));
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(205,198,180,0.75)';
  c.lineWidth = 3;
  c.lineJoin = 'round';
  c.beginPath();
  for (let i = 0; i <= n; i++) c.lineTo(lakeX[i], lakeY[i] - 1);
  c.stroke();
  // ripples catching the light
  c.strokeStyle = 'rgba(255,255,255,0.5)';
  c.lineWidth = 2.5;
  c.lineCap = 'round';
  c.beginPath();
  for (const [dx, dy, l] of [[-300, 30, 70], [-40, 52, 120], [220, 24, 60], [120, 70, 90], [-180, 64, 50]]) {
    c.moveTo(x + dx, y - LAKE_DEPTH + dy);
    c.lineTo(x + dx + l, y - LAKE_DEPTH + dy);
  }
  c.stroke();
  // on the far shore: granite stones and a clump of dwarf pine, reflected below
  const shoreAt = (/** @type {number} */ u) => lakeY[Math.round(((u + 1) / 2) * n)];
  for (const [u, r] of [[-0.62, 22], [-0.48, 14], [0.35, 26], [0.5, 16], [0.82, 18]]) {
    const sx = x + u * w;
    const sy = shoreAt(u) - 4;
    c.fillStyle = '#a19c92';
    c.beginPath();
    c.ellipse(sx, sy, r * 1.4, r, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = 'rgba(120,116,108,0.35)';
    c.beginPath();
    c.ellipse(sx, sy + 3, r * 1.3, r * 0.5, 0, 0, Math.PI);
    c.fill();
  }
  for (const u of [-0.2, 0.68]) {
    const px = x + u * w;
    const py = shoreAt(u) - 8;
    c.fillStyle = '#2f5f3a';
    for (const [dx, dy, r] of [[-30, 0, 26], [0, -10, 32], [30, -2, 24]]) {
      c.beginPath();
      c.ellipse(px + dx, py + dy, r * 1.3, r * 0.8, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = 'rgba(30,70,45,0.3)';
    c.beginPath();
    c.ellipse(px, py + 24, 70, 12, 0, 0, Math.PI * 2);
    c.fill();
  }
}

/** Half the width of the trail band: the lake comes up to its far edge. */
const HALF_TRAIL = 22;
/** How far the water reaches back from the trail (the lake seen in perspective). */
const LAKE_DEPTH = 120;
/** Points of a lake's far shore. */
const LAKE_POINTS = 30;
/** Reused outline of a lake's far shore (no allocation in a frame). */
const lakeX = new Float64Array(LAKE_POINTS + 1);
const lakeY = new Float64Array(LAKE_POINTS + 1);

/**
 * The top of a summit: a cairn of stones and the concrete survey pillar,
 * with its metal pole (the "bornă" on the highest point).
 */
function drawSummit(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x) {
  const g = TRAIL_Y - 18;
  // the cairn
  const stones = [[-60, 0, 34], [-20, 0, 30], [20, 0, 32], [-42, -26, 26], [0, -26, 28], [-22, -50, 22]];
  for (const [dx, dy, r] of stones) {
    c.fillStyle = '#8f8a80';
    c.beginPath();
    c.ellipse(x - 120 + dx, g + dy - r * 0.5, r * 0.75, r * 0.55, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#aaa59b';
    c.beginPath();
    c.ellipse(x - 126 + dx, g + dy - r * 0.7, r * 0.35, r * 0.2, 0, 0, Math.PI * 2);
    c.fill();
  }
  // the survey pillar and its pole
  c.fillStyle = '#c9c6bd';
  c.fillRect(x - 24, g - 90, 48, 90);
  c.fillStyle = '#b0ada4';
  c.fillRect(x + 8, g - 90, 16, 90);
  c.fillStyle = '#e8e6e0';
  c.fillRect(x - 30, g - 98, 60, 10);
  c.fillStyle = '#5d6168';
  c.fillRect(x - 4, g - 230, 8, 134);
  c.fillStyle = '#e53935';
  c.fillRect(x - 4, g - 230, 8, 22);
}

/**
 * A waterfall behind a stop (Cascada Duruitoarea, on Ceahlău): a dark,
 * wet wall of conglomerate rising out of the top of the screen, the water
 * falling down it in two steps, white with foam, into a pool by the trail.
 * The real fall is about 25 m, many times taller than the screen, so only
 * its foot is seen.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} t  seconds (the water moves)
 */
function drawWaterfall(c, x, t) {
  const g = EDGE_Y.near + 10;
  const top = g - 2200;
  // the wall, darker where it is wet
  c.fillStyle = '#7d7568';
  c.beginPath();
  c.moveTo(x - 520, g);
  c.lineTo(x - 470, g - 420);
  c.lineTo(x - 520, top);
  c.lineTo(x + 520, top);
  c.lineTo(x + 470, g - 380);
  c.lineTo(x + 540, g);
  c.closePath();
  c.fill();
  c.fillStyle = '#5f594f';
  c.fillRect(x - 170, top, 340, g - top);
  // the ledge between the two steps
  c.fillStyle = '#8a8274';
  c.beginPath();
  c.moveTo(x - 260, g - 470);
  c.lineTo(x + 240, g - 480);
  c.lineTo(x + 200, g - 440);
  c.lineTo(x - 230, g - 430);
  c.closePath();
  c.fill();
  // moss on the wet rock
  c.fillStyle = 'rgba(80,130,60,0.75)';
  for (const [dx, dy, r] of [[-230, -300, 50], [220, -250, 44], [-200, -700, 40], [210, -820, 46], [-150, -140, 34]]) {
    c.beginPath();
    c.ellipse(x + dx, g + dy, r, r * 0.45, 0, 0, Math.PI * 2);
    c.fill();
  }
  // the water: the upper step, then the lower, wider one
  for (const [y0, y1, w0, w1] of [[top, g - 460, 70, 110], [g - 450, g - 40, 120, 190]]) {
    c.fillStyle = 'rgba(232,244,250,0.92)';
    c.beginPath();
    c.moveTo(x - w0 / 2, y0);
    c.lineTo(x + w0 / 2, y0);
    c.lineTo(x + w1 / 2, y1);
    c.lineTo(x - w1 / 2, y1);
    c.closePath();
    c.fill();
    // streaks running down
    c.strokeStyle = 'rgba(160,195,215,0.8)';
    c.lineWidth = 4;
    c.beginPath();
    for (let i = -2; i <= 2; i++) {
      const sx = x + i * w1 * 0.16;
      const off = ((t * 520 + i * 97) % 160) - 160;
      for (let y = y0 + off; y < y1; y += 160) {
        c.moveTo(sx, Math.max(y0, y));
        c.lineTo(sx, Math.min(y1, y + 70));
      }
    }
    c.stroke();
  }
  // the pool and the foam
  c.fillStyle = '#5f9aa6';
  c.beginPath();
  c.ellipse(x, g - 18, 300, 34, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.9)';
  c.beginPath();
  for (let i = 0; i < 7; i++) {
    const fx = x - 120 + i * 40;
    const r = 26 + 8 * Math.sin(t * 6 + i * 1.7);
    c.moveTo(fx + r, g - 40);
    c.arc(fx, g - 40, r, 0, Math.PI * 2);
  }
  c.fill();
}

/**
 * The tents of a camp by a mountain lake (two small dome tents, their
 * doors closed for the night). At night the lanterns inside light them
 * (see TrailFeatures#drawLights). No fire: in the national park fires are
 * not allowed.
 */
function drawTents(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ glow) {
  const g = EDGE_Y.near + 10;
  const colours = [['#f08a24', '#c96a12'], ['#4caf50', '#2f8a35']];
  TENTS.forEach(([dx, h], i) => {
    const [light, dark] = colours[i];
    const w = h * 1.25;
    c.fillStyle = light;
    c.beginPath();
    c.moveTo(x + dx - w, g);
    c.quadraticCurveTo(x + dx - w * 0.9, g - h * 1.2, x + dx, g - h);
    c.quadraticCurveTo(x + dx + w * 0.9, g - h * 1.2, x + dx + w, g);
    c.closePath();
    c.fill();
    c.fillStyle = dark;
    c.beginPath();
    c.moveTo(x + dx, g - h);
    c.quadraticCurveTo(x + dx + w * 0.9, g - h * 1.2, x + dx + w, g);
    c.lineTo(x + dx + w * 0.3, g);
    c.closePath();
    c.fill();
    // the door, lit from inside at night
    c.fillStyle = glow > 0.3 ? '#ffd27a' : '#5a3a1a';
    c.beginPath();
    c.moveTo(x + dx - w * 0.35, g);
    c.quadraticCurveTo(x + dx - w * 0.1, g - h * 0.75, x + dx + w * 0.15, g);
    c.closePath();
    c.fill();
    // the poles crossing over the dome
    c.strokeStyle = 'rgba(40,40,40,0.5)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x + dx - w, g);
    c.quadraticCurveTo(x + dx, g - h * 1.45, x + dx + w, g);
    c.stroke();
  });
  // a backpack leaning on the green tent
  c.fillStyle = '#8a3b2a';
  c.fillRect(x + 240, g - 46, 30, 46);
}
