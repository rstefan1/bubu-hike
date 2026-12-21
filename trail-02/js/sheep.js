import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {center,height,clamp} from './path.js';

// Shape the fleece in object space so the curls meet across the UV seam.
function fleece(){
  const geo=new T.SphereGeometry(1,detail?80:30,detail?48:18);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const curls=(k)=>Math.sin(k*x+2*z)*Math.cos(.7*k*y+x)*Math.cos(.67*k*z+y);
    const r=1+.052*curls(14)+.035*curls(23)+(detail?.018*curls(49):0);
    p.setXYZ(i,x*r,y*r*(1+.18*x*x),z*r*(1+.13*x*x));
  }
  geo.computeVertexNormals();
  return geo;
}

const hoof=0x29221e,eye=0x160f0c;
function leg(body,x,z,floor,coat,skin){
  const hind=x<0;
  const knee=hind?x-.075:x+.025;
  const ankle=x+(z>0?.045:-.045);
  ball(body,coat,x,.62,z,hind?.21:.16,.303,.145);
  function bone(x1,y1,x2,y2,r1,r2){
    const l=Math.hypot(x1-x2,y1-y2);
    cylinder(body,skin,(x1+x2)/2,(y1+y2)/2,z,r1,r2,l,7).rotation.z=Math.atan2(x2-x1,y1-y2);
  }
  const joint=.31+floor*.55;
  bone(x,.56,knee,joint,.095,.059);
  ball(body,skin,knee,joint,z,.065,.076,.064);
  bone(knee,joint,ankle,floor+.075,.052,.04);
  for(const side of [-1,1]){
    ball(body,hoof,ankle+.025,floor+.049,z+side*.029,.087,.059,.034);
  }
}

function sheep(root,wool,s,d,angle,scale,phase,lamb){
  const x=center(s)+d,y=height(s,x);
  const animal=group(root,x,y,-s);
  animal.rotation.y=angle;
  animal.scale.setScalar(scale);
  const floor=(u,v)=>(height(s+scale*(u*Math.sin(angle)-v*Math.cos(angle)),
    x+scale*(u*Math.cos(angle)+v*Math.sin(angle)))-y)/scale;
  const coat=[0xe9dfc6,0xf5eddc,0xdbcdb1][phase%3];
  const skin=[0x48322a,0x312725,0x735744][phase%3];
  const body=group(animal);
  ball(body,coat,0,.785,0,.72,.429,.38,wool);
  ball(body,coat,-.672,.71,0,.116,.24,.113).rotation.z=-.42;
  for(const u of [-.429,.416])for(const v of [-.216,.216])leg(body,u,v,floor(u,v),coat,skin);
  batch(body);

  // The neck swings from the shoulders. The face tilts independently to
  // keep the muzzle pointed at the grass while the animal feeds.
  const neck=group(animal,.384,.87,0);
  ball(neck,coat,.225,0,0,.399,.264,.245,wool);
  const head=group(neck,.578,0,0);
  if(lamb)head.scale.setScalar(1.13);
  ball(head,skin,.035,0,0,.225,.224,.182);
  ball(head,skin,.177,-.117,0,.233,.136,.128).rotation.z=-.73;
  ball(head,0x251d1b,.305,-.238,0,.115,.085,.118);
  ball(head,skin,.228,-.252,0,.126,.069,.095).rotation.z=-.43;
  ball(head,coat,-.037,.155,0,.202,.116,.194,wool);
  const ears=[];
  for(const side of [-1,1]){
    const ear=group(head,-.093,.072,.118*side);
    ball(ear,skin,-.05,0,.142*side,.089,.059,.198).rotation.y=-side*.31;
    ball(ear,0xb47c6d,.005,.02,.157*side,.041,.035,.126).rotation.y=-side*.31;
    ears.push(ear);
    ball(head,0xa87539,.124,.021,.153*side,.051,.041,.028);
    ball(head,eye,.131,.022,.17*side,.039,.032,.019);
    ball(head,0xfff9df,.145,.034,.185*side,.009);
    ball(head,eye,.378,-.226,.064*side,.026,.017,.024);
  }
  // Batch only the rigid parts, leaving the ears free to flick.
  head.remove(...ears);
  batch(head);
  head.add(...ears);
  animal.traverse(o=>{if(o.isMesh)o.castShadow=true;});

  const down=Math.asin(clamp((floor(.99,0)+(lamb?.435:.39)-.87)/.578,-.98,.12));
  return (distance,time)=>{
    animal.visible=distance<s+6&&distance>s-29;
    if(!animal.visible)return;
    const t=time+phase*2.39;
    const grazing=clamp(.65+1.36*Math.sin(t*.72),0,1);
    const blend=grazing*grazing*(3-2*grazing);
    neck.rotation.z=.81+(down-.81)*blend+.034*Math.sin(t*4);
    head.rotation.z=-neck.rotation.z-.24*blend;
    head.rotation.y=.23*Math.sin(t*1.21)-.17;
    ears.forEach((ear,i)=>{
      ear.rotation.x=(i?1:-1)*(.24+.43*Math.max(0,Math.sin(t*2.8+i))**24);
    });
  };
}

export function flock(root){
  const wool=fleece();
  const animals=[];
  for(let i=0;i<4;i++){
    const s=226+i*13;
    animals.push(
      sheep(root,wool,s-2.8,-3.95,-.53,1.08,i*3,false),
      sheep(root,wool,s+1.7,4.24,-2.61,.99,i*3+1,false),
      sheep(root,wool,s+3.1,-3.78,-1.02,i===2?.7:.91,i*3+2,i===2)
    );
  }
  return (distance,time)=>animals.forEach(update=>update(distance,time));
}
