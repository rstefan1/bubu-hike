/**
 * @file The things along a hike's trail, drawn in the near layer: a trail
 * sign at every stop (with the stop's name), the trail markings painted on
 * rocks along the way, and the places of the hike (a mountain hut, a cave
 * portal, a viewpoint railing, a camping meadow, the mouth of an ice cave,
 * a footbridge over a stream).
 *
 * The hike's data says where they are (stops by id, the rest as a fraction
 * of a segment); this module turns that into trail positions and paints
 * only what is on screen. Everything is plain canvas drawing in stage
 * units, a few dozen shapes each, so it can be drawn every frame.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { EDGE_Y } from '../../../shared/js/world/biomes/terrain.js';
import { LIMESTONE, drawBoulder } from './biomes/summer.js';
import { TRAIL_Y } from './trail.js';

/**
 * A trail marking: a white square with a coloured sign.
 * @typedef {{shape: 'band' | 'dot' | 'cross' | 'triangle', color: 'red' | 'blue' | 'yellow'}} Mark
 */

/**
 * The places of a hike, as written in its data.
 * @typedef {object} PlaceData
 * @property {'hut' | 'portal' | 'railing' | 'camp' | 'ice-cave' | 'footbridge'} type
 * @property {string} [stop]      at a stop (by id) …
 * @property {number} [segment]   … or on a segment …
 * @property {number} [at]        … at this fraction of it
 * @property {number} [offset=0]  moved by this much along the trail
 */

/**
 * @typedef {object} TrailFeaturesData
 * @property {Mark[]} marks          the marking of every segment
 * @property {PlaceData[]} places
 */

/**
 * @typedef {object} Placed
 * @property {string} type
 * @property {number} x          trail position (view units)
 * @property {string} [name]     a sign's text
 * @property {Mark} [mark]
 */

/** The paint colours of the markings. */
const MARK_COLORS = { red: '#d32f2f', blue: '#1f5fbf', yellow: '#f2c014' };
/** Distance between two markings painted along the trail. */
const MARK_STEP = 1300;
/** A stop's trail sign stands this far ahead of the hiker who stops there. */
const SIGN_AHEAD = 330;
/** How far beyond the screen edges a place may start and still be partly seen. */
const MARGIN = 900;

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
    // a trail sign a little ahead of every stop, with the stop's name and the marking that leads on
    route.stations.forEach((st, i) => {
      const mark = data.marks[Math.min(i, data.marks.length - 1)];
      this.items.push({ type: 'sign', x: st.distance * scale + SIGN_AHEAD, name: st.short, mark });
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
    const order = ['portal', 'ice-cave', 'hut', 'camp', 'railing', 'footbridge', 'marker', 'sign'];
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
      switch (item.type) {
        case 'hut': drawHut(c, x - 150); break;
        case 'portal': drawPortal(c, x + 60); break;
        case 'ice-cave': drawIceCave(c, x + 330); break;
        case 'camp': drawCamp(c, x - 420); break;
        case 'railing': drawRailing(c, x - 380, x + 520); break;
        case 'footbridge': drawStream(c, x); break;
        case 'marker': drawMarkedRock(c, x, /** @type {Mark} */ (item.mark)); break;
        case 'sign': drawSign(c, x, /** @type {string} */ (item.name), /** @type {Mark} */ (item.mark)); break;
        default: break;
      }
    }
  }

  /**
   * What lies on the trail, over it (the planks of a footbridge).
   * @param {CanvasRenderingContext2D} c
   * @param {import('./trail.js').TrailView} v
   */
  drawOverTrail(c, v) {
    for (const { item, x } of this.visible(v)) {
      if (item.type === 'footbridge') drawFootbridge(c, x);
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
 * A trail sign on a wooden post: a white enamelled plate with the name of
 * the stop and the marking of the trail that goes on from it.
 */
function drawSign(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {string} */ name, /** @type {Mark} */ mark) {
  const post = TRAIL_Y - 20;
  c.fillStyle = '#7a5235';
  c.fillRect(x - 7, post - 330, 14, 330);
  c.fillStyle = '#5f3f28';
  c.fillRect(x + 2, post - 330, 5, 330);
  c.font = '800 26px "Baloo 2", system-ui, sans-serif';
  const w = Math.max(200, c.measureText(name).width + 84);
  const top = post - 326;
  // the plate points the way, like the real ones
  c.fillStyle = '#1f5a3a';
  c.beginPath();
  c.moveTo(x - 30, top);
  c.lineTo(x - 30 + w, top);
  c.lineTo(x - 30 + w + 26, top + 30);
  c.lineTo(x - 30 + w, top + 60);
  c.lineTo(x - 30, top + 60);
  c.closePath();
  c.fill();
  c.fillStyle = '#fbf8ef';
  c.beginPath();
  c.moveTo(x - 26, top + 4);
  c.lineTo(x - 30 + w - 2, top + 4);
  c.lineTo(x - 30 + w + 20, top + 30);
  c.lineTo(x - 30 + w - 2, top + 56);
  c.lineTo(x - 26, top + 56);
  c.closePath();
  c.fill();
  drawMark(c, x - 18, top + 14, 32, mark);
  c.fillStyle = '#1d2a24';
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  c.fillText(name, x + 24, top + 32);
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
 * The great portal of the Ponor Fortresses: a white limestone cliff
 * rising out of the screen, with the huge dark arch of the cave in it.
 * The trail leads to the arch's mouth.
 */
function drawPortal(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x) {
  const g = TRAIL_Y - 10;
  // the cliff
  c.fillStyle = LIMESTONE.mid;
  c.beginPath();
  c.moveTo(x - 900, g);
  c.lineTo(x - 820, -400);
  c.lineTo(x + 900, -400);
  c.lineTo(x + 980, g);
  c.closePath();
  c.fill();
  c.fillStyle = LIMESTONE.light;
  c.beginPath();
  c.moveTo(x - 820, -400);
  c.lineTo(x - 300, -400);
  c.lineTo(x - 520, g);
  c.lineTo(x - 900, g);
  c.closePath();
  c.fill();
  c.strokeStyle = LIMESTONE.crack;
  c.lineWidth = 3;
  for (const [y, a, b] of [[180, -800, -380], [320, 380, 900], [40, 300, 820], [470, -860, -420], [560, 420, 940]]) {
    c.beginPath();
    c.moveTo(x + a, y);
    c.quadraticCurveTo(x + (a + b) / 2, y + 14, x + b, y + 4);
    c.stroke();
  }
  // the arch: a dark opening, darker inside
  const archW = 560;
  const archH = 640;
  c.fillStyle = '#3b352f';
  c.beginPath();
  c.moveTo(x - archW / 2, g);
  c.lineTo(x - archW / 2, g - archH + archW / 2);
  c.arc(x, g - archH + archW / 2, archW / 2, Math.PI, 0);
  c.lineTo(x + archW / 2, g);
  c.closePath();
  c.fill();
  c.fillStyle = '#1d1a17';
  c.beginPath();
  c.moveTo(x - archW * 0.34, g);
  c.lineTo(x - archW * 0.34, g - archH * 0.62);
  c.quadraticCurveTo(x, g - archH * 0.92, x + archW * 0.34, g - archH * 0.62);
  c.lineTo(x + archW * 0.34, g);
  c.closePath();
  c.fill();
  // mosses and spruces on the ledges
  c.fillStyle = '#5f8f45';
  for (const [dx, y, w] of [[-760, 120, 120], [520, 260, 160], [-560, 420, 140], [700, 520, 120]]) {
    c.beginPath();
    c.ellipse(x + dx, y, w / 2, 12, 0, 0, Math.PI * 2);
    c.fill();
  }
}

/**
 * The mouth of the ice cave (Ghețarul Focul Viu): a rocky hill with a dark
 * opening, wooden stairs going down into it and a railing.
 */
function drawIceCave(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x) {
  const g = EDGE_Y.near + 10;
  c.fillStyle = LIMESTONE.shade;
  c.beginPath();
  c.moveTo(x - 420, g);
  c.quadraticCurveTo(x - 300, g - 330, x, g - 360);
  c.quadraticCurveTo(x + 320, g - 330, x + 440, g);
  c.closePath();
  c.fill();
  c.fillStyle = LIMESTONE.mid;
  c.beginPath();
  c.moveTo(x - 420, g);
  c.quadraticCurveTo(x - 300, g - 330, x, g - 360);
  c.quadraticCurveTo(x - 120, g - 200, x - 160, g);
  c.closePath();
  c.fill();
  // the dark mouth, with a breath of cold blue light deep inside
  c.fillStyle = '#1f2228';
  c.beginPath();
  c.moveTo(x - 150, g);
  c.quadraticCurveTo(x - 140, g - 190, x, g - 200);
  c.quadraticCurveTo(x + 150, g - 190, x + 160, g);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(160,210,240,0.35)';
  c.beginPath();
  c.ellipse(x + 10, g - 30, 80, 26, 0, 0, Math.PI * 2);
  c.fill();
  // wooden stairs going down into it, with a railing
  c.fillStyle = '#8a5a35';
  for (let k = 0; k < 6; k++) c.fillRect(x - 70 + k * 6, g - 18 - k * 0, 140 - k * 12, 7);
  c.fillStyle = '#6b4528';
  c.fillRect(x - 120, g - 90, 8, 90);
  c.fillRect(x - 120, g - 92, 90, 7);
  // spruces on the hill
  c.fillStyle = '#2f6e4f';
  for (const dx of [-260, 230, 320]) {
    c.beginPath();
    c.moveTo(x + dx, g - 360 + Math.abs(dx) * 0.6 - 90);
    c.lineTo(x + dx + 38, g - 300 + Math.abs(dx) * 0.6);
    c.lineTo(x + dx - 38, g - 300 + Math.abs(dx) * 0.6);
    c.closePath();
    c.fill();
  }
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
