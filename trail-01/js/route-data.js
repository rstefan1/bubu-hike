/**
 * @file The Apuseni hike: Cabana Padiș → Ghețarul Focul Viu, one day in
 * July, in the Padiș karst area (Bihor Mountains, Apuseni Natural Park).
 *
 * The real trails: from the Padiș hut over the plateau to Poiana Ponor,
 * where the brook sinks into the ground; up to the "balconies" above the
 * great sinkhole of the Ponor Fortresses (Cetățile Ponorului); down the
 * steps to the huge portal of the cave; back up through the forest to the
 * Glăvoi meadow (camping place); and on to the Focul Viu ice cave. The
 * markings are those painted on the trees and rocks along the way (blue
 * dot to the Fortresses and Glăvoi, yellow dot to Focul Viu).
 *
 * Bubu rides in the backpack of a child (girl or boy, chosen by the
 * player). The day starts in the morning and ends in the early afternoon,
 * in full daylight (the summer day sky of shared/js/world/lighting.js).
 *
 * Every segment's `duration` is its play time in seconds (as on the train
 * journeys; see shared/js/journey/route.js); its biomes are those of
 * mountain/js/world/biomes/apuseni.js. A hike has no weather: no snowfall, no
 * snow on the ground.
 */

/** @type {import('../../shared/js/journey/route.js').RouteData} */
export const APUSENI_ROUTE = {
  firstDay: 14,
  sky: 'summerDay',

  stations: [
    { id: 'cabana-padis', name: 'Cabana Padiș', short: 'Cabana Padiș', depart: '14 09:30', size: 'small' },
    { id: 'poiana-ponor', name: 'Poiana Ponor', short: 'Poiana Ponor', arrive: '14 10:30', depart: '14 10:40', size: 'small' },
    { id: 'balcoanele', name: 'Balcoanele Cetăților Ponorului', short: 'Balcoanele', arrive: '14 11:10', depart: '14 11:25', size: 'small' },
    { id: 'portalul', name: 'Portalul Cetăților Ponorului', short: 'Portalul', arrive: '14 11:45', depart: '14 12:15', size: 'small' },
    { id: 'poiana-glavoi', name: 'Poiana Glăvoi', short: 'Glăvoi', arrive: '14 13:15', depart: '14 13:30', size: 'small' },
    { id: 'focul-viu', name: 'Ghețarul Focul Viu', short: 'Focul Viu', arrive: '14 14:15', size: 'small' },
  ],

  segments: [
    // Cabana Padiș → Poiana Ponor: over the plateau, with its dolines and haystacks,
    // through a strip of spruce forest, down to the meadow where the brook sinks
    { duration: 19, biomes: [[0, 'plateau'], [0.35, 'spruce'], [0.6, 'plateau']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // Poiana Ponor → the balconies: up through the forest, among limestone rocks
    { duration: 27, biomes: [[0, 'plateau'], [0.1, 'spruce'], [0.55, 'karst']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // the balconies → the portal: down the steps, between white cliffs
    { duration: 20, biomes: [[0, 'karst']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // the portal → Poiana Glăvoi: back up through the deep spruce forest
    { duration: 19, biomes: [[0, 'karst'], [0.15, 'spruce'], [0.82, 'plateau']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // Poiana Glăvoi → Ghețarul Focul Viu: forest, then the rocks around the ice cave
    { duration: 30, biomes: [[0, 'plateau'], [0.15, 'spruce'], [0.7, 'karst']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
  ],
};

/**
 * What stands along the trail (see mountain/js/world/trail-features.js): the
 * marking of every segment and the places of the hike.
 * @type {import('../../mountain/js/world/trail-features.js').TrailFeaturesData}
 */
export const APUSENI_TRAIL = {
  marks: [
    { shape: 'dot', color: 'blue' },
    { shape: 'dot', color: 'blue' },
    { shape: 'dot', color: 'blue' },
    { shape: 'dot', color: 'blue' },
    { shape: 'dot', color: 'yellow' },
  ],
  places: [
    { type: 'hut', stop: 'cabana-padis' },
    { type: 'footbridge', segment: 0, at: 0.9 },
    { type: 'railing', stop: 'balcoanele' },
    { type: 'portal', stop: 'portalul' },
    { type: 'camp', stop: 'poiana-glavoi' },
    { type: 'ice-cave', stop: 'focul-viu' },
  ],
  // the real altitudes (metres): the plateau of Padiș, down to Poiana Ponor,
  // up through the forest to the balconies, down the steps to the portal,
  // the valley of Glăvoi and the climb to the ice cave; the points add the
  // small ups and downs of the plateau, between its dolines
  profile: {
    altitudes: [1280, 1130, 1180, 1000, 1010, 1165],
    // gentle hills, not the steep slopes of the high mountains
    maxScale: 1.1,
    points: [
      [[0.2, 1290], [0.4, 1240], [0.6, 1255], [0.8, 1180]],
      // (a climb and a descent in the forest, where the trekking poles are set)
      [[0.12, 1135], [0.28, 1200], [0.48, 1150], [0.75, 1195]],
      [[0.5, 1060]],
      // (the steep climb of the switchbacks, out of the forest)
      [[0.3, 1060], [0.6, 1030], [0.92, 1105]],
      [[0.3, 1060], [0.6, 1110], [0.8, 1100]],
    ],
  },
};
