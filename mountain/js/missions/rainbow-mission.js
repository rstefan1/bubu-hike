/**
 * @file Stop mission "Curcubeul din cascadă" (Cascada Duruitoarea, about
 * 1250 m): the waterfall throws a cloud of fine drops into the air, and a
 * rainbow shows in it, but only to someone who stands with the sun at
 * their back. The child drags Bubu along the pool to the sun's side; her
 * shadow then points to the falls, the rainbow comes out, and the button
 * takes the photo.
 *
 * Two moments of the day: in the morning the sun is low on the left, in
 * the afternoon low on the right, so Bubu must change sides. A photo
 * without a rainbow is a gentle mistake with a hint.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect, glow } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { el } from '../../../shared/js/ui/dom.js';
import { drawDriftingClouds, drawMeadowLife, drawSky, drawStone, drawSun, fillProfile, waves } from '../gfx/scenery.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { drawSpringBeech } from '../world/biomes/spring.js';
import { drawTallSpruce } from '../world/biomes/summer.js';
import { choiceButton } from './kit/choices.js';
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

/** The two moments: where the sun is, what Bubu says. */
const MOMENTS = [
  { label: 'Dimineața', sun: { x: 110, y: 130 }, ask: 'Dimineața, soarele e în stânga. Trage-o pe Bubu acolo, cu soarele în spate!' },
  { label: 'După-amiaza', sun: { x: 900, y: 135 }, ask: 'Acum soarele e în dreapta. Unde se mută Bubu ca să vadă curcubeul?' },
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
    /** Bubu has said that the rainbow is here. */
    this.told = false;
    /** @type {HTMLButtonElement | null} */
    this.photoButton = null;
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
    this.photoButton = choiceButton('Fă poza', { icon: '📸', onPick: () => this.photo() });
    this.say(MOMENTS[0].ask, [el('div', { class: 'hike-choices' }, [this.photoButton])]);
  }

  /** Where Bubu must stand now. @private */
  get place() {
    const g = this.ground;
    return MOMENTS[Math.min(this.moment, 1)].sun.x < SPRAY.x ? Math.max(g.left, 200) : Math.min(g.right, 840);
  }

  /** @override */
  guide() {
    if (this.moment >= MOMENTS.length) return null;
    if (this.told) return { id: `photo${this.moment}`, nodes: [this.photoButton], always: true };
    return { id: `walk${this.moment}`, x: this.x + this.shift.x, y: GROUND.y - BUBU - 22 + this.shift.y, text: 'Trage-o pe Bubu' };
  }

  /** @override */
  solution() {
    if (this.moment >= MOMENTS.length || this.told) return null;
    const x = this.place + this.shift.x;
    return { x, y: GROUND.y - BUBU - 30 + this.shift.y, text: 'Aici, cu soarele în spate', ring: { x, y: GROUND.y - 8 + this.shift.y, rx: 74, ry: 24 } };
  }

  /** Can the rainbow show where Bubu stands now? */
  get canSee() {
    const m = MOMENTS[this.moment];
    if (!m || this.moving >= 0) return false;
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
    if (this.bow < 0.5) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain('Aici se văd doar stropi. Mut-o pe Bubu pe partea cu soarele!');
      return;
    }
    this.sound('sparkle');
    this.next(this.moment ? 'Încă un curcubeu! Soarele era iar în spatele lui Bubu.' : 'Ce poză! Curcubeul stă mereu în partea opusă soarelui.');
  }

  /** @private The moment is done: on to the next, or the end. @param {string} text */
  next(text) {
    this.moment += 1;
    this.told = false;
    this.ctx.hud.setCounter('📷', this.moment, MOMENTS.length);
    this.sayAgain(text);
    if (this.moment >= MOMENTS.length) {
      this.finishScene({
        doneText: 'Ai prins curcubeul Duruitoarei!',
        stars: starsForMistakes(this.mistakes, 2, 0),
        result: this.mistakes === 0 ? 'Știi unde să stai ca să vezi curcubeul!' : 'Acum știi de unde se vede curcubeul!',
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
    if (!this.told && this.bow > 0.7) {
      this.told = true;
      this.sound('chime');
      this.sayAgain('Uite curcubeul! Acum fă poza.');
    } else if (this.told && this.bow < 0.3 && this.moving < 0 && !this.locked) {
      this.told = false;
      this.sayAgain(MOMENTS[this.moment].ask);
    }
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
    if (this.sun.y > box.top - 60) drawSun(c, Math.max(box.left + 70, Math.min(box.right - 70, this.sun.x)), this.sun.y - (this.tall ? 90 : 0), 40);
    drawDriftingClouds(c, L, R, box.top, t, { count: 3 });
    // the gorge: the far wooded slope, then the forest on both sides
    fillProfile(c, L, R, waves(300, [[34, 150, 0.6], [12, 47, 1]]), '#9dbf9a');
    fillProfile(c, L, R, waves(372, [[26, 110, 2], [9, 39, 0]]), '#74a470');
    for (const [x, h, tone] of [[-60, 250, 0.3], [26, 290, 0.1], [112, 330, 0.6], [905, 330, 0.3], [990, 280, 0.8], [1075, 250, 0.4]]) drawTallSpruce(c, x, GROUND.y - 46, h, tone);
    drawSpringBeech(c, 236, GROUND.y - 34, 330, 0.4);
    drawSpringBeech(c, 812, GROUND.y - 34, 340, 0.7);
    this.drawFalls(c, t);
    // the bank: grass with a paler edge, the pool, wet stones, flowers
    const grass = c.createLinearGradient(0, GROUND.y - 60, 0, bottom);
    grass.addColorStop(0, '#a5d06c');
    grass.addColorStop(1, '#6fa347');
    c.fillStyle = grass;
    c.beginPath();
    c.moveTo(L, GROUND.y - 44);
    c.quadraticCurveTo(220, GROUND.y - 62, FALL.x - 250, FALL.foot + 26);
    c.lineTo(FALL.x + 250, FALL.foot + 26);
    c.quadraticCurveTo(820, GROUND.y - 62, R, GROUND.y - 44);
    c.lineTo(R, bottom);
    c.lineTo(L, bottom);
    c.closePath();
    c.fill();
    const pool = c.createRadialGradient(FALL.x, FALL.foot + 30, 20, FALL.x, FALL.foot + 34, 240);
    pool.addColorStop(0, '#e8f7fa');
    pool.addColorStop(0.35, '#7fc3cf');
    pool.addColorStop(1, '#3f8a9b');
    c.fillStyle = '#6b6457';
    c.beginPath();
    c.ellipse(FALL.x, FALL.foot + 40, 252, 48, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = pool;
    c.beginPath();
    c.ellipse(FALL.x, FALL.foot + 36, 238, 40, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.55)';
    c.lineWidth = 3;
    for (let k = 0; k < 3; k++) {
      const f = (t * 0.35 + k / 3) % 1;
      c.globalAlpha = 1 - f;
      c.beginPath();
      c.ellipse(FALL.x, FALL.foot + 24, 60 + f * 160, 10 + f * 24, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 1;
    for (const [x, y, w, h] of [[-262, 60, 78, 40], [258, 62, 88, 46], [-196, 82, 44, 22], [196, 84, 52, 26], [-300, 74, 40, 20], [312, 80, 44, 22]]) drawStone(c, FALL.x + x, FALL.foot + y, w, h, { moss: true });
    drawMeadowLife(c, L, R, GROUND.y - 26, bottom - 6, t, { count: 46, flowers: 3, keep: (x, y) => Math.abs(x - FALL.x) > 300 || y > GROUND.y + 24 });
    this.drawRainbow(c, t);
    // Bubu's shadow, long, away from the sun: golden once it points to the falls
    const dir = this.sun.x > this.x ? -1 : 1;
    const len = 62 + 120 * Math.min(1, Math.abs(this.sun.x - this.x) / 500);
    c.fillStyle = 'rgba(30,50,20,0.34)';
    c.beginPath();
    c.moveTo(this.x - dir * 34, GROUND.y - 2);
    c.quadraticCurveTo(this.x + dir * 20, GROUND.y - 12, this.x + dir * (len - 20), GROUND.y - 5);
    c.quadraticCurveTo(this.x + dir * (len + 14), GROUND.y + 4, this.x + dir * (len - 20), GROUND.y + 12);
    c.quadraticCurveTo(this.x + dir * 20, GROUND.y + 18, this.x - dir * 34, GROUND.y + 8);
    c.closePath();
    c.fill();
    const hop = this.dragging || Math.abs(this.to - this.x) > 4 ? Math.abs(Math.sin(t * 9)) * 6 : 0;
    drawBubu(c, this.x, GROUND.y + 6 - hop, BUBU, (this.to - this.x) * 0.002);
    c.save();
    c.translate(this.x, GROUND.y + 6 - hop);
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
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,255,${this.flash * 0.8})`;
      c.fillRect(L, box.top, R - L, bottom - box.top);
    }
    c.restore();
  }

  /** The cliff of layered conglomerate and the water falling in two steps, the cloud of drops. @private */
  drawFalls(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const x = FALL.x;
    const g = FALL.foot;
    // the two sides of the cliff, lit from the left, in ledges
    const rock = c.createLinearGradient(x - 270, 0, x + 270, 0);
    rock.addColorStop(0, '#b0a58f');
    rock.addColorStop(0.36, '#8f8571');
    rock.addColorStop(0.5, '#645c4e');
    rock.addColorStop(0.64, '#857b69');
    rock.addColorStop(1, '#6f6656');
    c.fillStyle = rock;
    c.beginPath();
    c.moveTo(x - 292, g + 40);
    for (const [dx, dy] of [[-280, -40], [-256, -96], [-268, -150], [-236, -214], [-250, -290], [-222, -360], [-240, -470], [-214, FALL.top - g]]) c.lineTo(x + dx, g + dy);
    c.lineTo(x + 226, FALL.top);
    for (const [dx, dy] of [[250, -440], [226, -350], [254, -280], [240, -200], [274, -130], [262, -70], [296, 40]]) c.lineTo(x + dx, g + dy);
    c.closePath();
    c.save();
    c.fill();
    c.clip();
    // the hollow the water has cut, wet and dark
    c.fillStyle = 'rgba(52,48,42,0.55)';
    c.beginPath();
    c.moveTo(x - 74, FALL.top);
    c.quadraticCurveTo(x - 110, g - 300, x - 96, g - 222);
    c.lineTo(x - 128, g + 40);
    c.lineTo(x + 128, g + 40);
    c.lineTo(x + 100, g - 222);
    c.quadraticCurveTo(x + 108, g - 300, x + 74, FALL.top);
    c.closePath();
    c.fill();
    // the layers: a light edge over a dark joint, pebbles in the rock
    for (let k = 0; k < 14; k++) {
      const y = g - 20 - k * 58 + ((k * 23) % 17);
      for (const side of [-1, 1]) {
        const from = x + side * (92 + ((k * 31) % 26));
        c.strokeStyle = 'rgba(40,34,26,0.35)';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(from, y + 4);
        c.quadraticCurveTo(x + side * 180, y - 8 + (k % 3) * 6, x + side * 300, y + 8);
        c.stroke();
        c.strokeStyle = 'rgba(236,226,200,0.42)';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(from, y - 1);
        c.quadraticCurveTo(x + side * 180, y - 13 + (k % 3) * 6, x + side * 300, y + 3);
        c.stroke();
      }
    }
    for (let k = 0; k < 90; k++) {
      const side = k % 2 ? 1 : -1;
      c.fillStyle = k % 3 ? 'rgba(232,222,196,0.4)' : 'rgba(60,52,42,0.3)';
      fillCircle(c, x + side * (112 + ((k * 47) % 150)), g + 20 - ((k * 89) % 860), 2.5 + (k % 4) * 1.3);
    }
    c.restore();
    // moss and ferns on the ledges
    for (const [dx, dy, r] of [[-190, -96, 40], [178, -68, 44], [-172, -290, 34], [186, -236, 38], [-206, -204, 28], [164, -392, 34]]) {
      c.fillStyle = '#5f8f3c';
      c.beginPath();
      c.ellipse(x + dx, g + dy, r, r * 0.3, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#7fb552';
      c.lineWidth = 3;
      c.lineCap = 'round';
      for (let q = -2; q <= 2; q++) {
        c.beginPath();
        c.moveTo(x + dx + q * r * 0.3, g + dy);
        c.quadraticCurveTo(x + dx + q * r * 0.4, g + dy + 10, x + dx + q * r * 0.46 + Math.sin(t + q) * 2, g + dy + 20);
        c.stroke();
      }
    }
    // the water: a narrow fall, the ledge it breaks on, a wide one
    for (const [y0, y1, w0, w1] of [[FALL.top, g - 222, 44, 78], [g - 222, g + 26, 92, 142]]) {
      const water = c.createLinearGradient(x - w1 / 2, 0, x + w1 / 2, 0);
      water.addColorStop(0, 'rgba(190,220,234,0.9)');
      water.addColorStop(0.35, '#ffffff');
      water.addColorStop(0.7, '#e3f2f8');
      water.addColorStop(1, 'rgba(170,205,224,0.9)');
      c.fillStyle = water;
      c.beginPath();
      c.moveTo(x - w0 / 2, y0);
      c.lineTo(x + w0 / 2, y0);
      c.quadraticCurveTo(x + w1 * 0.42, (y0 + y1) / 2, x + w1 / 2, y1);
      c.lineTo(x - w1 / 2, y1);
      c.quadraticCurveTo(x - w1 * 0.42, (y0 + y1) / 2, x - w0 / 2, y0);
      c.closePath();
      c.save();
      c.fill();
      c.clip();
      c.strokeStyle = 'rgba(132,178,204,0.6)';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath();
      for (let i = -4; i <= 4; i++) {
        const off = ((t * (330 + 30 * (i % 3)) + i * 71 + 400) % 110) - 110;
        for (let y = y0 + off; y < y1; y += 110) {
          const u = (y - y0) / (y1 - y0);
          const half = (w0 + (w1 - w0) * Math.max(0, u)) / 2;
          c.moveTo(x + (i / 4.4) * half, y);
          c.lineTo(x + (i / 4.4) * (half + 3), y + 46 + (i % 2) * 14);
        }
      }
      c.stroke();
      c.restore();
    }
    // the foam on the ledge, and the cloud of fine drops round the foot
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = -3; i <= 3; i++) fillCircle(c, x + i * 17, g - 220 + Math.abs(i) * 3 + Math.sin(t * 6 + i) * 3, 13);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + t * 0.25;
      const mx = SPRAY.x + Math.cos(a) * SPRAY.rx * 0.62;
      const my = SPRAY.y + 26 + Math.sin(a) * SPRAY.ry * 0.42;
      glow(c, mx, my, 96 + 12 * Math.sin(t * 1.6 + i), 'rgba(255,255,255,0.34)', 'rgba(255,255,255,0)');
    }
    c.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 46; i++) {
      const f = (t * (0.5 + (i % 5) * 0.09) + i * 0.137) % 1;
      const a = -Math.PI * (0.12 + 0.76 * ((i * 0.618) % 1));
      const far = 40 + 190 * ((i * 0.414) % 1);
      c.globalAlpha = 0.8 * (1 - f);
      fillCircle(c, x + Math.cos(a) * far * f, g + 14 + Math.sin(a) * far * f + 90 * f * f, 2.2 + (i % 3));
    }
    c.globalAlpha = 1;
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
