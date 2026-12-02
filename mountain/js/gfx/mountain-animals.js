/**
 * @file Animals of the high mountains, drawn in the game's style (flat
 * colours, round shapes, a lighter belly), for the hikes' missions: the
 * chamois of the crags, the marmot of the alpine meadows, and the sheep
 * and the shepherd dogs of a sheepfold.
 *
 * Every animal stands with its feet on (0, 0), looks left (or right with
 * `flip`) and is drawn `size` units long, so missions can keep their
 * sizes true to each other (a marmot is about a third of a chamois).
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';

/**
 * A chamois: a goat-like antelope, dark brown in summer, with a pale face
 * crossed by a dark band and short black horns hooked backwards.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y     its feet
 * @param {number} size  its length
 * @param {{flip?: boolean, t?: number}} [o]
 */
export function drawChamois(c, x, y, size, o = {}) {
  const s = size / 100;
  c.save();
  c.translate(x, y);
  c.scale(o.flip ? -s : s, s);
  const legSwing = Math.sin((o.t ?? 0) * 2) * 2;
  // legs
  c.fillStyle = '#3a2a1e';
  for (const [lx, d] of [[-30, legSwing], [-18, -legSwing], [24, -legSwing], [34, legSwing]]) c.fillRect(lx + d, -38, 6, 38);
  // body
  c.fillStyle = '#5a3e2b';
  c.beginPath();
  c.ellipse(0, -50, 42, 20, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#7a573c';
  c.beginPath();
  c.ellipse(4, -42, 30, 9, 0, 0, Math.PI * 2);
  c.fill();
  // neck and head
  c.fillStyle = '#5a3e2b';
  c.beginPath();
  c.moveTo(-28, -60);
  c.lineTo(-44, -88);
  c.lineTo(-30, -92);
  c.lineTo(-16, -62);
  c.closePath();
  c.fill();
  c.fillStyle = '#efe2c8';
  c.beginPath();
  c.ellipse(-46, -92, 12, 9, -0.4, 0, Math.PI * 2);
  c.fill();
  // the dark band from the horn over the eye to the muzzle
  c.strokeStyle = '#2a1d14';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(-40, -100);
  c.lineTo(-54, -88);
  c.stroke();
  // the hooked horns and an ear
  c.lineWidth = 3.5;
  c.beginPath();
  c.moveTo(-42, -100);
  c.quadraticCurveTo(-44, -116, -34, -114);
  c.moveTo(-37, -99);
  c.quadraticCurveTo(-38, -114, -28, -112);
  c.stroke();
  c.fillStyle = '#5a3e2b';
  c.beginPath();
  c.ellipse(-32, -98, 6, 3, -0.6, 0, Math.PI * 2);
  c.fill();
  // tail
  c.fillStyle = '#2a1d14';
  fillCircle(c, 42, -58, 4);
  c.restore();
}

/**
 * A marmot: a plump, sandy-brown rodent, standing up on its hind legs to
 * look out (or sitting low), with small round ears and a dark tail.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y     its feet
 * @param {number} size  its height when standing
 * @param {{up?: number}} [o]  up: 0 sitting low … 1 standing up on guard
 */
export function drawMarmot(c, x, y, size, o = {}) {
  const s = size / 100;
  const up = o.up ?? 1;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const h = 60 + 40 * up;
  c.fillStyle = '#8a6a48';
  c.beginPath();
  c.ellipse(0, -h / 2, 26, h / 2, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#b8936a';
  c.beginPath();
  c.ellipse(0, -h / 2 + 8, 16, h / 2 - 12, 0, 0, Math.PI * 2);
  c.fill();
  // head, ears, eyes and nose
  c.fillStyle = '#7a5c3e';
  fillCircle(c, 0, -h - 6, 18);
  fillCircle(c, -14, -h - 18, 6);
  fillCircle(c, 14, -h - 18, 6);
  c.fillStyle = '#d9c3a3';
  c.beginPath();
  c.ellipse(0, -h, 10, 7, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#1b1b1b';
  fillCircle(c, -7, -h - 10, 2.6);
  fillCircle(c, 7, -h - 10, 2.6);
  fillCircle(c, 0, -h - 2, 3);
  // front paws held up while standing
  c.fillStyle = '#5e452f';
  if (up > 0.5) {
    fillCircle(c, -9, -h * 0.66, 5);
    fillCircle(c, 9, -h * 0.66, 5);
  }
  c.restore();
}

/**
 * A sheep with its thick white fleece, its dark face and legs.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} size  its length
 * @param {{flip?: boolean, t?: number}} [o]
 */
export function drawSheep(c, x, y, size, o = {}) {
  const s = size / 100;
  c.save();
  c.translate(x, y);
  c.scale(o.flip ? -s : s, s);
  c.fillStyle = '#2b2b2b';
  for (const lx of [-26, -14, 18, 28]) c.fillRect(lx, -24, 6, 24);
  c.fillStyle = '#f3efe6';
  for (const [bx, by, r] of [[-22, -40, 18], [0, -46, 22], [22, -40, 18], [-8, -32, 18], [12, -32, 18]]) fillCircle(c, bx, by, r);
  const nod = Math.sin((o.t ?? 0) * 1.5) * 3;
  c.fillStyle = '#2b2b2b';
  c.beginPath();
  c.ellipse(-44, -44 + nod, 11, 14, -0.3, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#f3efe6';
  fillCircle(c, -40, -56 + nod, 8);
  c.restore();
}

/**
 * A big Carpathian shepherd dog of a sheepfold: grey-and-cream, with a
 * thick coat and a heavy tail.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} size  its length
 * @param {{flip?: boolean, alert?: number}} [o]  alert: 0 lying calm … 1 standing, barking
 */
export function drawSheepdog(c, x, y, size, o = {}) {
  const s = size / 100;
  const alert = o.alert ?? 0;
  c.save();
  c.translate(x, y);
  c.scale(o.flip ? -s : s, s);
  const lift = alert * 16;
  const by = -30 - lift;
  // legs: short under the thick coat when lying, longer when standing
  c.fillStyle = '#6e6c64';
  for (const lx of [-30, -16, 20, 32]) fillRoundRect(c, lx - 5, by + 6, 11, -by - 6, 4, '#6e6c64');
  // the thick coat, in fluffy lumps
  c.fillStyle = '#8c8a80';
  for (const [fx, fy, r] of [[-26, 0, 22], [-4, -4, 24], [18, -2, 23], [34, 4, 18], [0, 10, 20]]) fillCircle(c, fx, by + fy, r);
  c.fillStyle = '#d8d0bc';
  c.beginPath();
  c.ellipse(-6, by + 16, 28, 9, 0, 0, Math.PI * 2);
  c.fill();
  // head with a dark muzzle and hanging ears
  c.fillStyle = '#8c8a80';
  fillCircle(c, -44, by - 14, 18);
  c.fillStyle = '#3d3b37';
  c.beginPath();
  c.ellipse(-59, by - 9, 10, 8, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(-36, by - 22, 7, 12, 0.5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#1b1b1b';
  fillCircle(c, -50, by - 18, 2.5);
  if (alert > 0.5) {
    // barking: the mouth open
    c.fillStyle = '#7a2a2a';
    c.beginPath();
    c.ellipse(-60, by - 2, 6, 3 + alert * 2, 0, 0, Math.PI * 2);
    c.fill();
  }
  // the tail
  c.strokeStyle = '#8c8a80';
  c.lineWidth = 9;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(44, by);
  c.quadraticCurveTo(62, by - 6 - alert * 22, 58, by + 22 - alert * 10);
  c.stroke();
  c.restore();
}
