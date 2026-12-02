/**
 * @file The missions of the Parâng hike: one at every stop and one on
 * every stretch of the trail, each with a mechanic of its own (the plan is
 * kept with the user). Bubu walks on her own, with her hat and backpack,
 * along the crest and down to the glacial lakes.
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const PARANG_MISSIONS = {
  travel: [],
  stations: {
    telescaun: {
      type: 'chairlift',
      config: {
        id: 'parang-telescaun',
        title: 'Urcarea pe telescaun',
        text: 'Bubu urcă spre creastă cu telescaunul. Ajut-o să urce în siguranță, pas cu pas. Nu te grăbi: scaunul o așteaptă.',
        fact: 'Pe telescaun stai cu spatele lipit de spătar și cobori bara de siguranță imediat ce te-ai așezat. O ridici abia când ajungi la stația de sus.',
      },
    },
  },
};
