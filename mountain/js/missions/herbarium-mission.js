/**
 * @file Travel mission "Smirdarul" (Parângul Mic → Cârja): Bubu's photo
 * herbarium. Mountain flowers grow by the trail, one kind at a time: the
 * smirdar (the mountain rhododendron, whose pink flowers colour the
 * Parâng in summer), the blue gentian, the bellflower and the yellow
 * arnica. Bubu stops by each (or the child may photograph it as it comes);
 * a touch takes the photo: a white flash, and the picture lands in the
 * album under the HUD, with the flower's name told on a card.
 *
 * Every flower is to be found, none to be avoided: a calm mission of
 * looking, the album filling up as the herbarium of the hike.
 *
 * Configuration (besides id/title/text): flowers [{kind, name, says}],
 * fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** @typedef {'smirdar' | 'gentian' | 'bellflower' | 'arnica'} FlowerKind */
/** @typedef {{kind: FlowerKind, name: string, says: string}} FlowerSpec */

/** Where the flowers stand: on the slope just in front of the trail. */
const BELOW = 56;

export class HerbariumMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {flowers: FlowerSpec[]}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: config.flowers.length, ahead: 300, early: true, closeUp: { left: -300, right: 200, top: -300, bottom: 170 } });
    this.config = config;
    this.icon = '📷';
    this.flash = 0;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    spot.data.spec = this.config.flowers[spot.index];
    return spot;
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   * @param {number} y
   */
  tapSpot(spot, p, x, y) {
    const k = Math.max(1, this.ui * 0.8);
    if (Math.abs(p.x - x) > 90 * k || p.y < y + BELOW - 150 * k || p.y > y + BELOW + 30) return false;
    this.flash = 1;
    this.sound('shutter', x);
    this.done(spot);
    /** @type {FlowerSpec} */
    const spec = spot.data.spec;
    this.ctx.hud.announce(spec.name, spec.says, 'Ierbarul lui Bubu', 4.5);
    return true;
  }

  /** @param {number} dt */
  tick(dt) {
    this.flash = Math.max(0, this.flash - dt * 3);
  }

  result() {
    return { stars: 3, text: `Ai fotografiat toate cele ${this.spots.length} flori pentru ierbarul lui Bubu!` };
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpot(c, spot, x, y) {
    drawFlower(c, spot.data.spec.kind, x, y + BELOW, 1);
    if (spot.state === 'here') {
      c.strokeStyle = `rgba(255,207,63,${0.5 + 0.4 * Math.sin(this.time * 6)})`;
      c.lineWidth = 5;
      c.setLineDash([12, 10]);
      c.strokeRect(x - 80, y + BELOW - 140, 160, 160);
      c.setLineDash([]);
    }
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (s && s.state === 'here') {
      const x = this.screenX(s.at);
      this.note(c, x, this.groundY(x) + BELOW - 150, 'Fă o poză!');
    }
    // the album: a polaroid for every flower photographed, under the HUD on the right
    const k = this.ctx.stage.zoomedUi;
    const { right } = this.visibleX();
    const top = this.skyTop();
    const w = 64 * k;
    const taken = this.spots.filter(q => q.state === 'done');
    this.spots.forEach((q, i) => {
      const px = right - 16 * k - (this.spots.length - i) * (w + 8 * k);
      fillRoundRect(c, px, top, w, w * 1.18, 6 * k, q.state === 'done' ? '#ffffff' : 'rgba(255,255,255,0.35)');
      if (q.state !== 'done') return;
      c.fillStyle = '#cfe8b8';
      c.fillRect(px + 5 * k, top + 5 * k, w - 10 * k, w - 10 * k);
      c.save();
      c.beginPath();
      c.rect(px + 5 * k, top + 5 * k, w - 10 * k, w - 10 * k);
      c.clip();
      drawFlower(c, q.data.spec.kind, px + w / 2, top + w - 8 * k, 0.4 * k);
      c.restore();
    });
    if (taken.length && this.flash > 0) {
      const stage = this.ctx.stage;
      const { left } = this.visibleX();
      c.fillStyle = `rgba(255,255,255,${0.6 * this.flash})`;
      c.fillRect(left, stage.viewTop - 300, right - left, stage.viewBottom - stage.viewTop + 600);
    }
  }
}

/**
 * A clump of one kind of mountain flower.
 * @param {CanvasRenderingContext2D} c
 * @param {FlowerKind} kind
 * @param {number} x
 * @param {number} y   its foot
 * @param {number} s   size
 */
export function drawFlower(c, kind, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (kind === 'smirdar') {
    // a low shrub of small dark leaves with clusters of pink-red bells
    c.fillStyle = '#2f6b3a';
    for (let i = 0; i < 18; i++) {
      const a = i * 2.3;
      c.beginPath();
      c.ellipse(Math.cos(a) * (30 + (i % 4) * 12), -40 + Math.sin(a) * 26, 12, 6, a, 0, Math.PI * 2);
      c.fill();
    }
    for (const [fx, fy] of [[-40, -66], [0, -84], [38, -62], [-14, -50], [24, -40]]) {
      c.fillStyle = '#d6336c';
      for (let j = 0; j < 5; j++) fillCircle(c, fx + Math.cos(j * 1.26) * 9, fy + Math.sin(j * 1.26) * 9, 7);
      c.fillStyle = '#f783ac';
      fillCircle(c, fx, fy, 5);
    }
  } else if (kind === 'gentian') {
    // deep blue trumpets on short stems
    for (const [fx, h] of [[-26, 60], [6, 80], [32, 54]]) {
      c.strokeStyle = '#3f8f3a';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(fx, 0);
      c.lineTo(fx, -h);
      c.stroke();
      c.fillStyle = '#1f3fbf';
      c.beginPath();
      c.moveTo(fx - 10, -h + 6);
      c.lineTo(fx - 16, -h - 34);
      c.lineTo(fx, -h - 26);
      c.lineTo(fx + 16, -h - 34);
      c.lineTo(fx + 10, -h + 6);
      c.closePath();
      c.fill();
    }
  } else if (kind === 'bellflower') {
    // nodding violet bells on thin stems
    for (const [fx, h] of [[-30, 90], [0, 110], [30, 84]]) {
      c.strokeStyle = '#4c8c3a';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(fx, 0);
      c.quadraticCurveTo(fx + 4, -h, fx + 18, -h);
      c.stroke();
      c.fillStyle = '#7b5fc9';
      c.beginPath();
      c.moveTo(fx + 10, -h);
      c.quadraticCurveTo(fx + 10, -h + 30, fx + 4, -h + 34);
      c.lineTo(fx + 32, -h + 34);
      c.quadraticCurveTo(fx + 26, -h + 30, fx + 26, -h);
      c.closePath();
      c.fill();
    }
  } else {
    // arnica: yellow daisy-like flowers with ragged petals
    for (const [fx, h] of [[-28, 70], [10, 96], [36, 64]]) {
      c.strokeStyle = '#4c8c3a';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(fx, 0);
      c.lineTo(fx, -h);
      c.stroke();
      c.fillStyle = '#f5b301';
      for (let j = 0; j < 12; j++) {
        const a = (j / 12) * Math.PI * 2;
        c.beginPath();
        c.ellipse(fx + Math.cos(a) * 16, -h + Math.sin(a) * 16, 11, 4, a, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#d98a00';
      fillCircle(c, fx, -h, 9);
    }
  }
  c.restore();
}
