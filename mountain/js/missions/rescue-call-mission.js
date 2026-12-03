/**
 * @file Stop mission "Apelul la Salvamont" (Lacul Bucura): by the lake, a
 * hiker has slipped on a stone and twisted his ankle (nothing worse: he
 * sits on a rock holding it). Bujor lies down by him; Bubu calls for help,
 * with the child, in four steps:
 *
 *   1. the message, made ready before calling: the child picks, from eight
 *      cards, the five that tell the rescuers what they need (where: Lacul
 *      Bucura, the red band marking, the altitude from the altimeter; what
 *      happened; how many we are). The others (the colour of the backpack,
 *      a marmot seen on the way, being hungry) are no help;
 *   2. the call: the child dials 112 on Bubu's phone;
 *   3. the wait: what Bubu does while help comes (stays with him and wraps
 *      him in the survival blanket);
 *   4. a rescuer comes from the Salvamont refuge by the lake, with a
 *      stretcher, and the mission ends.
 *
 * Every wrong card, key or choice is a gentle mistake, told kindly.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { el } from '../../../shared/js/ui/dom.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { Bujor } from '../hiker/bujor.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 800;
const H = 500;
const GROUND = 460;
/** The cards of the message: what they say, whether they help. */
const CARDS = [
  { text: 'Suntem la Lacul Bucura', good: true },
  { text: 'Rucsacul lui e albastru', good: false },
  { text: 'Marcaj: bandă roșie', good: true },
  { text: 'Altitudine: 2040 m', good: true },
  { text: 'Am văzut o marmotă', good: false },
  { text: 'Și-a sucit glezna', good: true },
  { text: 'Ne e foame', good: false },
  { text: 'Suntem doi și un câine', good: true },
];
const NUMBER = '112';
/** The choices while waiting: which is right, and why each. */
const WAIT = [
  { text: 'Stau cu el și îl învelesc în folie', good: true, why: '' },
  { text: 'Îl ajut să meargă singur', good: false, why: 'Cu glezna sucită nu trebuie să calce: așteptăm salvamontiștii.' },
  { text: 'Plec după ajutor și îl las singur', good: false, why: 'Nu-l lăsăm singur: am sunat deja, ajutorul vine la noi.' },
];

export class RescueCallMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** @type {'message' | 'dial' | 'wait' | 'rescue'} */
    this.stage = 'message';
    this.stageT = 0;
    /** @type {string[]} the message's lines, as picked */
    this.lines = [];
    this.dialled = '';
    this.blanket = 0;
    this.dog = new Bujor();
    this.wide = window.innerWidth > window.innerHeight * 1.2;
  }

  begin() {
    this.ctx.hud.setCounter('⛑️', 0, 4);
    this.showMessage();
  }

  /** @private */
  showMessage() {
    const buttons = shuffled(CARDS.map((card, i) => choiceButton(card.text, { onPick: b => this.card(i, b) })));
    this.say('Pregătim mesajul pentru salvamontiști. Alege ce le spunem: unde suntem, ce s-a întâmplat, câți suntem.', [choiceRow(buttons, this.wide ? 4 : 2)]);
  }

  /** @private @param {number} i @param {HTMLButtonElement} b */
  card(i, b) {
    if (this.locked || this.stage !== 'message' || b.disabled) return;
    const card = CARDS[i];
    if (!card.good) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain('Asta nu-i ajută pe salvamontiști să ne găsească. Alege altceva.');
      return;
    }
    b.classList.add('is-used');
    b.disabled = true;
    this.lines.push(card.text);
    this.sound('tock');
    if (this.lines.length < CARDS.filter(c => c.good).length) return;
    this.next('dial');
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map(k => choiceButton(k, { onPick: kb => this.key(k, kb) }));
    this.say('Mesajul e gata. Acum sună la numărul de urgență: 112.', [choiceRow(keys, this.wide ? 10 : 5)]);
  }

  /** @private @param {string} stage */
  next(stage) {
    this.stage = /** @type {any} */ (stage);
    this.stageT = 0;
    this.sound('collect');
    this.ctx.hud.setCounter('⛑️', ['message', 'dial', 'wait', 'rescue'].indexOf(stage), 4);
  }

  /** @private @param {string} k @param {HTMLButtonElement} b */
  key(k, b) {
    if (this.locked || this.stage !== 'dial') return;
    const want = NUMBER[this.dialled.length];
    if (k !== want) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain(`Numărul de urgență e ${NUMBER}. Acum apasă ${want}.`);
      return;
    }
    this.dialled += k;
    this.sound('ding');
    if (this.dialled.length < NUMBER.length) return;
    this.next('wait');
    const opts = shuffled(WAIT.map((w, i) => choiceButton(w.text, { onPick: wb => this.wait(i, wb) })));
    this.say('„Salvamont, vă ascultăm.” Bubu citește mesajul. Ajutorul vine! Ce facem până atunci?', [choiceRow(opts)]);
  }

  /** @private @param {number} i @param {HTMLButtonElement} b */
  wait(i, b) {
    if (this.locked || this.stage !== 'wait') return;
    const w = WAIT[i];
    if (!w.good) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain(w.why);
      return;
    }
    b.classList.add('is-right');
    this.next('rescue');
    this.dog.wag();
    this.sayAgain('Bubu îl învelește în folie și stă lângă el. Iată salvamontistul, cu targa!');
    this.finishScene({
      doneText: 'Salvamontistul a ajuns!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Ai chemat ajutorul exact cum trebuie!' : 'Ai chemat Salvamontul!',
      delay: 4.5,
    });
  }

  /** @param {number} dt */
  step(dt) {
    this.stageT += dt;
    this.dog.update(dt, 0, 0);
    if (this.stage === 'rescue') this.blanket = Math.min(1, this.blanket + dt * 2);
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const v = this.view;
    const lake = v.y + 300 * v.k;
    const g = c.createLinearGradient(0, r.top, 0, lake);
    g.addColorStop(0, '#5aa0de');
    g.addColorStop(1, '#d6ecf7');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, lake - r.top);
    c.fillStyle = '#8a9097';
    c.beginPath();
    c.moveTo(r.left, lake);
    for (let i = 0; i <= 8; i++) c.lineTo(r.left + ((r.right - r.left) * i) / 8, lake - (i % 2 ? 170 : 90) * v.k);
    c.lineTo(r.right, lake);
    c.closePath();
    c.fill();
    c.fillStyle = '#2f6f9f';
    c.fillRect(r.left, lake, r.right - r.left, 90 * v.k);
    c.fillStyle = '#86a86a';
    c.fillRect(r.left, lake + 90 * v.k, r.right - r.left, r.bottom - lake - 90 * v.k);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // the hiker, sitting on a rock, holding his ankle; Bujor lying by him
    c.fillStyle = '#7d848b';
    c.beginPath();
    c.ellipse(450, GROUND, 110, 50, 0, Math.PI, 0);
    c.fill();
    drawHiker(c, 450, GROUND - 40, this.time);
    if (this.blanket > 0) {
      // the gold survival blanket round his shoulders
      c.globalAlpha = this.blanket;
      c.fillStyle = '#e8c35a';
      c.beginPath();
      c.moveTo(410, GROUND - 160);
      c.quadraticCurveTo(450, GROUND - 190, 500, GROUND - 160);
      c.lineTo(515, GROUND - 60);
      c.lineTo(395, GROUND - 60);
      c.closePath();
      c.fill();
      c.globalAlpha = 1;
    }
    c.save();
    c.translate(620, GROUND + 6);
    c.scale(-0.5, 0.5);
    this.dog.draw(c, 0, 0);
    c.restore();
    // Bubu with her phone
    drawBubu(c, 200, GROUND - 72, 144, 0);
    const phone = { x: 262, y: GROUND - 120 };
    fillRoundRect(c, phone.x - 4, phone.y - 40, 50, 86, 8, '#22262b');
    fillRoundRect(c, phone.x, phone.y - 34, 42, 66, 4, this.dialled.length ? '#a8e6b4' : '#dfe8ef');
    c.fillStyle = '#1f1f1f';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `800 20px "Baloo 2", system-ui, sans-serif`;
    c.fillText(this.dialled, phone.x + 21, phone.y - 4);
    // the message, on a note by Bubu
    if (this.lines.length && this.stage === 'message') {
      const fs = Math.max(20, this.px(11));
      const h = 26 + this.lines.length * fs * 1.25;
      fillRoundRect(c, 10, 10, 380, h, 12, 'rgba(255,255,255,0.94)');
      c.fillStyle = '#1f3a24';
      c.textAlign = 'left';
      c.font = `700 ${fs}px "Baloo 2", system-ui, sans-serif`;
      this.lines.forEach((l, i) => c.fillText(`• ${l}`, 26, 10 + 20 + fs * 0.6 + i * fs * 1.25, 350));
    }
    // the rescuer, coming from the refuge with the stretcher
    if (this.stage === 'rescue') {
      const x = Math.max(720, 1100 - this.stageT * 160);
      drawRescuer(c, x, GROUND, this.stageT);
    }
  }
}

/**
 * The hiker who twisted his ankle: sitting, his hand on his ankle, a
 * little sad but fine.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  the seat
 * @param {number} t
 */
function drawHiker(c, x, y, t) {
  // legs: one bent, the hurt one stretched out with its boot
  c.fillStyle = '#3b4a5a';
  fillRoundRect(c, x - 20, y - 14, 70, 26, 12, '#3b4a5a');
  fillRoundRect(c, x + 40, y - 6, 18, 48, 8, '#3b4a5a');
  fillRoundRect(c, x + 34, y + 36, 34, 18, 6, '#5a3e2b');
  fillRoundRect(c, x - 30, y - 10, 30, 22, 8, '#3b4a5a');
  fillRoundRect(c, x - 70, y - 4, 50, 20, 8, '#3b4a5a');
  fillRoundRect(c, x - 90, y - 6, 30, 20, 6, '#5a3e2b');
  // the body in its blue jacket
  fillRoundRect(c, x - 34, y - 110, 68, 100, 24, '#2b6fd1');
  // the arm down to the ankle
  c.strokeStyle = '#2b6fd1';
  c.lineWidth = 16;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x + 20, y - 90);
  c.lineTo(x + 50, y + 20);
  c.stroke();
  c.fillStyle = '#e9b98f';
  fillCircle(c, x + 52, y + 26, 9);
  // the head, a cap
  fillCircle(c, x, y - 136, 26);
  c.fillStyle = '#d1342f';
  c.beginPath();
  c.arc(x, y - 142, 27, Math.PI, 0);
  c.fill();
  c.fillStyle = '#1b1b1b';
  fillCircle(c, x - 9, y - 134, 3);
  fillCircle(c, x + 9, y - 134, 3);
  c.strokeStyle = '#7a4a2a';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(x, y - 116 + Math.sin(t * 2), 7, Math.PI * 1.15, Math.PI * 1.85);
  c.stroke();
}

/**
 * A mountain rescuer in red, with a rescue stretcher on his back.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  his feet
 * @param {number} t
 */
function drawRescuer(c, x, y, t) {
  const step = Math.sin(t * 8) * 6;
  // the stretcher, carried on the back
  fillRoundRect(c, x + 20, y - 210, 26, 170, 8, '#f0a020');
  c.fillStyle = '#3b3b3b';
  c.fillRect(x - 24 + step, y - 50, 16, 50);
  c.fillRect(x + 6 - step, y - 50, 16, 50);
  fillRoundRect(c, x - 34, y - 160, 68, 116, 22, '#d32f2f');
  // the white cross on his chest
  c.fillStyle = '#ffffff';
  c.fillRect(x - 6, y - 140, 12, 36);
  c.fillRect(x - 18, y - 128, 36, 12);
  c.fillStyle = '#e9b98f';
  fillCircle(c, x, y - 184, 24);
  c.fillStyle = '#d32f2f';
  c.beginPath();
  c.arc(x, y - 190, 26, Math.PI, 0);
  c.fill();
  c.fillStyle = '#1b1b1b';
  fillCircle(c, x - 8, y - 182, 3);
}
