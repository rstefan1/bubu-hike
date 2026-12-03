/**
 * @file Travel mission "Floarea de colț" (Lacul Bucura → Lacul Ana): the
 * Retezat photo for Bubu's herbarium. On the rocky ledges by the trail grow
 * white flowers, and among them, here and there, the edelweiss: a star of
 * woolly, grey-white points round a little yellow heart. At three places
 * Bubu stops by three white flowers (a daisy, a yarrow, an edelweiss, in an
 * order that changes); the child finds the edelweiss and touches it, and
 * Bubu photographs it: it is protected, so it is never picked.
 *
 * Another flower is a gentle mistake, told by its name.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';
import { shuffled } from './kit/shuffle.js';

/** The flowers of each place, in order. */
const LAYOUTS = [
  ['daisy', 'edelweiss', 'yarrow'],
  ['yarrow', 'daisy', 'edelweiss'],
  ['edelweiss', 'yarrow', 'daisy'],
];
const NAMES = { daisy: 'E o margaretă', yarrow: 'E o coada-șoricelului' };
const SPREAD = 115;

export class EdelweissMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 3, ahead: 200, minSpacing: 2200, closeUp: { left: -230, right: 370, top: -300, bottom: 160 } });
    this.icon = '📷';
    this.flash = 0;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    // the places come in a new order, and their shapes stand in a new order, every time
    this.layouts ??= shuffled(LAYOUTS);
    spot.data.layout = shuffled(this.layouts[spot.index % this.layouts.length]);
    spot.data.wrong = -1;
    spot.data.wrongT = 9;
    return spot;
  }

  /** A flower of a place. @param {number} x @param {number} i */
  flowerAt(x, i) {
    const fx = x + (i - 0.5) * SPREAD;
    return { x: fx, y: this.groundY(fx) - 30 };
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   */
  tapSpot(spot, p, x) {
    const k = Math.max(1, this.ui * 0.8);
    for (let i = 0; i < 3; i++) {
      const f = this.flowerAt(x, i);
      if (Math.abs(p.x - f.x) > 60 * k || p.y < f.y - 170 * k || p.y > f.y + 40) continue;
      const kind = spot.data.layout[i];
      if (kind === 'edelweiss') {
        this.flash = 1;
        this.sound('shutter', f.x);
        this.done(spot);
        if (this.spots.filter(q => q.state === 'done').length < this.spots.length) this.ctx.hud.announce('Floarea de colț!', 'Poza e în ierbar. Floarea rămâne pe stâncă.', 'Ierbarul lui Bubu', 3);
      } else {
        this.mistakes += 1;
        spot.data.wrong = i;
        spot.data.wrongT = 0;
        this.oops();
        this.ctx.hud.announce(NAMES[/** @type {'daisy' | 'yarrow'} */ (kind)], 'Floarea de colț are petale ca o stea, pufoase, alb-cenușii.', 'Floarea de colț', 3.2);
      }
      return true;
    }
    return false;
  }

  /** @param {number} dt */
  tick(dt) {
    this.flash = Math.max(0, this.flash - dt * 3);
    for (const s of this.spots) s.data.wrongT += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai recunoscut floarea de colț de fiecare dată!' : 'Ai fotografiat florile de colț pentru ierbar!',
    };
  }

  /**
   * The rocky ledge and its three white flowers.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   */
  drawSpotBehind(c, spot, x) {
    for (let i = 0; i < 3; i++) {
      const f = this.flowerAt(x, i);
      c.fillStyle = '#8d949b';
      c.beginPath();
      c.ellipse(f.x, f.y + 22, 70, 24, 0, Math.PI, 0);
      c.fill();
      const shake = spot.data.wrong === i && spot.data.wrongT < 0.45 ? Math.sin(spot.data.wrongT * 40) * 5 : 0;
      const done = spot.state === 'done' && spot.data.layout[i] === 'edelweiss';
      drawWhiteFlower(c, spot.data.layout[i], f.x + shake, f.y + 10, 1.5);
      if (done) {
        c.fillStyle = '#2e9d57';
        fillCircle(c, f.x + 50, f.y - 140, 10);
      }
    }
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (s && s.state === 'here') {
      const x = this.screenX(s.at) + SPREAD * 0.5;
      this.note(c, x, this.groundY(x) - 220, 'Care e floarea de colț?');
    }
    // the album of this hike's herbarium, under the HUD on the right
    const k = this.ctx.stage.zoomedUi;
    const { left, right } = this.visibleX();
    const top = this.skyTop();
    const w = 64 * k;
    this.spots.forEach((q, i) => {
      const px = right - 16 * k - (this.spots.length - i) * (w + 8 * k);
      fillRoundRect(c, px, top, w, w * 1.18, 6 * k, q.state === 'done' ? '#ffffff' : 'rgba(255,255,255,0.35)');
      if (q.state !== 'done') return;
      c.fillStyle = '#9aa3aa';
      c.fillRect(px + 5 * k, top + 5 * k, w - 10 * k, w - 10 * k);
      drawWhiteFlower(c, 'edelweiss', px + w / 2, top + w - 10 * k, 0.38 * k);
    });
    if (this.flash > 0) {
      const stage = this.ctx.stage;
      c.fillStyle = `rgba(255,255,255,${0.6 * this.flash})`;
      c.fillRect(left, stage.viewTop - 300, right - left, stage.viewBottom - stage.viewTop + 600);
    }
  }
}

/**
 * A white mountain flower on its stem: the edelweiss, a daisy or a yarrow.
 * @param {CanvasRenderingContext2D} c
 * @param {string} kind
 * @param {number} x
 * @param {number} y  its foot
 * @param {number} s
 */
function drawWhiteFlower(c, kind, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = kind === 'edelweiss' ? '#8fa08a' : '#4c8c3a';
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, -70);
  c.stroke();
  if (kind === 'edelweiss') {
    // woolly grey-green leaves, then the star of pointed, felted bracts
    c.fillStyle = '#b9c4b4';
    for (const side of [-1, 1]) {
      c.beginPath();
      c.ellipse(side * 16, -24, 18, 6, side * -0.5, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#eef0ea';
    for (let j = 0; j < 7; j++) {
      const a = (j / 7) * Math.PI * 2 - Math.PI / 2;
      c.beginPath();
      c.moveTo(Math.cos(a - 0.35) * 10, -76 + Math.sin(a - 0.35) * 10);
      c.lineTo(Math.cos(a) * 38, -76 + Math.sin(a) * 38);
      c.lineTo(Math.cos(a + 0.35) * 10, -76 + Math.sin(a + 0.35) * 10);
      c.closePath();
      c.fill();
    }
    c.strokeStyle = '#c9cec4';
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = '#e8d38a';
    for (const [dx, dy] of [[0, 0], [-6, -4], [6, -4], [-4, 6], [5, 5]]) fillCircle(c, dx, -76 + dy, 4);
  } else if (kind === 'daisy') {
    c.fillStyle = '#ffffff';
    for (let j = 0; j < 14; j++) {
      const a = (j / 14) * Math.PI * 2;
      c.beginPath();
      c.ellipse(Math.cos(a) * 20, -76 + Math.sin(a) * 20, 13, 5, a, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#f2c230';
    fillCircle(c, 0, -76, 10);
  } else {
    // yarrow: a flat crown of many tiny white flowers
    c.lineWidth = 3;
    c.beginPath();
    for (const dx of [-22, -10, 0, 12, 22]) {
      c.moveTo(0, -60);
      c.lineTo(dx, -80);
    }
    c.stroke();
    c.fillStyle = '#fbfbf5';
    for (let j = 0; j < 22; j++) fillCircle(c, -26 + (j % 8) * 7.5, -84 - Math.floor(j / 8) * 6 + (j % 2) * 2, 4.5);
  }
  c.restore();
}
