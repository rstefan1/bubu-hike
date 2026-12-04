/**
 * @file Travel mission "Serpentina" (the portal → Poiana Glăvoi): where the
 * trail climbs steeply out of the forest, the hiker stops below the slope.
 * The card shows the hillside from the front: the child draws the trail
 * with a finger, from the bottom up to the glade at the top. A stretch
 * that goes up too steeply turns red and is taken back: on a steep slope
 * the trail climbs from one side to the other, in a zigzag (a serpentine),
 * which is easier on the legs and keeps the rain from washing the soil
 * down the hill.
 *
 * The child can lift the finger and go on from where the trail stopped.
 * Every stretch that was too steep is a gentle mistake.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { drawStone } from '../gfx/scenery.js';
import { drawSpruce } from '../world/biomes/summer.js';
import { cardFont, drawCard, drawCardText } from './kit/card.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The card (design units). */
const W = 600;
const H = 650;
/** The hillside: its foot and its top, each from x to x, at a height. */
const FOOT = { y: 500, l: 50, r: 550 };
const TOP = { y: 150, l: 160, r: 440 };
/** Where the trail starts, at the foot of the hill. */
const START = { x: 300, y: FOOT.y - 6 };
/** The steepest a stretch may climb (rise over run, on the card). */
const STEEPEST = 0.55;
/** The length of a stretch of the drawn trail (design units). */
const STRETCH = 24;
/** How much higher than allowed the trail may climb in a row (the turn of a zigzag) before it is too steep. */
const SLACK = 34;

/** The edges of the hillside at a height. @param {number} y */
function edgesAt(y) {
  const u = (FOOT.y - y) / (FOOT.y - TOP.y);
  return { l: FOOT.l + (TOP.l - FOOT.l) * u, r: FOOT.r + (TOP.r - FOOT.r) * u };
}

export class SerpentineMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 240, closeUp: null });
    this.icon = '🥾';
    /** @type {Array<{x: number, y: number}>} the trail drawn so far */
    this.path = [{ ...START }];
    this.drawing = false;
    /** @type {{a: {x: number, y: number}, b: {x: number, y: number}, t: number} | null} the stretch that was too steep */
    this.steep = null;
    this.finishedPath = false;
    /** How much too steep the last stretches climbed, together (see pointerMove). */
    this.climb = 0;
  }

  /** The counter: how high the trail has come, in tenths. */
  counter() {
    const top = Math.min(...this.path.map(p => p.y));
    this.ctx.hud.setCounter(this.icon, Math.round(((FOOT.y - top) / (FOOT.y - TOP.y)) * 10), 10);
  }

  /** The end of the trail drawn so far. */
  get tip() {
    return this.path[this.path.length - 1];
  }

  /** @param {{x: number, y: number}} p */
  tapAny(p) {
    const s = this.current;
    if (!s || s.state !== 'here' || this.finishedPath) return false;
    const q = this.inCard(p, this.cardView(W, H));
    if (Math.hypot(q.x - this.tip.x, q.y - this.tip.y) > 70) {
      if (q.x > 0 && q.x < W && q.y > 0 && q.y < H) {
        this.ctx.hud.announce('De la capăt', 'Pune degetul pe capătul potecii (cercul galben) și trage de acolo.', 'Serpentina', 2.6);
        return true;
      }
      return false;
    }
    this.drawing = true;
    return true;
  }

  /** @param {{x: number, y: number}} p */
  pointerMove(p) {
    if (!this.drawing) return;
    const s = this.current;
    if (!s) return;
    const q = this.inCard(p, this.cardView(W, H));
    // stretch by stretch toward the finger (a fast finger makes several at once)
    for (let guard = 0; guard < 40 && this.drawing; guard++) {
      const e = this.tip;
      const d = Math.hypot(q.x - e.x, q.y - e.y);
      if (d < STRETCH) return;
      const k = STRETCH / d;
      const n = { x: e.x + (q.x - e.x) * k, y: e.y + (q.y - e.y) * k };
      const ed = edgesAt(n.y);
      if (n.y > FOOT.y || n.x < ed.l + 12 || n.x > ed.r - 12) return;
      // how much too steep the trail has been lately: a short bit straight up
      // (the turn of a zigzag) is fine, a long one is not
      this.climb = Math.max(0, this.climb + (e.y - n.y) - STEEPEST * Math.abs(n.x - e.x));
      if (this.climb > SLACK) {
        // too steep: the stretch goes red, and the finger has to start again from the end
        this.steep = { a: e, b: n, t: 0 };
        this.drawing = false;
        this.climb = 0;
        this.mistakes += 1;
        this.oops();
        this.ctx.hud.announce('Prea abrupt!', 'Drept în sus obosești și ploaia spală poteca. Urcă pieziș, de la o margine la alta.', 'Serpentina', 3.4);
        return;
      }
      this.path.push(n);
      if (this.path.length % 3 === 0) this.sound('click');
      this.counter();
      if (n.y <= TOP.y + 14) {
        this.finishedPath = true;
        this.drawing = false;
        this.sound('chime');
        this.ctx.world.train.react('joy');
        this.later(() => this.done(s), 900);
      }
    }
  }

  pointerUp() {
    this.drawing = false;
  }

  /** @param {number} dt */
  tick(dt) {
    if (this.steep) {
      this.steep.t += dt;
      if (this.steep.t > 1.4) this.steep = null;
    }
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'O serpentină perfectă, de la prima încercare!' : 'Ai făcut poteca în serpentine până sus!',
    };
  }

  /**
   * The steep bank by the trail; once the trail is drawn, its zigzag is
   * seen climbing it, with log steps at the turns.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    const g = c.createLinearGradient(0, y - 260, 0, y);
    g.addColorStop(0, '#6f9a4f');
    g.addColorStop(1, '#4f7a3a');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - 60, y);
    c.quadraticCurveTo(x + 40, y - 270, x + 200, y - 280);
    c.lineTo(x + 420, y - 280);
    c.lineTo(x + 460, y);
    c.closePath();
    c.fill();
    drawSpruce(c, x + 300, y - 270, 140, 'near');
    drawSpruce(c, x + 400, y - 260, 120, 'near');
    drawStone(c, x + 120, y - 40, 50, 34, { tone: 'lime', moss: true });
    if (spot.state !== 'done') return;
    // the zigzag that was drawn, now worn into the bank
    c.strokeStyle = '#c9a874';
    c.lineWidth = 9;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(x + 20, y - 6);
    c.lineTo(x + 330, y - 70);
    c.lineTo(x + 90, y - 130);
    c.lineTo(x + 340, y - 200);
    c.lineTo(x + 200, y - 270);
    c.stroke();
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const v = this.cardView(W, H);
    c.save();
    c.translate(v.x, v.y);
    c.scale(v.k, v.k);
    drawCard(c, W, H, 'Desenează poteca până sus');
    this.drawHill(c);
    this.drawPath(c);
    drawCardText(c, this.finishedPath ? 'Bravo! Am ajuns sus.' : 'Urcă în zigzag, de la o margine la alta.', W / 2, H - 50, W - 40, this.cardPx(v));
    if (!this.drawing && !this.finishedPath) {
      drawHintPill(c, this.ctx.stage, this.tip.x, this.tip.y - 22, this.path.length === 1 ? 'Trage de aici' : 'Continuă de aici', { size: 1 / v.k });
    }
    c.restore();
  }

  /**
   * The hillside from the front: grass, rocks and spruces, the glade on top.
   * @private
   * @param {CanvasRenderingContext2D} c
   */
  drawHill(c) {
    // the sky behind
    const sky = c.createLinearGradient(0, 54, 0, TOP.y + 40);
    sky.addColorStop(0, '#9fd0f2');
    sky.addColorStop(1, '#e6f3fa');
    c.fillStyle = sky;
    c.fillRect(14, 54, W - 28, FOOT.y - 40);
    // the forest on both sides, lower down
    for (let i = 0; i < 7; i++) {
      for (const side of [-1, 1]) {
        const tx = side < 0 ? 26 + i * 10 : W - 26 - i * 10;
        const ty = FOOT.y - 40 - i * 46;
        if (side < 0 ? tx > edgesAt(ty).l - 14 : tx < edgesAt(ty).r + 14) continue;
        c.fillStyle = '#2f5a35';
        c.beginPath();
        c.moveTo(tx - 22, ty + 40);
        c.lineTo(tx, ty - 30);
        c.lineTo(tx + 22, ty + 40);
        c.closePath();
        c.fill();
      }
    }
    // the slope
    const g = c.createLinearGradient(0, TOP.y, 0, FOOT.y);
    g.addColorStop(0, '#9cc876');
    g.addColorStop(1, '#5f8f45');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(FOOT.l, FOOT.y);
    c.lineTo(TOP.l, TOP.y);
    c.lineTo(TOP.r, TOP.y);
    c.lineTo(FOOT.r, FOOT.y);
    c.closePath();
    c.fill();
    // the glade at the top, with the name of the place
    c.fillStyle = '#b9dd8e';
    c.fillRect(TOP.l, TOP.y - 30, TOP.r - TOP.l, 32);
    c.fillStyle = '#2e5d2e';
    c.font = cardFont(24);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Poiana Glăvoi', W / 2, TOP.y - 52);
    // the slope's relief: soft lighter and darker bands across it
    for (let i = 0; i < 6; i++) {
      const y0 = TOP.y + 20 + i * 56;
      const a = edgesAt(y0);
      const b = edgesAt(y0 + 26);
      c.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(30,60,20,0.07)';
      c.beginPath();
      c.moveTo(a.l, y0);
      c.quadraticCurveTo(W / 2, y0 + 14, a.r, y0);
      c.lineTo(b.r, y0 + 26);
      c.quadraticCurveTo(W / 2, y0 + 40, b.l, y0 + 26);
      c.closePath();
      c.fill();
    }
    // tufts, flowers, stones and small bushes, scattered evenly (always at the same places)
    for (let i = 0; i < 54; i++) {
      const u = (0.5 + i * 0.7548776662) % 1;
      const w = (0.5 + i * 0.5698402910) % 1;
      const yy = TOP.y + 18 + w * (FOOT.y - TOP.y - 34);
      const ed = edgesAt(yy);
      const xx = ed.l + 18 + u * (ed.r - ed.l - 36);
      if (i % 9 === 0) {
        c.fillStyle = '#3f6e35';
        fillCircle(c, xx - 7, yy, 10);
        fillCircle(c, xx + 6, yy - 2, 12);
        fillCircle(c, xx, yy - 9, 10);
      } else if (i % 6 === 0) {
        c.fillStyle = '#c9c4b6';
        c.beginPath();
        c.ellipse(xx, yy, 11, 7, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,0.5)';
        c.beginPath();
        c.ellipse(xx - 3, yy - 2, 5, 3, 0, 0, Math.PI * 2);
        c.fill();
      } else {
        c.fillStyle = i % 4 === 0 ? '#ffd84d' : i % 5 === 0 ? '#ffffff' : 'rgba(50,90,35,0.45)';
        fillCircle(c, xx, yy, i % 4 === 0 || i % 5 === 0 ? 3.5 : 4.5);
      }
    }
    // the start, at the foot
    c.fillStyle = '#4a3a26';
    c.font = cardFont(20, 700);
    c.fillText('noi', START.x, FOOT.y + 22);
  }

  /**
   * The trail drawn so far, the too-steep stretch, and the end to go on from.
   * @private
   * @param {CanvasRenderingContext2D} c
   */
  drawPath(c) {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = '#8a6a3a';
    c.lineWidth = 20;
    c.beginPath();
    this.path.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.stroke();
    c.strokeStyle = this.finishedPath ? '#e9d3a0' : '#d9bd85';
    c.lineWidth = 13;
    c.stroke();
    if (this.steep) {
      const a = Math.max(0, 1 - this.steep.t / 1.4);
      c.strokeStyle = `rgba(229,57,53,${a})`;
      c.lineWidth = 14;
      c.beginPath();
      c.moveTo(this.steep.a.x, this.steep.a.y);
      c.lineTo(this.steep.b.x + (this.steep.b.x - this.steep.a.x) * 2, this.steep.b.y + (this.steep.b.y - this.steep.a.y) * 2);
      c.stroke();
    }
    if (!this.finishedPath) {
      const e = this.tip;
      c.fillStyle = `rgba(255,207,63,${0.7 + 0.3 * Math.sin(this.time * 6)})`;
      fillCircle(c, e.x, e.y, 16);
      c.fillStyle = '#ffffff';
      fillCircle(c, e.x, e.y, 6);
    }
  }
}
