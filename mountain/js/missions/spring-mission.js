/**
 * @file Travel mission "Izvorul" (Șaua Gruiu → Lacul Mândra): on the way
 * down, a spring runs out of a wooden spout among the stones. Bubu fills
 * her water: first her big flask, then her cup to drink right away, then
 * the small bottle. While the child holds a finger down, the water runs
 * into the vessel (slowly, the same for everyone); let go when the water
 * is in the green band. Too little is no trouble: hold again. Too much
 * spills over (a gentle mistake), and the vessel is poured out a little
 * before trying again.
 *
 * The vessels are see-through, so the water and the band are seen in the
 * vessel itself; each band is a little narrower than the one before.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawStone } from '../gfx/scenery.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The vessels: name, size, the green band (fraction of full) and how fast they fill (fraction/s). */
const VESSELS = [
  { name: 'Plosca', w: 110, h: 170, band: [0.72, 0.94], rate: 0.22 },
  { name: 'Cana', w: 100, h: 90, band: [0.7, 0.9], rate: 0.24 },
  { name: 'Sticluța', w: 70, h: 140, band: [0.78, 0.94], rate: 0.24 },
];

export class SpringMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 240, closeUp: { left: -300, right: 300, top: -360, bottom: 150 } });
    this.icon = '💧';
    this.vessel = 0;
    this.level = 0;
    this.pouring = false;
    this.spill = 0;
    this.filled = 0;
  }

  /** The counter shows the vessels filled. */
  counter() {
    this.ctx.hud.setCounter(this.icon, this.filled, VESSELS.length);
  }

  /** @param {{x: number, y: number}} p */
  tapAny(p) {
    const s = this.current;
    if (!s || s.state !== 'here' || this.vessel >= VESSELS.length) return false;
    this.pouring = true;
    return true;
  }

  pointerUp() {
    if (!this.pouring) return;
    this.pouring = false;
    const v = VESSELS[this.vessel];
    if (this.level >= v.band[0] && this.level <= v.band[1]) {
      this.filled += 1;
      this.counter();
      this.sound('cup');
      this.ctx.world.train.react('joy');
      const s = this.current;
      if (this.vessel + 1 < VESSELS.length) {
        this.ctx.hud.announce(`${v.name} e plină!`, `Acum ${VESSELS[this.vessel + 1].name.toLowerCase()}.`, 'Izvorul', 2.6);
        this.vessel += 1;
        this.level = 0;
      } else {
        this.vessel += 1;
        if (s) this.done(s);
      }
    } else if (this.level < v.band[0] && this.level > 0) {
      this.ctx.hud.announce('Mai pune apă', 'Ține apăsat până ajunge apa în zona verde.', 'Izvorul', 2.6);
    }
  }

  /** @param {number} dt */
  tick(dt) {
    this.spill = Math.max(0, this.spill - dt);
    if (!this.pouring || this.vessel >= VESSELS.length) return;
    const v = VESSELS[this.vessel];
    this.level += v.rate * dt;
    if (this.level >= 1) {
      // it spills over: pour some out and try again
      this.level = 0.45;
      this.pouring = false;
      this.spill = 1;
      this.mistakes += 1;
      this.oops();
      this.ctx.hud.announce('A dat pe dinafară!', 'Am vărsat puțin. Ia degetul când apa e în zona verde.', 'Izvorul', 3);
    }
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai umplut totul fără să verși o picătură!' : 'Bubu are apă proaspătă de izvor!',
    };
  }

  /** Where the vessel stands, under the spout. @param {number} x */
  vesselAt(x) {
    return { x: x + 40, y: this.groundY(x + 40) - 4 };
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    // the rock the spring comes out of, high enough for the tallest vessel, and the wooden spout
    const k = Math.max(1, this.ui * 0.7);
    const top = y - 170 * k - 40;
    // the rock: a mossy granite block, lit from the left, wet and darker where the water seeps
    const face = c.createLinearGradient(x - 190, top - 60, x - 10, y);
    face.addColorStop(0, '#a3a9b0');
    face.addColorStop(0.5, '#767c85');
    face.addColorStop(1, '#4f555d');
    c.fillStyle = face;
    c.beginPath();
    c.moveTo(x - 190, y);
    c.lineTo(x - 150, top - 30);
    c.lineTo(x - 60, top - 60);
    c.lineTo(x - 10, top + 10);
    c.lineTo(x - 20, y);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.beginPath();
    c.moveTo(x - 150, top - 30);
    c.lineTo(x - 60, top - 60);
    c.lineTo(x - 80, top + 40);
    c.lineTo(x - 140, top + 60);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(40,60,80,0.35)';
    c.beginPath();
    c.moveTo(x - 40, top + 14);
    c.quadraticCurveTo(x - 30, top + 80, x - 22, y);
    c.lineTo(x - 60, y);
    c.quadraticCurveTo(x - 56, top + 80, x - 48, top + 20);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(30,30,35,0.4)';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(x - 120, top);
    c.lineTo(x - 100, top + 70);
    c.lineTo(x - 112, y - 40);
    c.stroke();
    // moss and ferns over the rock
    c.fillStyle = 'rgba(95,150,55,0.85)';
    c.beginPath();
    c.ellipse(x - 100, top - 40, 40, 12, -0.3, 0, Math.PI * 2);
    c.ellipse(x - 150, y - 50, 24, 40, 0.2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#3f7a2e';
    c.lineWidth = 3;
    c.lineCap = 'round';
    for (const [fx, dir] of [[-182, -1], [-10, 1]]) {
      for (let k2 = 0; k2 < 3; k2++) {
        c.beginPath();
        c.moveTo(x + fx, y - 4);
        c.quadraticCurveTo(x + fx + dir * (10 + k2 * 8), y - 40 - k2 * 8, x + fx + dir * (24 + k2 * 10), y - 30 - k2 * 12);
        c.stroke();
      }
    }
    drawStone(c, x - 110, y + 20, 84, 62, { tone: 'granite', moss: true });
    drawStone(c, x - 40, y + 18, 72, 54, { tone: 'granite' });
    // the little pool at its foot, rippling
    c.fillStyle = '#4f8a3c';
    c.beginPath();
    c.ellipse(x - 40, y - 4, 110, 12, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(90,160,220,0.75)';
    c.beginPath();
    c.ellipse(x + 20, y + 2, 50, 8, 0, 0, Math.PI * 2);
    c.fill();
    for (let r2 = 0; r2 < 2; r2++) {
      const rr = ((this.time * 0.8 + r2 / 2) % 1) * 36;
      c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - rr / 36)})`;
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(x + 20, y + 2, rr, rr * 0.2, 0, 0, Math.PI * 2);
      c.stroke();
    }
    // the wooden spout: a split log with its groove
    c.fillStyle = '#7a5a3a';
    c.beginPath();
    c.moveTo(x - 40, top + 14);
    c.lineTo(x + 54, top - 6);
    c.lineTo(x + 56, top + 6);
    c.lineTo(x - 38, top + 26);
    c.closePath();
    c.fill();
    c.strokeStyle = '#4a3420';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - 36, top + 18);
    c.lineTo(x + 54, top - 1);
    c.stroke();
    const vs = this.vesselAt(x);
    // the running water: a thin trickle, and the full stream while pouring
    c.strokeStyle = 'rgba(150,205,245,0.9)';
    c.lineWidth = this.pouring ? 10 : 3;
    c.beginPath();
    c.moveTo(x + 52, top);
    const into = this.vessel < VESSELS.length ? vs.y - VESSELS[this.vessel].h * k * Math.min(1, 1 - this.level + 0.05) : y;
    c.quadraticCurveTo(x + 58, top + 10, vs.x + 12, this.pouring ? into : y);
    c.stroke();
    if (this.vessel < VESSELS.length && spot.state === 'here') this.drawVessel(c, VESSELS[this.vessel], vs.x, vs.y);
  }

  /**
   * A see-through vessel with the water in it and its green band.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {typeof VESSELS[number]} v
   * @param {number} x
   * @param {number} y  its bottom
   */
  drawVessel(c, v, x, y) {
    const k = Math.max(1, this.ui * 0.7);
    const w = v.w * k;
    const h = v.h * k;
    const left = x - w / 2 + 12;
    const top = y - h;
    fillRoundRect(c, left, top, w, h, 14, 'rgba(255,255,255,0.55)');
    c.fillStyle = 'rgba(255,255,255,0.7)';
    c.fillRect(left + 7, top + 10, 5, h - 24);
    // the green band
    c.fillStyle = 'rgba(46,157,87,0.45)';
    c.fillRect(left, y - h * v.band[1], w, h * (v.band[1] - v.band[0]));
    c.strokeStyle = '#2e9d57';
    c.lineWidth = 3;
    c.strokeRect(left, y - h * v.band[1], w, h * (v.band[1] - v.band[0]));
    // the water
    const lv = Math.min(1, this.level);
    const water = c.createLinearGradient(0, y - h * lv, 0, y);
    water.addColorStop(0, 'rgba(110,185,240,0.8)');
    water.addColorStop(1, 'rgba(40,110,190,0.85)');
    c.fillStyle = water;
    c.fillRect(left + 4, y - h * lv, w - 8, h * lv - 4);
    c.strokeStyle = '#5a6a78';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(left, top);
    c.lineTo(left, y - 8);
    c.quadraticCurveTo(left, y, left + 8, y);
    c.lineTo(left + w - 8, y);
    c.quadraticCurveTo(left + w, y, left + w, y - 8);
    c.lineTo(left + w, top);
    c.stroke();
    if (this.spill > 0) {
      c.fillStyle = `rgba(120,190,240,${this.spill})`;
      for (let i = 0; i < 6; i++) fillCircle(c, left + (i % 2 ? w + 10 : -10), top + i * 18 + (1 - this.spill) * 40, 6);
    }
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || this.vessel >= VESSELS.length) return;
    const x = this.screenX(s.at);
    this.note(c, x + 40, this.groundY(x) - 240 * Math.max(1, this.ui * 0.7), this.pouring ? 'Apa curge…' : 'Ține apăsat!');
  }
}
