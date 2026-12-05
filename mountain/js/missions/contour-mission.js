/**
 * @file Stop mission "Macheta muntelui" (Durău, at the start of the spring
 * hike): in the park's visitor centre a model of the mountain lies on a
 * table, painted with contour lines (curbe de nivel): every line joins the
 * places of one altitude, a step of 150 m from the one below. Where the
 * lines are close together, the slope is steep (much height in a short
 * walk); where they are far apart, it is gentle. Bubu's route is drawn on
 * the model, from Durău up to the top.
 *
 *   1. Two marked places, one on each side: where is it steeper? (where
 *      the lines crowd together);
 *   2. Two more: where can Bubu rest on almost flat ground? (where the
 *      lines are far apart);
 *   3. Three drawings of how the route climbs, seen from the side: which
 *      one is Bubu's? (gentle at first, steep at the end, as the lines
 *      along the route say).
 *
 * The mountain of the model is a simple one (its lines are drawn round a
 * single top), so the answer can be read from the picture. A wrong choice
 * is a gentle mistake with a hint that points to the answer.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { choiceButton, choiceCanvas, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 640;
/** The model on the table: its box. */
const MAP = { x: 150, y: 70, w: 700, h: 470 };
/** How many contour lines, the altitude of the first and the step between them. */
const LINES = 8;
const FIRST = 900;
const STEP = 150;
/** The top of the mountain. */
const TOP = { x: 650, y: 190 };
/**
 * The lowest line's edges (left, right, top, bottom). The lines close in
 * from there towards the top: evenly and tightly on the right and at the
 * back (a steep wall), slowly at first and then faster on the left and at
 * the front, where the route climbs (gentle low down, steep near the top).
 */
const EDGES = { left: 170, right: 790, top: 110, bottom: 525 };
/** How the lines close in on the route's side (below 1: far apart low down, crowded near the top). */
const CROWD = 0.55;
/** The tall layout: the model alone, as wide as the screen (moved left by `dx`). */
const TALL = { w: 740, dx: -130 };
/** Bubu's route: from Durău, at the bottom left, up to the top. */
const ROUTE = [[190, 520], [260, 480], [330, 430], [410, 370], [490, 310], [560, 250], [650, 190]];

/**
 * The questions: which places are marked (as [line between, angle round
 * the mountain]), which one is right, the question, the hint, the praise.
 */
const QUESTIONS = [
  {
    places: [{ name: 'A', ring: 2.5, angle: Math.PI }, { name: 'B', ring: 2.5, angle: 0 }],
    right: 1,
    ask: 'Unde e panta mai abruptă: la A sau la B?',
    hint: 'Uită-te cât de apropiate sunt liniile. Unde sunt înghesuite, urci mult pe un drum scurt: acolo e abrupt.',
    yes: 'Da! La B liniile sunt înghesuite: panta e abruptă, aproape ca un perete.',
  },
  {
    places: [{ name: 'C', ring: 0.5, angle: 2.0 }, { name: 'D', ring: 6.5, angle: 2.6 }],
    right: 0,
    ask: 'Unde poate face Bubu un popas pe loc aproape drept: la C sau la D?',
    hint: 'Pe loc drept urci foarte puțin, deci liniile sunt departe una de alta.',
    yes: 'Exact! La C liniile sunt departe: e aproape drept, bun de popas.',
  },
];

/** A contour line: its middle and half widths. @param {number} k  0 .. LINES-1 (fractions allowed) */
function ring(k) {
  const u = k / LINES;
  const slow = Math.pow(u, CROWD);
  const left = EDGES.left + (TOP.x - 22 - EDGES.left) * slow;
  const right = EDGES.right - (EDGES.right - TOP.x - 22) * u;
  const top = EDGES.top + (TOP.y - 14 - EDGES.top) * u;
  const bottom = EDGES.bottom - (EDGES.bottom - TOP.y - 14) * slow;
  return { x: (left + right) / 2, y: (top + bottom) / 2, rx: (right - left) / 2, ry: (bottom - top) / 2 };
}

/** A point on a contour line (fractions of lines too) at an angle. @param {number} k @param {number} a */
function onRing(k, a) {
  const e = ring(k);
  return { x: e.x + Math.cos(a) * e.rx, y: e.y + Math.sin(a) * e.ry };
}

/** The colours of the bands between the lines, from the valley up: greens, then browns, then the rock. */
const BANDS = ['#a9d38a', '#9ccb7c', '#b9d47d', '#d3d48a', '#dcc68a', '#d4b17a', '#c69c6c', '#b78b62', '#d9d2c4'];

export class ContourMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** Which question (0, 1), then 2: the profiles, 3: done. */
    this.q = 0;
    /** Seconds since the last right answer (the mark glows). */
    this.rightT = -1;
    /** @type {{x: number, y: number} | null} the place answered right, glowing */
    this.rightAt = null;
    /** How far the side view of the route has grown, once found (0..1). */
    this.profile = 0;
  }

  /** @override */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    // (a phone held upright: only the model, as wide as the screen)
    this.tall = (bottom - top) / (right - left) > 1.05;
    this.W = this.tall ? TALL.w : W;
    super.layout();
  }

  begin() {
    this.ctx.hud.setCounter('⛰', 0, 3);
    this.say(`Pe machetă, fiecare linie unește locurile de aceeași înălțime. ${QUESTIONS[0].ask}`);
  }

  /** The places of the current question, with where they are drawn. */
  get places() {
    const q = QUESTIONS[this.q];
    return q ? q.places.map(p => ({ ...p, ...onRing(p.ring, p.angle) })) : [];
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.tall) p = { x: p.x - TALL.dx, y: p.y };
    if (this.q >= QUESTIONS.length) return;
    const q = QUESTIONS[this.q];
    const hit = this.places.findIndex(pl => Math.hypot(p.x - pl.x, p.y - pl.y) < 42 + this.px(10));
    if (hit < 0) return;
    if (hit !== q.right) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain(q.hint);
      return;
    }
    this.sound('success');
    this.rightAt = this.places[hit];
    this.rightT = 0;
    this.q += 1;
    this.ctx.hud.setCounter('⛰', this.q, 3);
    this.locked = true;
    this.sayAgain(q.yes);
    this.later(() => {
      this.locked = false;
      if (this.q < QUESTIONS.length) this.sayAgain(QUESTIONS[this.q].ask);
      else this.askProfile();
    }, 2200);
  }

  /** @private The last question: which drawing is the route seen from the side. */
  askProfile() {
    /** @type {Array<[string, (u: number) => number]>} */
    const shapes = [
      ['La început greu, apoi ușor', u => Math.pow(u, 0.45)],
      ['La fel de greu tot drumul', u => u],
      ['La început ușor, apoi greu', u => Math.pow(u, 2.2)],
    ];
    const right = 2;
    const buttons = shapes.map(([label, f], i) => choiceButton(label, {
      canvas: choiceCanvas(c => drawProfileIcon(c, f)),
      onPick: b => {
        if (this.q !== QUESTIONS.length || this.locked) return;
        if (i !== right) {
          this.mistakes += 1;
          this.oops();
          shakeWrong(b);
          this.sayAgain('Urmărește linia roșie de jos în sus: la început trece printre linii depărtate, apoi printre linii tot mai înghesuite.');
          return;
        }
        b.classList.add('is-picked');
        this.q += 1;
        this.ctx.hud.setCounter('⛰', 3, 3);
        this.sound('success');
        this.finishScene({
          doneText: 'Ai citit macheta muntelui!',
          stars: starsForMistakes(this.mistakes, 2, 0),
          result: this.mistakes === 0 ? 'Citești curbele de nivel ca un drumeț adevărat!' : 'Acum știi să citești curbele de nivel!',
          delay: 3.2,
        });
        this.sayAgain('Da! La început urcăm ușor, prin pădure, iar spre vârf poteca se face tot mai abruptă.');
      },
    }));
    this.say('Ultima întrebare: cum urcă poteca lui Bubu, văzută din lateral?', [choiceRow(buttons, 3)]);
  }

  /** @param {number} dt */
  step(dt) {
    if (this.rightT >= 0) this.rightT += dt;
    if (this.q > QUESTIONS.length) this.profile = Math.min(1, this.profile + dt * 0.8);
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    // the wall of the visitor centre: light wood
    const g = c.createLinearGradient(0, r.top, 0, r.bottom);
    g.addColorStop(0, '#e8d6b4');
    g.addColorStop(1, '#d7c09a');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const dx = this.tall ? TALL.dx : 0;
    const v = this.visible();
    const box = { ...v, left: v.left - dx, right: v.right - dx };
    c.save();
    c.translate(dx, 0);
    // the planks of the wall, and the table
    c.strokeStyle = 'rgba(140,105,60,0.25)';
    c.lineWidth = 3;
    c.beginPath();
    for (let x = Math.floor(box.left / 90) * 90; x < box.right; x += 90) {
      c.moveTo(x, box.top);
      c.lineTo(x, MAP.y + MAP.h + 40);
    }
    c.stroke();
    c.fillStyle = '#8a5a32';
    c.fillRect(box.left, MAP.y + MAP.h + 30, box.right - box.left, Math.max(box.bottom, H) - MAP.y - MAP.h);
    c.fillStyle = '#6f4524';
    c.fillRect(box.left, MAP.y + MAP.h + 30, box.right - box.left, 10);
    this.drawModel(c, t);
    // Bubu on the edge of the table, looking at the model
    if (this.tall) drawBubu(c, MAP.x + MAP.w - 80, MAP.y + MAP.h + 130, 110, Math.sin(t * 1.4) * 0.04);
    else drawBubu(c, 90, MAP.y + MAP.h + 10, 110, Math.sin(t * 1.4) * 0.04);
    if (this.profile > 0) this.drawSideView(c);
    c.restore();
  }

  /** The model: the frame, the bands and lines, the route, the marked places. @private */
  drawModel(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    fillRoundRect(c, MAP.x - 18, MAP.y - 18, MAP.w + 36, MAP.h + 36, 16, '#5d3a1e');
    fillRoundRect(c, MAP.x, MAP.y, MAP.w, MAP.h, 8, '#c2dfa8');
    c.save();
    c.beginPath();
    c.rect(MAP.x, MAP.y, MAP.w, MAP.h);
    c.clip();
    // the bands between the lines, then the lines, the thicker every second one
    for (let k = 0; k < LINES; k++) {
      const e = ring(k);
      c.fillStyle = BANDS[k + 1];
      c.beginPath();
      c.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = '#7a5530';
    for (let k = 0; k < LINES; k++) {
      const e = ring(k);
      c.lineWidth = k % 2 ? 2 : 3.5;
      c.beginPath();
      c.ellipse(e.x, e.y, e.rx, e.ry, 0, 0, Math.PI * 2);
      c.stroke();
    }
    // the altitudes, written on the lines at the bottom
    c.fillStyle = '#5a3c1e';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    this.font(c, 13, 700);
    for (let k = 0; k < LINES; k += 2) {
      const pt = onRing(k, Math.PI / 2 + 0.25);
      fillRoundRect(c, pt.x - this.px(22), pt.y - this.px(9), this.px(44), this.px(18), this.px(6), 'rgba(255,250,235,0.9)');
      c.fillStyle = '#5a3c1e';
      c.fillText(`${FIRST + k * STEP}`, pt.x, pt.y);
    }
    // the top, and Bubu's route up to it (red, dashed like a marked trail)
    c.fillStyle = '#6b4a2a';
    c.beginPath();
    c.moveTo(TOP.x, TOP.y - 16);
    c.lineTo(TOP.x + 13, TOP.y + 7);
    c.lineTo(TOP.x - 13, TOP.y + 7);
    c.closePath();
    c.fill();
    c.strokeStyle = '#d32f2f';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.setLineDash([14, 10]);
    c.beginPath();
    ROUTE.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
    c.setLineDash([]);
    c.restore();
    // the names at both ends of the route
    this.label(c, ROUTE[0][0], ROUTE[0][1] + 26, 'Durău');
    this.label(c, TOP.x + 74, TOP.y + 4, 'Vârf');
    // the marked places of the question, the right answer glowing
    if (this.rightAt && this.rightT < 2.2) {
      c.strokeStyle = `rgba(255,207,63,${1 - this.rightT / 2.2})`;
      c.lineWidth = 8;
      c.beginPath();
      c.arc(this.rightAt.x, this.rightAt.y, 36 + this.rightT * 14, 0, Math.PI * 2);
      c.stroke();
    }
    if (this.locked) return;
    for (const pl of this.places) {
      c.fillStyle = 'rgba(255,255,255,0.92)';
      fillCircle(c, pl.x, pl.y, 26);
      c.strokeStyle = '#1f5fbf';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(pl.x, pl.y, 26, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = '#1f5fbf';
      this.font(c, 22);
      c.fillText(pl.name, pl.x, pl.y + 1);
    }
    if (this.q < QUESTIONS.length && this.mistakes === 0 && this.q === 0) {
      const pl = this.places[0];
      drawHintPill(c, this.ctx.stage, (pl.x + this.places[1].x) / 2, Math.min(pl.y, this.places[1].y) - 50 + Math.sin(t * 4) * 4, 'Atinge A sau B', { size: 1 / this.view.k });
    }
  }

  /** A name on a light label. @private */
  label(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ text) {
    this.font(c, 15);
    const w = c.measureText(text).width + this.px(16);
    fillRoundRect(c, x - w / 2, y - this.px(12), w, this.px(24), this.px(8), 'rgba(255,250,235,0.95)');
    c.fillStyle = '#7a1f1f';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, x, y);
  }

  /** The route seen from the side, growing out once the right drawing is found. @private */
  drawSideView(/** @type {CanvasRenderingContext2D} */ c) {
    const x0 = MAP.x + 30;
    const y0 = MAP.y + MAP.h - 20;
    const w = 300;
    const h = 170;
    fillRoundRect(c, x0 - 14, y0 - h - 30, w + 28, h + 48, 12, 'rgba(255,250,235,0.95)');
    c.strokeStyle = '#d32f2f';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    const n = Math.max(2, Math.floor(40 * this.profile));
    for (let i = 0; i <= n; i++) {
      const u = (i / 40);
      const x = x0 + u * w;
      const y = y0 - Math.pow(u, 2.2) * h;
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.stroke();
  }
}

/**
 * A small drawing of a climb seen from the side, for a choice button.
 * @param {CanvasRenderingContext2D} c   a 100 × 100 box
 * @param {(u: number) => number} f      height (0..1) at a share of the way
 */
function drawProfileIcon(c, f) {
  c.fillStyle = '#eaf4dc';
  c.fillRect(0, 0, 100, 100);
  c.fillStyle = '#9ccb7c';
  c.beginPath();
  c.moveTo(10, 88);
  for (let i = 0; i <= 20; i++) c.lineTo(10 + i * 4, 88 - f(i / 20) * 72);
  c.lineTo(90, 88);
  c.closePath();
  c.fill();
  c.strokeStyle = '#d32f2f';
  c.lineWidth = 5;
  c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i <= 20; i++) {
    const x = 10 + i * 4;
    const y = 88 - f(i / 20) * 72;
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.stroke();
}
