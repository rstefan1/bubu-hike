/**
 * @file Stop mission "Sculptorul vânt" (Babele): the famous rocks of the
 * plateau look like giant mushrooms because their foot is a softer stone
 * than their cap, and the wind, the rain and the frost wear the soft stone
 * away faster (the wind most of all near the ground, where it throws the
 * sand and the ice crystals it carries). The child carves a young block of
 * rock into a Babă, thousands of years in a few strokes:
 *
 *   - pick a tool at the bottom: the wind with sand, the rain, the frost;
 *   - rub the rock with it (drag over it): it wears away where it is
 *     rubbed, the soft lower stone about three times faster than the hard
 *     cap; the years count up;
 *   - each tool does only its share (a third of the work): then Bubu asks
 *     for another one, so the three are used.
 *
 * When the foot is thin and the cap still wide, the rock is a mushroom,
 * and a question: why did it wear away more at the bottom? (the stone is
 * softer there). A wrong answer is a gentle mistake, with the reason.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawHiker } from '../gfx/people.js';
import { drawBreath, drawSceneSnowfall, drawWinterLandscape } from '../gfx/winter-scenery.js';
import { drawWinterHat } from '../hiker/bubu-hiker.js';
import { drawMushroomRock } from '../world/biomes/winter.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** The rock: the middle of its foot, its height, its bands from the ground up. */
const ROCK = { x: 520, y: 500, h: 330, bands: 12, half: 140 };
/** The first band of the hard cap (the bands under it are the soft stone). */
const CAP = 8;
/** How much faster the soft stone wears away. */
const SOFT = 3;
/** The narrowest a band can get (a share of its first width). */
const MIN = 0.28;
/** The tools, their buttons at the bottom. */
const TOOLS = [
  { id: 'wind', label: 'Vânt', x: 330 },
  { id: 'rain', label: 'Ploaie', x: 530 },
  { id: 'frost', label: 'Îngheț', x: 730 },
];
const TOOL_Y = 578;
/** A tool button's half width and half height. */
const TW = 92;
const TH = 32;
/**
 * On a tall free screen (a phone held upright) the scene is drawn bigger
 * (by `k`, from `x0` on the left) and lower (by `dy`), under a taller sky.
 */
const TALL = { h: 1180, k: 1.3, x0: 100, dy: 280 };
/** Each tool can do at most this share of the whole work. */
const SHARE = 0.4;
/** The work needed to make the mushroom (the sum of the width taken away, in shares of a band). */
const WORK = 3.2;

export class ErosionMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** The width of every band, a share of its first width. */
    this.widths = Array.from({ length: ROCK.bands }, (_, i) => 1 - (i / ROCK.bands) * 0.08);
    /** @type {string | null} the tool in the hand */
    this.tool = null;
    /** How much each tool has worn away. @type {Record<string, number>} */
    this.done = { wind: 0, rain: 0, frost: 0 };
    /** @type {{x: number, y: number} | null} the last point of a rub */
    this.last = null;
    /** @type {Array<{x: number, y: number, vx: number, vy: number, t: number, kind: string}>} grains, drops, crystals */
    this.bits = [];
    /** @type {'carve' | 'ask' | 'done'} */
    this.part = 'carve';
    this.years = 0;
    /** @type {HTMLButtonElement | null} */
    this.rightButton = null;
  }

  /**
   * @override
   * Chooses the wide or the tall layout, then fits the scene.
   */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    this.tall = (bottom - top) / (right - left) > 1.05;
    this.H = this.tall ? TALL.h : H;
    super.layout();
  }

  /**
   * @override
   * Screen pixels in the units the scene is drawn in (they are bigger in the tall layout).
   * @param {number} n
   */
  px(n) {
    return super.px(n) / (this.tall ? TALL.k : 1);
  }

  /** A touch, in the units the scene is drawn in. @private @param {{x: number, y: number}} p */
  local(p) {
    return this.tall ? { x: p.x / TALL.k + TALL.x0, y: (p.y - TALL.dy) / TALL.k } : p;
  }

  begin() {
    this.say('Vântul, ploaia și înghețul rod piatra. Alege unul, apoi freacă piatra!');
    this.ctx.hud.setCounter('🪨', 0, TOOLS.length);
  }

  /** A place of the drawing, in design units. @private @param {number} x @param {number} y */
  shown(x, y) {
    return this.tall ? { x: (x - TALL.x0) * TALL.k, y: y * TALL.k + TALL.dy } : { x, y };
  }

  /** @override The tool to pick, then the rock to rub. */
  guide() {
    if (this.part !== 'carve') return null;
    const spent = !!this.unusedTool() && !!this.tool && this.done[this.tool] >= SHARE * WORK;
    if (!this.tool || spent) {
      const t = TOOLS.find(tl => this.done[tl.id] < 0.15) ?? TOOLS[0];
      return { id: `tool-${t.id}`, ...this.shown(t.x, TOOL_Y - TH - 8), text: this.tool ? 'Acum asta' : 'Alege o unealtă', always: true };
    }
    return { id: `rub-${this.tool}`, ...this.shown(ROCK.x, ROCK.y - ROCK.h * 0.45), text: 'Freacă piatra', always: this.done[this.tool] < 0.12 };
  }

  /** @override */
  solution() {
    return this.part === 'ask' ? { id: 'ask', nodes: [this.rightButton] } : null;
  }

  /** The total work done so far. @private */
  get work() {
    return this.done.wind + this.done.rain + this.done.frost;
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.part !== 'carve') return;
    p = this.local(p);
    const m = this.px(10);
    const t = TOOLS.find(tl => Math.abs(p.x - tl.x) < TW + m && Math.abs(p.y - TOOL_Y) < TH + m);
    if (t) {
      this.tool = t.id;
      this.sound('click');
      if (this.unusedTool() && this.done[t.id] >= SHARE * WORK) this.sayAgain('Gata cu asta. Alege alta!');
      else this.sayAgain(`${t.label}! Freacă piatra, de sus până jos.`);
      return;
    }
    if (!this.tool) {
      if (this.onRock(p)) this.sayAgain('Întâi alege de jos: vânt, ploaie sau îngheț.');
      return;
    }
    if (this.onRock(p)) this.last = p;
  }

  /** Is a point on the rock (or just beside it)? @private @param {{x: number, y: number}} p */
  onRock(p) {
    if (p.y > ROCK.y + 10 || p.y < ROCK.y - ROCK.h - 30) return false;
    const i = Math.max(0, Math.min(ROCK.bands - 1, Math.floor((ROCK.y - p.y) / (ROCK.h / ROCK.bands))));
    return Math.abs(p.x - ROCK.x) < this.widths[i] * ROCK.half + 50;
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    p = this.local(p);
    if (!this.last || !this.tool || this.part !== 'carve') return;
    const d = Math.hypot(p.x - this.last.x, p.y - this.last.y);
    this.last = p;
    if (!this.onRock(p) || d < 1) return;
    const tool = this.tool;
    // a tool does at most its share while another one waits to be tried
    const room = this.unusedTool() ? SHARE * WORK - this.done[tool] : Infinity;
    if (room <= 0) {
      this.sayAgain(`Bravo! Acum încearcă și ${this.unusedTool()}.`);
      this.last = null;
      return;
    }
    const band = (ROCK.y - p.y) / (ROCK.h / ROCK.bands);
    let worn = 0;
    for (let i = 0; i < ROCK.bands; i++) {
      const near = Math.exp(-((i - band) ** 2) / 3);
      if (near < 0.05) continue;
      const hard = i >= CAP ? 1 : SOFT;
      // the wind throws its sand low, near the ground
      const low = tool === 'wind' ? 1.6 - i / ROCK.bands : 1;
      const take = Math.min(this.widths[i] - MIN, d * 0.0011 * near * hard * low);
      if (take <= 0) continue;
      this.widths[i] -= take;
      worn += take;
    }
    this.done[tool] += Math.min(room, worn);
    this.years += worn * 2600;
    this.spray(p, tool);
    if (Math.random() < 0.25) this.sound(tool === 'rain' ? 'snowPlop' : tool === 'frost' ? 'crackle' : 'brush');
    this.ctx.hud.setCounter('🪨', TOOLS.filter(t => this.done[t.id] > 0.15).length, TOOLS.length);
    this.checkShape();
  }

  release() {
    this.last = null;
  }

  /** The name of a tool not used yet, or null. @private */
  unusedTool() {
    const t = TOOLS.find(tl => this.done[tl.id] < 0.15);
    return t ? ['vântul', 'ploaia', 'înghețul'][TOOLS.indexOf(t)] : null;
  }

  /** @private @param {{x: number, y: number}} p @param {string} kind */
  spray(p, kind) {
    if (this.bits.length > 60) return;
    for (let k = 0; k < 2; k++) {
      this.bits.push({
        x: p.x, y: p.y,
        vx: (Math.random() - 0.5) * 200 + (kind === 'wind' ? 220 : 0),
        vy: kind === 'rain' ? 160 + Math.random() * 120 : (Math.random() - 0.7) * 160,
        t: 0, kind,
      });
    }
  }

  /** Is the rock a mushroom now? @private */
  checkShape() {
    const soft = this.widths.slice(0, CAP);
    const foot = soft.reduce((a, b) => a + b, 0) / soft.length;
    if (foot > 0.55 || this.unusedTool()) return;
    this.part = 'ask';
    this.last = null;
    this.sound('collect');
    this.rightButton = choiceButton('Jos piatra e mai moale', { onPick: b => this.answer(true, b) });
    this.say('E ca o ciupercă! De ce s-a subțiat jos?', [choiceRow([
      choiceButton('Au tăiat-o oamenii', { onPick: b => this.answer(false, b) }),
      this.rightButton,
    ])]);
  }

  /** @private @param {boolean} right @param {HTMLButtonElement} b */
  answer(right, b) {
    if (this.part !== 'ask' || this.locked) return;
    if (!right) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain('Nu, tu ai ros-o cu vânt, ploaie și îngheț! Citește ce scrie lângă piatră.');
      return;
    }
    b.classList.add('is-right');
    this.part = 'done';
    this.sayAgain('Da! Piatra moale se roade repede. Cea tare rămâne sus, ca o pălărie.');
    this.finishScene({
      doneText: 'Ai sculptat o Babă, ca vântul!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Ai înțeles cum s-au făcut Babele!' : 'Acum știi cum s-au făcut Babele!',
      delay: 2.2,
    });
  }

  /** @param {number} dt */
  step(dt) {
    for (const b of this.bits) {
      b.t += dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += (b.kind === 'rain' ? 300 : 120) * dt;
    }
    this.bits = this.bits.filter(b => b.t < 0.9);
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
    drawWinterLandscape(c, { L, R, top: box.top, horizon: 330 * g.k + g.dy, t, sun: [L + 180, box.top + 90], forest: false, bottom });
    drawSceneSnowfall(c, L, R, box.top, bottom, t, 14);
    c.save();
    c.translate(-g.x0 * g.k, g.dy);
    c.scale(g.k, g.k);
    // the other Babele, far behind, and the hut of Babele
    drawMushroomRock(c, 160, 360, 90, -4);
    drawMushroomRock(c, 830, 370, 120, 5);
    drawMushroomRock(c, 930, 352, 60, 0);
    // a few hikers looking at them
    drawHiker(c, 720, 400, 90, { jacket: '#2f5a99', trousers: '#2b2f36', hair: '#5a3a24', head: 'beanie' }, { facing: 1 });
    drawHiker(c, 750, 402, 80, { jacket: '#c2185b', trousers: '#3b3f45', hair: '#3a2416', head: 'beanie' }, { facing: 1 });
    this.drawRock(c);
    // the bits flying off
    for (const b of this.bits) {
      c.globalAlpha = Math.max(0, 1 - b.t / 0.9);
      c.fillStyle = b.kind === 'rain' ? '#64b5f6' : b.kind === 'frost' ? '#ffffff' : '#c9a66b';
      c.beginPath();
      c.arc(b.x, b.y, b.kind === 'rain' ? 4 : 3, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    // Bubu watching, on the left
    drawBubu(c, 175, 500, 130, Math.sin(t * 1.3) * 0.04);
    c.save();
    c.translate(175, 500);
    drawWinterHat(c, 130);
    c.restore();
    drawBreath(c, 225, 515, 34, t);
    this.drawTools(c);
    this.drawYears(c);
    c.restore();
  }

  /** The rock being carved, band by band: the soft foot, the hard cap. @private @param {CanvasRenderingContext2D} c */
  drawRock(c) {
    const { x, y, h, bands, half } = ROCK;
    const bh = h / bands;
    /** @type {Array<[number, number]>} */
    const left = [];
    for (let i = 0; i <= bands; i++) {
      const w = this.widths[Math.min(bands - 1, i)] * half;
      left.push([x - w, y - i * bh]);
    }
    const outline = () => {
      c.beginPath();
      c.moveTo(x - this.widths[0] * half - 10, y + 6);
      c.lineTo(left[0][0], left[0][1]);
      for (let i = 1; i < left.length - 1; i++) {
        const [ax, ay] = left[i];
        const [bx, by] = left[i + 1];
        c.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
      }
      c.lineTo(left[left.length - 1][0], left[left.length - 1][1]);
      // the rounded top
      const tw = this.widths[bands - 1] * half;
      c.quadraticCurveTo(x - tw, y - h - 26, x, y - h - 28);
      c.quadraticCurveTo(x + tw, y - h - 26, x + tw, y - h);
      for (let i = left.length - 2; i > 0; i--) {
        const [ax, ay] = left[i];
        const [bx, by] = left[i - 1];
        c.quadraticCurveTo(2 * x - ax, ay, 2 * x - (ax + bx) / 2, (ay + by) / 2);
      }
      c.lineTo(2 * x - left[0][0], left[0][1]);
      c.lineTo(x + this.widths[0] * half + 10, y + 6);
      c.closePath();
    };
    // the shadow on the snow
    c.fillStyle = 'rgba(120,140,170,0.3)';
    c.beginPath();
    c.ellipse(x + 30, y + 8, half * 1.1, 16, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    outline();
    c.clip();
    // the soft stone (sandy, lighter) and the hard cap (grey conglomerate)
    c.fillStyle = '#b9a88c';
    c.fillRect(x - half - 40, y - h * 0.68, half * 2 + 80, h * 0.68 + 20);
    c.fillStyle = '#8b8378';
    c.fillRect(x - half - 40, y - h - 40, half * 2 + 80, h * (1 - 0.68) + 44);
    // the layers, and pebbles set in the cap
    c.strokeStyle = 'rgba(90,75,55,0.3)';
    c.lineWidth = 3;
    c.beginPath();
    for (let i = 1; i < bands; i++) {
      c.moveTo(x - half - 40, y - i * bh + (i % 2) * 3);
      c.lineTo(x + half + 40, y - i * bh - (i % 2) * 3);
    }
    c.stroke();
    c.fillStyle = '#a7a096';
    for (let i = 0; i < 18; i++) {
      c.beginPath();
      c.arc(x - half + ((i * 53) % (half * 2)), y - h * 0.72 - ((i * 31) % (h * 0.26)), 6, 0, Math.PI * 2);
      c.fill();
    }
    // the shaded right side
    c.fillStyle = 'rgba(40,40,60,0.18)';
    c.fillRect(x + half * 0.25, y - h - 40, half * 2, h + 60);
    c.restore();
    // snow on the cap, and a drift at the foot
    const tw = this.widths[bands - 1] * half;
    c.fillStyle = '#f7faff';
    c.beginPath();
    c.moveTo(x - tw - 6, y - h + 8);
    c.quadraticCurveTo(x - tw, y - h - 34, x, y - h - 36);
    c.quadraticCurveTo(x + tw, y - h - 34, x + tw + 6, y - h + 6);
    c.quadraticCurveTo(x, y - h - 12, x - tw - 6, y - h + 8);
    c.fill();
    c.beginPath();
    c.ellipse(x, y + 4, half * 1.2, 16, 0, Math.PI, Math.PI * 2);
    c.fill();
    // labels: soft stone, hard stone
    this.font(c, 17, 800);
    // (on the left of the rock: on the right they would run off a phone held upright)
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    for (const [text, ly] of [['piatră tare', y - h * 0.85], ['piatră moale', y - h * 0.35]]) {
      const tx = x - half - 30;
      const w = c.measureText(text).width + this.px(12);
      fillRoundRect(c, tx - w + this.px(6), ly - this.px(14), w, this.px(28), this.px(10), 'rgba(255,250,235,0.92)');
      c.fillStyle = '#4a3a2a';
      c.fillText(text, tx, ly);
      c.strokeStyle = 'rgba(74,58,42,0.6)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(tx + this.px(8), ly);
      c.lineTo(x - half * 0.6, ly);
      c.stroke();
    }
  }

  /** The three tools at the bottom. @private @param {CanvasRenderingContext2D} c */
  drawTools(c) {
    for (const tl of TOOLS) {
      const on = this.tool === tl.id;
      const full = !!this.unusedTool() && this.done[tl.id] >= SHARE * WORK;
      fillRoundRect(c, tl.x - TW - 3, TOOL_Y - TH - 3, TW * 2 + 6, TH * 2 + 6, 21, on ? '#8a6a10' : '#9fb0c4');
      fillRoundRect(c, tl.x - TW, TOOL_Y - TH, TW * 2, TH * 2, 18, on ? '#ffcf3f' : full ? 'rgba(200,210,220,0.95)' : 'rgba(255,250,235,0.97)');
      // its little drawing
      const ix = tl.x - TW + 28;
      c.save();
      c.translate(ix, TOOL_Y);
      if (tl.id === 'wind') {
        c.strokeStyle = '#5c7896';
        c.lineWidth = 3;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-14, -8);
        c.quadraticCurveTo(4, -14, 14, -6);
        c.moveTo(-16, 2);
        c.lineTo(12, 2);
        c.moveTo(-12, 10);
        c.quadraticCurveTo(2, 14, 10, 8);
        c.stroke();
        c.fillStyle = '#c9a66b';
        for (const [dx, dy] of [[14, -2], [16, 6], [8, 12]]) {
          c.beginPath();
          c.arc(dx, dy, 2, 0, Math.PI * 2);
          c.fill();
        }
      } else if (tl.id === 'rain') {
        c.fillStyle = '#64b5f6';
        for (const [dx, dy] of [[-8, -4], [6, -8], [0, 8]]) {
          c.beginPath();
          c.moveTo(dx, dy - 8);
          c.quadraticCurveTo(dx + 6, dy + 2, dx, dy + 5);
          c.quadraticCurveTo(dx - 6, dy + 2, dx, dy - 8);
          c.fill();
        }
      } else {
        c.strokeStyle = '#5aa9e6';
        c.lineWidth = 3;
        c.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3;
          c.moveTo(-Math.cos(a) * 14, -Math.sin(a) * 14);
          c.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
        }
        c.stroke();
      }
      c.restore();
      this.font(c, 17, 800);
      c.fillStyle = '#1b2440';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      const lx = tl.x - TW + 52;
      const maxW = TW * 2 - 60;
      const w = c.measureText(tl.label).width;
      if (w > maxW) this.font(c, (17 * maxW) / w, 800);
      c.fillText(tl.label, lx, TOOL_Y + 1);
    }
  }

  /** How many years the carving took. @private @param {CanvasRenderingContext2D} c */
  drawYears(c) {
    if (this.years < 50) return;
    const text = `Au trecut cam ${Math.round(this.years / 100) * 100} de ani`;
    this.font(c, 18, 800);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = c.measureText(text).width + this.px(24);
    fillRoundRect(c, ROCK.x - w / 2, 40, w, this.px(36), this.px(14), 'rgba(29,36,48,0.85)');
    c.fillStyle = '#ffffff';
    c.fillText(text, ROCK.x, 40 + this.px(18));
  }
}
