import {near,within} from '../../mountain/js/audio/soundscape.js';
import {biome,lakes} from './path.js';

// The sound of the Retezat, from one afternoon to the next sunrise: spruces,
// the lakes, the night at the tent, then the wind on the last crest.
// The hours are those of sky.js.
const night=s=>s>234&&s<376;
/** @type {import('../../mountain/js/audio/soundscape.js').HikeSounds} */
export const sounds={
  song:s=>night(s)?'stars':'dog',
  beds:s=>({
    'loop-forest':biome(s)==='spruce'?.5:.08,
    'loop-ridge':(night(s)?.1:.16)+.3*within(s,392,470,24),
    // Thin streams run into every lake.
    'loop-brook':Math.max(...lakes.map(o=>.3*near(s,o.s,24))),
    'loop-crickets':night(s)?.16*(1-within(s,350,400,20)):0
  }),
  voices:s=>night(s)?['owl']:biome(s)==='spruce'?['woodpecker','cuckoo','chaffinch','robin']:
    s>370?['pipit','raven']:['marmot','pipit','raven','pipit'],
  every:[8,20],
  ground:s=>biome(s)==='spruce'||biome(s)==='jneapan'?'grass':'rock',
  // What the missions will need, made ahead of time.
  cues:{
    'mountain-garden':['pop','dig','grow'],
    'bujor-nose':['sniff','dig','bark'],
    glacier:['whoosh','grind','ice','twinkle','grow','splash'],
    stars:['cloth'],
    'night-eyes':['owl','twinkle'],
    'one-by-one':['rockfall','slip','bark','whistle']
  }
};
