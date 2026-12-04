/**
 * @file The Parâng hike: from the top of the chairlift along the main
 * crest of the Parâng Mountains to Vârful Parângu Mare (2519 m, the
 * highest summit outside the Făgăraș Mountains), then down past the
 * glacial lakes to Cabana Groapa Seacă. One long summer day in August.
 *
 * The real trail: the crest is marked with a red band (from Petroșani over
 * Parângul Mic, Cârja and Parângu Mare); from Șaua Gruiu a red dot goes
 * down to Lacul Mândra, the highest lake of the Parâng, and on past
 * Lacul Zănoaga Stânei to the hut. Bubu walks it on her own, with her
 * mountain hat and her small backpack.
 *
 * Every stop has its real altitude (the trail climbs and falls with it,
 * see mountain/js/world/profile.js; the altitudes are also written on the
 * trail signs); `points` add the ups and downs of the crest between two
 * summits. The biomes are those of mountain/js/world/biomes/alpine.js.
 */

/** @type {import('../../shared/js/journey/route.js').RouteData} */
export const PARANG_ROUTE = {
  firstDay: 12,
  sky: 'summerDay',

  stations: [
    { id: 'telescaun', name: 'Telescaunul Parâng', short: 'Telescaun', depart: '12 08:30', size: 'small' },
    { id: 'parangul-mic', name: 'Vârful Parângul Mic', short: 'Parângul Mic', arrive: '12 09:45', depart: '12 09:55', size: 'small' },
    { id: 'carja', name: 'Vârful Cârja', short: 'Cârja', arrive: '12 11:15', depart: '12 11:25', size: 'small' },
    { id: 'parangu-mare', name: 'Vârful Parângu Mare', short: 'Parângu Mare', arrive: '12 12:00', depart: '12 12:30', size: 'small' },
    { id: 'saua-gruiu', name: 'Șaua Gruiu', short: 'Șaua Gruiu', arrive: '12 13:15', depart: '12 13:25', size: 'small' },
    { id: 'lacul-mandra', name: 'Lacul Mândra', short: 'Lacul Mândra', arrive: '12 13:50', depart: '12 14:20', size: 'small' },
    { id: 'zanoaga-stanei', name: 'Lacul Zănoaga Stânei', short: 'Zănoaga Stânei', arrive: '12 15:00', depart: '12 15:10', size: 'small' },
    { id: 'groapa-seaca', name: 'Cabana Groapa Seacă', short: 'Groapa Seacă', arrive: '12 16:30', size: 'small' },
  ],

  segments: [
    // from the chairlift up through the dwarf pine to the first summit
    { duration: 30, biomes: [[0, 'jneapan'], [0.65, 'ridge']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // along the crest: down into a saddle, then the long climb to Cârja
    { duration: 30, biomes: [[0, 'ridge'], [0.3, 'cirque'], [0.55, 'ridge']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // a short dip and the last climb to the top of the Parâng
    { duration: 16, biomes: [[0, 'ridge']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // down the crest to the saddle above the lakes
    { duration: 22, biomes: [[0, 'ridge'], [0.6, 'cirque']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // down into the cirque of Lacul Mândra
    { duration: 14, biomes: [[0, 'cirque']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // from lake to lake, among the dwarf pines
    { duration: 18, biomes: [[0, 'cirque'], [0.5, 'jneapan']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // the long way down to the forest and the hut
    { duration: 12, biomes: [[0, 'jneapan'], [0.45, 'forest']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
  ],
};

/**
 * The markings, places and altitudes along the trail (see
 * mountain/js/world/trail-features.js and profile.js).
 * @type {import('../../mountain/js/world/trail-features.js').TrailFeaturesData}
 */
export const PARANG_TRAIL = {
  marks: [
    { shape: 'band', color: 'red' },
    { shape: 'band', color: 'red' },
    { shape: 'band', color: 'red' },
    { shape: 'band', color: 'red' },
    { shape: 'dot', color: 'red' },
    { shape: 'dot', color: 'red' },
    { shape: 'dot', color: 'red' },
  ],
  places: [
    { type: 'chairlift', stop: 'telescaun' },
    { type: 'summit', stop: 'parangul-mic' },
    { type: 'summit', stop: 'carja' },
    { type: 'summit', stop: 'parangu-mare' },
    { type: 'lake', stop: 'lacul-mandra' },
    { type: 'lake', stop: 'zanoaga-stanei' },
    { type: 'hut', stop: 'groapa-seaca' },
  ],
  profile: {
    altitudes: [1685, 2074, 2405, 2519, 2245, 2148, 1990, 1600],
    points: [[], [[0.25, 2030], [0.7, 2300]], [[0.35, 2360]], [], [], [[0.4, 2080]], [[0.4, 1820]]],
  },
};
