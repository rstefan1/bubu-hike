/**
 * @file Travel mission "Etajele de vegetație" (Poiana Pelegii → Lacul
 * Lia): the trail climbs out of the spruce forest into the dwarf pines,
 * and the mission goes along with it: four small boards of the park stand
 * by the trail, each with the mountain cut in half and four bands from its
 * foot to its top. At each board one band glows, with its altitude, and
 * the child names what grows there with the buttons (beech, spruce, dwarf
 * pine, alpine meadow); the band fills with it. The boards stand where the
 * landscape matches: the first two in the forest (the beeches down in the
 * valley below, the spruces all around), the last two among the dwarf
 * pines (the dwarf pines all around, the alpine meadows up on the crests).
 * The places are in the mission's data (`at`), matching the hike's biomes.
 *
 * A wrong answer is a gentle mistake, with a hint (the higher, the colder:
 * the trees get smaller, then stop).
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The bands, from the foot up: what grows there, its altitude, a hint, and where to look from the trail. */
const BANDS = [
  { id: 'beech', alt: 'până la 1300 m', hint: 'Jos, unde e mai cald, cresc copaci cu frunze late, care toamna se îngălbenesc.', ask: 'Ce crește jos, în vale?' },
  { id: 'spruce', alt: '1300 – 1800 m', hint: 'Uită-te în jur: copaci înalți, cu ace, verzi și iarna.', ask: 'Ce crește aici, în jurul nostru?' },
  { id: 'pine', alt: '1800 – 2200 m', hint: 'Uită-te în jur: unde bate vântul, copacii cresc mici și târâți pe pământ.', ask: 'Ce crește aici, acum?' },
  { id: 'meadow', alt: 'peste 2200 m', hint: 'Sus de tot nu mai cresc copaci: doar iarbă și flori mici.', ask: 'Ce crește sus, pe creste?' },
];
const LABELS = ['Fag', 'Molid', 'Jneapăn', 'Pajiște alpină'];
const IDS = ['beech', 'spruce', 'pine', 'meadow'];
/** A board, from its spot: its box (above the ground). */
const BOARD = { dx: -60, w: 380, h: 220, lift: 20 };

export class VegetationMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: BANDS.length, ahead: 230, minSpacing: 1800, closeUp: { left: -280, right: 330, top: -400, bottom: 120 } });
    this.icon = '🌲';
    this.band = 0;
    this.misses = 0;
    this.fillT = 0;
  }

  /** The bands named. */
  counter() {
    this.ctx.hud.setCounter(this.icon, this.band, BANDS.length);
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.offer(LABELS, i => this.answer(spot, i));
  }

  /**
   * @private
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} i
   */
  answer(spot, i) {
    if (spot.state !== 'here' || this.band !== spot.index) return;
    const b = BANDS[this.band];
    if (IDS[i] !== b.id) {
      this.mistakes += 1;
      this.misses += 1;
      this.wrongChoice(i);
      this.oops();
      this.ctx.hud.announce('Nu chiar', b.hint, 'Etajele de vegetație', 4);
      return;
    }
    this.band += 1;
    this.misses = 0;
    this.fillT = 0;
    this.sound('collect');
    this.counter();
    this.choices = null;
    this.done(spot);
    if (this.band < BANDS.length) this.ctx.hud.announce('Corect!', 'Mergem mai departe și urcăm: vezi cum se schimbă plantele.', 'Etajele de vegetație', 2.6);
  }

  /** @param {number} dt */
  tick(dt) {
    this.fillT += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai pus fiecare plantă la înălțimea ei!' : 'Știi acum etajele muntelui!',
    };
  }

  /**
   * Where a board stands: by its spot; on a narrow screen, while the hiker
   * stands by it, moved left so all of it is seen.
   * @private
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   */
  boardLeft(spot, x) {
    if (spot.state !== 'here') return x + BOARD.dx;
    return Math.min(x + BOARD.dx, this.visibleX().right - BOARD.w - 8);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || this.band !== s.index) return;
    const x = this.screenX(s.at);
    const left = this.boardLeft(s, x);
    this.note(c, left + BOARD.w / 2, this.groundY(left + BOARD.w / 2) - BOARD.lift - BOARD.h - 10, BANDS[s.index].ask);
  }

  /**
   * A board of the park with the mountain cut in half; the band of this
   * board glows while the hiker stands by it.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpot(c, spot, x, y) {
    const left = this.boardLeft(spot, x);
    const bottom = this.groundY(left + BOARD.w / 2) - BOARD.lift;
    const top = bottom - BOARD.h;
    for (const px of [left + 30, left + BOARD.w - 44]) {
      const post = c.createLinearGradient(px, 0, px + 14, 0);
      post.addColorStop(0, '#8a6038');
      post.addColorStop(1, '#4a2e17');
      c.fillStyle = post;
      c.fillRect(px, bottom - 10, 14, BOARD.lift + 14);
    }
    fillRoundRect(c, left + 5, top + 6, BOARD.w, BOARD.h, 12, 'rgba(0,0,0,0.22)');
    const frame = c.createLinearGradient(0, top, 0, bottom);
    frame.addColorStop(0, '#a06a3a');
    frame.addColorStop(1, '#6f4524');
    fillRoundRect(c, left, top, BOARD.w, BOARD.h, 12, /** @type {any} */ (frame));
    // the panel: a sky behind the mountain, fading to pale at the bottom
    const sky = c.createLinearGradient(0, top + 12, 0, bottom - 12);
    sky.addColorStop(0, '#9fd0f2');
    sky.addColorStop(1, '#eef7fb');
    fillRoundRect(c, left + 12, top + 12, BOARD.w - 24, BOARD.h - 24, 8, /** @type {any} */ (sky));
    c.fillStyle = '#ffe9a0';
    fillCircle(c, left + BOARD.w - 40, top + 36, 12);
    // the mountain: four bands from the foot (wide) to the top (narrow)
    const mx = left + BOARD.w - 135;
    const foot = bottom - 22;
    const peak = top + 30;
    const bandH = (foot - peak) / 4;
    const half = 118;
    for (let i = 0; i < 4; i++) {
      const y0 = foot - i * bandH;
      const y1 = y0 - bandH;
      const w0 = half * (1 - (i * bandH) / (foot - peak));
      const w1 = half * (1 - ((i + 1) * bandH) / (foot - peak));
      const named = i < this.band;
      const now = i === spot.index && spot.state === 'here';
      c.fillStyle = named ? ['#b5d98a', '#7fae63', '#9cbf7a', '#d7e8b8'][i] : ['#c3c9cf', '#b9bfc6', '#afb6bd', '#a6adb4'][i];
      c.beginPath();
      c.moveTo(mx - w0, y0);
      c.lineTo(mx - w1, y1);
      c.lineTo(mx + w1, y1);
      c.lineTo(mx + w0, y0);
      c.closePath();
      c.fill();
      if (i === 3) {
        // the snowy cap of the peak
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.moveTo(mx - w1 * 0.1 - 14, y1 + 18);
        c.lineTo(mx, y1 - 2);
        c.lineTo(mx + 16, y1 + 20);
        c.lineTo(mx + 4, y1 + 14);
        c.lineTo(mx - 4, y1 + 22);
        c.closePath();
        c.fill();
      }
      if (now) {
        c.strokeStyle = `rgba(255,207,63,${0.6 + 0.4 * Math.sin(this.time * 6)})`;
        c.lineWidth = 5;
        c.stroke();
      }
      if (named) this.plants(c, IDS[i], mx, (y0 + y1) / 2 + bandH * 0.25, (w0 + w1) * 0.8, i === this.band - 1 ? Math.min(1, this.fillT * 3) : 1);
      // the altitude, on the left
      c.fillStyle = now ? '#b23a2a' : '#3a4a3e';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.font = `800 ${Math.max(now ? 21 : 18, (now ? 15 : 13) * this.ctx.stage.zoomedUi)}px "Baloo 2", system-ui, sans-serif`;
      c.fillText(BANDS[i].alt, left + 22, (y0 + y1) / 2, 140);
    }
  }

  /**
   * The plants of a band, in a row across it.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {string} id
   * @param {number} x
   * @param {number} y   their feet
   * @param {number} w   the room across
   * @param {number} k   how grown (0..1)
   */
  plants(c, id, x, y, w, k) {
    const n = Math.max(2, Math.round(w / 34));
    for (let j = 0; j < n; j++) {
      const px = x - w / 2 + (w * (j + 0.5)) / n;
      const s = k * (id === 'meadow' ? 0.5 : id === 'pine' ? 0.6 : 1);
      if (id === 'beech') {
        c.fillStyle = '#6b4a2e';
        c.fillRect(px - 2, y - 14 * s, 4, 14 * s);
        c.fillStyle = '#5f9a3a';
        fillCircle(c, px, y - 22 * s, 12 * s);
      } else if (id === 'spruce') {
        c.fillStyle = '#2f5a3a';
        c.beginPath();
        c.moveTo(px - 10 * s, y);
        c.lineTo(px, y - 34 * s);
        c.lineTo(px + 10 * s, y);
        c.closePath();
        c.fill();
      } else if (id === 'pine') {
        c.fillStyle = '#3d6e3a';
        c.beginPath();
        c.ellipse(px, y - 8 * s, 16 * s, 9 * s, 0, 0, Math.PI * 2);
        c.fill();
      } else {
        c.fillStyle = ['#e64980', '#ffd43b', '#7b5fc9'][j % 3];
        fillCircle(c, px, y - 8, 4 * s + 1);
        c.fillStyle = '#7fb069';
        c.fillRect(px - 8, y - 2, 16, 3);
      }
    }
  }
}
