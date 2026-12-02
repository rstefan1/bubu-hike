/**
 * @file The missions of the Retezat hike: one at every stop and one on
 * every stretch of the trail, each with a mechanic of its own (the plan is
 * kept with the user). Bubu walks with Bujor, the sheepdog, up to the
 * glacial lakes, spends the short summer night at the tent and climbs
 * Vârful Peleaga at sunrise.
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const RETEZAT_MISSIONS = {
  travel: [],
  stations: {
    'poiana-pelegii': {
      type: 'park-rules',
      config: {
        id: 'retezat-regulile',
        title: 'Regulile parcului',
        text: 'Bubu și Bujor intră în Parcul Național Retezat. La intrare, un panou arată regulile parcului: pentru fiecare imagine, alege dacă ai voie sau e interzis.',
        fact: 'Retezatul este primul parc național din România, înființat în 1935. Aici trăiesc capre negre, marmote, urși și vulturi, iar florile și pietrele sunt ocrotite de lege.',
      },
    },
  },
};
