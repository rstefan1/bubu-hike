import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,box,star,mat,ball} from '../../mountain/three/shared/art.js?v=20261219-6';

export const gold=0xffbf22, mint=0x22d5b5, pink=0xf54873, wood=0x854325, cream=0xffefbb;
export function ring(p,x,y,z,r,color=gold){
  return mesh(p,color,new T.TorusGeometry(r,.052,6,32),x,y,z);
}

const satin=mat(0xffb521,null,.45);
function bowLoop(lid,side){
  const loop=new T.Shape();
  loop.moveTo(0,0);
  loop.bezierCurveTo(.12,.22,.46,.41,.49,.19);
  loop.bezierCurveTo(.52,-.02,.21,-.055,0,0);
  const hole=new T.Path();
  hole.moveTo(.06,.018);
  hole.bezierCurveTo(.25,-.016,.485,.024,.46,.18);
  hole.bezierCurveTo(.44,.35,.17,.18,.06,.018);
  loop.holes.push(hole);
  const ribbon=mesh(lid,satin,new T.ExtrudeGeometry(loop,{
    depth:.15,bevelThickness:.006,bevelSize:.006,bevelSegments:1,curveSegments:10
  }),0,.239,.55);
  ribbon.scale.x=side;
  ribbon.rotation.y=side*.16;
}

export function giftBox(p){
  const paper=0x128683;
  box(p,0x094542,0,.06,0,1.32,.1,1.12);
  for(const d of [-1,1]){
    box(p,paper,0,.47,d*.55,1.35,.86,.05,.016);
    box(p,paper,d*.65,.47,0,.05,.86,1.06,.016);
    box(p,satin,0,.47,d*.579,.208,.86,.012);
    box(p,satin,d*.679,.47,0,.012,.86,.208);
    box(p,cream,0,.903,d*.55,1.34,.009,.046);
    box(p,cream,d*.65,.903,0,.046,.009,1.06);
    for(const y of [.23,.61]){
      star(p,cream,d*(y<.4 ? .46 : .32),y,.581,.068);
    }
  }
  star(p,0xb43756,0,.436,.599,.245);
  star(p,cream,0,.45,.62,.207);
  const lid=group(p,0,.93,-.62);
  box(lid,0xa42949,0,-.015,.62,1.47,.112,1.27,.022);
  box(lid,pink,0,.085,.62,1.48,.19,1.28,.034);
  box(lid,0xf7d6a5,0,-.073,.62,1.34,.012,1.14);
  box(lid,satin,0,.058,.62,1.494,.259,.214,.009);
  box(lid,satin,0,.062,.62,.218,.268,1.295,.009);
  for(const d of [-1,1]){
    bowLoop(lid,d);
    box(lid,satin,d*.206,.21,.842,.138,.022,.49,.009).rotation.y=d*.77;
  }
  ball(lid,satin,0,.297,.62,.129,.114,.141);
  return lid;
}
