/**
 * @file Stop mission "Fotografia portalului" (the balconies of Cetățile
 * Ponorului): from the viewpoint, the child photographs the huge portal of
 * the cave. The camera starts zoomed in, so only white rock fills the
 * viewfinder; the child zooms out ("Depărtează") until the whole portal
 * fits in the photo, then takes it. A hiker at the foot of the portal,
 * no bigger than an ant, shows how big it is.
 *
 * A photo that cuts the portal is a gentle mistake (the photo comes out,
 * and Bubu says what is missing); zooming out more than needed still gives
 * a good photo, only a smaller portal.
 *
 * Configuration (besides id/title/text): fact.
 */

import { approach } from '../../../shared/js/core/math.js';
import { fillCircle, fillRoundRect, roundRectPath } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { el } from '../../../shared/js/ui/dom.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { LIMESTONE, drawSpruce } from '../world/biomes/summer.js';
import { drawDriftingClouds, drawLandscape, drawMeadow, drawMeadowLife, drawSky, drawSparkles, drawStone, fillProfile } from '../gfx/scenery.js';
import { choiceButton } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 640;
/** The viewfinder, in design units. */
const FRAME = { x: 40, y: 30, w: 920, h: 580 };
/** The zoom steps of the camera (scale of the picture); the first ones cut the portal. */
const ZOOMS = [2.4, 1.7, 1.2, 0.74, 0.55];
/** What must be in the photo: the portal with its rim, in picture units around its middle. */
const PORTAL_BOX = { left: -270, right: 270, top: -390, bottom: 350 };
/** Seconds the photo stays shown. */
const SHOW = 2.2;

export class PortalPhotoMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.level = 0;
    this.scale = ZOOMS[0];
    this.flash = 0;
    /** Seconds since the last photo (Infinity: none shown). */
    this.photoT = Infinity;
    /** @type {HTMLButtonElement[]} */
    this.buttons = [];
  }

  begin() {
    const out = choiceButton('Depărtează', { icon: '➖', onPick: () => this.zoom(1) });
    const zin = choiceButton('Apropie', { icon: '➕', onPick: () => this.zoom(-1) });
    const shoot = choiceButton('Fotografiază', { icon: '📸', onPick: () => this.shoot() });
    zin.disabled = true;
    this.buttons = [zin, out, shoot];
    this.say('Văd numai piatră! Apasă „Depărtează” până se vede tot portalul.', [el('div', { class: 'hike-choices' }, this.buttons)]);
  }

  /** @override The button to press: zoom out until the portal fits, then the photo. */
  guide() {
    const ready = this.fits(ZOOMS[this.level]);
    return { id: ready ? 'photo' : 'zoom', nodes: [this.buttons[ready ? 2 : 1]], always: ready };
  }

  /** @override */
  solution() {
    return this.guide();
  }

  /** Does the whole portal fit in the viewfinder at a zoom? @param {number} s */
  fits(s) {
    return (PORTAL_BOX.right - PORTAL_BOX.left) * s <= FRAME.w && (PORTAL_BOX.bottom - PORTAL_BOX.top) * s <= FRAME.h;
  }

  /**
   * @private
   * @param {number} d  +1 out, −1 in
   */
  zoom(d) {
    if (this.locked || this.photoT < SHOW) return;
    const next = Math.max(0, Math.min(ZOOMS.length - 1, this.level + d));
    if (next === this.level) return;
    this.level = next;
    this.sound('tock');
    this.buttons[0].disabled = next === 0;
    this.buttons[1].disabled = next === ZOOMS.length - 1;
    this.sayAgain(this.fits(ZOOMS[next]) ? 'Acum se vede tot portalul. Fă poza!' : 'Se vede doar o parte. Mai depărtează!');
  }

  /** @private */
  shoot() {
    if (this.locked || this.photoT < SHOW) return;
    this.flash = 1;
    this.photoT = 0;
    this.sound('shutter');
    if (!this.fits(ZOOMS[this.level])) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain('Poza a tăiat portalul. Apasă „Depărtează”.');
      return;
    }
    const best = this.level === 3;
    this.sayAgain(best ? 'Ce poză frumoasă! Portalul umple toată fotografia.' : 'Se vede tot portalul! E cam mic în poză, dar e întreg.');
    this.finishScene({
      doneText: 'Portalul a încăput tot în poză!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Prima poză a ieșit perfectă!' : 'Ai prins tot portalul în poză!',
      delay: SHOW,
    });
  }

  /** @param {number} dt */
  step(dt) {
    this.scale = approach(this.scale, ZOOMS[this.level], 4, dt);
    this.flash = Math.max(0, this.flash - dt * 2.5);
    this.photoT += dt;
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#86c3f0';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const box = this.visible();
    const time = this.time;
    // the view from the balcony: the plateau of Padiș with its spruce forests, round the camera
    drawLandscape(c, { L: box.left, R: box.right, top: box.top, horizon: H * 0.55, t: time, sun: [box.left + 140, box.top + 120], lifeTo: box.bottom });
    drawBalcony(c, box.left, box.right, H - 30);
    drawCameraBody(c, time);
    c.save();
    c.beginPath();
    c.rect(FRAME.x, FRAME.y, FRAME.w, FRAME.h);
    c.clip();
    c.translate(FRAME.x + FRAME.w / 2, FRAME.y + FRAME.h / 2);
    c.scale(this.scale, this.scale);
    // zoomed in, the camera points at the rock beside the portal; it turns to the portal as it zooms out
    const t = Math.max(0, Math.min(1, (this.scale - ZOOMS[3]) / (ZOOMS[0] - ZOOMS[3])));
    c.translate(-380 * t, 120 * t);
    drawPortalView(c, time);
    c.restore();
    // the viewfinder's corners and its middle cross
    c.strokeStyle = 'rgba(255,255,255,0.9)';
    c.lineWidth = 5;
    const L = 50;
    const { x, y, w, h } = FRAME;
    c.beginPath();
    for (const [cx, cy, sx, sy] of [[x + 16, y + 16, 1, 1], [x + w - 16, y + 16, -1, 1], [x + 16, y + h - 16, 1, -1], [x + w - 16, y + h - 16, -1, -1]]) {
      c.moveTo(cx, cy + L * sy);
      c.lineTo(cx, cy);
      c.lineTo(cx + L * sx, cy);
    }
    c.moveTo(x + w / 2 - 18, y + h / 2);
    c.lineTo(x + w / 2 + 18, y + h / 2);
    c.moveTo(x + w / 2, y + h / 2 - 18);
    c.lineTo(x + w / 2, y + h / 2 + 18);
    c.stroke();
    // the zoom steps
    for (let i = 0; i < ZOOMS.length; i++) {
      c.fillStyle = i === this.level ? '#ffcf3f' : 'rgba(255,255,255,0.45)';
      fillCircle(c, x + w - 40 - (ZOOMS.length - 1 - i) * 26, y + h - 40, 8);
    }
    // Bubu peeks into the corner, behind the camera
    drawBubu(c, 60, H - 40, 120, -0.25);
    // a photo that cuts the portal: red edges where it is cut
    if (this.photoT < SHOW && !this.fits(ZOOMS[this.level])) {
      c.strokeStyle = 'rgba(229,57,53,0.85)';
      c.lineWidth = 10;
      c.strokeRect(x + 5, y + 5, w - 10, h - 10);
    }
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,255,${this.flash})`;
      c.fillRect(0, 0, W, H);
    }
  }
}

/**
 * The cliff of Cetățile Ponorului with its portal, seen from the balcony,
 * in picture units round the portal's middle: the white limestone in the
 * sun, with grey and ochre streaks, ledges of moss and small trees; the
 * dark opening (about 720 units tall: some 70 m) with the cold mist of the
 * cave in it; the brook coming out, sparkling; spruces, boulders and
 * flowers at its foot, and a hiker (1.7 m) for scale.
 * @param {CanvasRenderingContext2D} c
 * @param {number} t
 */
function drawPortalView(c, t) {
  // the sky, with clouds drifting, and the forest over the cliff
  drawSky(c, -1500, 1500, -1500, -380, 'day');
  drawDriftingClouds(c, -1500, 1500, -900, t, { count: 7, band: 300, size: 1.3 });
  fillProfile(c, -1500, 1500, x => -450 + 18 * Math.sin(x / 120), '#3c7a45');
  for (let i = -32; i <= 32; i++) drawSpruce(c, i * 46 + ((i * 17) % 13), -404 + Math.abs(i % 3) * 6, 110 + ((i * 37) % 50), i % 3 ? 'mid' : 'near');
  // the cliff: limestone lit from the left, shading to the right
  const rock = c.createLinearGradient(-1500, 0, 1500, 0);
  rock.addColorStop(0, '#f2eee4');
  rock.addColorStop(0.45, LIMESTONE.light);
  rock.addColorStop(1, '#bdb5a2');
  c.fillStyle = rock;
  c.beginPath();
  c.moveTo(-1500, -420);
  for (let x = -1500; x <= 1500; x += 40) c.lineTo(x, -420 + 10 * Math.sin(x / 37));
  c.lineTo(1500, 360);
  c.lineTo(-1500, 360);
  c.closePath();
  c.fill();
  // streaks running down the rock: grey where water runs, ochre where iron stains it
  for (let i = 0; i < 26; i++) {
    const x = -1450 + i * 116 + ((i * 53) % 61);
    const w = 14 + ((i * 29) % 44);
    const top = -420 + ((i * 71) % 140);
    const g = c.createLinearGradient(0, top, 0, 360);
    const col = i % 4 === 0 ? '196,160,110' : i % 3 === 0 ? '120,120,115' : '170,162,145';
    g.addColorStop(0, `rgba(${col},0.75)`);
    g.addColorStop(1, `rgba(${col},0.1)`);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x, top);
    c.quadraticCurveTo(x + w, top + 120, x + w * 0.7, 360);
    c.lineTo(x - w * 0.3, 360);
    c.closePath();
    c.fill();
  }
  // the layers of the rock
  c.strokeStyle = 'rgba(120,110,95,0.45)';
  c.lineWidth = 3;
  for (let y = -360; y < 340; y += 95) {
    c.beginPath();
    c.moveTo(-1500, y);
    for (let x = -1500; x <= 1500; x += 60) c.lineTo(x, y + Math.sin(x * 0.011 + y) * 14);
    c.stroke();
  }
  // ledges with moss, grass and small spruces clinging to the rock
  for (const [x, y, w] of [[-760, -230, 120], [-520, 60, 90], [420, -280, 110], [640, -40, 140], [-980, 150, 130], [900, 180, 120], [-340, -330, 70]]) {
    c.fillStyle = '#6aa548';
    c.beginPath();
    c.ellipse(x, y, w, 14, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = 'rgba(70,120,50,0.5)';
    c.beginPath();
    c.ellipse(x, y + 4, w * 0.9, 8, 0, 0, Math.PI);
    c.fill();
    drawSpruce(c, x - w * 0.4, y, 50 + (w % 30), 'near');
    drawSpruce(c, x + w * 0.3, y, 34 + (w % 20), 'mid');
  }
  // the portal: the deep shade round its rim, then the dark opening
  c.fillStyle = 'rgba(120,108,88,0.85)';
  portalPath(c, 1.12);
  c.fill();
  const g = c.createLinearGradient(0, -360, 0, 330);
  g.addColorStop(0, '#120f0c');
  g.addColorStop(0.7, '#2a241d');
  g.addColorStop(1, '#4a4033');
  c.fillStyle = g;
  portalPath(c, 1);
  c.fill();
  // inside: a lit edge on the left, the boulders on the cave floor, the cold mist moving
  c.save();
  portalPath(c, 1);
  c.clip();
  c.fillStyle = 'rgba(230,220,200,0.18)';
  c.beginPath();
  c.ellipse(-190, 0, 60, 380, 0, 0, Math.PI * 2);
  c.fill();
  for (const [x, w] of [[-120, 60], [-20, 40], [90, 70], [150, 40]]) drawStone(c, x, 336, w * 1.4, w * 0.8, { tone: 'lime' });
  for (let i = 0; i < 4; i++) {
    const mx = ((t * 14 + i * 120) % 500) - 250;
    c.fillStyle = 'rgba(220,230,240,0.10)';
    c.beginPath();
    c.ellipse(mx, 250 - i * 60, 160, 40, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
  // the ground at the foot, the brook coming out of the cave and running to us
  drawMeadow(c, -1500, 1500, x => 340 + 6 * Math.sin(x / 80), { colours: ['#9ccc66', '#79b34f', '#4f8f3a'], bottom: 900 });
  const brook = c.createLinearGradient(0, 330, 0, 700);
  brook.addColorStop(0, '#5fb0e6');
  brook.addColorStop(1, '#2f7fc0');
  c.fillStyle = brook;
  c.beginPath();
  c.moveTo(-60, 332);
  c.quadraticCurveTo(-10, 318, 50, 332);
  c.bezierCurveTo(140, 420, 60, 520, 200, 700);
  c.lineTo(-120, 700);
  c.bezierCurveTo(-60, 520, -180, 420, -60, 332);
  c.closePath();
  c.fill();
  drawSparkles(c, 20, 470, 70, 120, t, 10);
  for (const [x, w, h] of [[-250, 90, 60], [210, 80, 48], [290, 50, 30], [-330, 50, 30], [120, 60, 34], [-150, 48, 26]]) drawStone(c, x, 352, w, h, { tone: 'lime', moss: true });
  for (const [x, s] of [[-430, 110], [-520, 150], [-640, 130], [380, 120], [470, 160], [600, 140], [-760, 170], [760, 170]]) drawSpruce(c, x, 360, s, 'near');
  drawMeadowLife(c, -900, 900, 370, 640, t, { count: 50, keep: (x, y) => Math.abs(x - (y - 330) * 0.1 - 30) > 140 });
  // a hiker by the brook, in a red jacket: tiny next to a portal over 70 m tall
  c.fillStyle = '#e53935';
  c.fillRect(-186, 318, 10, 13);
  c.fillStyle = '#1f3f8f';
  c.fillRect(-186, 331, 4, 11);
  c.fillRect(-180, 331, 4, 11);
  c.fillStyle = '#f2c9a0';
  fillCircle(c, -181, 313, 5);
  c.fillStyle = '#ffb300';
  c.fillRect(-190, 316, 4, 10);
}

/**
 * The wooden railing of the balcony, in front of everything: posts, two
 * rails, the grain of the wood, and the planks of the floor below.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} y  the top of the rail
 */
function drawBalcony(c, L, R, y) {
  const deck = c.createLinearGradient(0, y + 60, 0, y + 400);
  deck.addColorStop(0, '#a87a4c');
  deck.addColorStop(1, '#6f4a2a');
  c.fillStyle = deck;
  c.fillRect(L, y + 60, R - L, 400);
  c.strokeStyle = 'rgba(60,35,15,0.45)';
  c.lineWidth = 3;
  for (let k = 0; k < 6; k++) {
    c.beginPath();
    c.moveTo(L, y + 80 + k * 30);
    c.lineTo(R, y + 80 + k * 30);
    c.stroke();
  }
  for (let x = Math.floor(L / 120) * 120; x < R + 120; x += 120) {
    fillRoundRect(c, x - 9, y - 10, 18, 80, 4, '#7a5030');
    c.fillStyle = 'rgba(255,230,190,0.25)';
    c.fillRect(x - 7, y - 8, 4, 76);
  }
  for (const [dy, h] of [[0, 16], [34, 12]]) {
    fillRoundRect(c, L - 10, y + dy, R - L + 20, h, 6, '#946238');
    c.fillStyle = 'rgba(255,230,190,0.3)';
    c.fillRect(L, y + dy + 2, R - L, 3);
  }
}

/**
 * The camera held up: a black body with a leather grip, a lens ring
 * round the viewfinder, the brand plate and the round shutter button.
 * @param {CanvasRenderingContext2D} c
 * @param {number} t
 */
function drawCameraBody(c, t) {
  c.fillStyle = 'rgba(0,0,0,0.3)';
  c.beginPath();
  roundRectPath(c, 8, 14, W, H, 44);
  c.fill();
  const body = c.createLinearGradient(0, 0, 0, H);
  body.addColorStop(0, '#3a4048');
  body.addColorStop(0.5, '#23272d');
  body.addColorStop(1, '#16191d');
  fillRoundRect(c, 0, 0, W, H, 40, /** @type {any} */ (body));
  // the leather of the grip, dotted
  c.fillStyle = 'rgba(255,255,255,0.05)';
  for (let y = 20; y < H - 20; y += 10) for (let x = 6 + ((y / 10) % 2) * 5; x < 34; x += 10) fillCircle(c, x, y, 1.6);
  // the silver top edge and the brand plate
  fillRoundRect(c, 60, -22, 220, 30, 10, '#9aa3ad');
  fillRoundRect(c, 60, -22, 220, 12, 8, '#c9d0d7');
  c.fillStyle = '#2b2f35';
  c.font = '800 16px "Baloo 2", system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('BUBU · FOTO', 170, -6);
  // the shutter button, red, with a soft blink
  fillRoundRect(c, W - 150, -26, 90, 30, 10, '#9aa3ad');
  c.fillStyle = '#d93a2f';
  fillCircle(c, W - 105, -26, 16);
  c.fillStyle = 'rgba(255,255,255,0.45)';
  fillCircle(c, W - 110, -31, 5);
  c.fillStyle = `rgba(255,80,60,${0.5 + 0.5 * Math.sin(t * 4)})`;
  fillCircle(c, W - 40, 18, 5);
  // the ring round the viewfinder
  c.strokeStyle = '#4c535c';
  c.lineWidth = 10;
  c.strokeRect(FRAME.x - 6, FRAME.y - 6, FRAME.w + 12, FRAME.h + 12);
}

/**
 * The outline of the portal: a tall, uneven arch.
 * @param {CanvasRenderingContext2D} c
 * @param {number} k  1 = the opening, more = the shadow round it
 */
function portalPath(c, k) {
  c.beginPath();
  c.moveTo(-200 * k, 340);
  c.bezierCurveTo(-230 * k, 120, -200 * k, -250 * k, -40 * k, -360 * k);
  c.bezierCurveTo(40 * k, -390 * k, 150 * k, -330 * k, 190 * k, -180 * k);
  c.bezierCurveTo(230 * k, 0, 200 * k, 200, 215 * k, 340);
  c.closePath();
}
