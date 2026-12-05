/**
 * @file Travel mission "Semnele frigului" (the plateau → Cabana Piatra
 * Arsă): the wind on the plateau is biting. A girl hiking with her father
 * comes the other way, and Bubu sees a white, waxy patch on her cheek: the
 * first sign of frostbite (degerătură ușoară): the skin goes pale and numb
 * before it hurts. The card shows her face, and the child helps in three
 * steps, each a choice between three things to do:
 *
 *   1. cover the cheek (with the scarf, out of the wind);
 *   2. warm it gently, with a warm hand (never rub it, never with snow:
 *      that hurts the frozen skin);
 *   3. go somewhere warm (the hut is near) and drink something warm.
 *
 * The patch turns pink again as she is helped. A wrong choice is a gentle
 * mistake with the reason.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawHiker } from '../gfx/people.js';
import { drawCard, drawCardText } from './kit/card.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The card (design units). */
const W = 640;
const H = 536;
/** The girl's face on the card. */
const FACE = { x: 320, y: 270, r: 130 };
/** The three steps: the answers (the right one first), the hint, the praise, the words on the card. */
const STEPS = [
  {
    labels: ['Cu fularul', 'Cu zăpadă', 'Cu mâna udă'],
    hint: 'Ferim obrazul de vânt cu ceva cald și uscat. Pielea udă îngheață și mai repede.',
    snow: 'Niciodată cu zăpadă! Zăpada răcește și mai tare și zgârie pielea înghețată.',
    yes: 'Da! Fularul ferește obrazul de vânt.',
    card: 'Pe obraz are o pată albă. Cu ce îl ferim de vânt?',
  },
  {
    labels: ['Cu mâna caldă', 'Frecând tare', 'Cu gheață'],
    hint: 'Pielea înghețată se rănește ușor. O încălzim încet, fără să frecăm.',
    snow: '',
    yes: 'Așa! O mână caldă, ținută ușor, încălzește pielea fără s-o rănească.',
    card: 'Obrazul e acoperit. Cum îl încălzim?',
  },
  {
    labels: ['La cabană', 'Mai stăm afară', 'În zăpadă'],
    hint: 'Afară, în vânt, frigul revine. Cabana e aproape!',
    snow: '',
    yes: 'Bravo! La cabană, la căldură, cu un ceai cald, obrazul își revine.',
    card: 'Obrazul se înroșește. Unde mergem acum?',
  },
];

export class FrostnipMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 300, closeUp: null });
    this.icon = '🧣';
    this.stepNo = 0;
    /** Seconds since the last step was done. */
    this.stepT = 0;
    this.endDelay = 1.6;
  }

  counter() {
    this.ctx.hud.setCounter(this.icon, this.stepNo ?? 0, STEPS.length);
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.ctx.hud.announce('Semnele frigului', 'Fetița are o pată albă pe obraz și nu-l mai simte: e începutul unei degerături. Hai s-o ajutăm!', this.config.title, 5);
    this.ask(spot);
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot */
  ask(spot) {
    this.offer(STEPS[this.stepNo].labels, i => this.answer(spot, i));
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot @param {number} i */
  answer(spot, i) {
    if (spot.state !== 'here') return;
    const st = STEPS[this.stepNo];
    if (i !== 0) {
      this.mistakes += 1;
      this.wrongChoice(i);
      this.oops();
      this.ctx.hud.announce('Nu așa', i === 1 && st.snow ? st.snow : st.hint, this.config.title, 4.5);
      return;
    }
    this.sound('tock');
    this.ctx.hud.announce('Corect!', st.yes, this.config.title, 3);
    this.stepNo += 1;
    this.stepT = 0;
    this.counter();
    if (this.stepNo < STEPS.length) {
      this.ask(spot);
      return;
    }
    this.choices = null;
    this.ctx.world.train.react('joy');
    this.later(() => this.done(spot), 2400);
  }

  /** @param {number} dt */
  tick(dt) {
    this.stepT += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: this.mistakes === 0 ? 'Ai știut exact cum să ajuți!' : 'Fetița e bine, la cald, la cabană!',
    };
  }

  /**
   * The girl and her father on the trail, coming the other way.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    // (just behind the hiker once she stops, clear of the card)
    const px = x - 470;
    drawHiker(c, px, this.groundY(px) - 4, 170, { jacket: '#2f5a99', trousers: '#2b2f36', hair: '#5a3a24', head: 'beanie', pack: '#c0392b' }, { facing: -1 });
    drawHiker(c, px + 70, this.groundY(px + 70) - 4, 110, { jacket: '#e91e63', trousers: '#3b3f45', hair: '#e0b04c', head: 'beanie' }, { facing: -1 });
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const v = this.cardView(W, H);
    c.save();
    c.translate(v.x, v.y);
    c.scale(v.k, v.k);
    drawCard(c, W, H, 'Semnele frigului');
    this.drawFace(c);
    const text = this.stepNo < STEPS.length ? STEPS[this.stepNo].card : 'Obrazul și-a revenit. Mergem la cabană!';
    drawCardText(c, text, W / 2, H - 42, W - 40, this.cardPx(v));
    c.restore();
  }

  /** The girl's face: the white patch on her cheek, then the scarf, the warm hand, the pink cheek. @private @param {CanvasRenderingContext2D} c */
  drawFace(c) {
    const { x, y, r } = FACE;
    c.fillStyle = '#d9e6f3';
    c.fillRect(30, 66, W - 60, H - 170);
    // the hair and the face
    c.fillStyle = '#e0b04c';
    fillCircle(c, x, y + 6, r + 14);
    c.fillStyle = '#f1c49c';
    fillCircle(c, x, y + 10, r);
    // the eyes and the mouth
    c.fillStyle = '#2a2a2a';
    fillCircle(c, x - 44, y - 6, 9);
    fillCircle(c, x + 44, y - 6, 9);
    c.strokeStyle = '#8a4a3a';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(x, y + 60, 26, 0.15 * Math.PI, (this.stepNo >= 3 ? 0.85 : 0.6) * Math.PI);
    c.stroke();
    // the cheek: white and waxy at first, pink again as she is helped
    const healed = this.stepNo >= 2 ? Math.min(1, this.stepNo === 2 ? this.stepT / 2 : 1) * 0.6 + (this.stepNo >= 3 ? 0.4 : 0) : 0;
    const cx = x + 70;
    const cy = y + 34;
    c.fillStyle = `rgba(${Math.round(248 - 10 * healed)},${Math.round(248 - 120 * healed)},${Math.round(250 - 110 * healed)},0.95)`;
    c.beginPath();
    c.ellipse(cx, cy, 34, 24, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)';
    c.beginPath();
    c.ellipse(cx - 8, cy - 8, 10, 5, -0.3, 0, Math.PI * 2);
    c.fill();
    // the knitted hat
    fillRoundRect(c, x - r - 10, y - r - 34, (r + 10) * 2, 90, 30, '#e91e63');
    c.fillStyle = '#c2185b';
    c.fillRect(x - r - 10, y - r + 26, (r + 10) * 2, 22);
    c.fillStyle = '#ffffff';
    fillCircle(c, x, y - r - 40, 22);
    // the scarf, pulled up over the cheek after step 1
    const up = this.stepNo >= 1 ? Math.min(1, (this.stepNo === 1 ? this.stepT : 1) / 0.6) : 0;
    fillRoundRect(c, x - r, y + r - 30 - up * 70, r * 2, 70 + up * 40, 24, '#2e7d32');
    c.fillStyle = 'rgba(255,255,255,0.25)';
    for (let k = 0; k < 6; k++) c.fillRect(x - r + 20 + k * 40, y + r - 24 - up * 70, 8, 60 + up * 40);
    // the warm hand in a mitten on the cheek (step 2), with soft warmth round it
    if (this.stepNo >= 2 && this.stepNo < 3) {
      c.fillStyle = `rgba(255,170,90,${0.25 + 0.15 * Math.sin(this.time * 4)})`;
      fillCircle(c, cx + 20, cy - 4, 62);
      c.fillStyle = '#f1c49c';
      c.beginPath();
      c.ellipse(cx + 34, cy - 6, 34, 44, -0.3, 0, Math.PI * 2);
      c.fill();
    }
    // at the end: a cup of tea steaming in her hands
    if (this.stepNo >= 3) {
      fillRoundRect(c, x + 120, y + 90, 60, 66, 10, '#ffffff');
      c.strokeStyle = 'rgba(255,255,255,0.8)';
      c.lineWidth = 4;
      c.beginPath();
      for (let k = 0; k < 3; k++) {
        const sx = x + 132 + k * 18;
        c.moveTo(sx, y + 84);
        c.quadraticCurveTo(sx + 8, y + 70 - Math.sin(this.time * 3 + k) * 4, sx, y + 54);
      }
      c.stroke();
    }
  }
}
