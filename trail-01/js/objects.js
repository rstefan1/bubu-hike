import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,box,star} from '../../mountain/three/shared/art.js?v=20261219-6';

export const gold=0xffbf22, mint=0x22d5b5, pink=0xf54873, wood=0x854325, cream=0xffefbb;
export function ring(p,x,y,z,r,color=gold){
  return mesh(p,color,new T.TorusGeometry(r,.052,6,32),x,y,z);
}

export function giftBox(p){
  box(p,0x128683,0,.46,0,1.35,.9,1.15,.06);
  box(p,gold,0,.46,0,.23,.91,1.18);
  star(p,cream,0,.48,.6,.25);
  const lid=group(p,0,.93,-.62);
  box(lid,pink,0,.06,.62,1.48,.24,1.28,.05);
  box(lid,gold,0,.06,.62,.25,.26,1.31);
  for(const d of [-1,1]){
    const bow=ring(lid,d*.21,.34,.62,.23);
    bow.scale.y=.56;
    bow.rotation.z=d*.43;
  }
  return lid;
}
