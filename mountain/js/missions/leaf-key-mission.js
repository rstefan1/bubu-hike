/**
 * @file Travel mission "Cheia frunzelor" (Sasca Montană → the suspension
 * footbridge, in the beech forest along the Nera): four leaves have fallen
 * on the trail, each from another tree. At each one Bubu stops and holds
 * it up on a card, big, and the child finds its tree the way botanists do,
 * with a key (o cheie de determinare): two questions with yes or no, each
 * about something seen on the leaf.
 *
 *   Are there lobes (deep cuts in the edge)?
 *     yes → are the lobes rounded?          yes → oak (stejar)
 *                                            no  → maple (arțar)
 *     no  → is the edge toothed like a saw?  yes → hornbeam (carpen)
 *                                            no  → beech (fag)
 *
 * A wrong answer is a gentle mistake, with a hint that points at the part
 * of the leaf to look at. Then the leaf's tree is named, with one short
 * thing about it.
 *
 * Configuration (besides id/title/text): leaves (the order of the kinds,
 * default beech, maple, hornbeam, oak), fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { cardFont, drawCard, drawCardText } from './kit/card.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** @typedef {'beech' | 'maple' | 'hornbeam' | 'oak'} LeafKind */

/** The trees: name, what is said once found, and the leaf's colours (autumn). */
const TREES = {
  beech: { name: 'Fag', says: 'Toamna, frunzele fagului se fac arămii. Fructele lui se numesc jir și le mănâncă veverițele.', fill: '#c8742a', vein: '#8a4a18' },
  maple: { name: 'Arțar', says: 'Semințele arțarului au aripioare: cad învârtindu-se, ca niște elice.', fill: '#d9452a', vein: '#8f2614' },
  hornbeam: { name: 'Carpen', says: 'Lemnul carpenului e unul dintre cele mai tari din pădure.', fill: '#e0b23c', vein: '#9a7314' },
  oak: { name: 'Stejar', says: 'Fructele stejarului sunt ghindele: le mănâncă gaițele, veverițele și mistreții.', fill: '#b08a3a', vein: '#6e5418' },
};

/**
 * The questions of the key: what is asked, which leaves answer yes, and
 * the hint after a wrong answer (for a leaf that answers yes, or no).
 */
const QUESTIONS = {
  lobes: {
    ask: 'Are frunza lobi, adică adâncituri mari pe margine?',
    yes: ['maple', 'oak'],
    hintYes: 'Uită-te la margine: are adâncituri mari, ca între degetele unei mâini.',
    hintNo: 'Marginea merge lin, fără adâncituri mari.',
  },
  rounded: {
    ask: 'Lobii sunt rotunjiți, ca niște valuri?',
    yes: ['oak'],
    hintYes: 'Lobii nu au vârfuri ascuțite: sunt rotunzi, ca niște valuri.',
    hintNo: 'Vârfurile lobilor sunt ascuțite, ca niște colți.',
  },
  teeth: {
    ask: 'Are marginea dinți mici, ca un fierăstrău?',
    yes: ['hornbeam'],
    hintYes: 'Privește marginea de aproape: e plină de dinți mici.',
    hintNo: 'Marginea e netedă, doar puțin ondulată, fără dinți.',
  },
};

/** The card's size (design units). */
const CARD = { w: 560, h: 340 };

export class LeafKeyMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    const kinds = /** @type {LeafKind[]} */ (/** @type {any} */ (config).leaves ?? ['beech', 'maple', 'hornbeam', 'oak']);
    super(ctx, config, { count: kinds.length, ahead: 250, minSpacing: 1500, closeUp: { left: -260, right: 240, top: -330, bottom: 150 } });
    this.icon = '🍂';
    this.kinds = kinds;
    /** @type {'lobes' | 'rounded' | 'teeth' | 'named'} the question on the card now */
    this.question = 'lobes';
    /** Seconds since the tree was named (the card shows its name). */
    this.namedT = 0;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    spot.data.kind = this.kinds[spot.index];
    spot.data.tilt = (spot.index % 2 ? 1 : -1) * (0.4 + spot.index * 0.15);
    return spot;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.question = 'lobes';
    this.ask(spot);
  }

  /**
   * Offers yes and no for the question on the card.
   * @private
   * @param {import('./kit/trail-stops.js').Spot} spot
   */
  ask(spot) {
    // (always yes on the left, no on the right: never mixed, so the child does not read them wrong)
    this.choices = { labels: ['Da', 'Nu'], onPick: i => this.answer(spot, i === 0) };
  }

  /**
   * @private
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {boolean} yes
   */
  answer(spot, yes) {
    if (spot.state !== 'here' || this.question === 'named') return;
    const q = QUESTIONS[this.question];
    const kind = /** @type {LeafKind} */ (spot.data.kind);
    const right = q.yes.includes(kind);
    if (yes !== right) {
      this.mistakes += 1;
      this.wrongChoice(yes ? 0 : 1);
      this.oops();
      this.ctx.hud.announce('Mai privește o dată', right ? q.hintYes : q.hintNo, this.config.title, 4);
      return;
    }
    this.sound('tock');
    if (this.question === 'lobes') {
      this.question = right ? 'rounded' : 'teeth';
      this.ask(spot);
      return;
    }
    // the tree is found
    this.question = 'named';
    this.namedT = 0;
    this.choices = null;
    const tree = TREES[kind];
    this.ctx.hud.announce(`E o frunză de ${tree.name.toLowerCase()}!`, tree.says, this.config.title, 3.4);
    this.later(() => this.done(spot), 1800);
  }

  /** @param {number} dt */
  tick(dt) {
    this.namedT += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai recunoscut toate frunzele cu cheia!' : 'Acum știi să folosești cheia frunzelor!',
    };
  }

  /**
   * The leaf lying on the trail, flat, until Bubu picks it up.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    if (spot.state === 'here') return;
    c.save();
    c.translate(x, y + 4);
    c.scale(1, 0.5);
    c.rotate(spot.data.tilt);
    if (spot.state === 'coming' && spot === this.current) {
      // a soft golden glow round the next leaf
      c.fillStyle = `rgba(255,214,90,${0.25 + 0.15 * Math.sin(this.time * 4)})`;
      c.beginPath();
      c.arc(0, 0, 58, 0, Math.PI * 2);
      c.fill();
    }
    drawLeaf(c, /** @type {LeafKind} */ (spot.data.kind), 0, 0, 80);
    c.restore();
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const kind = /** @type {LeafKind} */ (s.data.kind);
    const v = this.cardView(CARD.w, CARD.h);
    c.save();
    c.translate(v.x, v.y);
    c.scale(v.k, v.k);
    drawCard(c, CARD.w, CARD.h, this.config.title);
    // the leaf, big, on the left half of the sheet
    drawLeaf(c, kind, 150, 196, 220);
    // the question, or the tree's name once found
    const per = this.cardPx(v);
    if (this.question === 'named') {
      c.fillStyle = '#2e6b2e';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = cardFont(Math.max(52, 30 * per));
      c.fillText(TREES[kind].name, 410, 190);
    } else {
      const step = this.question === 'lobes' ? 1 : 2;
      fillRoundRect(c, 300, 78, 220, 34, 12, '#e9dcbc');
      drawCardText(c, `Întrebarea ${step} din 2`, 410, 95, 210, per, { size: 20, minPx: 13, color: '#6b5636' });
      // (the question, wrapped over a few lines)
      wrapText(c, QUESTIONS[this.question].ask, 410, 196, 230, Math.max(26, 15 * per));
    }
    c.restore();
  }
}

/**
 * Words centred over several lines.
 * @param {CanvasRenderingContext2D} c
 * @param {string} text
 * @param {number} x
 * @param {number} y   the middle of the block
 * @param {number} maxW
 * @param {number} size
 */
function wrapText(c, text, x, y, maxW, size) {
  c.font = cardFont(size, 700);
  c.fillStyle = '#4a3a26';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  /** @type {string[]} */
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (c.measureText(next).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  const lh = size * 1.15;
  lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh, maxW));
}

/**
 * The half-width of an oval leaf along its midrib (0 at the stalk, 1 at
 * the tip): widest a little below the middle, rounded at the base, tapering
 * to a pointed tip.
 * @param {number} u
 */
const ovalWidth = u => Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.8) * (1 - 0.1 * u);

/** The length of a leaf's blade and where its base is (leaf units, the tip up). */
const BLADE = { len: 88, base: 38 };

/**
 * The half-width of a leaf's blade at u (0 at the base, 1 at the tip).
 * @param {LeafKind} kind
 * @param {number} u
 */
function bladeWidth(kind, u) {
  if (kind === 'oak') return ovalWidth(u) * 0.42 * BLADE.len * (0.55 + 0.45 * Math.abs(Math.sin(u * Math.PI * 4.5)));
  return ovalWidth(u) * (kind === 'hornbeam' ? 0.3 : 0.36) * BLADE.len;
}

/**
 * A leaf of a kind, its stalk at the bottom, its tip up, about `size` tall,
 * centred on (x, y): its outline, its veins and its stalk.
 * @param {CanvasRenderingContext2D} c
 * @param {LeafKind} kind
 * @param {number} x
 * @param {number} y
 * @param {number} size
 */
export function drawLeaf(c, kind, x, y, size) {
  const tree = TREES[kind];
  const s = size / 100;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  // the stalk
  c.strokeStyle = tree.vein;
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, 50);
  c.lineTo(0, kind === 'maple' ? MAPLE_HEART : 36);
  c.stroke();
  c.fillStyle = tree.fill;
  c.beginPath();
  if (kind === 'maple') mapleOutline(c);
  else bladeOutline(c, kind);
  c.closePath();
  c.fill();
  c.strokeStyle = tree.vein;
  c.lineWidth = 1.6;
  c.stroke();
  // the veins
  c.lineWidth = 1.8;
  c.beginPath();
  if (kind === 'maple') {
    for (const [a, len] of MAPLE_LOBES) {
      c.moveTo(0, MAPLE_HEART);
      c.lineTo(Math.sin(a) * len * 0.8, MAPLE_HEART - Math.cos(a) * len * 0.8);
    }
  } else {
    // the midrib, and side veins running out towards the edge (never past it)
    c.moveTo(0, BLADE.base);
    c.lineTo(0, BLADE.base - BLADE.len * 0.96);
    const pairs = kind === 'oak' ? 4 : kind === 'hornbeam' ? 9 : 7;
    for (let i = 1; i <= pairs; i++) {
      const u = i / (pairs + 1);
      const up = 0.07;
      const vy = BLADE.base - u * BLADE.len;
      // (an oak's veins run into its lobes, the others' a little short of the edge)
      const end = kind === 'oak' ? ovalWidth(u + up) * 0.42 * BLADE.len * 0.8 : bladeWidth(kind, u + up) * 0.82;
      c.moveTo(0, vy);
      c.lineTo(-end, vy - up * BLADE.len);
      c.moveTo(0, vy);
      c.lineTo(end, vy - up * BLADE.len);
    }
  }
  c.stroke();
  // a light on the left half
  c.fillStyle = 'rgba(255,255,255,0.12)';
  c.beginPath();
  c.ellipse(-12, -6, 12, 30, 0.1, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

/**
 * The outline of a beech leaf (smooth, a little wavy), a hornbeam leaf
 * (finely toothed like a saw) or an oak leaf (deep rounded lobes).
 * @param {CanvasRenderingContext2D} c
 * @param {LeafKind} kind
 */
function bladeOutline(c, kind) {
  const n = kind === 'hornbeam' ? 46 : 40;
  /** @param {number} i @param {number} side */
  const point = (i, side) => {
    const u = i / n;
    let w = bladeWidth(kind, u);
    if (kind === 'hornbeam') w += (i % 2 ? 2.6 : -0.8) * Math.sin(Math.PI * u);
    else if (kind === 'beech') w += 0.8 * Math.sin(u * Math.PI * 7) * Math.sin(Math.PI * u);
    return /** @type {[number, number]} */ ([side * w, BLADE.base - u * BLADE.len]);
  };
  c.moveTo(0, BLADE.base);
  for (let i = 1; i <= n; i++) c.lineTo(...point(i, 1));
  for (let i = n - 1; i >= 1; i--) c.lineTo(...point(i, -1));
}

/** The lobes of a maple leaf: direction (radians from straight up), length. */
const MAPLE_LOBES = [[0, 54], [-0.8, 48], [0.8, 48], [-1.6, 32], [1.6, 32]];
/** Where the maple's veins meet, just above the stalk. */
const MAPLE_HEART = 16;

/** A maple leaf: five pointed lobes spread like a hand, a few teeth on each. @param {CanvasRenderingContext2D} c */
function mapleOutline(c) {
  const n = 160;
  for (let i = 0; i <= n; i++) {
    // round from straight down (−π) to straight down again (π)
    const a = -Math.PI + (i / n) * Math.PI * 2;
    let r = 22;
    for (const [dir, len] of MAPLE_LOBES) {
      const d = Math.abs(a - dir);
      // a pointed lobe: the length falls off fast away from its middle line
      r = Math.max(r, 22 + (len - 22) * Math.max(0, 1 - d / 0.5) ** 1.1);
    }
    // small teeth along the lobes
    if (r > 24 && i % 5 === 0) r += 3;
    const px = Math.sin(a) * r;
    const py = MAPLE_HEART - Math.cos(a) * r;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
}
