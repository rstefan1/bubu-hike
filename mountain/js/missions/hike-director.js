/**
 * @file The mission director of a hike: the shared one (missions on the way
 * and at the stops), without the train's departure (the doors closing and
 * the whistle): the hiker simply sets off again.
 */

import { MissionDirector } from '../../../shared/js/missions/director.js';

/** Seconds between the end of a stop and the first step. */
const SET_OFF = 0.6;

export class HikeDirector extends MissionDirector {
  /** @override */
  leave() {
    this.departIn = SET_OFF;
  }

  /**
   * What the missions draw behind the hiker (see TrailView.drawBehindHiker),
   * through the camera's zoom the world has already applied.
   * @param {CanvasRenderingContext2D} c
   */
  drawBehind(c) {
    for (const m of [...this.closing, ...this.active]) /** @type {any} */ (m).drawBehind?.(c);
  }
}
