/**
 * @file The Retezat hike: from Poiana Pelegii up to Lacul Bucura, the
 * largest glacial lake in Romania, a night in the tent on its shore, and
 * up to Vârful Peleaga (2509 m, the highest summit of Retezat) at sunrise.
 * Two days in July, in Retezat National Park.
 *
 * The real trail: a blue band from Poiana Pelegii up the valley, past
 * Lacul Lia, to Lacul Bucura and on to Curmătura Bucurei; from there a red
 * band along the crest to Peleaga. Bubu walks with Bujor, a Carpathian
 * shepherd dog.
 *
 * The hike starts after lunch and crosses the short summer night (the
 * summer night sky of shared/js/world/lighting.js): the second chapter
 * ends at the tents, under the stars; the third starts before dawn and
 * reaches the summit as the sun rises.
 *
 * Every stop has its real altitude (the trail climbs with it, see
 * mountain/js/world/profile.js); beyond the summit the trail goes down
 * again, as the mountain does.
 */

/** @type {import('../../shared/js/journey/route.js').RouteData} */
export const RETEZAT_ROUTE = {
  firstDay: 20,
  sky: 'summerNight',

  stations: [
    { id: 'poiana-pelegii', name: 'Poiana Pelegii', short: 'Poiana Pelegii', depart: '20 14:00', size: 'small' },
    { id: 'lacul-lia', name: 'Lacul Lia', short: 'Lacul Lia', arrive: '20 15:10', depart: '20 15:20', size: 'small' },
    { id: 'lacul-bucura', name: 'Lacul Bucura', short: 'Lacul Bucura', arrive: '20 16:10', depart: '20 17:30', size: 'small' },
    { id: 'lacul-ana', name: 'Lacul Ana', short: 'Lacul Ana', arrive: '20 19:40', depart: '20 20:00', size: 'small' },
    { id: 'tabara', name: 'Cortul de la Bucura', short: 'Cortul', arrive: '20 21:45', depart: '21 04:30', size: 'small' },
    { id: 'curmatura-bucurei', name: 'Curmătura Bucurei', short: 'Curmătura', arrive: '21 05:15', depart: '21 05:20', size: 'small' },
    { id: 'peleaga', name: 'Vârful Peleaga', short: 'Vârful Peleaga', arrive: '21 06:15', size: 'small' },
  ],

  segments: [
    // up the Pelegii valley: out of the spruce forest into the dwarf pine
    { duration: 20, biomes: [[0, 'forest'], [0.5, 'jneapan']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // into the cirque of Bucura, granite boulders everywhere
    { duration: 22, biomes: [[0, 'jneapan'], [0.4, 'cirque']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // along the lake shores, in the golden evening
    { duration: 17, biomes: [[0, 'cirque']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // back to the tents at dusk
    { duration: 19, biomes: [[0, 'cirque']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // before dawn, up to the saddle
    { duration: 22, biomes: [[0, 'cirque'], [0.4, 'ridge']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // the last, steep climb along the crest, as the sky lights up
    { duration: 23, biomes: [[0, 'ridge']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
  ],
};

/**
 * The markings, places and altitudes along the trail.
 * @type {import('../../mountain/js/world/trail-features.js').TrailFeaturesData}
 */
export const RETEZAT_TRAIL = {
  marks: [
    { shape: 'band', color: 'blue' },
    { shape: 'band', color: 'blue' },
    { shape: 'band', color: 'blue' },
    { shape: 'band', color: 'blue' },
    { shape: 'band', color: 'blue' },
    { shape: 'band', color: 'red' },
  ],
  places: [
    { type: 'lake', stop: 'lacul-lia' },
    { type: 'lake', stop: 'lacul-bucura', offset: 200 },
    { type: 'lake', stop: 'lacul-ana' },
    { type: 'tents', stop: 'tabara' },
    { type: 'lake', stop: 'tabara', offset: 250 },
    { type: 'summit', stop: 'peleaga' },
  ],
  profile: {
    altitudes: [1630, 1910, 2040, 1990, 2040, 2206, 2509],
    points: [[[0.5, 1790]], [[0.45, 1985]], [], [], [[0.35, 2070]], []],
    after: 'mirror',
  },
};
