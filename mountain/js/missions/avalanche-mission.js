/**
 * @file Stop mission "Unde nu mergem: avalanșa" (Platoul Bucegilor): from
 * the plateau, four snowy slopes lead on, each with a numbered stake. Snow
 * slides off a slope most easily when it is between about 30 and 45 degrees
 * steep: gentler, the snow stays; steeper, it falls off in small bits and
 * does not pile up. And a cornice (a lip of snow the wind builds on a crest,
 * hanging over the edge) can break and start an avalanche on the slope
 * under it, however gentle that slope is.
 *
 * The child measures each slope with the clinometer (touching it): the
 * clinometer's gauge, up in the sky, shows the slope's line against the
 * level ground and the angle between them, on a scale with the red band
 * from 30° to 45°; and the slope is coloured: red between 30° and 45° (or
 * under the cornice), green otherwise. The slopes are drawn
 * at their true angles. Then: which way do we go? Only the gentle slope
 * with no cornice above it is safe. A dangerous choice is a gentle mistake
 * with the reason.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { el } from '../../../shared/js/ui/dom.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { drawSceneSnowfall, drawWinterLandscape } from '../gfx/winter-scenery.js';
import { drawWinterHat } from '../hiker/bubu-hiker.js';
import { choiceButton, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** The ground under the slopes. */
const GROUND = 500;
/** The slopes: where they start, how long they are across, their angle, whether a cornice hangs above. */
const SLOPES = [
  { x: 130, len: 190, deg: 38, cornice: false },
  { x: 350, len: 180, deg: 18, cornice: false },
  { x: 560, len: 160, deg: 24, cornice: true },
  { x: 830, len: 140, deg: 42, cornice: false },
];
/** The gauge of the clinometer, up in the sky: its middle and its radius. */
const GAUGE = { x: 330, y: 230, r: 110 };
/** The safe one. */
const SAFE = 1;
/** The tall layout: the scene lower under a taller sky. */
const TALL = { h: 1000, dy: 300 };

/** Is an angle in the avalanche range? @param {number} deg */
const risky = deg => deg >= 30 && deg <= 45;

export class AvalancheMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** Seconds since each slope was measured, or -1. */
    this.measured = SLOPES.map(() => -1);
    /** The slope the clinometer stands on, or -1. */
    this.on = -1;
    /** @type {'measure' | 'choose' | 'done'} */
    this.part = 'measure';
    /** Seconds since the cornice was shown to break (a choice of slope 3), or -1. */
    this.breakT = -1;
    this.chosen = -1;
  }

  /** @override */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    this.tall = (bottom - top) / (right - left) > 1.05;
    this.H = this.tall ? TALL.h : H;
    super.layout();
  }

  /** How far the scene is moved down. */
  get dy() {
    return this.tall ? TALL.dy : 0;
  }

  begin() {
    this.say('Pe unde mergem mai departe? Mai întâi măsurăm pantele: atinge fiecare pantă, iar clinometrul îi arată înclinarea.');
    this.ctx.hud.setCounter('📏', 0, SLOPES.length);
  }

  /** The top of a slope. @private @param {typeof SLOPES[number]} s */
  top(s) {
    return { x: s.x + s.len, y: GROUND - Math.tan((s.deg * Math.PI) / 180) * s.len };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.part !== 'measure') return;
    const q = { x: p.x, y: p.y - this.dy };
    const m = this.px(14);
    const i = SLOPES.findIndex(s => q.x > s.x - m && q.x < s.x + s.len + m && q.y < GROUND + 30 && q.y > this.top(s).y - 60 - m);
    if (i < 0) return;
    this.on = i;
    if (this.measured[i] < 0) {
      this.measured[i] = 0;
      this.sound('tock');
      const s = SLOPES[i];
      const n = this.measured.filter(t => t >= 0).length;
      this.ctx.hud.setCounter('📏', n, SLOPES.length);
      const text = risky(s.deg)
        ? `Panta ${i + 1}: ${s.deg}°. E între 30 și 45 de grade: aici zăpada alunecă ușor. Pericol de avalanșă!`
        : s.cornice
          ? `Panta ${i + 1}: doar ${s.deg}°. Dar uită-te sus: pe creastă atârnă o cornișă de zăpadă, care se poate rupe!`
          : s.deg > 45
            ? `Panta ${i + 1}: ${s.deg}°.`
            : `Panta ${i + 1}: ${s.deg}°. E mai puțin de 30 de grade: aici zăpada stă pe loc.`;
      if (n < SLOPES.length) this.sayAgain(`${text} Măsoară și celelalte pante.`);
      else this.ask(text);
    }
  }

  /** @private @param {string} last */
  ask(last) {
    this.part = 'choose';
    const buttons = SLOPES.map((_, i) => choiceButton(`Panta ${i + 1}`, { onPick: b => this.choose(i, b) }));
    this.say(`${last} Acum alege: pe ce pantă urcăm, ca să fim în siguranță?`, [el('div', { class: 'hike-choices' }, buttons)]);
  }

  /** @private @param {number} i @param {HTMLButtonElement} b */
  choose(i, b) {
    if (this.part !== 'choose' || this.locked) return;
    const s = SLOPES[i];
    if (i !== SAFE) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      if (s.cornice) this.breakT = 0;
      this.sayAgain(s.cornice
        ? 'Panta e lină, dar cornișa de deasupra se poate rupe și cade peste noi. Pe acolo nu!'
        : `Panta ${i + 1} are ${s.deg}°, între 30 și 45: zăpada poate porni la vale. Alege alta!`);
      return;
    }
    b.classList.add('is-right');
    this.part = 'done';
    this.chosen = i;
    this.sound('success');
    this.sayAgain('Bravo! Panta lină, fără cornișă deasupra: pe aici e sigur. Și înainte de tură, drumeții citesc mereu buletinul de avalanșe.');
    this.finishScene({
      doneText: 'Ai ales drumul sigur!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Ai citit pantele ca un salvamontist!' : 'Acum știi pe unde nu mergem iarna!',
      delay: 2.6,
    });
  }

  /** @param {number} dt */
  step(dt) {
    for (let i = 0; i < this.measured.length; i++) if (this.measured[i] >= 0) this.measured[i] += dt;
    if (this.breakT >= 0) this.breakT += dt;
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#eef3fa';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const bottom = Math.max(box.bottom, this.H) + 10;
    const dy = this.dy;
    drawWinterLandscape(c, { L, R, top: box.top, horizon: 300 + dy, t, sun: [L + 160, box.top + 80], forest: false, bottom });
    c.save();
    c.translate(0, dy);
    // the ground in front, the snow of the plateau
    c.fillStyle = '#f2f6fb';
    c.fillRect(L, GROUND, R - L, bottom);
    SLOPES.forEach((s, i) => this.drawSlope(c, s, i, t));
    // Bubu on the plateau, looking at the slopes
    drawBubu(c, 70, GROUND + 70, 110, Math.sin(t * 1.3) * 0.04);
    c.save();
    c.translate(70, GROUND + 70);
    drawWinterHat(c, 110);
    c.restore();
    if (this.on >= 0) this.drawGauge(c, SLOPES[this.on], this.measured[this.on]);
    if (this.part === 'measure') {
      const next = this.measured.findIndex(m => m < 0);
      if (next >= 0 && (next === 0 || this.measured[next - 1] > 2)) {
        const s = SLOPES[next];
        drawHintPill(c, this.ctx.stage, s.x + s.len / 2, GROUND + 42 + Math.sin(t * 4) * 4, 'Atinge panta', { size: 1 / this.view.k });
      }
    }
    c.restore();
    drawSceneSnowfall(c, L, R, box.top, bottom, t, 16);
  }

  /** A slope at its true angle, its stake, its colour once measured, the cornice. @private */
  drawSlope(/** @type {CanvasRenderingContext2D} */ c, /** @type {typeof SLOPES[number]} */ s, /** @type {number} */ i, /** @type {number} */ t) {
    const top = this.top(s);
    // the ridge behind each slope, the cornice above the third
    if (s.cornice) {
      c.fillStyle = '#7d848e';
      c.beginPath();
      c.moveTo(top.x - 20, top.y + 4);
      c.lineTo(top.x + 10, top.y - 130);
      c.lineTo(top.x + 80, top.y - 140);
      c.lineTo(top.x + 90, GROUND);
      c.lineTo(top.x - 20, GROUND);
      c.closePath();
      c.fill();
      const drop = this.breakT >= 0 ? Math.min(1, this.breakT / 0.8) : 0;
      c.save();
      // (when it breaks, it tips over its edge and slides down onto the slope)
      c.translate(top.x + 14 - drop * 70, top.y - 128 + drop * 110);
      c.rotate(-drop * 0.35);
      c.translate(-(top.x + 14), -(top.y - 128));
      // the cornice: a lip of snow over the edge, its shaded underside
      c.fillStyle = '#ffffff';
      c.strokeStyle = '#8fa6c4';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(top.x + 84, top.y - 138);
      c.lineTo(top.x + 84, top.y - 154);
      c.quadraticCurveTo(top.x - 10, top.y - 164, top.x - 64, top.y - 120);
      c.quadraticCurveTo(top.x - 20, top.y - 122, top.x + 14, top.y - 128);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#c3d2e6';
      c.beginPath();
      c.moveTo(top.x - 60, top.y - 121);
      c.quadraticCurveTo(top.x - 20, top.y - 126, top.x + 14, top.y - 130);
      c.lineTo(top.x + 14, top.y - 124);
      c.quadraticCurveTo(top.x - 20, top.y - 116, top.x - 60, top.y - 121);
      c.fill();
      c.restore();
      if (this.measured[i] >= 0) {
        c.strokeStyle = `rgba(229,57,53,${0.6 + 0.3 * Math.sin(t * 5)})`;
        c.lineWidth = 4;
        c.beginPath();
        c.ellipse(top.x + 6, top.y - 138, 84, 30, 0, 0, Math.PI * 2);
        c.stroke();
        this.label(c, top.x + 6, top.y - 190, 'cornișă', '#c62828');
      }
    }
    c.fillStyle = '#e4ecf6';
    c.beginPath();
    c.moveTo(s.x, GROUND);
    c.lineTo(top.x, top.y);
    c.lineTo(top.x + 8, GROUND);
    c.closePath();
    c.fill();
    c.strokeStyle = '#9fb3cc';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(s.x, GROUND);
    c.lineTo(top.x, top.y);
    c.stroke();
    c.fillStyle = '#c3d2e6';
    c.beginPath();
    c.moveTo(top.x - 30, top.y + 20);
    c.lineTo(top.x, top.y);
    c.lineTo(top.x + 8, GROUND);
    c.lineTo(top.x - 20, GROUND);
    c.closePath();
    c.fill();
    const m = this.measured[i];
    if (m >= 0) {
      const a = Math.min(1, m * 2);
      const red = risky(s.deg) || s.cornice;
      c.fillStyle = red ? `rgba(229,57,53,${0.35 * a})` : `rgba(46,157,87,${0.35 * a})`;
      c.beginPath();
      c.moveTo(s.x, GROUND);
      c.lineTo(top.x, top.y);
      c.lineTo(top.x + 8, GROUND);
      c.closePath();
      c.fill();
    }
    if (this.chosen === i) {
      // Bubu's way up, dotted
      c.strokeStyle = '#2e7d32';
      c.setLineDash([10, 8]);
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(s.x + 10, GROUND - 6);
      c.lineTo(top.x - 6, top.y - 6);
      c.stroke();
      c.setLineDash([]);
    }
    // the stake with the slope's number
    const sx = s.x + 14;
    c.fillStyle = '#7a5a3c';
    c.fillRect(sx - 3, GROUND - 60, 6, 64);
    fillRoundRect(c, sx - 22, GROUND - 92, 44, 36, 8, '#fbf4e2');
    this.font(c, 20, 800);
    c.fillStyle = '#2b3a2a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(i + 1), sx, GROUND - 74);
    if (m >= 0) this.label(c, s.x + s.len / 2, GROUND + 26, `${s.deg}°`, risky(s.deg) ? '#c62828' : '#2e7d32');
  }

  /** A small label on a light pill. @private */
  label(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ text, /** @type {string} */ color) {
    this.font(c, 18, 800);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = c.measureText(text).width + this.px(14);
    fillRoundRect(c, x - w / 2, y - this.px(14), w, this.px(28), this.px(10), 'rgba(255,250,235,0.95)');
    c.fillStyle = color;
    c.fillText(text, x, y);
  }

  /**
   * The clinometer's gauge, up in the sky: the level ground, the slope's
   * line rising from it, the arc of the angle between them with its degrees
   * written big, and the scale round it with the red band from 30 to 45.
   * The slope's line swings up to its angle when it is measured.
   * @private
   */
  drawGauge(/** @type {CanvasRenderingContext2D} */ c, /** @type {typeof SLOPES[number]} */ s, /** @type {number} */ m) {
    const { x, y, r } = GAUGE;
    const deg = s.deg * Math.min(1, m * 1.6) + Math.exp(-m * 4) * Math.sin(m * 14) * 4 * Math.min(1, m * 4);
    const a = (deg * Math.PI) / 180;
    const red = risky(s.deg);
    /** @param {number} size */
    const font = size => `800 ${size}px "Baloo 2", system-ui, sans-serif`;
    c.save();
    // (bigger on a phone held upright, where the sky has room and the scene is small)
    const gk = this.tall ? 1.8 : 1;
    c.translate(this.tall ? 500 : x, y - (this.tall ? 120 : 0));
    c.scale(gk, gk);
    fillRoundRect(c, -200, -r - 62, 400, r + 110, 18, 'rgba(251,244,226,0.96)');
    c.font = font(20);
    c.fillStyle = '#4a3a2a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(`Clinometrul: panta ${SLOPES.indexOf(s) + 1}`, 0, -r - 38);
    const ox = -160;
    const oy = 30;
    // the scale, a quarter circle from level (0) to straight up (90), red from 30 to 45
    c.lineWidth = 10;
    c.strokeStyle = '#cbbd9c';
    c.beginPath();
    c.arc(ox, oy, r, -Math.PI / 2, 0);
    c.stroke();
    c.strokeStyle = 'rgba(229,57,53,0.85)';
    c.beginPath();
    c.arc(ox, oy, r, -(45 * Math.PI) / 180, -(30 * Math.PI) / 180);
    c.stroke();
    c.font = font(15);
    c.fillStyle = '#6b5a3a';
    for (const d of [30, 45, 90]) {
      const q = (d * Math.PI) / 180;
      c.fillText(`${d}°`, ox + Math.cos(q) * (r + 24), oy - Math.sin(q) * (r + 22));
    }
    // the level ground and the slope's line, the angle between them
    c.strokeStyle = '#6b6457';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(ox, oy);
    c.lineTo(ox + r + 10, oy);
    c.stroke();
    c.fillStyle = red ? 'rgba(229,57,53,0.2)' : 'rgba(46,157,87,0.2)';
    c.beginPath();
    c.moveTo(ox, oy);
    c.arc(ox, oy, r * 0.5, -a, 0);
    c.closePath();
    c.fill();
    c.strokeStyle = red ? '#c62828' : '#2e7d32';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(ox, oy);
    c.lineTo(ox + Math.cos(a) * r, oy - Math.sin(a) * r);
    c.stroke();
    // the value, big, on the right
    c.textAlign = 'center';
    c.fillStyle = red ? '#c62828' : '#2e7d32';
    c.font = font(46);
    c.fillText(`${Math.round(deg)}°`, 110, -20);
    c.font = font(20);
    c.fillText(red ? 'pericol!' : s.cornice ? 'dar cornișa…' : 'zăpada stă', 110, 26);
    c.restore();
  }
}
