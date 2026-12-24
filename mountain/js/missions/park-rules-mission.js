/**
 * @file Stop mission "Regulile parcului" (Poiana Pelegii): at the entrance
 * of the Retezat National Park, Romania's first national park, stands a
 * big wooden board. One by one, a picture card comes up in its middle (a
 * campfire, a picked flower, a tent in its marked place…) and the child decides,
 * with the two buttons, whether it is allowed in the park or not. The card
 * then goes to its column on the board, under a green tick or a red cross,
 * so at the end the board holds the park's rules.
 *
 * A wrong answer is a gentle mistake: Bubu tells the reason and the card
 * waits for the right button.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { el } from '../../../shared/js/ui/dom.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { choiceButton, shakeWrong } from './kit/choices.js';
import { drawLandscape } from '../gfx/scenery.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 900;
const H = 620;

/**
 * @typedef {object} Rule
 * @property {'trail' | 'fire' | 'flower' | 'camera' | 'litter' | 'tent'} pic
 * @property {string} text
 * @property {boolean} ok   allowed
 * @property {string} why
 */
/** @type {Rule[]} */
const RULES = [
  { pic: 'trail', text: 'Mergi pe poteca marcată', ok: true, why: 'Pe potecă nu te rătăcești și nu calci florile.' },
  { pic: 'fire', text: 'Faci focul în pădure', ok: false, why: 'Focul e interzis în parc: o scânteie poate aprinde pădurea.' },
  { pic: 'camera', text: 'Fotografiezi animalele de departe', ok: true, why: 'Le privim și le fotografiem, fără să le deranjăm.' },
  { pic: 'flower', text: 'Culegi flori', ok: false, why: 'Florile rămân pe munte, pentru albine și pentru cei care vin după noi.' },
  { pic: 'tent', text: 'Pui cortul doar în locul marcat', ok: true, why: 'Cortul se pune doar unde arată panoul, ca iarba și florile din jur să rămână neatinse.' },
  { pic: 'litter', text: 'Lași gunoiul lângă potecă', ok: false, why: 'Gunoiul îl duci înapoi cu tine, în rucsac.' },
];

/** Seconds the reason stays on the panel before the next card. */
const READ = 2.6;

export class ParkRulesMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.index = 0;
    /** when the current card came up (for its entrance) */
    this.cardT = 0;
    /** @type {{allow: HTMLButtonElement, forbid: HTMLButtonElement} | null} */
    this.buttons = null;
    /** The rules, in a new order every time. */
    this.rules = shuffled(RULES);
  }

  begin() {
    const allow = choiceButton('Voie', { icon: '✅', onPick: () => this.answer(true) });
    const forbid = choiceButton('Interzis', { icon: '⛔', onPick: () => this.answer(false) });
    this.buttons = { allow, forbid };
    this.say(`${this.rules[0].text}. Ai voie?`, [el('div', { class: 'hike-choices' }, [allow, forbid])]);
    this.ctx.hud.setCounter('🌲', 0, RULES.length);
  }

  /** @override */
  guide() {
    return { id: `rule${this.index}`, nodes: [this.buttons?.allow, this.buttons?.forbid] };
  }

  /** @override */
  solution() {
    const rule = this.rules[this.index];
    return rule ? { id: `rule${this.index}`, nodes: [rule.ok ? this.buttons?.allow : this.buttons?.forbid] } : null;
  }

  /** @private @param {boolean} ok */
  answer(ok) {
    if (this.locked || this.index >= RULES.length) return;
    const r = this.rules[this.index];
    if (ok !== r.ok) {
      this.mistakes += 1;
      this.oops();
      if (this.buttons) shakeWrong(ok ? this.buttons.allow : this.buttons.forbid);
      this.sayAgain(`Mai gândește-te! ${r.why}`);
      return;
    }
    this.sound(ok ? 'collect' : 'tock');
    this.index += 1;
    this.ctx.hud.setCounter('🌲', this.index, RULES.length);
    if (this.index < RULES.length) {
      // the reason first, a moment to read it, then the next card
      this.sayAgain(r.why);
      this.locked = true;
      this.cardT = -READ;
      this.later(() => {
        this.locked = false;
        this.sayAgain(`${this.rules[this.index].text}. Ai voie?`);
      }, READ * 1000);
      return;
    }
    this.sayAgain(`${r.why} Acum știm regulile!`);
    this.finishScene({
      doneText: 'Bubu și Bujor știu regulile parcului!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Ai știut toate regulile din prima!' : 'Ai învățat regulile Parcului Național Retezat!',
      delay: 2.4,
    });
  }

  /** @param {number} dt */
  step(dt) {
    this.cardT += dt;
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#6f9a50';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    // Poiana Pelegii: the crests of the Retezat over the spruce forest, the meadow at the entrance of the park
    drawLandscape(c, { L: box.left - 10, R: box.right + 10, top: box.top, horizon: 560, t, alpine: true, sun: [box.right - 120, Math.max(box.top + 80, -40)], lifeTo: Math.max(box.bottom, H), keep: x => x < 60 || x > W - 60 });
    // the board's little roof of shingles, its two posts of round logs
    for (const px of [110, W - 136]) {
      const post = c.createLinearGradient(px, 0, px + 26, 0);
      post.addColorStop(0, '#8a6038');
      post.addColorStop(0.5, '#6b4526');
      post.addColorStop(1, '#4a2e17');
      c.fillStyle = post;
      c.fillRect(px, 20, 26, 580);
      c.fillStyle = 'rgba(20,30,10,0.3)';
      c.beginPath();
      c.ellipse(px + 13, 600, 30, 7, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = 'rgba(0,0,0,0.25)';
    c.beginPath();
    c.moveTo(40, 40);
    c.lineTo(W / 2, -10);
    c.lineTo(W - 40, 40);
    c.closePath();
    c.fill();
    c.fillStyle = '#5a3a22';
    c.beginPath();
    c.moveTo(40, 34);
    c.lineTo(W / 2, -24);
    c.lineTo(W - 40, 34);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(30,15,5,0.4)';
    c.lineWidth = 2;
    for (let k = 1; k < 4; k++) {
      c.beginPath();
      c.moveTo(40 + ((W / 2 - 40) * k) / 4, 34 - (58 * k) / 4);
      c.lineTo(W - 40 - ((W / 2 - 40) * k) / 4, 34 - (58 * k) / 4);
      c.stroke();
    }
    // the board: a wooden frame round a panel, a green band at its top
    fillRoundRect(c, 78, 50, W - 140, 520, 16, 'rgba(0,0,0,0.25)');
    const frame = c.createLinearGradient(0, 40, 0, 560);
    frame.addColorStop(0, '#a06a3a');
    frame.addColorStop(1, '#6f4524');
    fillRoundRect(c, 70, 40, W - 140, 520, 16, /** @type {any} */ (frame));
    fillRoundRect(c, 90, 60, W - 180, 480, 10, '#f6efdb');
    fillRoundRect(c, 90, 60, W - 180, 76, 10, '#2f6a3e');
    c.fillStyle = '#2f6a3e';
    c.fillRect(90, 110, W - 180, 26);
    // the emblem of the park: a chamois on a peak, in a ring
    c.strokeStyle = '#f6efdb';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(132, 98, 24, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#f6efdb';
    c.beginPath();
    c.moveTo(114, 112);
    c.lineTo(128, 88);
    c.lineTo(136, 98);
    c.lineTo(142, 92);
    c.lineTo(150, 112);
    c.closePath();
    c.fill();
    c.fillStyle = '#ffffff';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `800 ${Math.max(30, this.px(14))}px "Baloo 2", system-ui, sans-serif`;
    c.fillText('Parcul Național Retezat', W / 2 + 20, 98, W - 300);
    // the two columns: allowed and forbidden
    const colX = [210, W - 210];
    c.font = `800 ${Math.max(26, this.px(17))}px "Baloo 2", system-ui, sans-serif`;
    c.fillStyle = '#2e9d57';
    c.fillText('✓ Voie', colX[0], 164);
    c.fillStyle = '#d32f2f';
    c.fillText('✗ Interzis', colX[1], 164);
    const placed = { true: 0, false: 0 };
    for (let i = 0; i < this.index; i++) {
      const rule = this.rules[i];
      const n = placed[String(rule.ok)]++;
      const x = colX[rule.ok ? 0 : 1];
      const y = 230 + n * 98;
      fillRoundRect(c, x - 42, y - 40, 88, 88, 14, 'rgba(0,0,0,0.15)');
      fillRoundRect(c, x - 44, y - 44, 88, 88, 14, '#ffffff');
      drawPic(c, rule.pic, x, y, 36, rule.ok);
    }
    // the card asked about, in the middle, coming in
    if (this.index < RULES.length && this.cardT >= 0) {
      const rule = this.rules[this.index];
      const u = Math.min(1, this.cardT * 4);
      const y = 330 + (1 - u) * 40;
      c.globalAlpha = u;
      // its words in big letters (at least 18 px on screen), when the board is big
      // enough to hold them on three lines (else the panel below says them)
      const fs = Math.max(30, this.px(18));
      const words = fs <= 50;
      const cw = words ? 330 : 240;
      const ch = words ? 330 : 260;
      const top = y - 150;
      fillRoundRect(c, W / 2 - cw / 2 + 6, top + 8, cw, ch, 18, 'rgba(0,0,0,0.2)');
      fillRoundRect(c, W / 2 - cw / 2, top, cw, ch, 18, '#ffffff');
      c.strokeStyle = '#c9b98f';
      c.lineWidth = 4;
      c.strokeRect(W / 2 - cw / 2 + 10, top + 10, cw - 20, ch - 20);
      drawPic(c, rule.pic, W / 2, words ? top + 100 : top + ch / 2, words ? 64 : 80, null);
      if (words) {
        c.fillStyle = '#1f1f1f';
        c.font = `800 ${fs}px "Baloo 2", system-ui, sans-serif`;
        wrap(c, rule.text, W / 2, top + 250, cw - 40, fs * 1.1);
      }
      c.globalAlpha = 1;
    }
  }
}

/**
 * Writes a short text on up to two centred lines.
 * @param {CanvasRenderingContext2D} c
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} lh
 */
function wrap(c, text, x, y, w, lh) {
  const words = text.split(' ');
  let line = '';
  /** @type {string[]} */
  const lines = [];
  for (const word of words) {
    const t = line ? `${line} ${word}` : word;
    if (c.measureText(t).width > w && line) {
      lines.push(line);
      line = word;
    } else line = t;
  }
  lines.push(line);
  lines.slice(0, 3).forEach((l, i) => c.fillText(l, x, y + (i - (Math.min(3, lines.length) - 1) / 2) * lh, w));
}

/**
 * A pictogram of the park's rules.
 * @param {CanvasRenderingContext2D} c
 * @param {Rule['pic']} pic
 * @param {number} x
 * @param {number} y
 * @param {number} r
 * @param {boolean | null} ok  the ring's colour once decided, or none
 */
function drawPic(c, pic, x, y, r, ok) {
  c.save();
  c.translate(x, y);
  const u = r / 50;
  c.scale(u, u);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (pic === 'trail') {
    // the path going away between grass, a marked post beside it
    c.fillStyle = '#7fb069';
    c.fillRect(-44, -10, 88, 54);
    c.fillStyle = '#c9a36b';
    c.beginPath();
    c.moveTo(-30, 44);
    c.lineTo(30, 44);
    c.lineTo(6, -10);
    c.lineTo(-6, -10);
    c.closePath();
    c.fill();
    c.fillStyle = '#7a5a3a';
    c.fillRect(26, -40, 7, 70);
    c.fillStyle = '#ffffff';
    c.fillRect(20, -40, 20, 20);
    c.fillStyle = '#d32f2f';
    c.fillRect(20, -34, 20, 8);
  } else if (pic === 'fire') {
    c.fillStyle = '#6b4a2e';
    c.save();
    c.rotate(0.3);
    c.fillRect(-30, 26, 60, 10);
    c.restore();
    c.save();
    c.rotate(-0.3);
    c.fillRect(-30, 26, 60, 10);
    c.restore();
    c.fillStyle = '#f08c1e';
    c.beginPath();
    c.moveTo(0, -40);
    c.quadraticCurveTo(30, 0, 16, 24);
    c.lineTo(-16, 24);
    c.quadraticCurveTo(-30, 0, 0, -40);
    c.fill();
    c.fillStyle = '#ffd43b';
    c.beginPath();
    c.moveTo(0, -10);
    c.quadraticCurveTo(14, 10, 8, 24);
    c.lineTo(-8, 24);
    c.quadraticCurveTo(-14, 10, 0, -10);
    c.fill();
  } else if (pic === 'camera') {
    fillRoundRect(c, -38, -20, 76, 50, 10, '#3b3f45');
    fillRoundRect(c, -14, -32, 28, 14, 4, '#3b3f45');
    c.fillStyle = '#9fc7e8';
    fillCircle(c, 0, 5, 16);
    c.fillStyle = '#3b3f45';
    fillCircle(c, 0, 5, 8);
  } else if (pic === 'flower') {
    c.strokeStyle = '#4c8c3a';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(0, 44);
    c.lineTo(0, -6);
    c.stroke();
    c.fillStyle = '#e64980';
    for (let i = 0; i < 6; i++) fillCircle(c, Math.cos((i * Math.PI) / 3) * 14, -20 + Math.sin((i * Math.PI) / 3) * 14, 10);
    c.fillStyle = '#ffd43b';
    fillCircle(c, 0, -20, 8);
    // the hand picking it
    c.fillStyle = '#e9b98f';
    fillRoundRect(c, 8, 10, 30, 18, 8, '#e9b98f');
  } else if (pic === 'tent') {
    // a tent on a marked square of grass, a little sign with a tent on it beside it
    c.fillStyle = '#7fb069';
    c.fillRect(-46, 20, 92, 26);
    c.strokeStyle = '#f6efdb';
    c.lineWidth = 3;
    c.setLineDash([6, 5]);
    c.strokeRect(-42, 24, 60, 18);
    c.setLineDash([]);
    c.fillStyle = '#e8590c';
    c.beginPath();
    c.moveTo(-36, 34);
    c.lineTo(-12, -14);
    c.lineTo(12, 34);
    c.closePath();
    c.fill();
    c.fillStyle = '#a63c06';
    c.beginPath();
    c.moveTo(-12, -14);
    c.lineTo(12, 34);
    c.lineTo(-4, 34);
    c.closePath();
    c.fill();
    c.fillStyle = '#5c2a08';
    c.beginPath();
    c.moveTo(-18, 34);
    c.lineTo(-12, 12);
    c.lineTo(-6, 34);
    c.closePath();
    c.fill();
    c.fillStyle = '#7a5a3a';
    c.fillRect(30, -10, 6, 46);
    fillRoundRect(c, 18, -34, 30, 26, 4, '#2f6a3e');
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(24, -12);
    c.lineTo(33, -28);
    c.lineTo(42, -12);
    c.closePath();
    c.fill();
  } else {
    // litter: a crumpled bag and a bottle by the trail
    fillRoundRect(c, -36, 0, 40, 40, 10, '#c9ccd0');
    c.fillStyle = 'rgba(160,210,245,0.9)';
    c.save();
    c.rotate(-0.9);
    fillRoundRect(c, -4, 10, 18, 44, 6, 'rgba(160,210,245,0.9)');
    c.restore();
    c.fillStyle = '#d1342f';
    fillRoundRect(c, 10, 20, 24, 18, 4, '#d1342f');
  }
  c.restore();
  if (ok !== null) {
    c.strokeStyle = ok ? '#2e9d57' : '#d32f2f';
    c.lineWidth = Math.max(3, r * 0.1);
    c.beginPath();
    c.arc(x, y, r * 1.05, 0, Math.PI * 2);
    c.stroke();
    if (!ok) {
      c.beginPath();
      c.moveTo(x - r * 0.75, y - r * 0.75);
      c.lineTo(x + r * 0.75, y + r * 0.75);
      c.stroke();
    }
  }
}
