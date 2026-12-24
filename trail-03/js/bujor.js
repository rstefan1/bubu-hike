import * as path from './path.js';
import {createDog} from '../../mountain/three/dog.js';

// Missions talk to the dog through this object, see createDog.
export const bujor={errand:null,heel:false,happy:0,dig:false,x:0,s:0};
export const createBujor=scene=>createDog(scene,path,bujor);
