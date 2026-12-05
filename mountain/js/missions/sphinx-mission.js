/**
 * @file Stop mission "Fața din piatră" (Sfinxul, 2216 m): the Sphinx of the
 * Bucegi is a rock about 8 metres tall, carved by the wind like Babele. From
 * most places it is just a big lumpy rock; only from one side does its
 * outline look like a human head seen from the side: forehead, nose, lips,
 * chin. The child walks Bubu around it (dragging across the scene, or with
 * the two buttons) and watches the outline change, with a small map seen
 * from above showing where Bubu is; when the face appears, Bubu notices it,
 * and the child takes the photo. A photo of a plain rock is a gentle
 * mistake ("it does not look like a face from here yet: walk on").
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
import { drawMushroomRock } from '../world/biomes/winter.js';
import { choiceButton } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** The rock: the middle of its foot, its half width and its height. */
const ROCK = { x: 470, y: 480, w: 200, h: 310 };
/** Where around the rock (0..1, a full circle) the face shows, and where Bubu starts. */
const FACE_AT = 0.6;
const START_AT = 0.15;
/** How near the face spot the photo must be taken (a share of the circle). */
const NEAR = 0.05;
/** How far one press of a button walks Bubu round (a share of the circle). */
const STEP = 0.035;
/** The small map seen from above: its middle and radius. */
const MAP = { x: 870, y: 130, r: 66 };
/** The map in the tall layout: up in the sky, within the narrow width. */
const MAP_TALL = { x: 680, y: -90, r: 66 };
/**
 * The outline of the rock, from the ground at the front round to the ground
 * at the back (u: across, −1..1, the face looks left; v: up, 0..1): as a
 * face in profile, and as the plain lumpy rock seen from elsewhere.
 */
const FACE = [
  [-0.55, 0], [-0.48, 0.12], [-0.7, 0.2], [-0.56, 0.29], [-0.74, 0.35], [-0.58, 0.42], [-1.0, 0.5],
  [-0.56, 0.61], [-0.72, 0.69], [-0.58, 0.79], [-0.4, 0.92], [-0.1, 1], [0.3, 0.97], [0.55, 0.85],
  [0.66, 0.6], [0.6, 0.35], [0.7, 0.1], [0.75, 0],
];
const LUMP = [
  [-0.72, 0], [-0.74, 0.12], [-0.7, 0.22], [-0.69, 0.3], [-0.67, 0.36], [-0.65, 0.42], [-0.63, 0.5],
  [-0.6, 0.6], [-0.56, 0.68], [-0.5, 0.78], [-0.38, 0.9], [-0.1, 0.98], [0.25, 0.96], [0.5, 0.86],
  [0.62, 0.62], [0.66, 0.36], [0.72, 0.12], [0.78, 0],
];
/** The tall layout (a phone held upright): drawn bigger and lower. */
const TALL = { h: 1180, k: 1.3, x0: 90, dy: 280 };

/** The shortest way between two places on the circle. @param {number} a @param {number} b */
const around = (a, b) => {
  const d = (((a - b) % 1) + 1.5) % 1 - 0.5;
  return Math.abs(d);
};

export class SphinxMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** Where Bubu is round the rock, and where she is walking to. */
    this.at = START_AT;
    this.to = START_AT;
    /** How far she has walked (for her steps), and whether the child has moved her yet. */
    this.walked = 0;
    this.moved = false;
    /** Has Bubu seen the face yet? */
    this.seen = false;
    this.flash = 0;
    /** Seconds since the photo (Infinity: not taken). */
    this.photoT = Infinity;
    /** @type {{x: number} | null} */
    this.last = null;
  }

  /** @override */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    this.tall = (bottom - top) / (right - left) > 1.05;
    this.H = this.tall ? TALL.h : H;
    super.layout();
  }

  /** @override @param {number} n */
  px(n) {
    return super.px(n) / (this.tall ? TALL.k : 1);
  }

  /** How much the rock looks like a face now, 0..1. */
  get faceness() {
    const f = Math.max(0, 1 - around(this.at, FACE_AT) / 0.14);
    return f * f * (3 - 2 * f);
  }

  begin() {
    const left = choiceButton('Ocolește', { icon: '⬅', onPick: () => this.walk(-1) });
    const right = choiceButton('Ocolește', { icon: '➡', onPick: () => this.walk(1) });
    const shoot = choiceButton('Fotografiază', { icon: '📸', onPick: () => this.shoot() });
    shoot.classList.add('is-picked');
    this.say('Se spune că stânca asta are o față de om. Ocolește-o și uită-te bine la marginea ei. Când vezi fața, fă o poză!', [el('div', { class: 'hike-choices' }, [left, right, shoot])]);
  }

  /** @private @param {number} d */
  walk(d) {
    if (this.locked || this.photoT < 3) return;
    this.to += d * STEP;
    this.moved = true;
    this.sound('snowStep');
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.locked) return;
    this.last = { x: p.x };
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (!this.last || this.locked || this.photoT < 3) return;
    const dx = p.x - this.last.x;
    this.last = { x: p.x };
    // dragging the scene to the left walks Bubu round to the right, as if turning the rock
    this.to -= dx / 1500;
    if (Math.abs(dx) > 0.5) this.moved = true;
  }

  release() {
    this.last = null;
  }

  /** @private */
  shoot() {
    if (this.locked || this.photoT < 3) return;
    this.flash = 1;
    this.photoT = 0;
    this.sound('shutter');
    if (around(this.at, FACE_AT) > NEAR) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain(this.faceness > 0.3
        ? 'Aproape! Fața nu se vede încă bine. Mai fă un pas sau doi.'
        : 'De aici e doar o stâncă. Ocolește-o și uită-te la marginea ei, până vezi nasul și bărbia.');
      return;
    }
    this.to = this.at = FACE_AT;
    this.sayAgain('Ce poză! Fruntea, nasul, buzele și bărbia: Sfinxul din Bucegi.');
    this.finishScene({
      doneText: 'Ai fotografiat fața Sfinxului!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Ai găsit fața din prima!' : 'Ai găsit fața din piatră!',
      delay: 2.6,
    });
  }

  /** @param {number} dt */
  step(dt) {
    const before = this.at;
    this.at += (this.to - this.at) * Math.min(1, dt * 6);
    this.walked += Math.abs(this.at - before);
    if (this.walked > 0.01) this.moved = true;
    this.flash = Math.max(0, this.flash - dt * 2.5);
    this.photoT += dt;
    if (!this.seen && around(this.at, FACE_AT) < NEAR * 0.7) {
      this.seen = true;
      this.sound('sparkle');
      this.sayAgain('Uite! Parcă e capul unui om, din profil: fruntea, nasul, bărbia. Fă-i o poză!');
    }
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
    const g = this.tall ? TALL : { k: 1, x0: 0, dy: 0 };
    // the mountains behind turn as Bubu walks round the rock
    const turn = this.at * 2600;
    c.save();
    c.translate(-turn, 0);
    drawWinterLandscape(c, { L: L + turn, R: R + turn, top: box.top, horizon: 330 * g.k + g.dy, t, sun: null, forest: false, clouds: 0, bottom });
    c.restore();
    drawSceneSnowfall(c, L, R, box.top, bottom, t, 16);
    c.save();
    c.translate(-g.x0 * g.k, g.dy);
    c.scale(g.k, g.k);
    // two small carved rocks further off, passing as she walks
    for (const [k, dist] of [[0, 0.3], [1, 0.75]]) {
      const x = ((((dist - this.at) % 1) + 1) % 1) * 1800 - 400;
      drawMushroomRock(c, x, 350, 60 + k * 30, k ? 4 : -3);
    }
    this.drawRock(c, t);
    // Bubu, looking at the rock, stepping as she walks
    const bob = Math.abs(Math.sin(this.walked * 90)) * 6;
    drawBubu(c, 180, 560 - bob, 110, Math.sin(this.walked * 90) * 0.06);
    c.save();
    c.translate(180, 560 - bob);
    drawWinterHat(c, 110);
    c.restore();
    this.drawMap(c);
    if (!this.moved) {
      drawHintPill(c, this.ctx.stage, ROCK.x, ROCK.y + 46 + Math.sin(t * 4) * 5, 'Trage spre stânga sau spre dreapta', { size: 1 / (this.view.k * g.k) });
    }
    this.drawPhoto(c);
    c.restore();
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,255,${this.flash})`;
      c.fillRect(L, box.top - 10, R - L, bottom - box.top + 20);
    }
  }

  /** The outline of the rock now, in the scene's units. @private */
  outline() {
    const f = this.faceness;
    const a = this.at * Math.PI * 2;
    // seen from elsewhere, the rock is wider or narrower, and its lumps move
    const sx = ROCK.w * (0.86 + 0.14 * Math.cos(a * 2)) ;
    return FACE.map(([fu, fv], i) => {
      const [lu, lv] = LUMP[i];
      const wob = (1 - f) * 0.05 * Math.sin(a * 3 + i * 1.7);
      const u = lu + (fu - lu) * f + wob;
      const v = lv + (fv - lv) * f;
      return [ROCK.x + u * sx, ROCK.y - v * ROCK.h];
    });
  }

  /** The Sphinx: its outline, shaded on the side away from the sun, snow on its top. @private */
  drawRock(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const pts = this.outline();
    const path = () => {
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[i + 1];
        c.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
      }
      c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      c.closePath();
    };
    // its shadow on the snow
    c.fillStyle = 'rgba(120,140,170,0.3)';
    c.beginPath();
    c.ellipse(ROCK.x + 40, ROCK.y + 6, ROCK.w * 1.1, 18, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    path();
    c.clip();
    c.fillStyle = '#958b7f';
    c.fillRect(ROCK.x - ROCK.w * 1.2, ROCK.y - ROCK.h - 20, ROCK.w * 2.4, ROCK.h + 40);
    // the shaded side turns with the walk
    const lit = Math.sin(this.at * Math.PI * 2);
    c.fillStyle = 'rgba(40,40,60,0.22)';
    if (lit > 0) c.fillRect(ROCK.x - ROCK.w * 1.2 + lit * ROCK.w * 0.8, ROCK.y - ROCK.h - 20, ROCK.w * 2.4, ROCK.h + 40);
    else c.fillRect(ROCK.x - ROCK.w * 1.2 - ROCK.w * 1.6 - lit * ROCK.w * 0.8, ROCK.y - ROCK.h - 20, ROCK.w * 2.4, ROCK.h + 40);
    // the layers of the conglomerate
    c.strokeStyle = 'rgba(70,60,45,0.25)';
    c.lineWidth = 3;
    c.beginPath();
    for (let i = 1; i < 9; i++) {
      const y = ROCK.y - (ROCK.h * i) / 9;
      c.moveTo(ROCK.x - ROCK.w * 1.2, y + Math.sin(i + this.at * 9) * 4);
      c.lineTo(ROCK.x + ROCK.w * 1.2, y - Math.sin(i * 1.3 + this.at * 9) * 4);
    }
    c.stroke();
    c.fillStyle = 'rgba(180,170,155,0.7)';
    for (let i = 0; i < 16; i++) {
      c.beginPath();
      c.arc(ROCK.x - ROCK.w + ((i * 61 + this.at * 400) % (ROCK.w * 2)), ROCK.y - 20 - ((i * 47) % (ROCK.h - 40)), 5, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    // snow on its top: along the outline's upper points
    c.fillStyle = '#f7faff';
    c.beginPath();
    const top = pts.slice(9, 14);
    c.moveTo(top[0][0] - 4, top[0][1] + 10);
    for (const [x, y] of top) c.lineTo(x, y - 8);
    for (let i = top.length - 1; i >= 0; i--) c.lineTo(top[i][0], top[i][1] + 10 + (i % 2) * 8);
    c.closePath();
    c.fill();
    c.beginPath();
    c.ellipse(ROCK.x + 20, ROCK.y + 2, ROCK.w * 1.05, 16, 0, Math.PI, Math.PI * 2);
    c.fill();
    // once seen, the face shows: a soft glow along the profile, the hollow of the eye
    if (this.seen) {
      const f = this.faceness;
      c.strokeStyle = `rgba(255,207,63,${0.7 * f * (0.6 + 0.4 * Math.sin(t * 3))})`;
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(pts[2][0], pts[2][1]);
      for (let i = 3; i <= 9; i++) c.lineTo(pts[i][0], pts[i][1]);
      c.stroke();
      c.fillStyle = `rgba(60,50,40,${0.5 * f})`;
      c.beginPath();
      c.ellipse(pts[8][0] + 46, pts[8][1] + 6, 14, 6, -0.2, 0, Math.PI * 2);
      c.fill();
    }
  }

  /** The small map seen from above: the rock, the path round it, Bubu on it. @private @param {CanvasRenderingContext2D} c */
  drawMap(c) {
    const { x, y, r } = this.tall ? MAP_TALL : MAP;
    fillRoundRect(c, x - r - 22, y - r - 34, (r + 22) * 2, (r + 22) * 2 + 24, 16, 'rgba(251,244,226,0.95)');
    this.font(c, 13, 800);
    c.fillStyle = '#4a3a2a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Văzut de sus', x, y - r - 18);
    c.strokeStyle = 'rgba(110,100,85,0.5)';
    c.setLineDash([5, 6]);
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, r * 0.72, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#958b7f';
    c.beginPath();
    c.ellipse(x, y, r * 0.3, r * 0.22, 0.4, 0, Math.PI * 2);
    c.fill();
    // Bubu's place on the path (0: in front, below on the map)
    const a = Math.PI / 2 - this.at * Math.PI * 2;
    const bx = x + Math.cos(a) * r * 0.72;
    const by = y + Math.sin(a) * r * 0.72;
    c.fillStyle = '#d32f2f';
    c.beginPath();
    c.arc(bx, by, 9, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#1b1b1b';
    c.beginPath();
    c.arc(bx, by, 3, 0, Math.PI * 2);
    c.fill();
  }

  /** The photo, shown for a moment after it is taken. @private @param {CanvasRenderingContext2D} c */
  drawPhoto(c) {
    if (this.photoT > 2.6) return;
    const k = Math.min(1, this.photoT * 3);
    const w = 300;
    const h = 250;
    const x = ROCK.x - w / 2 + 40;
    const y = 60;
    c.save();
    c.globalAlpha = k;
    c.translate(x + w / 2, y + h / 2);
    c.rotate(0.05);
    fillRoundRect(c, -w / 2, -h / 2, w, h, 8, '#ffffff');
    c.fillStyle = '#c5d8ec';
    c.fillRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 70);
    // the rock in small
    const pts = this.outline();
    c.save();
    c.beginPath();
    c.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 70);
    c.clip();
    c.translate(0, -h / 2 + 14 + (h - 70) - 6);
    c.scale(0.5, 0.5);
    c.translate(-ROCK.x, -ROCK.y);
    c.fillStyle = '#7b7266';
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (const [px, py] of pts) c.lineTo(px, py);
    c.closePath();
    c.fill();
    c.restore();
    this.font(c, 17, 800);
    c.fillStyle = '#2b3a2a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(around(this.at, FACE_AT) <= NEAR ? 'Sfinxul · 2216 m' : 'O stâncă…', 0, h / 2 - 28);
    c.restore();
  }
}
