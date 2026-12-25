import {near,within} from '../../mountain/js/audio/soundscape.js';
import {beu,gorge,hanging,nera,stone,tunnels} from './path.js';
import {inside} from './light.js';

// The sound of the Nera gorges in October: dry leaves underfoot, the river
// always close, the echo of the tunnels and the waterfall at the end.
const water=(river,s)=>s>river.from&&s<river.to?Math.max(0,1-Math.abs(river.off(s))/24):0;
/** @type {import('../../mountain/js/audio/soundscape.js').HikeSounds} */
export const sounds={
  song:()=>'leaves',
  beds:s=>({
    'loop-forest':.42*(1-.7*gorge(s))*(1-inside(s)),
    'loop-brook':.75*Math.max(water(nera,s),water(beu,s))*(1-.6*inside(s)),
    'loop-waterfall':.6*near(s,466,46)
  }),
  voices:s=>inside(s)>.4?['drip']:within(s,120,225,4)===1?['raven','drip','jay']:['jay','robin','woodpecker','great-tit','jay','squirrel'],
  every:[7,16],
  ground:s=>Math.abs(s-hanging.s)<hanging.half?'wood':Math.abs(s-stone.s)<stone.half||tunnels.some(([a,b])=>s>a&&s<b)?'rock':'leaves',
  space:inside,
  // What the missions will need, made ahead of time.
  cues:{
    'leaf-rain':['gust','rustle'],
    tortoise:['splash','rustle','whoosh','thud'],
    stag:['stag','tick','twig'],
    'jay-flight':['jay','wings','toss','grow','pop','thud','plop'],
    logs:['squelch']
  }
};
