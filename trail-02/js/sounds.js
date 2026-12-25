import {near,within} from '../../mountain/js/audio/soundscape.js';
import {biome,bridge} from './path.js';

// The sound of the Parâng: wind on the bare crest, bells of the flocks in the
// saddle, still lakes, and a wood with a brook at the end.
const crest=s=>within(s,60,285,30);
/** @type {import('../../mountain/js/audio/soundscape.js').HikeSounds} */
export const sounds={
  song:()=>'crest',
  beds:s=>({
    'loop-ridge':.2+.3*crest(s)-.12*within(s,320,470,20),
    'loop-meadow':.18*(1-crest(s)),
    'loop-forest':biome(s)==='forest'?.4:0,
    // The spring runs from its pipe, the brook under the footbridge.
    'loop-brook':Math.max(.55*near(s,bridge.s,26),.3*near(s,305,9))
  }),
  voices:s=>s>214&&s<276?['flock-bells','sheep','flock-bells','raven']:
    s>336&&s<392?['marmot','pipit','raven']:
    biome(s)==='forest'?['chaffinch','robin','woodpecker','cuckoo']:
    biome(s)==='jneapan'?['pipit','chaffinch','flock-bells']:['raven','pipit','pipit'],
  every:[8,19],
  ground:s=>Math.abs(s-bridge.s)<4.6?'wood':biome(s)==='ridge'||biome(s)==='cirque'?'rock':'grass',
  // What the missions will need, made ahead of time.
  cues:{
    cairns:['scrape','tick','stone','thud'],
    photographer:['shutter'],
    'windy-hat':['gust','whoosh','cloth'],
    sheepfold:['whistle','bark','lamb','sheep','twinkle','growl'],
    spring:['tock','loop-pour','splash'],
    marmots:['shutter','marmot'],
    'arrival-clock':['tock','tick','bell'],
    footbridge:['boing','hammer','plank','splash']
  }
};
