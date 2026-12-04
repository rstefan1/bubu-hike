/**
 * @file Travel mission "Busola pe platou" (Cabana Padiș → Poiana Ponor):
 * past the blueberries, the trail comes out on an open glade of the
 * plateau where three paths part and no marking is in sight. Bubu takes
 * out her map and her compass. The card shows, side by side, the map and
 * the glade seen from above, with the compass lying in its middle:
 *   1. the child turns the map (drags it round) until the N of the map
 *      points where the compass needle points; then the map lies as the
 *      land does;
 *   2. the dotted line of the trail on the map now points along one of the
 *      three paths of the glade: the child touches that path.
 * The needle and the paths stand differently every time. Turning the map
 * cannot be wrong; a wrong path is a gentle mistake, with a hint.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { drawStone } from '../gfx/scenery.js';
import { drawHaystack, drawSpruce } from '../world/biomes/summer.js';
import { cardFont, drawCard, drawCardText } from './kit/card.js';
import { shuffled } from './kit/shuffle.js';
import { TrailStopsMission } from './kit/trail-stops.js';

const RAD = Math.PI / 180;
/** The map is lined up when it is this close to the needle (radians). */
const CLOSE = 14 * RAD;
/** The two layouts of the card: side by side, or one over the other (phones held upright). */
const WIDE = { w: 760, h: 500, map: { x: 200, y: 245 }, glade: { x: 560, y: 245 }, r: 150, text: 450 };
const TALL = { w: 440, h: 880, map: { x: 220, y: 240 }, glade: { x: 220, y: 600 }, r: 160, text: 826 };

/**
 * A point at an angle (clockwise from up) and a distance from a centre.
 * @param {{x: number, y: number}} o
 * @param {number} a
 * @param {number} d
 */
const toward = (o, a, d) => ({ x: o.x + Math.sin(a) * d, y: o.y - Math.cos(a) * d });
/** An angle brought into −π..π. @param {number} a */
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export class CompassMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 240, closeUp: null });
    this.icon = '🗺️';
    /** Where the needle points on the card (its north). */
    this.north = shuffled([-50, -28, 28, 50])[0] * RAD;
    /** Where the trail to Poiana Ponor goes, from the north (the right path); the others part from it. */
    this.bearing = (140 + Math.random() * 80) * RAD;
    /** The paths of the glade, from the north. */
    this.paths = shuffled([this.bearing, this.bearing + 120 * RAD, this.bearing - 120 * RAD]);
    /** How the map is turned (where its N points on the card). */
    this.turn = this.north + (Math.random() < 0.5 ? -1 : 1) * (80 + Math.random() * 70) * RAD;
    this.lined = false;
    /** @type {number | null} the angle of the finger while turning the map */
    this.grab = null;
    /** @type {{i: number, t: number} | null} a wrong path, for a moment */
    this.wrong = null;
    this.picked = -1;
    this.step = 0;
  }

  /** The counter: the two steps. */
  counter() {
    this.ctx.hud.setCounter(this.icon, this.step, 2);
  }

  /** The card's layout and where it stands. */
  get card() {
    const wide = this.cardView(WIDE.w, WIDE.h);
    const tall = this.cardView(TALL.w, TALL.h);
    return wide.k >= tall.k * 0.85 ? { L: WIDE, v: wide } : { L: TALL, v: tall };
  }

  /** @param {{x: number, y: number}} p */
  tapAny(p) {
    const s = this.current;
    if (!s || s.state !== 'here') return false;
    const { L, v } = this.card;
    const q = this.inCard(p, v);
    if (!this.lined && Math.hypot(q.x - L.map.x, q.y - L.map.y) < L.r + 20) {
      this.grab = Math.atan2(q.x - L.map.x, -(q.y - L.map.y));
      return true;
    }
    const d = Math.hypot(q.x - L.glade.x, q.y - L.glade.y);
    if (d > L.r * 0.3 && d < L.r + 20) {
      const a = Math.atan2(q.x - L.glade.x, -(q.y - L.glade.y));
      let best = -1;
      let gap = 40 * RAD;
      this.paths.forEach((b, i) => {
        const g = Math.abs(wrap(a - (this.north + b)));
        if (g < gap) { gap = g; best = i; }
      });
      if (best >= 0) {
        this.pickPath(s, best);
        return true;
      }
    }
    return false;
  }

  /** @param {{x: number, y: number}} p */
  pointerMove(p) {
    if (this.grab === null) return;
    const { L, v } = this.card;
    const q = this.inCard(p, v);
    const a = Math.atan2(q.x - L.map.x, -(q.y - L.map.y));
    this.turn += wrap(a - this.grab);
    this.grab = a;
  }

  pointerUp() {
    if (this.grab === null) return;
    this.grab = null;
    if (Math.abs(wrap(this.turn - this.north)) < CLOSE) {
      this.turn = this.north;
      this.lined = true;
      this.step = 1;
      this.counter();
      this.sound('chime');
      this.ctx.hud.announce('Harta stă ca pământul!', 'Acum linia potecii de pe hartă arată încotro e Poiana Ponor.', 'Busola', 3);
    }
  }

  /**
   * @private
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} i
   */
  pickPath(spot, i) {
    if (this.picked >= 0) return;
    if (!this.lined) {
      this.ctx.hud.announce('Întâi harta', 'Întoarce harta până când N de pe ea arată ca acul roșu al busolei.', 'Busola', 3);
      return;
    }
    if (Math.abs(wrap(this.paths[i] - this.bearing)) > 1 * RAD) {
      this.mistakes += 1;
      this.wrong = { i, t: 0 };
      this.oops();
      this.ctx.hud.announce('Nu pe acolo', 'Uită-te încotro merge linia cu puncte albastre de pe hartă.', 'Busola', 3);
      return;
    }
    this.picked = i;
    this.step = 2;
    this.counter();
    this.done(spot);
    this.ctx.world.train.react('joy');
  }

  /** @param {number} dt */
  tick(dt) {
    if (this.wrong) this.wrong.t += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: this.mistakes === 0 ? 'Ai găsit drumul cu harta și busola, din prima!' : 'Cu harta și busola nu ne rătăcim!',
    };
  }

  /**
   * The open glade of the plateau, where the paths part: a haystack, a
   * few stones and spruces, the two other paths going off in the grass.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    // the side paths: worn strips in the grass, one up the hill, one down to the left
    c.strokeStyle = 'rgba(196,170,120,0.85)';
    c.lineCap = 'round';
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(x - 20, y - 6);
    c.quadraticCurveTo(x + 80, y - 40, x + 260, y - 70);
    c.stroke();
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(x + 260, y - 70);
    c.lineTo(x + 420, y - 92);
    c.stroke();
    drawHaystack(c, x + 330, y - 60, 120);
    drawSpruce(c, x + 470, y - 80, 150, 'near');
    drawSpruce(c, x - 260, y - 30, 120, 'near');
    drawStone(c, x - 120, y - 10, 46, 30, { tone: 'lime' });
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpot(c, spot, x, y) {
    // the third path, going off down the slope in front
    c.strokeStyle = 'rgba(196,170,120,0.85)';
    c.lineCap = 'round';
    c.lineWidth = 18;
    c.beginPath();
    c.moveTo(x - 30, y + 10);
    c.quadraticCurveTo(x - 90, y + 60, x - 230, y + 120);
    c.stroke();
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const { L, v } = this.card;
    c.save();
    c.translate(v.x, v.y);
    c.scale(v.k, v.k);
    drawCard(c, L.w, L.h, 'Harta și busola');
    this.drawMap(c, L);
    this.drawGlade(c, L);
    drawCardText(c, this.lined ? 'Atinge poteca pe care merge linia de pe hartă.' : 'Întoarce harta: N să arate ca acul busolei.', L.w / 2, L.text, L.w - 40, this.cardPx(v));
    const k = 1 / v.k;
    if (!this.lined) drawHintPill(c, this.ctx.stage, L.map.x, L.map.y - L.r - 4, this.grab === null ? 'Rotește harta' : 'Încă puțin…', { size: k });
    else if (this.picked < 0) drawHintPill(c, this.ctx.stage, L.glade.x, L.glade.y - L.r - 4, 'Atinge poteca', { size: k });
    c.restore();
  }

  /**
   * Bubu's map, turned: contour lines, the dotted trail and the N.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {typeof WIDE} L
   */
  drawMap(c, L) {
    const o = L.map;
    const r = L.r;
    c.save();
    c.translate(o.x, o.y);
    c.rotate(this.turn);
    // the sheet: a round piece of the map, with a pale-green plateau and contour lines
    c.fillStyle = 'rgba(0,0,0,0.18)';
    fillCircle(c, 5, 6, r);
    c.fillStyle = '#eef0d2';
    fillCircle(c, 0, 0, r);
    c.strokeStyle = 'rgba(150,110,60,0.45)';
    c.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      c.beginPath();
      for (let a = 0; a <= 64; a++) {
        const t = (a / 64) * Math.PI * 2;
        const rr = r * (0.28 * i) + Math.sin(t * 3 + i) * 10;
        const px = Math.sin(t) * rr + 30;
        const py = -Math.cos(t) * rr + 20;
        if (a) c.lineTo(px, py);
        else c.moveTo(px, py);
      }
      c.stroke();
    }
    // a little forest and a doline drawn on it
    c.fillStyle = '#9cc58a';
    fillCircle(c, -70, 60, 26);
    fillCircle(c, -40, 80, 22);
    c.strokeStyle = '#8a6a3a';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(60, -70, 14, 0, Math.PI * 2);
    c.stroke();
    // the trail: a dashed line with the blue-dot marking, from us to Poiana Ponor
    const end = toward({ x: 0, y: 0 }, this.bearing, r - 16);
    c.strokeStyle = '#c0392b';
    c.lineWidth = 6;
    c.setLineDash([14, 10]);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(end.x, end.y);
    c.stroke();
    c.setLineDash([]);
    for (let i = 1; i <= 3; i++) {
      const p = toward({ x: 0, y: 0 }, this.bearing, ((r - 30) * i) / 3.3);
      c.fillStyle = '#ffffff';
      fillCircle(c, p.x, p.y, 9);
      c.fillStyle = '#1e6fd0';
      fillCircle(c, p.x, p.y, 5.5);
    }
    // where we are, and Poiana Ponor at the end of the line
    c.fillStyle = '#c0392b';
    fillCircle(c, 0, 0, 9);
    c.fillStyle = '#2e7d32';
    fillCircle(c, end.x, end.y, 11);
    // the N on the map, with its little arrow
    c.fillStyle = '#c0392b';
    c.beginPath();
    c.moveTo(0, -r + 6);
    c.lineTo(-12, -r + 30);
    c.lineTo(12, -r + 30);
    c.closePath();
    c.fill();
    c.font = cardFont(30);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('N', 0, -r + 50);
    c.restore();
    // the edge, glowing while it can be turned, green once lined up
    c.strokeStyle = this.lined ? '#2e9d57' : `rgba(255,207,63,${0.55 + 0.45 * Math.sin(this.time * 5)})`;
    c.lineWidth = 6;
    c.beginPath();
    c.arc(o.x, o.y, r + 3, 0, Math.PI * 2);
    c.stroke();
    // the name of the place at the end of the line, kept upright
    const label = toward(o, this.turn + this.bearing, r - 16);
    c.font = cardFont(19);
    fillRoundRect(c, label.x - 64, label.y + 12, 128, 28, 10, 'rgba(255,255,255,0.85)');
    c.fillStyle = '#2e5d2e';
    c.fillText('Poiana Ponor', label.x, label.y + 27);
  }

  /**
   * The glade from above, with its three paths and the compass in the middle.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {typeof WIDE} L
   */
  drawGlade(c, L) {
    const o = L.glade;
    const r = L.r;
    c.fillStyle = '#5a4630';
    c.font = cardFont(24);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    // (while the paths are to be touched, their hint stands here instead)
    if (!this.lined || this.picked >= 0) c.fillText('Poiana, văzută de sus', o.x, L === WIDE ? 78 : o.y - r - 26);
    c.save();
    c.beginPath();
    c.arc(o.x, o.y, r, 0, Math.PI * 2);
    c.clip();
    const grass = c.createRadialGradient(o.x - 30, o.y - 30, 10, o.x, o.y, r);
    grass.addColorStop(0, '#a9d27e');
    grass.addColorStop(1, '#6f9f4e');
    c.fillStyle = grass;
    c.fillRect(o.x - r, o.y - r, r * 2, r * 2);
    // tufts and flowers, always at the same places
    for (let i = 0; i < 40; i++) {
      const a = i * 2.39996;
      const d = r * Math.sqrt((i + 0.5) / 40);
      c.fillStyle = i % 7 === 0 ? '#ffd84d' : i % 5 === 0 ? '#ffffff' : 'rgba(60,110,40,0.5)';
      fillCircle(c, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d, i % 5 === 0 || i % 7 === 0 ? 3 : 5);
    }
    // spruces seen from above, round the edge, away from the paths
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      if (this.paths.some(b => Math.abs(wrap(a - (this.north + b))) < 0.45)) continue;
      const p = toward(o, a, r - 12);
      c.fillStyle = '#2f5a35';
      fillCircle(c, p.x, p.y, 22);
      c.fillStyle = '#3f7444';
      fillCircle(c, p.x - 5, p.y - 5, 13);
    }
    // the paths
    this.paths.forEach((b, i) => {
      const a = this.north + b;
      const p = toward(o, a, r + 10);
      const right = this.picked === i;
      const bad = this.wrong?.i === i && this.wrong.t < 1.2;
      const glow = this.lined && this.picked < 0;
      if (glow || right || bad) {
        c.strokeStyle = right ? 'rgba(46,157,87,0.9)' : bad ? 'rgba(229,57,53,0.9)' : `rgba(255,207,63,${0.4 + 0.3 * Math.sin(this.time * 5 + i)})`;
        c.lineWidth = 40;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(o.x, o.y);
        c.lineTo(p.x, p.y);
        c.stroke();
      }
      c.strokeStyle = '#d9c08e';
      c.lineWidth = 24;
      c.beginPath();
      c.moveTo(o.x, o.y);
      c.lineTo(p.x, p.y);
      c.stroke();
      c.strokeStyle = 'rgba(150,120,70,0.5)';
      c.lineWidth = 2;
      c.setLineDash([6, 10]);
      c.beginPath();
      c.moveTo(o.x, o.y);
      c.lineTo(p.x, p.y);
      c.stroke();
      c.setLineDash([]);
    });
    c.restore();
    c.strokeStyle = '#4a3a26';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(o.x, o.y, r, 0, Math.PI * 2);
    c.stroke();
    this.drawCompass(c, o);
  }

  /**
   * The compass: a round case, the dial, the red end of the needle to the north.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {{x: number, y: number}} o
   */
  drawCompass(c, o) {
    c.fillStyle = 'rgba(0,0,0,0.25)';
    fillCircle(c, o.x + 3, o.y + 4, 46);
    c.fillStyle = '#3c4650';
    fillCircle(c, o.x, o.y, 46);
    c.fillStyle = '#f4f1e6';
    fillCircle(c, o.x, o.y, 39);
    c.strokeStyle = '#7a8088';
    c.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const p1 = toward(o, a, 39);
      const p2 = toward(o, a, i % 4 ? 34 : 29);
      c.beginPath();
      c.moveTo(p1.x, p1.y);
      c.lineTo(p2.x, p2.y);
      c.stroke();
    }
    // the needle trembles a little, as real ones do
    const a = this.north + Math.sin(this.time * 7) * 0.02;
    const tip = toward(o, a, 34);
    const tail = toward(o, a + Math.PI, 34);
    const side = toward(o, a + Math.PI / 2, 7);
    const side2 = toward(o, a - Math.PI / 2, 7);
    c.fillStyle = '#d62f2f';
    c.beginPath();
    c.moveTo(tip.x, tip.y);
    c.lineTo(side.x, side.y);
    c.lineTo(side2.x, side2.y);
    c.closePath();
    c.fill();
    c.fillStyle = '#e8e8e8';
    c.beginPath();
    c.moveTo(tail.x, tail.y);
    c.lineTo(side.x, side.y);
    c.lineTo(side2.x, side2.y);
    c.closePath();
    c.fill();
    c.strokeStyle = '#555';
    c.lineWidth = 1;
    c.stroke();
    c.fillStyle = '#333';
    fillCircle(c, o.x, o.y, 4);
    const n = toward(o, a, 60);
    c.fillStyle = '#d62f2f';
    c.font = cardFont(26);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('N', n.x, n.y);
  }
}
