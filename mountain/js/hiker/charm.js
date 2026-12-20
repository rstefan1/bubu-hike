/**
 * The backpack's look: its colours, a pattern and a little charm on the
 * zipper (what the player chose in Bubu's gear, see mountain/js/gear/).
 * @typedef {object} PackLook
 * @property {string} main
 * @property {string} shade
 * @property {string} [pattern]  none, stripes, dots, stars, mountains, checks
 * @property {string} [charm]    none, edelweiss, compass, bell, flag
 */

/** A small five-pointed star, filled. */
function star(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r * 0.45 : r;
    if (i) c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    else c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.closePath();
  c.fill();
}

/**
 * The little charm hanging from the zipper's puller, swinging with the walk.
 * @param {CanvasRenderingContext2D} c
 * @param {string} kind  none, edelweiss, compass, bell, flag
 * @param {number} x  where it hangs from
 * @param {number} y
 * @param {number} t
 */
export function drawCharm(c, kind, x, y, t) {
  if (kind === 'none') return;
  c.save();
  c.translate(x, y);
  c.rotate(Math.sin(t * 3) * 0.25);
  c.strokeStyle = '#c9c9c9';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, 6);
  c.stroke();
  c.translate(0, 13);
  if (kind === 'edelweiss') {
    c.fillStyle = '#f6f4ec';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      c.beginPath();
      c.ellipse(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 4, 2, a, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#e0b52c';
    c.beginPath();
    c.arc(0, 0, 2.4, 0, Math.PI * 2);
    c.fill();
  } else if (kind === 'compass') {
    c.fillStyle = '#d4a017';
    c.beginPath();
    c.arc(0, 0, 7, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fbf6e8';
    c.beginPath();
    c.arc(0, 0, 5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#d32f2f';
    c.beginPath();
    c.moveTo(0, -4.5);
    c.lineTo(1.6, 0);
    c.lineTo(-1.6, 0);
    c.closePath();
    c.fill();
  } else if (kind === 'bell') {
    c.fillStyle = '#e0b52c';
    c.beginPath();
    c.moveTo(-6, 4);
    c.quadraticCurveTo(-6, -7, 0, -7);
    c.quadraticCurveTo(6, -7, 6, 4);
    c.closePath();
    c.fill();
    c.fillStyle = '#8a6a10';
    c.beginPath();
    c.arc(0, 5, 2, 0, Math.PI * 2);
    c.fill();
  } else if (kind === 'flag') {
    c.fillStyle = '#8a6a40';
    c.fillRect(-1, -7, 2, 15);
    c.fillStyle = '#1f5fbf';
    c.fillRect(1, -7, 4, 7);
    c.fillStyle = '#f2c014';
    c.fillRect(5, -7, 4, 7);
    c.fillStyle = '#d32f2f';
    c.fillRect(9, -7, 4, 7);
  }
  c.restore();
}
