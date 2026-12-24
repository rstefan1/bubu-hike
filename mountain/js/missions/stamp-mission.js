/**
 * @file Stop mission "Ștampila potrivită" (Cabana Groapa Seacă): at the end
 * of the day, the hut's counter holds six rubber stamps, one for every
 * place of the Parâng hike, each with its drawing, name, kind of place
 * (peak, lake, hut, chairlift) and altitude. The hut keeper gives three
 * clues, one after another, each saying exactly what to look at; after
 * each the child puts away (touches) the stamps that do not fit it. The
 * one left is the hut's own stamp, and a last touch presses it into
 * Bubu's hiking carnet.
 *
 *   1. "It is not a peak: put away the stamps marked Vârf."   → the three peaks go;
 *   2. "It is lower than 2000 m: put away the higher one."     → the lake goes;
 *   3. "You sleep in a house: put away the one without one."  → the chairlift goes.
 *
 * Putting away a stamp that fits the clue is a gentle mistake; it stays,
 * and after two in a row a stamp to put away is ringed in yellow.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawLandscape } from '../gfx/scenery.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 1000;
const H = 640;

/**
 * @typedef {object} Stamp
 * @property {string} name
 * @property {string} kind  what kind of place it is (written on its label)
 * @property {number} alt
 * @property {'chairlift' | 'peak' | 'chamois' | 'flag' | 'lake' | 'hut'} draw
 * @property {number} out  the clue that puts it away (index), or −1 for the right one
 */
/** @type {Stamp[]} */
const STAMPS = [
  { name: 'Telescaunul', kind: 'Telescaun', alt: 1685, draw: 'chairlift', out: 2 },
  { name: 'Parângul Mic', kind: 'Vârf', alt: 2074, draw: 'peak', out: 0 },
  { name: 'Lacul Mândra', kind: 'Lac', alt: 2148, draw: 'lake', out: 1 },
  { name: 'Groapa Seacă', kind: 'Cabană', alt: 1600, draw: 'hut', out: -1 },
  { name: 'Cârja', kind: 'Vârf', alt: 2405, draw: 'chamois', out: 0 },
  { name: 'Parângu Mare', kind: 'Vârf', alt: 2519, draw: 'flag', out: 0 },
];
const CLUES = [
  'Cabana nu e un vârf. Pune deoparte cele trei ștampile pe care scrie „Vârf”.',
  'Cabana e mai jos de 2000 m. Pune deoparte ștampila cu un număr mai mare de 2000.',
  'La cabană dormi într-o casă. Pune deoparte ștampila fără casă.',
];
/** A stamp's place on the counter. @param {number} i */
const slot = i => ({ x: 120 + (i % 3) * 175, y: i < 3 ? 210 : 440 });
/** The carnet's page, and where the stamp goes on it: beside the tray, or under it on a phone held upright. */
const BESIDE = { h: H, carnet: { x: 640, y: 150, w: 330, h: 400 }, mark: { x: 805, y: 380 } };
const UNDER = { h: 1010, carnet: { x: 110, y: 640, w: 400, h: 350 }, mark: { x: 310, y: 838 } };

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
    this.carnet = BESIDE.carnet;
    this.mark = BESIDE.mark;
    /** @type {number[]} when each stamp was put away (seconds), or −1 */
    this.away = STAMPS.map(() => -1);
    /** @type {{i: number, t: number} | null} */
    this.wrong = null;
    /** The pressing of the last stamp, 0..1, and how long since it started. */
    this.press = -1;
  }

  /** @override Chooses where the carnet lies, then fits the scene. */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    const tall = (bottom - top) / (right - left) > 1.05;
    const place = tall ? UNDER : BESIDE;
    this.W = tall ? 620 : W;
    this.H = place.h;
    this.carnet = place.carnet;
    this.mark = place.mark;
    super.layout();
  }

  begin() {
    this.say(CLUES[0]);
    this.ctx.hud.setCounter('🔖', 0, CLUES.length);
  }

  /** @override */
  guide() {
    if (this.press >= 0) return null;
    if (this.clue < CLUES.length) return { id: `clue${this.clue}`, x: 310, y: 132, text: 'Atinge ștampilele de pus deoparte' };
    const s = slot(this.slots[STAMPS.findIndex(st => st.out < 0)]);
    return { id: 'press', x: s.x, y: s.y - 74, text: 'Pune ștampila în carnet', ring: { x: s.x, y: s.y + 10, rx: 80 }, always: true };
  }

  /** @override A stamp to put away. */
  solution() {
    if (this.press >= 0 || this.clue >= CLUES.length) return this.guide();
    const s = slot(this.slots[STAMPS.findIndex((st, k) => st.out === this.clue && this.away[k] < 0)]);
    return { id: `clue${this.clue}`, ring: { x: s.x, y: s.y + 10, rx: 80 } };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.press >= 0) return;
    const r = 70 + this.px(6);
    if (this.clue >= CLUES.length) {
      // the last stamp, or the carnet: press it in
      const s = slot(this.slots[STAMPS.findIndex(st => st.out < 0)]);
      if (Math.hypot(p.x - s.x, p.y - s.y) < r || (p.x > this.carnet.x && p.x < this.carnet.x + this.carnet.w && p.y > this.carnet.y && p.y < this.carnet.y + this.carnet.h)) {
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
      this.sayAgain(`„${STAMPS[i].name}” rămâne. ${CLUES[this.clue].split('. ')[1]}`);
      return;
    }
    this.away[i] = this.time;
    this.sound('tock');
    if (STAMPS.some((st, k) => st.out === this.clue && this.away[k] < 0)) return;
    this.clue += 1;
    this.ctx.hud.setCounter('🔖', this.clue, CLUES.length);
    if (this.clue < CLUES.length) this.sayAgain(CLUES[this.clue]);
    else this.sayAgain('A rămas ștampila cabanei Groapa Seacă!');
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
    c.fillStyle = '#9a6a3c';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const box = this.visible();
    const t = this.time;
    // the hut inside: a wall of round logs, a window onto the mountains, a lantern, a shelf
    drawLogWall(c, box.left, box.right, box.top, box.bottom);
    // (only where the wall shows enough under the HUD: on a screen held upright)
    const room = 60 - this.freeTop;
    if (room >= 180) {
      drawHutWindow(c, 20, this.freeTop + (room - 170) / 2, t, box.left);
      drawLantern(c, Math.min(box.right - 60, W - 80), this.freeTop + room / 2 - 150, t);
    }
    // the counter, its wood lit from above, and a felt tray for the stamps
    const top = c.createLinearGradient(0, 60, 0, H + 200);
    top.addColorStop(0, '#b98552');
    top.addColorStop(1, '#7a4c28');
    c.fillStyle = top;
    c.fillRect(box.left - 10, 60, box.right - box.left + 20, box.bottom - 40);
    c.fillStyle = 'rgba(255,230,190,0.35)';
    c.fillRect(box.left - 10, 60, box.right - box.left + 20, 6);
    c.strokeStyle = 'rgba(70,40,15,0.2)';
    c.lineWidth = 2;
    for (let k = 1; k < 12; k++) {
      c.beginPath();
      for (let x = box.left; x <= box.right; x += 30) c.lineTo(x, 60 + k * 50 + 5 * Math.sin(x / 70 + k));
      c.stroke();
    }
    fillRoundRect(c, 18, 96, 600, 520, 22, 'rgba(30,15,5,0.35)');
    fillRoundRect(c, 10, 86, 600, 520, 22, '#6b4224');
    fillRoundRect(c, 24, 100, 572, 492, 16, '#2f5a46');
    c.fillStyle = 'rgba(255,255,255,0.04)';
    for (let k = 0; k < 220; k++) fillCircle(c, 30 + ((k * 0.618034) % 1) * 560, 106 + ((k * 0.414214) % 1) * 480, 2);
    // on the sides of the counter (seen on wide screens): a lantern burning and a pot of geraniums
    if (box.left < -120) drawLantern(c, Math.max(box.left + 90, -200), 330, t, true);
    if (box.right > W + 120) drawGeraniums(c, Math.min(box.right - 110, W + 200), 520, t);
    // the ink pad, by the carnet
    drawInkPad(c, this.carnet.x + this.carnet.w - 90, this.carnet.y + this.carnet.h + 34);
    // the carnet: a leather cover under the page
    fillRoundRect(c, this.carnet.x - 8 + 8, this.carnet.y - 8 + 12, this.carnet.w + 16, this.carnet.h + 16, 16, 'rgba(30,15,5,0.35)');
    fillRoundRect(c, this.carnet.x - 8, this.carnet.y - 8, this.carnet.w + 16, this.carnet.h + 16, 16, '#7a3b22');
    // the carnet, open on the counter
    fillRoundRect(c, this.carnet.x, this.carnet.y, this.carnet.w, this.carnet.h, 12, '#fbf6e6');
    // the stamps of the other huts, faded, in the corners of the page
    c.save();
    c.globalAlpha = 0.28;
    drawFace(c, 'peak', this.carnet.x + 62, this.carnet.y + this.carnet.h - 60, 34, '#3a7a3a', true);
    drawFace(c, 'lake', this.carnet.x + this.carnet.w - 60, this.carnet.y + this.carnet.h - 52, 30, '#8a3a7a', true);
    c.restore();
    c.strokeStyle = '#c9b98f';
    c.lineWidth = 3;
    c.strokeRect(this.carnet.x + 14, this.carnet.y + 14, this.carnet.w - 28, this.carnet.h - 28);
    c.fillStyle = '#2f5a2e';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `800 ${Math.max(26, this.px(13))}px "Baloo 2", system-ui, sans-serif`;
    c.fillText('Carnet de drumeț', this.carnet.x + this.carnet.w / 2, this.carnet.y + 50, this.carnet.w - 40);
    c.font = `600 ${Math.max(22, this.px(11))}px "Baloo 2", system-ui, sans-serif`;
    c.fillStyle = '#6a5a4a';
    c.fillText('Munții Parâng', this.carnet.x + this.carnet.w / 2, this.carnet.y + 88);
    // the empty circle where the stamp goes, then the imprint
    if (this.press >= 0.8) {
      c.save();
      c.globalAlpha = 0.85;
      drawFace(c, 'hut', this.mark.x, this.mark.y, 88, '#2b5fa8', true);
      c.restore();
      c.fillStyle = '#2b5fa8';
      c.font = `800 ${Math.max(20, this.px(10))}px "Baloo 2", system-ui, sans-serif`;
      c.fillText('Cabana Groapa Seacă · 1600 m', this.mark.x, this.mark.y + 120, this.carnet.w - 40);
    } else {
      c.strokeStyle = '#c9b98f';
      c.setLineDash([10, 8]);
      c.beginPath();
      c.arc(this.mark.x, this.mark.y, 90, 0, Math.PI * 2);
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
        x = s.x + (this.mark.x - s.x) * u;
        y = s.y + (this.mark.y - 70 - s.y) * u - Math.sin(u * Math.PI) * 80 + (this.press > 0.6 ? Math.min(30, (this.press - 0.6) * 150) : 0);
        if (this.press > 1.1) return;
      }
      const shake = this.wrong && this.wrong.i === i && this.wrong.t < 0.45 ? Math.sin(this.wrong.t * 40) * 6 : 0;
      drawStamp(c, st, x + shake, y, this);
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
  // its shadow on the felt
  c.fillStyle = 'rgba(0,0,0,0.3)';
  c.beginPath();
  c.ellipse(x + 6, y + 58, 58, 12, 0, 0, Math.PI * 2);
  c.fill();
  // the varnished wooden knob and its neck
  const wood = c.createLinearGradient(x - 20, 0, x + 20, 0);
  wood.addColorStop(0, '#8a5a32');
  wood.addColorStop(0.4, '#c48a52');
  wood.addColorStop(1, '#5e3a1e');
  c.fillStyle = wood;
  c.beginPath();
  c.moveTo(x - 12, y - 46);
  c.quadraticCurveTo(x - 8, y - 66, x - 16, y - 78);
  c.lineTo(x + 16, y - 78);
  c.quadraticCurveTo(x + 8, y - 66, x + 12, y - 46);
  c.closePath();
  c.fill();
  c.beginPath();
  c.ellipse(x, y - 86, 22, 16, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255,240,210,0.6)';
  c.beginPath();
  c.ellipse(x - 7, y - 92, 7, 4, -0.4, 0, Math.PI * 2);
  c.fill();
  // the block, and the rubber face turned up with its drawing
  const block = c.createLinearGradient(0, y - 50, 0, y - 34);
  block.addColorStop(0, '#6b4224');
  block.addColorStop(1, '#3b2414');
  fillRoundRect(c, x - 56, y - 50, 112, 16, 4, /** @type {any} */ (block));
  drawFace(c, st.draw, x, y + 6, 52, '#7a2a2a', false);
  // the name and the altitude, on a paper label
  fillRoundRect(c, x - 80 + 3, y + 64 + 4, 160, 54, 10, 'rgba(0,0,0,0.25)');
  fillRoundRect(c, x - 80, y + 64, 160, 54, 10, '#fbf4e2');
  c.fillStyle = '#1f1f1f';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `800 ${Math.max(22, m.px(11))}px "Baloo 2", system-ui, sans-serif`;
  c.fillText(st.name, x, y + 80, 150);
  c.font = `600 ${Math.max(20, m.px(10))}px "Baloo 2", system-ui, sans-serif`;
  c.fillStyle = '#4a4a4a';
  c.fillText(`${st.kind} · ${st.alt} m`, x, y + 104, 150);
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
    // the rubber: a reddish-brown disc, the drawing raised on it in ink
    c.fillStyle = '#5a2a1e';
    fillCircle(c, x, y + 3, r + 3);
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#fbf1dc');
    g.addColorStop(1, '#e6d2ae');
    c.fillStyle = g;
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

/**
 * The wall of the hut: round logs laid one on another, each lit on top and
 * shaded below, with the dark seam between them.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} T
 * @param {number} B
 */
function drawLogWall(c, L, R, T, B) {
  const log = 56;
  for (let y = Math.floor((T - 20) / log) * log, k = 0; y < 80; y += log, k++) {
    const g = c.createLinearGradient(0, y, 0, y + log);
    g.addColorStop(0, '#c8925a');
    g.addColorStop(0.35, '#ab7643');
    g.addColorStop(1, '#6f4524');
    c.fillStyle = g;
    c.fillRect(L - 10, y, R - L + 20, log);
    c.strokeStyle = 'rgba(70,40,15,0.25)';
    c.lineWidth = 2;
    c.beginPath();
    for (let x = L; x <= R; x += 40) c.lineTo(x, y + log * 0.5 + 3 * Math.sin(x / 60 + k));
    c.stroke();
    c.fillStyle = '#3a2412';
    c.fillRect(L - 10, y + log - 4, R - L + 20, 4);
  }
}

/**
 * A small window of the hut, its frame of wood with a cross, through it
 * the crest of the Parâng in the sun, and a pot of red flowers on the sill.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} t
 * @param {number} _left
 */
function drawHutWindow(c, x, y, t, _left) {
  const w = 220;
  const h = 150;
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  drawLandscape(c, { L: x - 40, R: x + w + 40, top: y, horizon: y + h * 0.72, t, alpine: true, sun: [x + 40, y + 30], clouds: 2, butterflies: false, birds: false, life: false });
  c.restore();
  c.strokeStyle = '#5a3418';
  c.lineWidth = 14;
  c.strokeRect(x, y, w, h);
  c.lineWidth = 8;
  c.beginPath();
  c.moveTo(x + w / 2, y);
  c.lineTo(x + w / 2, y + h);
  c.moveTo(x, y + h / 2);
  c.lineTo(x + w, y + h / 2);
  c.stroke();
  // light on the glass
  c.fillStyle = 'rgba(255,255,255,0.15)';
  c.beginPath();
  c.moveTo(x + 20, y + 10);
  c.lineTo(x + 60, y + 10);
  c.lineTo(x + 20, y + 60);
  c.closePath();
  c.fill();
  // the sill and a pot of geraniums
  fillRoundRect(c, x - 16, y + h + 2, w + 32, 14, 4, '#7a4c28');
  fillRoundRect(c, x + w - 70, y + h - 30, 40, 32, 6, '#c0603a');
  c.fillStyle = '#3f8a30';
  fillCircle(c, x + w - 58, y + h - 38, 12);
  fillCircle(c, x + w - 40, y + h - 40, 12);
  c.fillStyle = '#e53935';
  for (const [dx, dy] of [[-64, -46], [-50, -54], [-36, -48], [-44, -40]]) fillCircle(c, x + w + dx, y + h + dy + Math.sin(t * 2 + dx) * 0.8, 6);
}

/**
 * A storm lantern hanging from a hook, its flame flickering and a warm
 * glow round it.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  the hook
 * @param {number} t
 * @param {boolean} [standing]  on the counter rather than hanging
 */
function drawLantern(c, x, y, t, standing = false) {
  const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
  const g = c.createRadialGradient(x, y + 90, 10, x, y + 90, 220 * fl);
  g.addColorStop(0, 'rgba(255,214,120,0.45)');
  g.addColorStop(1, 'rgba(255,214,120,0)');
  c.fillStyle = g;
  c.fillRect(x - 230, y - 140, 460, 460);
  c.strokeStyle = '#2b2b2b';
  c.lineWidth = 3;
  if (standing) {
    c.fillStyle = 'rgba(30,15,5,0.35)';
    c.beginPath();
    c.ellipse(x + 6, y + 136, 40, 8, 0, 0, Math.PI * 2);
    c.fill();
  } else {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y + 40);
    c.stroke();
  }
  c.beginPath();
  c.arc(x, y + 50, 12, Math.PI, 0);
  c.stroke();
  fillRoundRect(c, x - 26, y + 52, 52, 12, 4, '#3a3a3a');
  c.fillStyle = 'rgba(255,240,200,0.55)';
  c.beginPath();
  c.ellipse(x, y + 92, 22, 30, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#ffb020';
  c.beginPath();
  c.ellipse(x, y + 96, 6 * fl, 13 * fl, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#fff3c0';
  c.beginPath();
  c.ellipse(x, y + 99, 3, 6, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#3a3a3a';
  c.lineWidth = 4;
  for (const dx of [-22, 22]) {
    c.beginPath();
    c.moveTo(x + dx, y + 64);
    c.lineTo(x + dx, y + 122);
    c.stroke();
  }
  fillRoundRect(c, x - 28, y + 120, 56, 14, 4, '#3a3a3a');
}

/**
 * The ink pad: a tin box, its lid open, the blue felt soaked in ink.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 */
function drawInkPad(c, x, y) {
  fillRoundRect(c, x - 56, y - 22, 120, 52, 8, 'rgba(0,0,0,0.3)');
  fillRoundRect(c, x - 60, y - 28, 120, 52, 8, '#8a949c');
  fillRoundRect(c, x - 52, y - 21, 104, 38, 6, '#24467a');
  c.fillStyle = 'rgba(255,255,255,0.2)';
  c.fillRect(x - 46, y - 17, 50, 4);
}

/**
 * A clay pot of red geraniums standing on the counter.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its foot
 * @param {number} t
 */
function drawGeraniums(c, x, y, t) {
  c.fillStyle = 'rgba(30,15,5,0.35)';
  c.beginPath();
  c.ellipse(x + 8, y + 4, 70, 14, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#3f8a30';
  for (const [dx, dy, r] of [[-40, -130, 30], [0, -150, 34], [40, -128, 30], [-20, -110, 28], [24, -108, 28]]) fillCircle(c, x + dx, y + dy, r);
  c.fillStyle = '#5aa83f';
  for (const [dx, dy, r] of [[-30, -140, 14], [10, -162, 14], [44, -138, 12]]) fillCircle(c, x + dx, y + dy, r);
  for (const [dx, dy] of [[-44, -150], [-6, -178], [36, -156], [12, -128], [-28, -118], [50, -118]]) {
    const sw = Math.sin(t * 1.6 + dx) * 1.5;
    c.fillStyle = '#d32f2f';
    fillCircle(c, x + dx + sw, y + dy, 13);
    c.fillStyle = '#f05545';
    for (let k = 0; k < 5; k++) fillCircle(c, x + dx + sw + Math.cos(k * 1.256) * 8, y + dy + Math.sin(k * 1.256) * 8, 6);
  }
  const pot = c.createLinearGradient(x - 50, 0, x + 50, 0);
  pot.addColorStop(0, '#a5502e');
  pot.addColorStop(0.4, '#d77a4a');
  pot.addColorStop(1, '#8a3f22');
  c.fillStyle = pot;
  c.beginPath();
  c.moveTo(x - 52, y - 96);
  c.lineTo(x + 52, y - 96);
  c.lineTo(x + 40, y);
  c.lineTo(x - 40, y);
  c.closePath();
  c.fill();
  fillRoundRect(c, x - 58, y - 104, 116, 18, 6, '#b8603a');
}
