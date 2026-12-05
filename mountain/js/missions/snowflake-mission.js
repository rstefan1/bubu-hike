/**
 * @file Stop mission "Fulgul de nea" (Cabana Piatra Arsă, the end of the
 * winter hike): in front of the hut, the evening of a long white day.
 *
 *   1. The snowflake: every snowflake has six arms, all alike, because the
 *      ice it is made of grows in a six-sided pattern. A big six-armed frame
 *      floats in the air; the child draws with a finger, anywhere on it, and
 *      every stroke is copied on all six arms and mirrored on both sides of
 *      each (as a real flake grows), so any drawing becomes a snowflake. A
 *      button says when it is done (once there is enough of it).
 *   2. The snowman: Bubu builds it from the parts gathered along the trail
 *      (see snowman-friend.js): the child touches the snowman's place, and
 *      each touch sets one more part, the snowballs first. With nothing
 *      gathered, two snowballs still make a small one.
 *   3. Then a hot tea at the hut, and the end of the hike.
 *
 * Nothing here can be wrong: the stars come from the snowflake (always
 * three: every drawing makes a snowflake).
 *
 * Configuration (besides id/title/text): fact, storeKey (of the snowman's parts).
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { el } from '../../../shared/js/ui/dom.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { drawBreath, drawSceneSnowfall, drawWinterLandscape } from '../gfx/winter-scenery.js';
import { drawWinterHat } from '../hiker/bubu-hiker.js';
import { drawSnowyHutAt } from '../world/trail-features.js';
import { choiceButton } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';
import { drawSnowman } from './snowman-friend.js';

const W = 1000;
const H = 620;
/** The snowflake's frame: its middle and radius. */
const FLAKE = { x: 330, y: 300, r: 210 };
/** Where the snowman is built, its height. */
const SNOWMAN = { x: 905, y: 570, h: 300 };
/** How much must be drawn (in the arm's units) before the flake can be done. */
const ENOUGH = 260;
/** The tall layout: the scene lower under a taller sky. */
const TALL = { h: 1040, dy: 300 };

export class SnowflakeMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {storeKey?: string}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** The strokes, in the first arm's frame (x across it, y along it, outwards). @type {Array<Array<{x: number, y: number}>>} */
    this.strokes = [];
    /** How much has been drawn. */
    this.drawn = 0;
    /** @type {'flake' | 'snowman' | 'tea'} */
    this.part = 'flake';
    /** Is a stroke being drawn? */
    this.drawing = false;
    /** @type {string[]} the snowman's parts gathered on the way */
    this.parts = this.loadParts();
    /** How many of the snowman's parts are set. */
    this.built = 0;
    /** Seconds since the tea came (or -1). */
    this.teaT = -1;
  }

  /** @private */
  loadParts() {
    try {
      const key = /** @type {any} */ (this.config).storeKey ?? 'hike/trail-05/snowman';
      const v = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  }

  /** How many parts the snowman has in all (two snowballs at least). @private */
  get total() {
    const have = (/** @type {string} */ id) => this.parts.filter(p => p === id).length;
    return Math.max(2, Math.min(3, have('ball'))) + Math.min(2, have('pebble')) + Math.min(1, have('cone')) + Math.min(2, have('twig')) + Math.min(1, have('buttons'));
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

  /** The middle of the snowflake (in the scene, before it is moved down): up in the sky on a tall screen. */
  get flake() {
    return this.tall ? { x: 500, y: -50 } : FLAKE;
  }

  begin() {
    this.say('Am ajuns la cabană! Fiecare fulg de nea are șase brațe la fel. Desenează cu degetul pe fulg: ce desenezi pe un braț apare pe toate șase.');
    this.ctx.hud.setCounter('❄', 0, 1);
  }

  /** A point in the first arm's frame (the arm pointing up), folded into one half of it. @private @param {{x: number, y: number}} p */
  toArm(p) {
    const dx = p.x - this.flake.x;
    const dy = p.y - this.dy - this.flake.y;
    const r = Math.min(FLAKE.r, Math.hypot(dx, dy));
    // the angle from straight up, clockwise, folded into 0..30 degrees
    let a = Math.atan2(dx, -dy);
    const sixth = Math.PI / 3;
    a = ((a % sixth) + sixth) % sixth;
    if (a > sixth / 2) a = sixth - a;
    return { x: Math.sin(a) * r, y: Math.cos(a) * r };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.part === 'flake') {
      if (Math.hypot(p.x - this.flake.x, p.y - this.dy - this.flake.y) > FLAKE.r + 30) return;
      this.drawing = true;
      this.strokes.push([this.toArm(p)]);
      return;
    }
    if (this.part === 'snowman' && Math.abs(p.x - SNOWMAN.x) < 170 && p.y - this.dy > SNOWMAN.y - SNOWMAN.h - 60 && p.y - this.dy < SNOWMAN.y + 40) {
      this.built += 1;
      this.sound(this.built <= 3 ? 'snowPlop' : 'tock');
      if (this.built >= this.total) this.finishSnowman();
    }
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (!this.drawing || this.part !== 'flake') return;
    const s = this.strokes[this.strokes.length - 1];
    const q = this.toArm(p);
    const last = s[s.length - 1];
    const d = Math.hypot(q.x - last.x, q.y - last.y);
    if (d < 3) return;
    s.push(q);
    const before = this.drawn;
    this.drawn += d;
    if (before < ENOUGH && this.drawn >= ENOUGH) {
      this.sound('sparkle');
      this.say('Ce fulg frumos! Mai poți desena, sau spune că e gata.', [el('div', { class: 'hike-choices' }, [choiceButton('Fulgul e gata!', { onPick: () => this.flakeDone() })])]);
    }
  }

  release() {
    this.drawing = false;
  }

  /** @private */
  flakeDone() {
    if (this.part !== 'flake' || this.locked) return;
    this.part = 'snowman';
    this.drawing = false;
    this.sound('success');
    this.ctx.hud.setCounter('❄', 1, 1);
    const n = this.parts.length;
    this.say(n
      ? `Acum omul de zăpadă! Pe drum, Bubu a adunat ${n === 1 ? 'un lucru' : `${n} lucruri`} pentru el. Atinge locul de lângă cabană, ca să le pui unul câte unul.`
      : 'Acum un om de zăpadă! Pe drum n-am adunat nimic pentru el, dar doi bulgări tot facem. Atinge locul de lângă cabană.');
  }

  /** @private */
  finishSnowman() {
    this.part = 'tea';
    this.teaT = 0;
    this.sound('collect');
    const complete = this.total >= 9;
    this.say(complete
      ? 'Ce om de zăpadă! Are tot: ochi, nas, mâini și nasturi, toate din natură. Acum, un ceai fierbinte la cabană!'
      : 'Uite omul nostru de zăpadă! Altă dată mai adunăm lucruri pe drum. Acum, un ceai fierbinte la cabană!');
    this.finishScene({
      doneText: 'Bubu a ajuns la Cabana Piatra Arsă!',
      stars: 3,
      result: complete ? 'Fulg de nea, om de zăpadă și ceai cald: ce zi de iarnă!' : 'Un fulg de nea și un om de zăpadă la capăt de drum!',
      delay: 3,
    });
  }

  /** @param {number} dt */
  step(dt) {
    if (this.teaT >= 0) this.teaT += dt;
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
    drawWinterLandscape(c, { L, R, top: box.top, horizon: 360 + dy, t, sun: [R - 160, box.top + 150 + dy], bottom });
    c.save();
    c.translate(0, dy);
    // the hut behind, warm light in its windows
    drawSnowyHutAt(c, 630, 470, 0.62);
    // the snowman's place: a ring in the snow until it is built
    if (this.part === 'snowman' || this.built > 0) {
      if (this.built === 0) {
        c.strokeStyle = `rgba(255,207,63,${0.5 + 0.3 * Math.sin(t * 4)})`;
        c.lineWidth = 5;
        c.beginPath();
        c.ellipse(SNOWMAN.x, SNOWMAN.y, 90, 22, 0, 0, Math.PI * 2);
        c.stroke();
      }
      drawSnowman(c, SNOWMAN.x, SNOWMAN.y, SNOWMAN.h, this.parts.length ? this.parts : ['ball', 'ball'], this.built);
    }
    // Bubu, and her cup of tea at the end
    drawBubu(c, 560, 590, 120, Math.sin(t * 1.3) * 0.04);
    c.save();
    c.translate(560, 590);
    drawWinterHat(c, 120);
    c.restore();
    drawBreath(c, 600, 600, 30, t);
    if (this.teaT >= 0) this.drawTea(c, 640, 600, t);
    this.drawFlake(c, t);
    if (this.part === 'flake' && this.drawn < 40) {
      drawHintPill(c, this.ctx.stage, this.flake.x, this.flake.y - FLAKE.r - 30 + Math.sin(t * 4) * 4, 'Desenează pe fulg', { size: 1 / this.view.k });
    }
    if (this.part === 'snowman' && this.built < 2) {
      drawHintPill(c, this.ctx.stage, SNOWMAN.x, SNOWMAN.y - SNOWMAN.h - 30 + Math.sin(t * 4) * 4, 'Atinge aici', { size: 1 / this.view.k });
    }
    c.restore();
    drawSceneSnowfall(c, L, R, box.top, bottom, t, 22);
  }

  /** The snowflake: the six guides while drawing, every stroke on every arm, mirrored. @private */
  drawFlake(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const { x, y } = this.flake;
    const r = FLAKE.r;
    // (once done, it floats small and turning in the sky, top left)
    const small = this.part === 'flake' ? 1 : 0.42;
    c.save();
    c.translate(this.part === 'flake' ? x : 170, this.part === 'flake' ? y : 150);
    c.scale(small, small);
    c.rotate(this.part === 'flake' ? 0 : t * 0.2);
    if (this.part === 'flake') {
      // the frame: a soft disc and the six arms as dotted guides
      c.fillStyle = 'rgba(200,220,245,0.35)';
      c.beginPath();
      c.arc(0, 0, r + 14, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(120,160,210,0.6)';
      c.setLineDash([8, 10]);
      c.lineWidth = 3;
      c.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        c.moveTo(0, 0);
        c.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
      }
      c.stroke();
      c.setLineDash([]);
    }
    // the six arms' spines, then the strokes on each, on both sides
    c.strokeStyle = '#ffffff';
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.shadowColor = 'rgba(90,140,200,0.8)';
    c.shadowBlur = 6;
    for (let k = 0; k < 6; k++) {
      c.save();
      c.rotate((k * Math.PI) / 3);
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -Math.min(r, 40 + this.drawn * 0.6));
      c.stroke();
      c.lineWidth = 7;
      for (const side of [1, -1]) {
        c.beginPath();
        for (const s of this.strokes) {
          if (s.length < 2) continue;
          c.moveTo(s[0].x * side, -s[0].y);
          for (let i = 1; i < s.length; i++) c.lineTo(s[i].x * side, -s[i].y);
        }
        c.stroke();
      }
      c.restore();
    }
    c.restore();
  }

  /** A steaming cup of tea. @private */
  drawTea(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ t) {
    const k = Math.min(1, this.teaT * 2);
    c.save();
    c.globalAlpha *= k;
    fillRoundRect(c, x - 22, y - 46, 44, 46, 8, '#d32f2f');
    c.strokeStyle = '#d32f2f';
    c.lineWidth = 6;
    c.beginPath();
    c.arc(x + 24, y - 24, 11, -Math.PI / 2, Math.PI / 2);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.85)';
    c.lineWidth = 4;
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      const sx = x - 12 + i * 12;
      c.moveTo(sx, y - 52);
      c.quadraticCurveTo(sx + 8, y - 66 - Math.sin(t * 3 + i) * 4, sx, y - 84);
    }
    c.stroke();
    c.restore();
  }
}
