/**
 * @file The winter hike: the Bucegi plateau, one day at the end of January,
 * after the holidays, when the plateau is white from edge to edge.
 *
 * The real way: from Bușteni the cable car climbs the Jepii Mici valley,
 * under the walls of Caraiman, up to Babele, on the edge of the plateau;
 * from Babele a few minutes' walk to the Sphinx (Sfinxul), then across the
 * plateau, with the winter marking poles, down to Cabana Piatra Arsă, at
 * the edge of the forest. The cable car ride is the first stretch (see
 * ride.js): Bubu gets in at the lower station and comes out by the upper
 * one, on the plateau.
 *
 * Every segment's `duration` is its play time in seconds; its biomes are
 * those of mountain/js/world/biomes/winter.js. Altitudes: Babele about
 * 2200 m, the Sphinx 2216 m, Cabana Piatra Arsă about 1950 m; the cable
 * car's lower station in Bușteni and the plateau stop are close estimates,
 * still to check on the park's map (as the winter marking of the trail).
 */

/** @type {import('../../shared/js/journey/route.js').RouteData} */
export const BUCEGI_ROUTE = {
  firstDay: 24,
  sky: 'day',

  stations: [
    { id: 'busteni', name: 'Bușteni, la telecabină', short: 'Bușteni', depart: '24 09:00', size: 'small' },
    { id: 'babele', name: 'Babele', short: 'Babele', arrive: '24 09:40', depart: '24 09:50', size: 'small' },
    { id: 'sfinxul', name: 'Sfinxul', short: 'Sfinxul', arrive: '24 10:05', depart: '24 10:15', size: 'small' },
    { id: 'platou', name: 'Platoul Bucegilor', short: 'Platoul Bucegilor', arrive: '24 11:20', depart: '24 11:35', size: 'small' },
    { id: 'piatra-arsa', name: 'Cabana Piatra Arsă', short: 'Piatra Arsă', arrive: '24 12:30', size: 'small' },
  ],

  segments: [
    // Bușteni → Babele: the cable car climbs out of the forest, then the
    // last steps on the plateau from the upper station
    { duration: 14, biomes: [[0, 'prahova'], [0.46, 'plateau']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // Babele → the Sphinx: among the rocks carved by the wind
    { duration: 12, biomes: [[0, 'crags']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // the Sphinx → the plateau: out of the rocks, onto the open snowfield
    { duration: 12, biomes: [[0, 'crags'], [0.35, 'plateau']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
    // the plateau → Piatra Arsă: down to the edge of the forest
    { duration: 7, biomes: [[0, 'plateau'], [0.55, 'edge']], snowfall: [[0, 0]], cover: [[0, 0]], train: 'hiker' },
  ],
};

/**
 * The markings, places and altitudes along the trail (see
 * mountain/js/world/trail-features.js and profile.js).
 * @type {import('../../mountain/js/world/trail-features.js').TrailFeaturesData}
 */
export const BUCEGI_TRAIL = {
  marks: [
    { shape: 'band', color: 'yellow' },
    { shape: 'band', color: 'yellow' },
    { shape: 'band', color: 'blue' },
    { shape: 'band', color: 'blue' },
    { shape: 'band', color: 'blue' },
  ],
  places: [
    { type: 'cable-car', stop: 'busteni' },
    { type: 'cable-car-top', segment: 0, at: 0.7 },
    { type: 'snowy-hut', stop: 'piatra-arsa' },
  ],
  profile: {
    altitudes: [935, 2200, 2216, 2120, 1950],
    // the cable car climbs between its two stations; the last steps are level
    points: [[[0.2, 940], [0.8, 2190]], [], [[0.5, 2170]], []],
    maxScale: 1.4,
  },
};
