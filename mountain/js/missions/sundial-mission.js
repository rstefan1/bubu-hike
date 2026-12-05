/**
 * @file Travel mission "Ceasul din zăpadă" (Sfinxul → the plateau, after
 * the snowshoes): on the plateau, hikers have set pebbles in a half ring
 * round a marker pole, one for every hour, and made a sundial. Bubu's watch
 * is deep under her sleeves and gloves, so she reads the time from the
 * pole's shadow instead. The card shows it from above, north at the top:
 * the shadow points away from the sun, so in the morning it points to the
 * north-west, at noon to the north, in the afternoon to the north-east,
 * and in January, with the sun low, it is long even at noon.
 *
 *   1. What time is it? (the shadow lies halfway between 11 and 12: 11:30);
 *   2. the sun sets about 17:00 in January: how long until dark? (five and
 *      a half hours: in winter the day is short, so hikers start early).
 *
 * A wrong answer is a gentle mistake with a hint.
 *
 * Configuration (besides id/title/text): fact, now ([hours, minutes]).
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawWinterPole } from '../world/biomes/winter.js';
import { cardFont, drawCard, drawCardText } from './kit/card.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The card (design units). */
const W = 640;
const H = 536;
/** The pole seen from above, and the half ring of pebbles round it. */
const DIAL = { x: 320, y: 360, r: 240 };
/** The hours on the pebbles, and how far apart they are (radians). */
const HOURS = [9, 10, 11, 12, 13, 14, 15];
const PER_HOUR = Math.PI / 8;
/** Sunset in the mountains in January (about). */
const SUNSET = 17;

/** A time written as on a watch. @param {number} h hours (with a fraction) */
const clock = h => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;

export class SundialMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {now?: [number, number]}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 260, closeUp: null });
    this.icon = '☀';
    const now = config.now ?? [11, 30];
    /** The time the shadow shows (hours). */
    this.now = now[0] + now[1] / 60;
    this.stepNo = 0;
    this.endDelay = 1.4;
    this.steps = [
      {
        labels: [clock(this.now), clock(this.now + 1), clock(this.now - 1)],
        hint: 'Umbra stă între două pietre. Citește numerele lor: e ora de la mijloc.',
        yes: `Da, e ${clock(this.now)}! Umbra arată spre nord-vest: soarele n-a ajuns încă sus, la sud.`,
      },
      {
        labels: this.daylightLabels(),
        hint: `Numără orele de la ${clock(this.now)} până la ${SUNSET}:00, pe ceasul solar sau pe degete.`,
        yes: 'Așa e! Iarna ziua e scurtă: drumeții pornesc devreme și ajung la cabană înainte de întuneric.',
      },
    ];
  }

  /** The answers to "how long until dark?", the right one first. @private */
  daylightLabels() {
    const left = SUNSET - this.now;
    // (short, so that the three fit side by side on a phone: "5½ ore")
    /** @param {number} h */
    const say = h => `${Math.floor(h)}${h % 1 >= 0.5 ? '½' : ''} ${h === 1 ? 'oră' : 'ore'}`;
    return [say(left), say(left - 3), say(left + 3)];
  }

  counter() {
    this.ctx.hud.setCounter(this.icon, this.stepNo ?? 0, 2);
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.ctx.hud.announce('Ceasul din zăpadă', 'Ceasul lui Bubu e sub mânecă și mănușă. Dar pe platou e un ceas solar: umbra stâlpului arată ora!', this.config.title, 5);
    this.ask(spot);
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot */
  ask(spot) {
    this.offer(this.steps[this.stepNo].labels, i => this.answer(spot, i));
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot @param {number} i */
  answer(spot, i) {
    if (spot.state !== 'here') return;
    const st = this.steps[this.stepNo];
    if (i !== 0) {
      this.mistakes += 1;
      this.wrongChoice(i);
      this.oops();
      this.ctx.hud.announce('Mai gândește-te', st.hint, this.config.title, 4.5);
      return;
    }
    this.sound('tock');
    this.ctx.hud.announce('Corect!', st.yes, this.config.title, 3.5);
    this.stepNo += 1;
    this.counter();
    if (this.stepNo < this.steps.length) {
      this.ask(spot);
      return;
    }
    this.choices = null;
    this.ctx.world.train.react('joy');
    this.later(() => this.done(spot), 2200);
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: this.mistakes === 0 ? 'Ai citit ora după soare, ca drumeții de demult!' : 'Acum știi să citești ora după umbră!',
    };
  }

  /**
   * The pole with its long shadow across the snow, the pebbles round it.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    // (behind the hiker once she stops, so the card does not hide it)
    const px = x - 420;
    const pg = this.groundY(px) - 6;
    c.fillStyle = 'rgba(90,110,150,0.35)';
    c.beginPath();
    c.moveTo(px - 6, pg);
    c.lineTo(px - 260, pg - 30);
    c.lineTo(px - 250, pg - 20);
    c.lineTo(px + 6, pg + 4);
    c.closePath();
    c.fill();
    c.fillStyle = '#9aa0a8';
    for (let k = 0; k < 7; k++) fillCircle(c, px - 150 + k * 50, pg - 26 + Math.abs(k - 3) * 6, 7);
    drawWinterPole(c, px, pg, 230, '#1e63c6');
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const v = this.cardView(W, H);
    c.save();
    c.translate(v.x, v.y);
    c.scale(v.k, v.k);
    drawCard(c, W, H, 'Ceasul din zăpadă');
    this.drawDial(c);
    const text = this.stepNo === 0
      ? 'Ce oră arată umbra stâlpului?'
      : this.stepNo === 1
        ? `E ${clock(this.now)}. Soarele apune pe la ${SUNSET}:00. Cât mai e lumină?`
        : 'Avem destulă lumină până la cabană!';
    drawCardText(c, text, W / 2, H - 40, W - 40, this.cardPx(v));
    c.restore();
  }

  /** The dial from above: snow, the pebbles with their hours, the shadow, north. @private @param {CanvasRenderingContext2D} c */
  drawDial(c) {
    const { x, y, r } = DIAL;
    c.save();
    c.beginPath();
    c.rect(30, 66, W - 60, H - 172);
    c.clip();
    c.fillStyle = '#f2f6fb';
    c.fillRect(30, 66, W - 60, H - 172);
    // the snow's soft waves
    c.fillStyle = 'rgba(200,214,234,0.5)';
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.ellipse(80 + i * 130, 120 + (i % 2) * 180, 90, 12, 0, 0, Math.PI * 2);
      c.fill();
    }
    // the pebbles and their hours
    c.font = cardFont(24);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const hr of HOURS) {
      const a = (hr - 12) * PER_HOUR;
      const px = x + Math.sin(a) * r * 0.86;
      const py = y - Math.cos(a) * r * 0.86;
      c.fillStyle = '#8d939c';
      fillCircle(c, px, py, 15);
      c.fillStyle = '#b3b8bf';
      fillCircle(c, px - 4, py - 4, 6);
      c.fillStyle = '#2f4a5a';
      c.fillText(String(hr), x + Math.sin(a) * r * 0.66, y - Math.cos(a) * r * 0.66);
    }
    // the long shadow of the pole, away from the sun
    const a = (this.now - 12) * PER_HOUR;
    const len = r * 0.8;
    c.strokeStyle = 'rgba(70,90,130,0.55)';
    c.lineWidth = 16;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len);
    c.stroke();
    if (this.stepNo === 0) {
      c.strokeStyle = `rgba(255,207,63,${0.4 + 0.3 * Math.sin(this.time * 4)})`;
      c.lineWidth = 26;
      c.beginPath();
      c.moveTo(x + Math.sin(a) * len * 0.5, y - Math.cos(a) * len * 0.5);
      c.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len);
      c.stroke();
    }
    // the pole itself (from above: a dot with a cap of snow)
    c.fillStyle = '#7a5a3c';
    fillCircle(c, x, y, 13);
    c.fillStyle = '#ffffff';
    fillCircle(c, x - 2, y - 2, 6);
    // the sun, low in the south (behind us), on the other side of the shadow
    const sx = x - Math.sin(a) * 90;
    const sy = Math.min(H - 128, y + Math.cos(a) * 90);
    c.fillStyle = '#ffcf3f';
    fillCircle(c, sx, sy, 20);
    c.restore();
    // north, written in the corner
    c.fillStyle = '#c62828';
    c.beginPath();
    c.moveTo(70, 90);
    c.lineTo(58, 124);
    c.lineTo(82, 124);
    c.closePath();
    c.fill();
    c.font = cardFont(22);
    c.fillStyle = '#2f4a5a';
    c.textAlign = 'center';
    c.fillText('Nord', 70, 140);
  }
}
