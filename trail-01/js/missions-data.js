/**
 * @file The missions of the Apuseni hike: one at every stop and one on
 * every stretch of the trail, each with a mechanic of its own (the plan is
 * kept with the user). Theme of the hike: the water that disappears into
 * the limestone and comes out again.
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const APUSENI_MISSIONS = {
  travel: [],
  stations: {
    'cabana-padis': {
      type: 'map',
      config: {
        id: 'apuseni-harta',
        title: 'Harta',
        text: 'Găsește pe hartă drumul de la cabană până la Poiana Ponor. Pe drum se ascund trei izvoare: le găsești?',
        hidden: 3,
        doneText: 'Drumul e marcat cu punct albastru!',
        fact: 'Pe munte, potecile sunt marcate cu semne pictate pe copaci și pe pietre: o bandă, o cruce, un triunghi sau un punct, roșu, albastru sau galben. Spre Cetățile Ponorului mergi pe punctul albastru.',
      },
    },
  },
};
