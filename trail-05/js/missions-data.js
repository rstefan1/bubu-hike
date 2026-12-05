/**
 * @file The missions of the Bucegi winter hike: one at every stop and one on
 * every stretch of the trail, each with a mechanic of its own (the plan is
 * kept with the user). Bubu goes on her own, in her winter hat.
 *
 * Besides these, the secondary trail mission "Omul de zăpadă al lui Bubu"
 * (see mountain/js/missions/snowman-friend.js) fills every walk with
 * nothing else to touch.
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const BUCEGI_MISSIONS = {
  travel: [],
  stations: {
    busteni: {
      type: 'layers',
      config: {
        id: 'bucegi-straturi',
        title: 'Îmbrăcat în straturi',
        text: 'Sus, pe platou, e mult mai frig decât în Bușteni și bate vântul. Drumeții se îmbracă în straturi, unul peste altul. Atinge hainele de pe bancă în ordinea în care le pune Bubu: de la piele în afară.',
        fact: 'Între straturi rămâne aer cald, care te ține de cald mai bine decât o singură haină groasă. Când urci și te încălzești, poți da jos un strat, ca să nu transpiri.',
      },
    },
  },
};
