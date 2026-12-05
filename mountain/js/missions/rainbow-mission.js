/**
 * @file Stop mission "Curcubeul din cascadă" (Cascada Duruitoarea, about
 * 1250 m): the waterfall throws a cloud of fine drops into the air, and a
 * rainbow shows in it, but only to someone who stands with the sun at
 * their back, looking at the drops, and only when the sun is low enough.
 * The child drags Bubu along the pool, to one side of the falls or the
 * other, and takes the photo when the rainbow shows. Bubu's shadow helps:
 * the rainbow is where it points.
 *
 * Three moments of the day, the sun somewhere else each time:
 *   1. morning, the sun low on the left: stand on the left;
 *   2. afternoon, the sun low on the right: stand on the right;
 *   3. noon, the sun high up: no rainbow from anywhere, and the child says
 *      so (a button).
 *
 * A photo without a rainbow, or "no rainbow" when there could be one, is a
 * gentle mistake with a hint.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { el } from '../../../shared/js/ui/dom.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { drawDriftingClouds, drawSky, drawSun } from '../gfx/scenery.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { drawSpringBeech } from '../world/biomes/spring.js';
import { drawTallSpruce } from '../world/biomes/summer.js';
import { choiceButton, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** The falls: the middle of the water, the foot (the pool), the top of the cliff seen. */
const FALL = { x: 520, foot: 470, top: -400 };
/** The cloud of drops at its foot: middle and half sizes. */
const SPRAY = { x: 520, y: 400, rx: 170, ry: 110 };
/** Where Bubu walks (her feet), from left to right. */
const GROUND = { y: 575, left: 70, right: 930 };
/** The tall layout (a phone held upright): the middle of the scene, as wide as the screen. */
const TALL = { w: 720, dx: -140, h: 760, dy: 140 };
/** Bubu's size. */
const BUBU = 120;
/** How far from the falls Bubu must stand to see the rainbow (the drops must be in front of her). */
const AWAY = 170;

/** The three moments: the sun (in the scene), whether a rainbow can show, what Bubu says. */
const MOMENTS = [
  { label: 'Dimineața', sun: { x: 70, y: 150 }, low: true, ask: 'Dimineața. Soarele e jos, în stânga. Mută-l pe Bubu până vede curcubeul în stropii cascadei, apoi fă poza!' },
  { label: 'După-amiaza', sun: { x: 930, y: 160 }, low: true, ask: 'După-amiaza. Soarele a trecut în dreapta. Unde trebuie să stea Bubu acum?' },
  { label: 'La amiază', sun: { x: 520, y: -140 }, low: false, ask: 'La amiază, soarele e sus de tot. Caută curcubeul. Dacă nu apare de nicăieri, spune!' },
];

export class RainbowMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.moment = 0;
    /** Bubu's x, and where she walks to (she starts on the side away from the morning sun). */
    this.x = 720;
    this.to = 720;
    /** How strong the rainbow is now (0..1). */
    this.bow = 0;
    this.flash = 0;
    /** Is Bubu being dragged? */
    this.dragging = false;
    /** Seconds the scene waits between two moments (the sun moves), or -1. */
    this.moving = -1;
    /** The sun drawn now (it travels between the moments). */
    this.sun = { ...MOMENTS[0].sun };
    this.moved = false;
  }

  /** @override */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    this.tall = (bottom - top) / (right - left) > 1.05;
    this.W = this.tall ? TALL.w : W;
    this.H = this.tall ? TALL.h : H;
    super.layout();
  }

  /** How far the scene is moved (right, down) in the tall layout. */
  get shift() {
    return this.tall ? { x: TALL.dx, y: TALL.dy } : { x: 0, y: 0 };
  }

  /** The ground Bubu may walk on (narrower in the tall layout). */
  get ground() {
    return this.tall ? { left: -TALL.dx + 50, right: -TALL.dx + TALL.w - 50 } : GROUND;
  }

  begin() {
    this.ctx.hud.setCounter('📷', 0, MOMENTS.length);
    const photo = choiceButton('Fă poza', { icon: '📸', onPick: () => this.photo() });
    photo.classList.add('is-picked');
    const none = choiceButton('Nu apare curcubeul', { icon: '☀', onPick: b => this.none(b) });
    this.say(MOMENTS[0].ask, [el('div', { class: 'hike-choices' }, [photo, none])]);
  }

  /** Can the rainbow show where Bubu stands now? */
  get canSee() {
    const m = MOMENTS[this.moment];
    if (!m || !m.low || this.moving >= 0) return false;
    const side = Math.sign(m.sun.x - SPRAY.x);
    return Math.sign(this.x - SPRAY.x) === side && Math.abs(this.x - SPRAY.x) > AWAY;
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    p = { x: p.x - this.shift.x, y: p.y - this.shift.y };
    if (this.moving >= 0) return;
    // a touch near Bubu picks her up; anywhere else on the ground walks her there
    if (Math.abs(p.x - this.x) < 90 && Math.abs(p.y - (GROUND.y - BUBU / 2)) < 110) this.dragging = true;
    else if (p.y > SPRAY.y + 60) this.to = this.clampX(p.x);
    this.moved = true;
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (this.dragging) this.to = this.clampX(p.x - this.shift.x);
  }

  /** Keeps Bubu on the ground by the pool. @private @param {number} x */
  clampX(x) {
    const g = this.ground;
    return Math.max(g.left, Math.min(g.right, x));
  }

  release() {
    this.dragging = false;
  }

  /** @private */
  photo() {
    if (this.locked || this.moving >= 0) return;
    this.flash = 1;
    this.sound('shutter');
    const m = MOMENTS[this.moment];
    if (!m.low) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain('În poză nu e niciun curcubeu. Cu soarele sus, curcubeul ar fi sub orizont: nu se vede de nicăieri. Spune asta cu butonul de jos.');
      return;
    }
    if (this.bow < 0.6) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain('În poză sunt doar stropi. Curcubeul apare când soarele e în spatele lui Bubu. Uită-te la umbra ei: trebuie să arate spre cascadă.');
      return;
    }
    this.sound('sparkle');
    this.next('Ce poză! Soarele în spate, stropii în față: curcubeul!');
  }

  /** @private @param {HTMLButtonElement} b */
  none(b) {
    if (this.locked || this.moving >= 0) return;
    const m = MOMENTS[this.moment];
    if (m.low) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain('Soarele e jos acum: curcubeul poate apărea. Mută-l pe Bubu de partea soarelui, ca soarele să fie în spatele ei.');
      return;
    }
    this.sound('success');
    this.next('Așa e! Când soarele e sus, curcubeul nu se vede. Curcubeele apar dimineața și după-amiaza, cu soarele jos.');
  }

  /** @private The moment is done: on to the next, or the end. @param {string} text */
  next(text) {
    this.moment += 1;
    this.ctx.hud.setCounter('📷', this.moment, MOMENTS.length);
    this.sayAgain(text);
    if (this.moment >= MOMENTS.length) {
      this.finishScene({
        doneText: 'Ai prins curcubeul Duruitoarei!',
        stars: starsForMistakes(this.mistakes, 2, 0),
        result: this.mistakes === 0 ? 'Știi unde să stai ca să vezi curcubeul!' : 'Acum știi când și de unde se vede curcubeul!',
        delay: 3,
      });
      return;
    }
    this.moving = 0;
    this.locked = true;
  }

  /** @param {number} dt */
  step(dt) {
    const before = this.x;
    this.x += (this.to - this.x) * Math.min(1, dt * 5);
    this.walk = (this.walk ?? 0) + Math.abs(this.x - before);
    this.bow += ((this.canSee ? 1 : 0) - this.bow) * Math.min(1, dt * 3);
    this.flash = Math.max(0, this.flash - dt * 2.5);
    if (this.moving >= 0) {
      this.moving += dt;
      // the sun travels to its next place, then Bubu asks again
      const a = MOMENTS[this.moment - 1].sun;
      const b = MOMENTS[this.moment].sun;
      const u = Math.min(1, Math.max(0, (this.moving - 1.6) / 1.6));
      const e = u * u * (3 - 2 * u);
      this.sun = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e - Math.sin(e * Math.PI) * 120 };
      if (this.moving > 3.4) {
        this.moving = -1;
        this.locked = false;
        this.sayAgain(MOMENTS[this.moment].ask);
      }
    }
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    drawSky(c, r.left, r.right, r.top, r.bottom, 'day');
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const sh = this.shift;
    const v = this.visible();
    const box = { left: v.left - sh.x, right: v.right - sh.x, top: v.top - sh.y, bottom: v.bottom - sh.y };
    c.save();
    c.translate(sh.x, sh.y);
    const L = box.left - 10;
    const R = box.right + 10;
    const bottom = Math.max(box.bottom, H) + 10;
    drawSky(c, L, R, box.top, 300, 'day');
    // (the sun kept on screen, on its side, in the narrow layout)
    if (this.sun.y > box.top - 60) drawSun(c, Math.max(box.left + 70, Math.min(box.right - 70, this.sun.x)), this.sun.y, 40);
    drawDriftingClouds(c, L, R, box.top, t, { count: 3 });
    // the forest on both sides of the gorge
    for (const [x, h, tone] of [[40, 380, 0.1], [180, 520, 0.6], [860, 480, 0.3], [975, 360, 0.8]]) drawTallSpruce(c, x, GROUND.y - 40, h, tone);
    drawSpringBeech(c, 290, GROUND.y - 30, 460, 0.4);
    drawSpringBeech(c, 760, GROUND.y - 30, 480, 0.7);
    this.drawFalls(c, t);
    // the ground by the pool, wet stones, flowers
    c.fillStyle = '#8fbf5c';
    c.beginPath();
    c.moveTo(L, GROUND.y - 30);
    c.quadraticCurveTo(300, GROUND.y - 50, FALL.x - 220, FALL.foot + 30);
    c.lineTo(FALL.x + 220, FALL.foot + 30);
    c.quadraticCurveTo(760, GROUND.y - 50, R, GROUND.y - 30);
    c.lineTo(R, bottom);
    c.lineTo(L, bottom);
    c.closePath();
    c.fill();
    c.fillStyle = '#6aa6b0';
    c.beginPath();
    c.ellipse(FALL.x, FALL.foot + 40, 230, 40, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.fillRect(FALL.x - 120, FALL.foot + 36, 90, 4);
    for (const [x, w] of [[FALL.x - 250, 60], [FALL.x + 240, 70], [FALL.x - 170, 40]]) {
      c.fillStyle = '#857d70';
      c.beginPath();
      c.ellipse(x, FALL.foot + 58, w / 2, w / 4, 0, Math.PI, 0);
      c.fill();
    }
    this.drawRainbow(c, t);
    // Bubu's shadow (away from the sun), then Bubu with her hat
    const sx = this.sun.x - this.x;
    const sy = Math.max(40, GROUND.y - this.sun.y);
    const len = Math.min(240, (BUBU * 0.5 * Math.abs(sx)) / sy + 20);
    const dir = sx > 0 ? -1 : 1;
    c.fillStyle = 'rgba(40,60,30,0.3)';
    c.beginPath();
    c.ellipse(this.x + (dir * len) / 2, GROUND.y + 4, len / 2 + 30, 12, 0, 0, Math.PI * 2);
    c.fill();
    const hop = this.dragging || Math.abs(this.to - this.x) > 4 ? Math.abs(Math.sin(t * 9)) * 6 : 0;
    drawBubu(c, this.x, GROUND.y - BUBU / 2 - hop, BUBU, (this.to - this.x) * 0.002);
    c.save();
    c.translate(this.x, GROUND.y - BUBU / 2 - hop);
    drawMountainHat(c, BUBU);
    c.restore();
    // the moment of the day, at the top
    const m = MOMENTS[Math.min(this.moment, MOMENTS.length - 1)];
    this.font(c, 20);
    const tw = c.measureText(m.label).width + this.px(28);
    fillRoundRect(c, (box.left + box.right) / 2 - tw / 2, Math.max(box.top, 0) + this.px(10), tw, this.px(36), this.px(18), 'rgba(255,250,235,0.92)');
    c.fillStyle = '#3d5a2a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(m.label, (box.left + box.right) / 2, Math.max(box.top, 0) + this.px(28));
    if (!this.moved && this.moment === 0) {
      drawHintPill(c, this.ctx.stage, this.x, GROUND.y - BUBU - 30 + Math.sin(t * 4) * 4, 'Trage-l pe Bubu', { size: 1 / this.view.k });
    }
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,255,${this.flash * 0.8})`;
      c.fillRect(L, box.top, R - L, bottom - box.top);
    }
    c.restore();
  }

  /** The cliff and the water falling in two steps, the cloud of drops. @private */
  drawFalls(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const x = FALL.x;
    const g = FALL.foot;
    c.fillStyle = '#7d7568';
    c.beginPath();
    c.moveTo(x - 260, g + 20);
    c.lineTo(x - 230, g - 160);
    c.lineTo(x - 280, FALL.top);
    c.lineTo(x + 280, FALL.top);
    c.lineTo(x + 230, g - 150);
    c.lineTo(x + 270, g + 20);
    c.closePath();
    c.fill();
    c.fillStyle = '#5f594f';
    c.fillRect(x - 90, FALL.top, 180, g - FALL.top);
    c.fillStyle = '#8a8274';
    c.fillRect(x - 140, g - 230, 280, 18);
    c.fillStyle = 'rgba(80,130,60,0.8)';
    for (const [dx, dy, r] of [[-170, -100, 30], [160, -60, 26], [-150, -320, 24], [170, -380, 28]]) {
      c.beginPath();
      c.ellipse(x + dx, g + dy, r, r * 0.45, 0, 0, Math.PI * 2);
      c.fill();
    }
    for (const [y0, y1, w0, w1] of [[FALL.top, g - 228, 40, 64], [g - 214, g + 10, 70, 110]]) {
      c.fillStyle = 'rgba(232,244,250,0.95)';
      c.beginPath();
      c.moveTo(x - w0 / 2, y0);
      c.lineTo(x + w0 / 2, y0);
      c.lineTo(x + w1 / 2, y1);
      c.lineTo(x - w1 / 2, y1);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(160,195,215,0.8)';
      c.lineWidth = 3;
      c.beginPath();
      for (let i = -2; i <= 2; i++) {
        const sx = x + i * w1 * 0.16;
        const off = ((t * 400 + i * 71) % 100) - 100;
        for (let y = y0 + off; y < y1; y += 100) {
          c.moveTo(sx, Math.max(y0, y));
          c.lineTo(sx, Math.min(y1, y + 44));
        }
      }
      c.stroke();
    }
    // the cloud of fine drops round the foot of the falls
    c.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + t * 0.3;
      fillCircle(c, SPRAY.x + Math.cos(a) * SPRAY.rx * 0.6, SPRAY.y + Math.sin(a) * SPRAY.ry * 0.5, 50 + 10 * Math.sin(t * 2 + i));
    }
  }

  /** The rainbow in the drops, as strong as it is seen from where Bubu stands. @private */
  drawRainbow(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    if (this.bow < 0.02) return;
    const colours = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#3949ab', '#8e24aa'];
    c.save();
    c.beginPath();
    c.ellipse(SPRAY.x, SPRAY.y, SPRAY.rx + 30, SPRAY.ry + 40, 0, 0, Math.PI * 2);
    c.clip();
    c.globalAlpha *= this.bow * (0.75 + 0.1 * Math.sin(t * 3));
    c.lineWidth = 9;
    colours.forEach((col, i) => {
      c.strokeStyle = col;
      c.beginPath();
      c.arc(SPRAY.x, SPRAY.y + 150, 230 - i * 9, Math.PI * 1.08, Math.PI * 1.92);
      c.stroke();
    });
    c.restore();
  }
}
