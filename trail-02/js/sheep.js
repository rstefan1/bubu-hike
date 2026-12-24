import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {height,clamp} from './path.js';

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

const eye=0x160f0c;
// Each leg swings from the hip. It is one colour, down to the hoof.
function leg(body,x,z,skin){
  const hind=x<0,hip=group(body,x,.58,z);
  const knee=hind?-.075:.025,ankle=z>0?.02:-.02;
  function bone(x1,y1,x2,y2,r1,r2){
    const l=Math.hypot(x1-x2,y1-y2);
    cylinder(hip,skin,(x1+x2)/2,(y1+y2)/2-.58,0,r1,r2,l,7).rotation.z=Math.atan2(x2-x1,y1-y2);
  }
  bone(0,.56,knee,.31,.095,.059);
  ball(hip,skin,knee,-.27,0,.065,.076,.064);
  bone(knee,.31,ankle,.075,.052,.04);
  for(const side of [-1,1])ball(hip,skin,ankle+.025,-.531,side*.029,.087,.059,.034);
  batch(hip);
  return hip;
}

// One sheep that may walk about: place(s,x,turn,pace,time).
export function sheep(root,wool,phase,scale,lamb=false){
  const animal=group(root);
  animal.scale.setScalar(scale);
  animal.rotation.order='YXZ';
  const coat=[0xe9dfc6,0xf5eddc,0xdbcdb1][phase%3];
  const skin=[0x48322a,0x312725,0x735744][phase%3];
  const body=group(animal);
  ball(body,coat,0,.785,0,.72,.429,.38,wool);
  ball(body,coat,-.672,.71,0,.116,.24,.113).rotation.z=-.42;
  for(const u of [-.429,.416])for(const v of [-.216,.216])ball(body,coat,u,.62,v,u<0?.21:.16,.303,.145);
  batch(body);
  const legs=[[-.429,-.216],[-.429,.216],[.416,-.216],[.416,.216]].map(([u,v])=>leg(animal,u,v,skin));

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

  const down=Math.asin(((lamb?.435:.39)-.87)/.578);
  let step=0,last=0,up=0;
  return {root:animal,place(s,x,turn,pace,time){
    const dt=clamp(time-last,0,.14);
    last=time;
    animal.position.set(x,height(s,x),-s);
    // The feet follow the slope of the ground.
    const reach=.45*scale,ahead=(u,v)=>height(s+u*Math.sin(turn)-v*Math.cos(turn),x+u*Math.cos(turn)+v*Math.sin(turn));
    animal.rotation.set(-Math.atan((ahead(0,reach*.5)-ahead(0,-reach*.5))/reach),turn,Math.atan((ahead(reach,0)-ahead(-reach,0))/(2*reach)));
    step+=dt*pace*6.4/scale;
    const swing=Math.min(1,pace*1.4)*.42;
    legs.forEach((o,i)=>{o.rotation.z=swing*Math.sin(step+[0,Math.PI,Math.PI*1.5,Math.PI/2][i]);});
    body.position.y=.012*Math.abs(Math.sin(step))*Math.min(1,pace);
    const t=time+phase*2.39,grazing=clamp(.65+1.36*Math.sin(t*.72),0,1)*(pace>.15?0:1);
    up+=(grazing-up)*(1-Math.exp(-4*dt));
    neck.rotation.z=.81+(down-.81)*up+.034*Math.sin(t*4);
    head.rotation.z=-neck.rotation.z-.24*up;
    head.rotation.y=.23*Math.sin(t*1.21)-.17;
    ears.forEach((ear,i)=>{
      ear.rotation.x=(i?1:-1)*(.24+.43*Math.max(0,Math.sin(t*2.8+i))**24);
    });
  }};
}
export {fleece};
