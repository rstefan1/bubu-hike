import {near,within} from '../../mountain/js/audio/soundscape.js';
import {biome,brook,stops} from './path.js';

// The sound of the Apuseni: warm meadows and spruce woods, the brook of the
// Ponor meadow, the breath of the great cave, then an evening of crickets.
// The evening comes at the same place as in light.js.
const evening=s=>s>392;
const pit=s=>within(s,196,220,14);
/** @type {import('../../mountain/js/audio/soundscape.js').HikeSounds} */
export const sounds={
  song:s=>evening(s)?'stars':'meadow',
  beds:s=>({
    'loop-forest':biome(s)==='spruce'?.5:.28,
    'loop-brook':Math.max(.62*within(s,brook.from,brook.to,16),.5*near(s,84,14)),
    // Far below the balconies, the river enters the cave.
    'loop-waterfall':.13*pit(s),
    'loop-meadow':evening(s)||biome(s)!=='plateau'?0:.24,
    'loop-crickets':evening(s)?.3:0
  }),
  voices:s=>evening(s)?['owl']:Math.abs(s-stops[3])<9?['drip']:
    biome(s)==='spruce'?['chaffinch','cuckoo','woodpecker','robin','great-tit']:
    biome(s)==='karst'?['blackbird','robin','chaffinch']:['chaffinch','great-tit','bee','flock-bells','blackbird'],
  ground:s=>Math.abs(s-84)<2.8?'wood':biome(s)==='karst'?'rock':'grass',
  space:s=>.5*near(s,stops[3],7)+.6*near(s,stops[5],7),
  // What the missions will need, made ahead of time.
  cues:{
    gift:['pop'],
    sparkles:['pop'],
    'bee-dance':['bee'],
    'leaf-boat':['plop','blow','splash','stone'],
    'trail-marks':['cloth','rustle','brush','pop','twinkle'],
    echo:['shout','wings','tick'],
    kite:['flutter','cloth'],
    recycling:['begin','toss','thud','basket'],
    hide:['whoosh'],
    camp:['cloth','hammer'],
    'firefly-train':['twinkle'],
    party:['pop']
  }
};
