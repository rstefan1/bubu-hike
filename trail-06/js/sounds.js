import {near,within} from '../../mountain/js/audio/soundscape.js';
import {patch} from '../../mountain/three/spring.js';
import {biome,brook,center,fall,fords,stairs,thaw} from './path.js';

// The sound of Ceahlău in May: a wood full of birds beside the brook, the
// Duruitoarea, meltwater, then the night and the wind before sunrise.
// The hours are those of light.js.
const night=s=>s>214&&s<276;
/** @type {import('../../mountain/js/audio/soundscape.js').HikeSounds} */
export const sounds={
  song:s=>night(s)?'stars':'buds',
  beds:s=>({
    'loop-forest':biome(s)==='towers'?.06:.36,
    'loop-brook':Math.max(.5*within(s,brook.from,brook.to-20,16),...fords.map(o=>.6*near(s,o.s,15))),
    'loop-waterfall':.75*near(s,fall.s-6,44),
    'loop-ridge':.42*within(s,232,400,50)
  }),
  voices:s=>night(s)?['owl']:s>stairs.from?['raven','pipit']:s>276?['raven','pipit','blackbird']:
    s>165?['pipit','raven','robin']:['cuckoo','blackbird','chaffinch','great-tit','robin','woodpecker','blackbird','bee'],
  every:[5,13],
  ground:(s,x)=>s>stairs.from&&s<stairs.to?'wood':thaw(s)*patch(x,s,x-center(s))>.35?'snow':s>stairs.to?'rock':'grass',
  // What the missions will need, made ahead of time.
  cues:{
    piano:['cuckoo','great-tit','woodpecker','chiffchaff','tock'],
    'calm-bear':['murmur','bear','cub'],
    'shadow-play':['sheep','stone','cloth','gust'],
    'sunrise-race':['whistle','pant','blow']
  }
};
