import {group,box,cylinder} from '../../mountain/three/shared/art.js?v=20261219-6';
import {label} from '../../mountain/three/landmarks.js';

// Phones and tablets have a joystick instead of arrow keys.
export const touch=matchMedia('(any-pointer:coarse)').matches;

// A small timber board with a word to walk up to.
export function board(p,text,color=0x7a4a2a,w=2){
  cylinder(p,0x5d3a22,0,.68,0,.075,.09,1.4);
  box(p,color,0,1.42,0,w,.72,.14);
  box(p,0xd9a45f,0,1.8,0,w+.02,.05,.16);
  label(p,text,w*.94,.68,1.41,.08);
}
// Flat things beside the trail that Bubu turns towards.
export const facing=(p,side)=>{const o=group(p);o.rotation.y=-side*Math.PI/2;return o;};
