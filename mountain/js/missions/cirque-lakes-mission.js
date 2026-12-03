/**
 * @file Travel mission "Lacurile din căldare" (Lacul Mândra → Zănoaga
 * Stânei): from the edge of the trail Bubu looks down into a glacial
 * cirque, where several small lakes lie like scattered mirrors. Her map
 * shows the lakes from above, one at a time, with their true shape; the
 * child finds that lake in the cirque below (seen from the slope, so a
 * little squashed) and touches it. Four lakes, four shapes: a round one,
 * a long one, one with an island and one like a heart.
 *
 * A wrong lake is a gentle mistake; the map's shape is then outlined on
 * the right lake for a moment after two misses.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';
import { shuffled } from './kit/shuffle.js';

/** @typedef {'round' | 'long' | 'island' | 'heart'} LakeShape */

/** The lakes in the cirque: their place from the spot (x, below the trail), size, shape. */
const LAKES = [
  { shape: 'long', dx: -120, dy: 78, s: 56 },
  { shape: 'heart', dx: 20, dy: 118, s: 62 },
  { shape: 'round', dx: 150, dy: 72, s: 52 },
  { shape: 'island', dx: 280, dy: 112, s: 64 },
];
/** The order the map asks for them, with what Bubu says when found. */
const ASKS = [
  { lake: 2, says: 'Lacul rotund, ca o farfurie.' },
  { lake: 0, says: 'Lacul lung, ca o lacrimă.' },
  { lake: 3, says: 'Lacul cu o insuliță la mijloc.' },
  { lake: 1, says: 'Lacul în formă de inimă!' },
];
/** How squashed the lakes look from the slope. */
const SQUASH = 0.5;

export class CirqueLakesMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 200, closeUp: { left: -300, right: 380, top: -260, bottom: 190 } });
    /** The lakes the map asks for, in a new order every time. */
    this.asks = shuffled(ASKS);
    this.icon = '🗺️';
    this.ask = 0;
    this.misses = 0;
    /** @type {{i: number, t: number} | null} */
    this.wrong = null;
    /** @type {Set<number>} */
    this.found = new Set();
  }

  /** The counter: the lakes found. */
  counter() {
    this.ctx.hud.setCounter(this.icon, this.found.size, ASKS.length);
  }

  /** A lake's middle on screen. @param {number} x the spot @param {number} i */
  lakeAt(x, i) {
    const l = LAKES[i];
    const lx = x + l.dx;
    return { x: lx, y: this.groundY(lx) + l.dy };
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   */
  tapSpot(spot, p, x) {
    if (this.ask >= ASKS.length) return false;
    const k = Math.max(1, this.ui * 0.8);
    for (let i = 0; i < LAKES.length; i++) {
      const c = this.lakeAt(x, i);
      const s = LAKES[i].s;
      if (Math.abs(p.x - c.x) > s * 1.2 * k || Math.abs(p.y - c.y) > s * 0.9 * k) continue;
      if (this.found.has(i)) return true;
      const want = this.asks[this.ask];
      if (i === want.lake) {
        this.found.add(i);
        this.ask += 1;
        this.misses = 0;
        this.sound('sparkle', c.x);
        this.counter();
        if (this.ask < ASKS.length) this.ctx.hud.announce('L-ai găsit!', want.says, 'Harta lui Bubu', 2.8);
        else this.done(spot);
      } else {
        this.mistakes += 1;
        this.misses += 1;
        this.wrong = { i, t: 0 };
        this.oops();
        this.ctx.hud.announce('Nu e acela', 'Uită-te bine la forma lacului de pe hartă.', 'Harta lui Bubu', 2.8);
      }
      return true;
    }
    return false;
  }

  /** @param {number} dt */
  tick(dt) {
    if (this.wrong) this.wrong.t += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai recunoscut fiecare lac după formă!' : 'Ai găsit toate lacurile din căldare!',
    };
  }

  /**
   * The cirque below the trail, with its lakes.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpot(c, spot, x, y) {
    // the bowl of the cirque: rocky rim, grassy floor
    const rim = c.createLinearGradient(0, y + 12, 0, y + 180);
    rim.addColorStop(0, '#b3b9bf');
    rim.addColorStop(1, '#6f767d');
    c.fillStyle = rim;
    c.beginPath();
    c.ellipse(x + 80, y + 96, 320, 84, 0, 0, Math.PI * 2);
    c.fill();
    const floor = c.createRadialGradient(x + 60, y + 90, 30, x + 80, y + 100, 300);
    floor.addColorStop(0, '#9cc479');
    floor.addColorStop(1, '#5f8a4a');
    c.fillStyle = floor;
    c.beginPath();
    c.ellipse(x + 80, y + 100, 294, 68, 0, 0, Math.PI * 2);
    c.fill();
    // boulders on the rim, little flowers and tufts on the floor
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 + 0.2;
      const bx = x + 80 + Math.cos(a) * 306;
      const by = y + 98 + Math.sin(a) * 76;
      c.fillStyle = k % 2 ? '#c9ced3' : '#959ca3';
      c.beginPath();
      c.ellipse(bx, by, 9 + (k % 3) * 3, 6 + (k % 2) * 2, a, 0, Math.PI * 2);
      c.fill();
    }
    for (let k = 0; k < 26; k++) {
      const fx = x + 80 + (((k * 0.618) % 1) - 0.5) * 520;
      const fy = y + 100 + (((k * 0.414) % 1) - 0.5) * 110;
      c.fillStyle = ['#ffffff', '#ffd23f', '#e57399', '#4f8a3c', '#4f8a3c'][k % 5];
      fillCircle(c, fx, fy, k % 5 > 2 ? 3 : 2.2);
    }
    for (let i = 0; i < LAKES.length; i++) {
      const p = this.lakeAt(x, i);
      const shake = this.wrong && this.wrong.i === i && this.wrong.t < 0.45 ? Math.sin(this.wrong.t * 40) * 4 : 0;
      c.save();
      c.translate(p.x + shake, p.y);
      c.scale(1, SQUASH);
      drawLake(c, LAKES[i].shape, LAKES[i].s, this.found.has(i) ? '#57a9e6' : '#2f6f9f');
      // a hint after two misses: the right lake outlined
      if (this.misses >= 2 && this.ask < ASKS.length && this.asks[this.ask].lake === i) {
        c.strokeStyle = `rgba(255,207,63,${0.6 + 0.4 * Math.sin(this.time * 6)})`;
        c.lineWidth = 8;
        lakePath(c, LAKES[i].shape, LAKES[i].s * 1.15);
        c.stroke();
      }
      c.restore();
      if (this.found.has(i)) {
        c.fillStyle = '#2e9d57';
        fillCircle(c, p.x, p.y - LAKES[i].s * SQUASH - 14, 9);
      }
    }
  }

  /** The map card with the lake asked for. @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || this.ask >= ASKS.length) return;
    const k = this.ctx.stage.zoomedUi;
    const { left, right } = this.visibleX();
    const top = this.skyTop();
    const w = 150 * k;
    const h = 150 * k;
    const cx = (left + right) / 2;
    fillRoundRect(c, cx - w / 2 + 4 * k, top + 5 * k, w, h, 14 * k, 'rgba(0,0,0,0.25)');
    fillRoundRect(c, cx - w / 2, top, w, h, 14 * k, '#f3ead2');
    c.strokeStyle = '#8a6a3a';
    c.lineWidth = 3 * k;
    c.strokeRect(cx - w / 2 + 6 * k, top + 6 * k, w - 12 * k, h - 12 * k);
    c.save();
    c.translate(cx, top + h * 0.45);
    drawLake(c, LAKES[this.asks[this.ask].lake].shape, 40 * k, '#3f87c8');
    c.restore();
    c.fillStyle = '#5a4a3a';
    c.font = `800 ${16 * k}px "Baloo 2", system-ui, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Găsește lacul!', cx, top + h - 22 * k);
  }
}

/**
 * The outline of a lake, seen from right above, round its middle.
 * @param {CanvasRenderingContext2D} c
 * @param {LakeShape} shape
 * @param {number} s
 */
function lakePath(c, shape, s) {
  c.beginPath();
  if (shape === 'round') c.arc(0, 0, s, 0, Math.PI * 2);
  else if (shape === 'long') {
    // a teardrop, lying long
    c.moveTo(-s * 1.4, 0);
    c.quadraticCurveTo(-s * 0.2, -s * 0.75, s * 0.8, -s * 0.5);
    c.quadraticCurveTo(s * 1.3, 0, s * 0.8, s * 0.5);
    c.quadraticCurveTo(-s * 0.2, s * 0.75, -s * 1.4, 0);
  } else if (shape === 'heart') {
    c.moveTo(0, s * 0.9);
    c.bezierCurveTo(-s * 1.4, 0, -s * 0.8, -s * 1.1, 0, -s * 0.4);
    c.bezierCurveTo(s * 0.8, -s * 1.1, s * 1.4, 0, 0, s * 0.9);
  } else {
    c.ellipse(0, 0, s * 1.1, s * 0.9, 0.3, 0, Math.PI * 2);
  }
  c.closePath();
}

/**
 * A lake: its water, a lighter rim, and the island if it has one.
 * @param {CanvasRenderingContext2D} c
 * @param {LakeShape} shape
 * @param {number} s
 * @param {string} color
 */
function drawLake(c, shape, s, color) {
  // a shore of pale pebbles, then the water: shallow and green-blue at the edge, deep in the middle
  c.fillStyle = '#d4c7a2';
  c.save();
  c.scale(1.1, 1.1);
  lakePath(c, shape, s);
  c.fill();
  c.restore();
  const deep = c.createRadialGradient(-s * 0.15, -s * 0.15, s * 0.1, 0, 0, s * 1.3);
  deep.addColorStop(0, color);
  deep.addColorStop(0.6, color);
  deep.addColorStop(1, '#7cc4c8');
  c.fillStyle = deep;
  lakePath(c, shape, s);
  c.fill();
  // the sky's light on the water
  c.save();
  lakePath(c, shape, s);
  c.clip();
  c.fillStyle = 'rgba(255,255,255,0.28)';
  c.beginPath();
  c.ellipse(-s * 0.35, -s * 0.35, s * 0.5, s * 0.14, -0.3, 0, Math.PI * 2);
  c.fill();
  c.restore();
  if (shape === 'island') {
    c.fillStyle = '#d4c7a2';
    c.beginPath();
    c.ellipse(s * 0.1, 0, s * 0.36, s * 0.28, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#5c8a46';
    c.beginPath();
    c.ellipse(s * 0.1, 0, s * 0.32, s * 0.24, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#2f5a2e';
    fillCircle(c, s * 0.1, -s * 0.05, s * 0.12);
    fillCircle(c, s * 0.22, s * 0.02, s * 0.08);
  }
}
