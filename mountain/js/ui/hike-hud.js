/**
 * @file The heads-up display of a hike: the shared HUD (clock, progress
 * line with Bubu, stars), with the words of a hike instead of a train's
 * ("Următorul popas" instead of "Următoarea gară"), and instead of the
 * clock, the altitude where Bubu is now (the real altitudes of the trail,
 * see mountain/js/world/profile.js): on a hike, how high you are matters
 * more than the time.
 */

import { Hud } from '../../../shared/js/ui/hud.js';

export class HikeHud extends Hud {
  /**
   * @param {import('../../../shared/js/journey/route.js').Route} route
   * @param {{month: number}} options
   * @param {() => number} altitude  where Bubu is now (metres; 0: unknown, the clock is shown)
   */
  constructor(route, options, altitude) {
    super(route, options);
    this.altitude = altitude;
    /** The altitude shown, and the minute the shared HUD last wrote its clock at. */
    this.shownAltitude = -1;
    this.shownMinute = -1;
  }

  /** @param {import('../../../shared/js/journey/journey.js').Journey} j */
  update(j) {
    const before = this.lastNext;
    super.update(j);
    const metres = Math.round(this.altitude());
    if (metres > 0 && (metres !== this.shownAltitude || this.lastMinute !== this.shownMinute)) {
      this.shownAltitude = metres;
      this.shownMinute = this.lastMinute;
      this.el.time.textContent = `${metres} m`;
      this.el.date.textContent = 'altitudine';
    }
    if (this.lastNext === before) return;
    const name = j.state === 'running' ? j.nextStation.short : j.station.short;
    this.el.next.innerHTML = j.state === 'running'
      ? `Următorul popas: <b>${escapeHtml(name)}</b>`
      : `Popas: <b>${escapeHtml(name)}</b>`;
  }
}

/** @param {string} text */
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
}
