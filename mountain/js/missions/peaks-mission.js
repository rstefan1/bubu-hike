/**
 * @file Stop mission "Cât de sus suntem?" (Vârful Parângu Mare): from the
 * summit, Bubu wonders how high this is compared with Romania's other
 * great peaks. Five summits stand side by side, drawn to scale above
 * 2460 m (so a few metres show): Parângu Mare, where Bubu's flag already
 * flies, and four without names. Their names and altitudes are on cards
 * below; the child picks a card and touches the summit of that height.
 * The higher the number, the taller the peak; an altitude ruler on the
 * left helps.
 *
 * When every peak has its name, they are ranked 1–5: Parângu Mare comes
 * 4th, after the three giants of the Făgăraș. A card put on the wrong peak
 * is a gentle mistake.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { drawBirds, drawCrest, drawDriftingClouds, drawHaze, drawMeadow, drawMeadowLife, drawSky, drawSun } from '../gfx/scenery.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 1000;
const H = 600;
/** The ground line, and how the altitude is drawn: units per metre above BASE. */
const GROUND = 560;
const BASE = 2460;
const PER_M = 4.6;
/** Half the width of a mountain at its foot (wide: the slopes spread out, as real ones do). */
const FOOT = 165;
/**
 * The peaks, in the order they stand on the screen (not by height).
 * @type {Array<{name: string, alt: number, range: string, x: number, here?: boolean}>}
 */
const PEAKS = [
  { name: 'Negoiu', alt: 2535, range: 'Făgăraș', x: 250 },
  { name: 'Parângu Mare', alt: 2519, range: 'Parâng', x: 420, here: true },
  { name: 'Peleaga', alt: 2509, range: 'Retezat', x: 580 },
  { name: 'Moldoveanu', alt: 2544, range: 'Făgăraș', x: 740 },
  { name: 'Viștea Mare', alt: 2527, range: 'Făgăraș', x: 900 },
];
/** The order of the cards below. */
const CARDS = [3, 0, 4, 2];

/** A peak's top (design units). @param {number} i */
const topOf = i => ({ x: PEAKS[i].x, y: GROUND - (PEAKS[i].alt - BASE) * PER_M });

export class PeaksMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** @type {Set<number>} the peaks with their names on */
    this.named = new Set([1]);
    /** @type {number} the peak whose card is picked, or −1 */
    this.picked = -1;
    /** @type {HTMLButtonElement[]} */
    this.buttons = [];
    /** @type {{i: number, t: number} | null} a peak touched with the wrong card */
    this.wrong = null;
    this.rankT = -1;
  }

  begin() {
    // the names come in a new order every time
    this.cards = shuffled(CARDS);
    this.buttons = this.cards.map(i => choiceButton(`${PEAKS[i].name} · ${PEAKS[i].alt} m`, { onPick: b => this.pick(i, b) }));
    // on wide screens the four cards go in one row, leaving the peaks more room
    const wide = window.innerWidth > window.innerHeight * 1.2;
    this.say('Alege un nume. Numărul spune cât de înalt e vârful.', [choiceRow(this.buttons, wide ? 4 : 2)]);
    this.ctx.hud.setCounter('⛰️', 0, CARDS.length);
  }

  /** @override First a name, then its mountain. */
  guide() {
    if (this.picked < 0) return { id: 'name', nodes: this.buttons.filter(b => !b.disabled) };
    const free = PEAKS.map((_, i) => i).filter(i => !this.named.has(i));
    const t = topOf(free[0]);
    return { id: `peak${this.picked}`, x: t.x, y: t.y - 60, text: 'Atinge un munte' };
  }

  /** @override The mountain of the name picked. */
  solution() {
    if (this.picked < 0) return this.guide();
    const t = topOf(this.picked);
    return { id: `peak${this.picked}`, x: t.x, y: t.y - 60, text: 'Acest munte', ring: { x: t.x, y: t.y - 20, rx: 56, ry: 48 } };
  }

  /** @private @param {number} i @param {HTMLButtonElement} b */
  pick(i, b) {
    if (this.locked || this.named.has(i)) return;
    this.picked = i;
    this.sayAgain(`Unde e ${PEAKS[i].name}? Atinge un munte cu semnul întrebării.`);
    for (const x of this.buttons) x.classList.toggle('is-picked', x === b);
    this.sound('tock');
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const m = this.px(14);
    const i = PEAKS.findIndex((q, k) => {
      const t = topOf(k);
      return Math.abs(p.x - q.x) < 75 + m && p.y > t.y - 70 - m && p.y < GROUND;
    });
    if (i < 0 || this.named.has(i)) return;
    if (this.picked < 0) {
      this.sayAgain('Mai întâi alege un nume.');
      return;
    }
    const b = this.buttons[this.cards.indexOf(this.picked)];
    if (i !== this.picked) {
      this.mistakes += 1;
      this.wrong = { i, t: 0 };
      this.oops();
      shakeWrong(b);
      const pa = PEAKS[this.picked].alt;
      this.sayAgain(pa > PEAKS[i].alt ? `${PEAKS[this.picked].name} e mai înalt. Caută un munte mai mare.` : `${PEAKS[this.picked].name} e mai scund. Caută un munte mai mic.`);
      return;
    }
    this.named.add(i);
    this.picked = -1;
    b.classList.remove('is-picked');
    b.classList.add('is-used');
    b.disabled = true;
    this.sound('collect');
    this.ctx.hud.setCounter('⛰️', this.named.size - 1, CARDS.length);
    if (this.named.size < PEAKS.length) {
      this.sayAgain('Corect! Alege alt nume.');
      return;
    }
    this.rankT = 0;
    this.sayAgain('Parângu Mare e al patrulea cel mai înalt vârf din România!');
    this.finishScene({
      doneText: 'Parângu Mare: locul 4, la 2519 m!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Ai pus fiecare vârf la înălțimea lui!' : 'Ai aflat cât de sus e Bubu!',
      delay: 2.6,
    });
  }

  /** @param {number} dt */
  step(dt) {
    if (this.wrong) this.wrong.t += dt;
    if (this.rankT >= 0) this.rankT += dt;
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#7fae5c';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const time = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    // the sky over the crest, far ridges in the haze, and the meadow at the foot of the peaks
    drawSky(c, L, R, box.top, GROUND, 'day');
    drawSun(c, R - 120, Math.max(box.top + 80, 0), 30);
    drawDriftingClouds(c, L, R, box.top, time, { count: 5, band: 100 });
    drawBirds(c, L, R, Math.max(box.top + 70, 20), time, 3);
    drawCrest(c, L, R, GROUND - 30, 160, { seed: 21, lit: '#cdd7e3', shade: '#b3c0d0', snow: true, step: 150 });
    drawHaze(c, L, R, GROUND - 200, GROUND - 20);
    drawMeadow(c, L, R, x => GROUND - 4 + 4 * Math.sin(x / 60), { colours: ['#9ccb6a', '#7fb153', '#5a913c'], bottom: Math.max(box.bottom, H) });
    drawMeadowLife(c, L, R, GROUND + 14, Math.max(box.bottom, H), time, { count: 40 });
    // the altitude ruler on the left, with lines across at every 20 m
    this.font(c, 12, 700);
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    for (let a = 2480; a <= 2540; a += 20) {
      const y = GROUND - (a - BASE) * PER_M;
      c.strokeStyle = 'rgba(255,255,255,0.45)';
      c.lineWidth = 2;
      c.setLineDash([8, 8]);
      c.beginPath();
      c.moveTo(120, y);
      c.lineTo(W, y);
      c.stroke();
      c.setLineDash([]);
      // the altitude on a dark tag, readable over the sky and the far crests
      const tw = c.measureText(`${a} m`).width + this.px(12);
      fillRoundRect(c, 116 - tw, y - this.px(11), tw, this.px(22), this.px(11), 'rgba(30,50,70,0.7)');
      c.fillStyle = '#ffffff';
      c.fillText(`${a} m`, 110, y);
    }
    PEAKS.forEach((q, i) => {
      const t = topOf(i);
      const shake = this.wrong && this.wrong.i === i && this.wrong.t < 0.45 ? Math.sin(this.wrong.t * 40) * 5 : 0;
      drawPeak(c, t.x + shake, t.y, q.here ? '#7e8b78' : '#8a9097');
      if (q.here) {
        // Bubu's flag on the summit she stands on
        c.strokeStyle = '#3b2b20';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(t.x, t.y);
        c.lineTo(t.x, t.y - 46);
        c.stroke();
        c.fillStyle = '#d32f2f';
        c.beginPath();
        c.moveTo(t.x, t.y - 46);
        c.lineTo(t.x + 30, t.y - 38);
        c.lineTo(t.x, t.y - 30);
        c.closePath();
        c.fill();
      }
      const named = this.named.has(i);
      const picking = this.picked >= 0 && !named;
      if (named) {
        // the boards stand in two rows high above, so neighbours never cover each other
        const fs = this.px(12);
        const high = Math.max(84, fs * 2.6);
        const row = i % 2 ? Math.max(150, high + fs * 2.7) : high;
        c.strokeStyle = 'rgba(255,255,255,0.8)';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(t.x, row);
        c.lineTo(t.x, t.y - (q.here ? 48 : 4));
        c.stroke();
        this.label(c, t.x, row, q.name, `${q.alt} m`);
      }
      else {
        c.fillStyle = picking ? `rgba(255,207,63,${0.7 + 0.3 * Math.sin(this.time * 6)})` : 'rgba(255,255,255,0.85)';
        fillCircle(c, t.x, t.y - 30, Math.max(20, this.px(13)));
        c.fillStyle = '#2b2f33';
        c.textAlign = 'center';
        this.font(c, 16);
        c.fillText('?', t.x, t.y - 29);
      }
      if (this.rankT >= 0) {
        const rank = [...PEAKS].sort((a, b) => b.alt - a.alt).indexOf(q) + 1;
        const k = Math.min(1, Math.max(0, this.rankT * 3 - rank * 0.4));
        if (k > 0) {
          c.fillStyle = q.here ? '#d32f2f' : '#1f5fbf';
          fillCircle(c, t.x, GROUND - 40, Math.max(24, this.px(14)) * k);
          c.fillStyle = '#ffffff';
          c.textAlign = 'center';
          this.font(c, 16 * k);
          c.fillText(String(rank), t.x, GROUND - 39);
        }
      }
    });
  }

  /**
   * A peak's name and altitude on a small white board above it.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y  its bottom
   * @param {string} name
   * @param {string} alt
   */
  label(c, x, y, name, alt) {
    const fs = this.px(12);
    this.font(c, 12);
    const w = Math.max(c.measureText(name).width, 60) + 16;
    fillRoundRect(c, x - w / 2, y - fs * 2.5, w, fs * 2.4, 8, 'rgba(255,255,255,0.95)');
    c.fillStyle = '#1f3a24';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(name, x, y - fs * 1.75);
    this.font(c, 11, 600);
    c.fillStyle = '#4a5a4e';
    c.fillText(alt, x, y - fs * 0.75);
  }
}

/**
 * A rocky peak rising from the ground to its top, with a little snow.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} top
 * @param {string} color
 */
function drawPeak(c, x, top, color) {
  const here = color === '#7e8b78';
  // a real mountain: steep near the top, its slopes spreading wide at the foot
  const h = GROUND - top;
  const F = FOOT;
  // the scree at its foot
  c.fillStyle = '#a7a59a';
  c.beginPath();
  c.ellipse(x, GROUND - 2, F * 1.05, 16, 0, Math.PI, 0);
  c.fill();
  // the rock: lit from the left, darker towards the foot
  const g = c.createLinearGradient(0, top, 0, GROUND);
  g.addColorStop(0, here ? '#9aa894' : '#a3a9b0');
  g.addColorStop(1, here ? '#5f7258' : '#6d747c');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - F, GROUND);
  c.quadraticCurveTo(x - F * 0.55, GROUND - h * 0.12, x - F * 0.36, GROUND - h * 0.38);
  c.lineTo(x - F * 0.2, top + h * 0.3);
  c.lineTo(x - 18, top + 18);
  c.lineTo(x, top);
  c.lineTo(x + 22, top + 24);
  c.lineTo(x + F * 0.24, top + h * 0.34);
  c.lineTo(x + F * 0.4, GROUND - h * 0.36);
  c.quadraticCurveTo(x + F * 0.6, GROUND - h * 0.1, x + F, GROUND);
  c.closePath();
  c.fill();
  // the shaded face on the right
  c.fillStyle = 'rgba(20,25,35,0.22)';
  c.beginPath();
  c.moveTo(x, top);
  c.lineTo(x + 22, top + 24);
  c.lineTo(x + F * 0.24, top + h * 0.34);
  c.lineTo(x + F * 0.4, GROUND - h * 0.36);
  c.quadraticCurveTo(x + F * 0.6, GROUND - h * 0.1, x + F, GROUND);
  c.lineTo(x + F * 0.1, GROUND);
  c.lineTo(x - 2, (top + GROUND) / 2);
  c.closePath();
  c.fill();
  // ledges of rock across it
  c.strokeStyle = 'rgba(40,40,40,0.18)';
  c.lineWidth = 2;
  for (let k = 1; k < 4; k++) {
    const y = top + ((GROUND - top) * k) / 4;
    const half = 20 + F * 0.5 * (k / 4) ** 1.6;
    c.beginPath();
    c.moveTo(x - half * 0.8, y);
    c.lineTo(x - half * 0.2, y - 6);
    c.lineTo(x + half * 0.5, y + 2);
    c.stroke();
  }
  // grass climbing its lower slopes
  c.fillStyle = 'rgba(110,160,70,0.6)';
  c.beginPath();
  c.moveTo(x - F, GROUND);
  c.quadraticCurveTo(x - F * 0.6, GROUND - 50, x - F * 0.2, GROUND - 26);
  c.quadraticCurveTo(x + F * 0.2, GROUND - 56, x + F, GROUND);
  c.closePath();
  c.fill();
  // snow on the top and in a gully
  c.fillStyle = '#f6f9fc';
  c.beginPath();
  c.moveTo(x - 16, top + 16);
  c.lineTo(x, top);
  c.lineTo(x + 18, top + 20);
  c.lineTo(x + 6, top + 14);
  c.lineTo(x - 2, top + 22);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(x - 30, top + 44);
  c.lineTo(x - 24, top + 40);
  c.lineTo(x - 30, top + 66);
  c.closePath();
  c.fill();
}
