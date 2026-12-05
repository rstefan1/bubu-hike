/**
 * @file The autumn hike: the Nera gorge (Cheile Nerei), in Banat, one day in
 * October, when the beech forests are copper and yellow.
 *
 * The real trails (Parcul Național Cheile Nerei–Beușnița): from Sasca
 * Montană over the suspension footbridge across the Nera, by Sasca Română;
 * up the gorge on the path cut in the rock 15 m above the water, through the
 * seven tunnels ("La Tunele", the longest 40 m); to Podul Beiului, where the
 * Beu flows into the Nera (a red band); then up Valea Beiului (a blue band)
 * to Lacul Ochiul Beiului, fed by a karst spring that never stops, and on
 * to the Beușnița waterfalls (the main fall about 15 m high), among old
 * beech forest. Lacul Dracului lies up the Nera, on another branch: this
 * hike does not go there.
 *
 * Bubu walks on her own, with her hat and her small backpack; Tomiță, a red
 * squirrel, goes the same way through the treetops (see the missions).
 *
 * Every segment's `duration` is its play time in seconds; its biomes are
 * those of mountain/js/world/biomes/autumn.js. Altitudes of the stops: the
 * lake (about 310 m) and the waterfalls (about 384 m) from the trail
 * guides; the others are close estimates, still to check on the park's map.
 */

/** @type {import('../../shared/js/journey/route.js').RouteData} */
export const NERA_ROUTE = {
  firstDay: 10,
  sky: 'summerDay',

  stations: [
    { id: 'sasca', name: 'Sasca Montană', short: 'Sasca Montană', depart: '10 09:00', size: 'small' },
    { id: 'pod-suspendat', name: 'Podul suspendat peste Nera', short: 'Podul suspendat', arrive: '10 09:45', depart: '10 09:55', size: 'small' },
    { id: 'tunele', name: 'La Tunele', short: 'La Tunele', arrive: '10 10:40', depart: '10 10:55', size: 'small' },
    { id: 'podul-beiului', name: 'Podul Beiului', short: 'Podul Beiului', arrive: '10 11:30', depart: '10 12:00', size: 'small' },
    { id: 'ochiul-beiului', name: 'Lacul Ochiul Beiului', short: 'Ochiul Beiului', arrive: '10 13:00', depart: '10 13:20', size: 'small' },
    { id: 'beusnita', name: 'Cascada Beușnița', short: 'Cascada Beușnița', arrive: '10 14:00', size: 'small' },
  ],

  segments: [
    // Sasca Montană → the suspension footbridge: the beech forest along the Nera
    { duration: 15, biomes: [[0, 'beech']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // the footbridge → the tunnels: into the gorge, on the sunny rocks
    { duration: 6, biomes: [[0, 'beech'], [0.2, 'gorge']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // the tunnels → Podul Beiului: out of the gorge, into the riverside forest
    { duration: 6, biomes: [[0, 'gorge'], [0.4, 'beech']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // Podul Beiului → Ochiul Beiului: up Valea Beiului
    { duration: 6, biomes: [[0, 'valley']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // Ochiul Beiului → the waterfalls: the old beeches
    { duration: 6, biomes: [[0, 'valley']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
  ],
};

/**
 * The markings, places and altitudes along the trail (see
 * mountain/js/world/trail-features.js and profile.js).
 * @type {import('../../mountain/js/world/trail-features.js').TrailFeaturesData}
 */
export const NERA_TRAIL = {
  marks: [
    { shape: 'band', color: 'red' },
    { shape: 'band', color: 'red' },
    { shape: 'band', color: 'red' },
    { shape: 'band', color: 'blue' },
    { shape: 'band', color: 'blue' },
  ],
  places: [],
  profile: {
    altitudes: [230, 215, 240, 260, 310, 384],
    // the path up and down along the gorge, above the water
    points: [[[0.5, 245]], [[0.5, 250]], [[0.4, 255]], [], []],
    maxScale: 1.1,
  },
};
