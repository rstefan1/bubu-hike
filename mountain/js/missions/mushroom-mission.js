/**
 * @file Travel mission "Ciuperca din carte" (the tunnels → Podul Beiului,
 * from the gorge into the riverside forest): by the trail grows a mushroom
 * that looks just like the good one in Bubu's guide. Bubu stops and holds
 * the guide up next to it, on a card: the child finds the four differences
 * on the mushroom from the trail (the colour of its cap, its gills, the
 * skirt on its stem, the cup round its foot), touching each. The lesson:
 * two mushrooms can look alike and one of them be poisonous, so on a hike
 * we never pick mushrooms; we look at them and leave them.
 *
 * A touch on the card that is not a difference gets a hint (what to
 * compare); many such touches cost a star.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawCard, drawCardText } from './kit/card.js';
import { TrailStopsMission } from './kit/trail-stops.js';

const CARD = { w: 600, h: 400 };
/** The two mushrooms on the card: the guide's on the left, the trail's on the right. */
const BOOK_X = 160;
const TRAIL_X = 440;
/** The differences, on the trail's mushroom: where to touch (card units), and their names. */
const DIFFS = [
  { id: 'cap', x: TRAIL_X, y: 150, r: 70, name: 'pălăria verzuie' },
  { id: 'gills', x: TRAIL_X, y: 196, r: 34, name: 'lamelele albe' },
  { id: 'ring', x: TRAIL_X, y: 238, r: 30, name: 'inelul ca o fustiță' },
  { id: 'cup', x: TRAIL_X, y: 318, r: 40, name: 'paharul de la picior' },
];

export class MushroomMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 240, minSpacing: 1500, closeUp: { left: -260, right: 240, top: -330, bottom: 150 } });
    this.icon = '🍄';
    /** @type {Set<string>} */
    this.found = new Set();
    /** @type {{x: number, y: number, k: number} | null} where the card was drawn last */
    this.view = null;
    this.endDelay = 1.2;
  }

  counter() {
    this.ctx.hud.setCounter(this.icon, this.found?.size ?? 0, DIFFS.length);
  }

  /** @param {{x: number, y: number}} p */
  tapAny(p) {
    const s = this.current;
    if (!s || s.state !== 'here' || !this.view || this.found.size === DIFFS.length) return false;
    const q = this.inCard(p, this.view);
    if (q.x < 0 || q.y < 0 || q.x > CARD.w || q.y > CARD.h) return false;
    const margin = 8 * this.cardPx(this.view);
    const d = DIFFS.find(x => !this.found.has(x.id) && Math.hypot(q.x - x.x, q.y - x.y) < x.r + margin);
    if (d) {
      this.found.add(d.id);
      this.sound('sparkle');
      this.counter();
      if (this.found.size < DIFFS.length) this.ctx.hud.announce('O diferență!', `Ciuperca de lângă potecă are ${d.name}.`, this.config.title, 2.4);
      else {
        this.ctx.hud.announce('Seamănă, dar nu e la fel!', 'Ciuperca de lângă potecă e otrăvitoare. Nu culegem ciuperci: le privim și le lăsăm acolo.', this.config.title, 4);
        this.later(() => this.done(s), 2200);
      }
    } else if (q.x > TRAIL_X - 140 || q.x < BOOK_X + 140) {
      this.mistakes += 1;
      this.oops();
      this.ctx.hud.announce('Mai caută', 'Compară-le de sus până jos: pălăria, lamelele de sub ea, inelul de pe picior, piciorul.', this.config.title, 3.4);
    }
    return true;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 4, 1),
      text: 'Ai văzut că două ciuperci care seamănă pot fi foarte diferite!',
    };
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    this.view = null;
    if (!s || s.state !== 'here') return;
    const v = this.cardView(CARD.w, CARD.h);
    this.view = v;
    const per = this.cardPx(v);
    c.save();
    c.translate(v.x, v.y);
    c.scale(v.k, v.k);
    drawCard(c, CARD.w, CARD.h, this.config.title);
    // the guide's page on the left, the trail on the right
    fillRoundRect(c, 30, 70, 260, 310, 10, '#f3e7c6');
    fillRoundRect(c, 310, 70, 260, 310, 10, '#e7efd9');
    drawCardText(c, 'În carte: bună', BOOK_X, 92, 240, per, { size: 22, minPx: 13, color: '#2e6b2e' });
    drawCardText(c, 'Lângă potecă', TRAIL_X, 92, 240, per, { size: 22, minPx: 13, color: '#6b3a2a' });
    drawMushroom(c, BOOK_X, 340, false);
    drawMushroom(c, TRAIL_X, 340, true);
    // the differences found, ringed in red
    c.strokeStyle = '#d32f2f';
    c.lineWidth = 4;
    for (const d of DIFFS) {
      if (!this.found.has(d.id)) continue;
      c.beginPath();
      c.ellipse(d.x, d.y, d.r + 6, Math.max(18, d.r * 0.7), 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }

  /**
   * The mushroom by the trail, in the leaves.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    c.save();
    c.translate(x + 30, y - 14);
    c.scale(0.32, 0.32);
    drawMushroom(c, 0, 0, true);
    c.restore();
    if (spot.state === 'coming' && spot === this.current) {
      c.strokeStyle = `rgba(255,207,63,${0.4 + 0.3 * Math.sin(this.time * 4)})`;
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(x + 30, y - 40, 44, 52, 0, 0, Math.PI * 2);
      c.stroke();
    }
  }
}

/**
 * A mushroom standing on (x, y), about 260 tall: the good one of the guide
 * (a brown cap, pink-brown gills, a thin ring, a plain foot), or the
 * poisonous look-alike (a greenish cap, white gills, a skirt-like ring, a
 * cup round its foot).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {boolean} bad
 */
function drawMushroom(c, x, y, bad) {
  // the stem
  c.fillStyle = '#f2ece0';
  c.beginPath();
  c.moveTo(x - 16, y - 20);
  c.lineTo(x - 12, y - 150);
  c.lineTo(x + 12, y - 150);
  c.lineTo(x + 16, y - 20);
  c.closePath();
  c.fill();
  // the foot: plain, or in a cup (volva)
  if (bad) {
    c.fillStyle = '#e8e0cc';
    c.beginPath();
    c.moveTo(x - 34, y - 2);
    c.quadraticCurveTo(x - 36, y - 46, x - 14, y - 40);
    c.lineTo(x + 14, y - 40);
    c.quadraticCurveTo(x + 36, y - 46, x + 34, y - 2);
    c.closePath();
    c.fill();
    c.strokeStyle = '#c8bda4';
    c.lineWidth = 2;
    c.stroke();
  } else {
    c.fillStyle = '#efe7d6';
    c.beginPath();
    c.ellipse(x, y - 14, 20, 14, 0, 0, Math.PI * 2);
    c.fill();
  }
  // the ring on the stem: thin, or a hanging skirt
  c.fillStyle = bad ? '#fbf8f0' : '#e6dcc8';
  c.beginPath();
  if (bad) {
    c.moveTo(x - 14, y - 112);
    c.quadraticCurveTo(x - 30, y - 92, x - 24, y - 82);
    c.lineTo(x + 24, y - 82);
    c.quadraticCurveTo(x + 30, y - 92, x + 14, y - 112);
  } else {
    c.ellipse(x, y - 110, 16, 4, 0, 0, Math.PI * 2);
  }
  c.fill();
  // the gills under the cap
  c.fillStyle = bad ? '#fbfaf5' : '#b77d6a';
  c.beginPath();
  c.ellipse(x, y - 148, 70, 14, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = bad ? '#e3e0d6' : '#8f5a4a';
  c.lineWidth = 1.4;
  for (let k = -6; k <= 6; k++) {
    c.beginPath();
    c.moveTo(x + k * 10, y - 142);
    c.lineTo(x + k * 7, y - 154);
    c.stroke();
  }
  // the cap
  c.fillStyle = bad ? '#a8b26a' : '#a5753f';
  c.beginPath();
  c.moveTo(x - 80, y - 150);
  c.quadraticCurveTo(x - 78, y - 218, x, y - 222);
  c.quadraticCurveTo(x + 78, y - 218, x + 80, y - 150);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.beginPath();
  c.ellipse(x - 26, y - 196, 22, 9, -0.3, 0, Math.PI * 2);
  c.fill();
}
