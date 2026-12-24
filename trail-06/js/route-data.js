/**
 * @file The spring hike: Ceahlău, two days in the middle of May, when the
 * beech forest is just turning green and the last snow lies in the shade
 * near the top.
 *
 * The real way: from Durău (about 800 m) the red cross marking climbs the
 * Rupturii brook through beech and spruce forest to Cascada Duruitoarea
 * (about 1250 m, a fall of about 25 m in two steps), then on through the
 * spruces, out over the dwarf pine, up to Cabana Dochia (about 1750 m),
 * under the summit. A night at the hut. Before dawn the red band leads
 * past Vârful Lespezi and under Toaca to the tower of Panaghia, a short
 * walk, and back to the stairs that climb Vârful Toaca (1904 m), for the
 * sunrise. (The altitude of the stop by Panaghia is an estimate, still to
 * check on the park's map, like the markings of that stretch.)
 *
 * The hike crosses the short night of May with the summer night sky of
 * shared/js/world/lighting.js (sunrise near six): the first chapter is a
 * day's climb, the second starts in the dark and reaches the summit as the
 * sun comes up.
 *
 * Every segment's `duration` is its play time in seconds; its biomes are
 * those of mountain/js/world/biomes/spring.js.
 */

/** @type {import('../../shared/js/journey/route.js').RouteData} */
export const CEAHLAU_ROUTE = {
  firstDay: 15,
  sky: 'summerNight',

  stations: [
    { id: 'durau', name: 'Durău', short: 'Durău', depart: '15 09:30', size: 'small' },
    { id: 'duruitoarea', name: 'Cascada Duruitoarea', short: 'Duruitoarea', arrive: '15 11:00', depart: '15 11:20', size: 'small' },
    { id: 'dochia', name: 'Cabana Dochia', short: 'Cabana Dochia', arrive: '15 14:30', depart: '16 04:00', size: 'small' },
    { id: 'panaghia', name: 'Stânca Panaghia', short: 'Panaghia', arrive: '16 04:45', depart: '16 04:55', size: 'small' },
    { id: 'toaca', name: 'Vârful Toaca', short: 'Vârful Toaca', arrive: '16 05:50', size: 'small' },
  ],

  segments: [
    // Durău → Duruitoarea: up the brook, through the beech forest in new leaf
    { duration: 11, biomes: [[0, 'beech']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // Duruitoarea → Dochia: the spruces thin out, the last snow in the shade
    { duration: 16, biomes: [[0, 'beech'], [0.3, 'upper']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // Dochia → Panaghia: in the dark before dawn, along the top
    { duration: 10, biomes: [[0, 'towers']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // Panaghia → Toaca: the stairs to the summit, as the sky lights up
    { duration: 14, biomes: [[0, 'towers']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
  ],
};

/**
 * The markings, places and altitudes along the trail (see
 * mountain/js/world/trail-features.js and profile.js).
 * @type {import('../../mountain/js/world/trail-features.js').TrailFeaturesData}
 */
export const CEAHLAU_TRAIL = {
  marks: [
    { shape: 'cross', color: 'red' },
    { shape: 'cross', color: 'red' },
    { shape: 'band', color: 'red' },
    { shape: 'band', color: 'red' },
    { shape: 'band', color: 'red' },
  ],
  places: [
    { type: 'waterfall', stop: 'duruitoarea' },
    { type: 'hut', stop: 'dochia' },
    { type: 'rock-tower', stop: 'panaghia' },
    { type: 'summit', stop: 'toaca' },
  ],
  profile: {
    altitudes: [800, 1250, 1750, 1800, 1904],
    // Between two stops the 3D trail climbs evenly.
    points: [[], [], [], []],
    after: 'mirror',
    maxScale: 1,
  },
};
