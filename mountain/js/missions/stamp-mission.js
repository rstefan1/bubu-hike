/**
 * @file Stop mission "Ștampila potrivită" (Cabana Groapa Seacă): at the end
 * of the day, the hut's counter holds six rubber stamps, one for every
 * place of the Parâng hike, each with its drawing, name and altitude. The
 * hut keeper gives three clues, one after another; after each the child
 * puts away (touches) the stamps that do not fit it. The one left is the
 * hut's own stamp, and a last touch presses it into Bubu's hiking carnet.
 *
 *   1. "It is not a summit."                      → the three peaks go;
 *   2. "It is lower than 2000 m."                 → the lake goes;
 *   3. "A road climbing to 2145 m passes by it."  → the chairlift goes.
 *
 * Putting away a stamp that fits the clue is a gentle mistake; it stays.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 1000;
const H = 640;

/**
 * @typedef {object} Stamp
 * @property {string} name
 * @property {number} alt
 * @property {'chairlift' | 'peak' | 'chamois' | 'flag' | 'lake' | 'hut'} draw
 * @property {number} out  the clue that puts it away (index), or −1 for the right one
 */
/** @type {Stamp[]} */
const STAMPS = [
  { name: 'Telescaun', alt: 1685, draw: 'chairlift', out: 2 },
  { name: 'Parângul Mic', alt: 2074, draw: 'peak', out: 0 },
  { name: 'Lacul Mândra', alt: 2148, draw: 'lake', out: 1 },
  { name: 'Groapa Seacă', alt: 1600, draw: 'hut', out: -1 },
  { name: 'Cârja', alt: 2405, draw: 'chamois', out: 0 },
  { name: 'Parângu Mare', alt: 2519, draw: 'flag', out: 0 },
];
const CLUES = [
  'Ștampila cabanei nu e a unui vârf de munte. Pune deoparte vârfurile!',
  'Cabana e mai jos de 2000 de metri. Ce ștampilă nu se potrivește?',
  'Pe lângă cabană trece un drum care urcă până la 2145 m. Care ștampilă pleacă acum?',
];
/** A stamp's place on the counter. @param {number} i */
const slot = i => ({ x: 120 + (i % 3) * 175, y: i < 3 ? 210 : 440 });
/** The carnet's page, and where the stamp goes on it. */
const CARNET = { x: 640, y: 150, w: 330, h: 400 };
const MARK = { x: 805, y: 380 };

export class StampMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** Where each stamp lies on the counter: a new place every time. */
    this.slots = shuffled(STAMPS.map((_, i) => i));
    this.clue = 0;
    /** @type {number[]} when each stamp was put away (seconds), or −1 */
    this.away = STAMPS.map(() => -1);
    /** @type {{i: number, t: number} | null} */
    this.wrong = null;
    /** The pressing of the last stamp, 0..1, and how long since it started. */
    this.press = -1;
  }

  begin() {
    this.say(CLUES[0]);
    this.ctx.hud.setCounter('🔖', 0, CLUES.length);
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.press >= 0) return;
    const r = 70 + this.px(6);
    if (this.clue >= CLUES.length) {
      // the last stamp, or the carnet: press it in
      const s = slot(this.slots[STAMPS.findIndex(st => st.out < 0)]);
      if (Math.hypot(p.x - s.x, p.y - s.y) < r || (p.x > CARNET.x && p.x < CARNET.x + CARNET.w && p.y > CARNET.y && p.y < CARNET.y + CARNET.h)) {
        this.press = 0;
        this.sound('whoosh');
      }
      return;
    }
    const i = STAMPS.findIndex((st, k) => this.away[k] < 0 && Math.hypot(p.x - slot(this.slots[k]).x, p.y - slot(this.slots[k]).y) < r);
    if (i < 0) return;
    if (STAMPS[i].out !== this.clue) {
      this.mistakes += 1;
      this.wrong = { i, t: 0 };
      this.oops();
      this.sayAgain(`Ștampila „${STAMPS[i].name}” se potrivește cu indiciul: las-o pe tejghea.`);
      return;
    }
    this.away[i] = this.time;
    this.sound('tock');
    if (STAMPS.some((st, k) => st.out === this.clue && this.away[k] < 0)) return;
    this.clue += 1;
    this.ctx.hud.setCounter('🔖', this.clue, CLUES.length);
    if (this.clue < CLUES.length) this.sayAgain(CLUES[this.clue]);
    else this.sayAgain('A rămas ștampila cabanei Groapa Seacă! Atinge-o ca s-o apeși în carnet.');
  }

  /** @param {number} dt */
  step(dt) {
    if (this.wrong) this.wrong.t += dt;
    if (this.press >= 0) {
      const before = this.press;
      this.press += dt;
      if (before < 0.8 && this.press >= 0.8) {
        this.sound('thud');
        this.finishScene({
          doneText: 'Prima ștampilă din Parâng e în carnet!',
          stars: starsForMistakes(this.mistakes, 2, 0),
          result: this.mistakes === 0 ? 'Ai urmat indiciile fără greș!' : 'Ai găsit ștampila cabanei!',
          delay: 1.6,
        });
      }
    }
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    // the hut's wooden wall and counter
    c.fillStyle = '#b07a48';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
    c.strokeStyle = 'rgba(80,50,25,0.35)';
    c.lineWidth = 3;
    const v = this.view;
    for (let y = r.top + ((v.y - r.top) % (60 * v.k)); y < r.bottom; y += 60 * v.k) {
      c.beginPath();
      c.moveTo(r.left, y);
      c.lineTo(r.right, y);
      c.stroke();
    }
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    fillRoundRect(c, 10, 80, 600, 520, 20, '#8a5a32');
    // the carnet, open on the counter
    fillRoundRect(c, CARNET.x, CARNET.y, CARNET.w, CARNET.h, 12, '#fbf6e6');
    c.strokeStyle = '#c9b98f';
    c.lineWidth = 3;
    c.strokeRect(CARNET.x + 14, CARNET.y + 14, CARNET.w - 28, CARNET.h - 28);
    c.fillStyle = '#2f5a2e';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `800 ${Math.max(26, this.px(13))}px "Baloo 2", system-ui, sans-serif`;
    c.fillText('Carnet de drumeț', CARNET.x + CARNET.w / 2, CARNET.y + 50);
    c.font = `600 ${Math.max(22, this.px(11))}px "Baloo 2", system-ui, sans-serif`;
    c.fillStyle = '#6a5a4a';
    c.fillText('Munții Parâng', CARNET.x + CARNET.w / 2, CARNET.y + 88);
    // the empty circle where the stamp goes, then the imprint
    if (this.press >= 0.8) {
      c.save();
      c.globalAlpha = 0.85;
      drawFace(c, 'hut', MARK.x, MARK.y, 88, '#2b5fa8', true);
      c.restore();
      c.fillStyle = '#2b5fa8';
      c.font = `800 ${Math.max(20, this.px(10))}px "Baloo 2", system-ui, sans-serif`;
      c.fillText('Cabana Groapa Seacă · 1600 m', MARK.x, MARK.y + 120, CARNET.w - 40);
    } else {
      c.strokeStyle = '#c9b98f';
      c.setLineDash([10, 8]);
      c.beginPath();
      c.arc(MARK.x, MARK.y, 90, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }
    // the stamps
    STAMPS.forEach((st, i) => {
      const s = slot(this.slots[i]);
      if (this.away[i] >= 0) {
        const u = Math.min(1, (this.time - this.away[i]) * 3);
        if (u >= 1) {
          c.globalAlpha = 0.22;
          drawStamp(c, st, s.x, s.y, this);
          c.globalAlpha = 1;
          return;
        }
        c.globalAlpha = 1 - u * 0.78;
        drawStamp(c, st, s.x, s.y + u * 20, this);
        c.globalAlpha = 1;
        return;
      }
      let x = s.x;
      let y = s.y;
      if (st.out === -1 && this.press >= 0) {
        // the last stamp travels to the carnet and presses down
        const u = Math.min(1, this.press / 0.6);
        x = s.x + (MARK.x - s.x) * u;
        y = s.y + (MARK.y - 70 - s.y) * u - Math.sin(u * Math.PI) * 80 + (this.press > 0.6 ? Math.min(30, (this.press - 0.6) * 150) : 0);
        if (this.press > 1.1) return;
      }
      const shake = this.wrong && this.wrong.i === i && this.wrong.t < 0.45 ? Math.sin(this.wrong.t * 40) * 6 : 0;
      drawStamp(c, st, x + shake, y, this);
      if (this.clue >= CLUES.length && st.out === -1 && this.press < 0) {
        c.strokeStyle = `rgba(255,207,63,${0.55 + 0.45 * Math.sin(this.time * 6)})`;
        c.lineWidth = 6;
        c.beginPath();
        c.arc(x, y + 10, 80, 0, Math.PI * 2);
        c.stroke();
      }
    });
  }
}

/**
 * A rubber stamp on the counter: a wooden handle, the face turned up with
 * its drawing, and its name and altitude on a label below.
 * @param {CanvasRenderingContext2D} c
 * @param {Stamp} st
 * @param {number} x
 * @param {number} y
 * @param {StampMission} m
 */
function drawStamp(c, st, x, y, m) {
  fillRoundRect(c, x - 18, y - 76, 36, 30, 10, '#6b4a2e');
  fillCircle(c, x, y - 82, 18);
  c.fillStyle = '#3b2b20';
  c.fillRect(x - 54, y - 48, 108, 12);
  drawFace(c, st.draw, x, y + 6, 52, '#7a2a2a', false);
  fillRoundRect(c, x - 80, y + 64, 160, 54, 10, 'rgba(255,255,255,0.92)');
  c.fillStyle = '#1f1f1f';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `800 ${Math.max(22, m.px(11))}px "Baloo 2", system-ui, sans-serif`;
  c.fillText(st.name, x, y + 80, 150);
  c.font = `600 ${Math.max(20, m.px(10))}px "Baloo 2", system-ui, sans-serif`;
  c.fillStyle = '#4a4a4a';
  c.fillText(`${st.alt} m`, x, y + 104);
}

/**
 * The face of a stamp: a ring and its drawing, in ink.
 * @param {CanvasRenderingContext2D} c
 * @param {Stamp['draw']} draw
 * @param {number} x
 * @param {number} y
 * @param {number} r
 * @param {string} ink
 * @param {boolean} printed  an imprint (on paper) rather than the rubber face
 */
function drawFace(c, draw, x, y, r, ink, printed) {
  if (!printed) {
    c.fillStyle = '#f2e6d0';
    fillCircle(c, x, y, r);
  }
  c.strokeStyle = ink;
  c.fillStyle = ink;
  c.lineWidth = r * 0.07;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.arc(x, y, r * 0.92, 0, Math.PI * 2);
  c.stroke();
  const u = r / 50;
  c.save();
  c.translate(x, y);
  c.scale(u, u);
  c.lineWidth = 4;
  if (draw === 'chairlift') {
    c.beginPath();
    c.moveTo(-34, -20);
    c.lineTo(34, -34);
    c.moveTo(0, -27);
    c.lineTo(0, 0);
    c.lineTo(-14, 0);
    c.lineTo(-14, 16);
    c.lineTo(12, 16);
    c.stroke();
  } else if (draw === 'peak' || draw === 'flag' || draw === 'chamois') {
    c.beginPath();
    c.moveTo(-34, 24);
    c.lineTo(-6, -24);
    c.lineTo(8, -4);
    c.lineTo(16, -14);
    c.lineTo(34, 24);
    c.closePath();
    c.stroke();
    if (draw === 'flag') {
      c.beginPath();
      c.moveTo(-6, -24);
      c.lineTo(-6, -40);
      c.lineTo(8, -35);
      c.lineTo(-6, -30);
      c.stroke();
    }
    if (draw === 'chamois') {
      c.beginPath();
      c.moveTo(18, 0);
      c.lineTo(20, -8);
      c.moveTo(22, 0);
      c.lineTo(24, -8);
      c.stroke();
      fillCircle(c, 21, 4, 5);
    }
  } else if (draw === 'lake') {
    c.beginPath();
    c.moveTo(-34, 0);
    c.lineTo(-14, -26);
    c.lineTo(4, -8);
    c.lineTo(16, -20);
    c.lineTo(34, 0);
    c.stroke();
    c.beginPath();
    c.ellipse(0, 14, 28, 9, 0, 0, Math.PI * 2);
    c.stroke();
  } else {
    // the hut, with the winding road beside it
    c.beginPath();
    c.moveTo(-30, 4);
    c.lineTo(-12, -16);
    c.lineTo(6, 4);
    c.moveTo(-26, 4);
    c.lineTo(-26, 24);
    c.lineTo(2, 24);
    c.lineTo(2, 4);
    c.stroke();
    c.beginPath();
    c.moveTo(14, 30);
    c.quadraticCurveTo(34, 18, 16, 6);
    c.quadraticCurveTo(0, -6, 22, -18);
    c.quadraticCurveTo(34, -26, 26, -36);
    c.stroke();
  }
  c.restore();
}
