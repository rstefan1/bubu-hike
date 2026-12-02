/**
 * @file The rise and fall of a trail: how high the trail is at every point,
 * so that on the hikes in the high mountains the trail is seen climbing to
 * a summit or going down to a lake (on the Apuseni plateau it stays flat).
 *
 * The hike's data gives the real altitude of every stop (metres), and, if
 * a segment does not climb evenly, a few points in between ([fraction of
 * the segment, altitude]). Between two points the trail climbs along an
 * S-curve: level at the points (at the stops the hiker stands on level
 * ground), steepest half-way.
 *
 * Altitudes are turned into heights on screen ("view units", like the
 * distances of trail-view.js), with a scale chosen for every stretch so
 * the climb is plain to see but never steeper than {@link MAX_SLOPE}: a
 * short, steep stretch and a long, gentle one both look like the climbs
 * they are, without a wall or a flat line.
 */

/** The steepest the trail is drawn (rise per unit along it): about 24°. */
const MAX_SLOPE = 0.45;
/** At most this many view units of height per metre of altitude. */
const MAX_SCALE = 3.2;

/**
 * @typedef {object} ProfileData
 * @property {number[]} altitudes                     of every stop, in metres
 * @property {Array<Array<[number, number]>>} [points]  per segment: [fraction, altitude] in between
 * @property {'flat' | 'mirror'} [after='flat']        beyond the last stop: level ground, or the
 *                                                    same slope going down again (a summit)
 * @property {number} [maxScale]                      at most this many view units per metre (default
 *                                                    MAX_SCALE; lower for gentle hills)
 */

export class TrailProfile {
  /**
   * @param {import('../../../shared/js/journey/route.js').Route} route
   * @param {ProfileData | null} data  null: a flat trail
   * @param {number} scale  view units per journey unit (see PACE in trail-view.js)
   */
  constructor(route, data, scale) {
    /** @type {Array<{x: number, alt: number, h: number}>} the points, in view units */
    this.points = [];
    this.flat = !data;
    this.after = data?.after ?? 'flat';
    if (!data) return;
    const maxScale = data.maxScale ?? MAX_SCALE;
    route.segments.forEach((seg, i) => {
      this.points.push({ x: seg.start * scale, alt: data.altitudes[i], h: 0 });
      for (const [u, alt] of data.points?.[i] ?? []) this.points.push({ x: (seg.start + u * seg.length) * scale, alt, h: 0 });
    });
    this.points.push({ x: route.length * scale, alt: data.altitudes[route.stations.length - 1], h: 0 });
    // heights: each stretch scaled so its steepest part (half-way, 1.5 × the mean slope of an S-curve) stays under the limit
    for (let i = 1; i < this.points.length; i++) {
      const a = this.points[i - 1];
      const b = this.points[i];
      const rise = b.alt - a.alt;
      const k = rise === 0 ? 0 : Math.min(maxScale, (MAX_SLOPE * (b.x - a.x)) / (1.5 * Math.abs(rise)));
      b.h = a.h + rise * k;
    }
    /** The lowest and highest altitudes of the hike (metres). */
    this.lowest = Math.min(...data.altitudes);
    this.highest = Math.max(...data.altitudes);
    /** The index of the stretch the last question fell in (the next one is usually nearby). */
    this.hint = 1;
  }

  /**
   * @private
   * @param {number} x  view units
   * @returns {{h: number, alt: number}}
   */
  at(x) {
    const p = this.points;
    const last = p[p.length - 1];
    if (x <= p[0].x) return { h: p[0].h, alt: p[0].alt };
    if (x >= last.x) {
      if (this.after === 'flat' || x === last.x) return { h: last.h, alt: last.alt };
      // a summit: the trail goes down the other side as it came up
      const m = this.at(Math.max(p[0].x, 2 * last.x - x));
      return { h: 2 * last.h - m.h, alt: 2 * last.alt - m.alt };
    }
    let i = this.hint;
    while (i > 1 && p[i - 1].x > x) i--;
    while (i < p.length - 1 && p[i].x < x) i++;
    this.hint = i;
    const a = p[i - 1];
    const b = p[i];
    const u = (x - a.x) / (b.x - a.x);
    const s = u * u * (3 - 2 * u);
    return { h: a.h + (b.h - a.h) * s, alt: a.alt + (b.alt - a.alt) * s };
  }

  /**
   * How high the trail is at a point (view units, upwards).
   * @param {number} x  view distance
   */
  heightAt(x) {
    return this.flat ? 0 : this.at(x).h;
  }

  /**
   * The altitude at a point (metres; 0 on a flat trail).
   * @param {number} x  view distance
   */
  altitudeAt(x) {
    return this.flat ? 0 : this.at(x).alt;
  }

  /**
   * How far above the lowest point of the hike a point is, from 0 (lowest)
   * to 1 (highest): the far landscape sinks as the hiker climbs.
   * @param {number} x
   */
  climbAt(x) {
    if (this.flat || this.highest === this.lowest) return 0;
    return Math.max(0, Math.min(1, (this.altitudeAt(x) - this.lowest) / (this.highest - this.lowest)));
  }
}
