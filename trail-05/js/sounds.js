import {within} from '../../mountain/js/audio/soundscape.js';
import {cliff} from './path.js';

// The sound of the Bucegi in winter: snow under her boots, wind over the
// white plateau, and hardly anybody else.
const plateau=s=>within(s,cliff.to,470,30);
/** @type {import('../../mountain/js/audio/soundscape.js').HikeSounds} */
export const sounds={
  song:()=>'snow',
  beds:s=>({'loop-ridge':.14+.34*plateau(s),'loop-forest':.22*(1-plateau(s))}),
  voices:s=>s<cliff.from?['great-tit','woodpecker','raven']:['raven'],
  every:[12,28],
  ground:()=>'snow',
  // What the missions will need, made ahead of time.
  cues:{
    'cable-car':['thud','plank','bell','gust','loop-cable','bump'],
    gusts:['gust','loop-ridge','slip'],
    snowballs:['snow','thud','loop-sledge','whoosh'],
    beacon:['snow','tock','dig','bark','beep'],
    sledge:['cloth','thud','spray','lift','loop-sledge','stone']
  }
};
