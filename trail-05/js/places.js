import * as T from '../../mountain/three/vendor/three.module.min.js';
import {signpost} from '../../mountain/three/sign.js';
import {animal} from '../../mountain/three/animals.js';
import {group,mesh,box,cylinder,ball,line,batch,light,fade} from '../../mountain/three/shared/art.js?v=20261219-6';
import {marker,cabin} from '../../mountain/three/landmarks.js';
import {greyStone} from '../../mountain/three/winter.js';
import {createCableway} from './cableway.js';
import {mushroom,sphinx,boulder} from './rocks.js';
import {center,height,stops,stations,cliff,crags,ease,reach} from './path.js';

const yellow=0xf2b81c,blue=0x1f63bf,wood=0x7a4a2a,snow=0xf5f9ff,steel=0x3d4753;
export const stopSigns=stops.map((s,i)=>{
  const d=2.55,x=center(s)+d;
  return {s,d,x,y:height(s,x)+1.55,action:stations[i].short};
});

// White feathers of ice that point at the wind, from a rock or a pole.
export function rime(p,[wx,ws],points){
  const cone=new T.ConeGeometry(.075,.5,5);
  cone.translate(0,.2,0);
  const way=new T.Vector3(wx,.12,-ws).normalize(),up=new T.Vector3(0,1,0);
  points.forEach(([x,y,z,size=1],i)=>{
    const o=mesh(p,0xfbfdff,cone,x,y,z),lean=new T.Vector3(.35*Math.sin(i*2.1),.3*Math.sin(i*1.3),.35*Math.cos(i*1.7));
    o.quaternion.setFromUnitVectors(up,lean.add(way).normalize());
    o.scale.set(size*1.25,size*(1+.45*Math.sin(i*2.7)),size*1.25);
  });
}
function crag(p,{wind:[wx,ws]},i,rock){
  const r=1.12,h=2.15+.24*(i%3),side=(x,z)=>(x*wx-z*ws)/Math.max(.2,Math.hypot(x,z));
  boulder(p,r,h,i*3+1,rock,(x,y,z)=>1.1*ease(.35,.75,side(x,z)));
  const points=[],to=Math.atan2(-ws,wx);
  for(let k=0;k<64;k++){
    const a=to+((k*.618%1)-.5)*1.9,y=.2+(k*.383%1)*(h-.55),q=r*Math.sqrt(1-(y/h)**2.6)*.97;
    points.push([q*Math.cos(a),y,q*Math.sin(a),.75+.5*Math.sin(k*1.9)**2]);
  }
  rime(p,[wx,ws],points);
}
function pole(p,color){
  marker(p,false,color);
  p.scale.setScalar(.86);
  const points=[];
  for(let i=0;i<7;i++)points.push([-.09,.35+i*.19,0,.34]);
  for(let i=0;i<5;i++)points.push([-.4,1.42+i*.15,.1,.4]);
  rime(p,[-1,0],points);
  box(p,snow,0,2.14,.1,.8,.11,.16,.04);
  ball(p,snow,0,0,0,.42,.16,.4);
}
function heroesCross(p){
  // The Heroes' Cross stands on the edge of Caraiman, east of the Babe. The
  // cabin already shows it at 2000 m.
  for(const d of [-1,1])for(const e of [-1,1]){
    box(p,steel,d*.42,4.6,e*.3,.1,9.2,.1);
    box(p,steel,0,6.7+d*.42,e*.3,5.4,.1,.1);
  }
  for(let i=0;i<9;i++)for(const e of [-1,1])line(p,steel,[[-.42,i,e*.3],[0,i+.5,e*.3],[.42,i+1,e*.3]],.035,3);
  for(const d of [-1,1])for(let i=0;i<4;i++)line(p,steel,[[d*(.5+i*.55),6.28,.3],[d*(.78+i*.55),6.7,.3],[d*(1.05+i*.55),7.12,.3]],.035,3);
  box(p,0x9a948b,0,-.6,0,2.4,1.8,2);
}
function hut(p){
  cabin(p,'Piatra Arsă',0xa9a49b,0x9a5a30,0x83451f);
  for(const a of [-1,1]){
    const roof=box(p,snow,1.86*a,5.83,0,4.7,.42,6.5,.16);
    roof.rotation.z=-a*.68;
    for(const b of [-1,1])for(const d of [-1,1])box(p,light(0xffcf73),a*1.94+b*.29,2.52+d*.32,2.65,.46,.52,.03);
    for(let i=0;i<6;i++)cylinder(p,0xdcecff,a*(.9+i*.52),6.1-i*.42,3.4,.045,.004,.4+.12*(i%3),5);
  }
  box(p,snow,-2,6.98,-1,.9,.2,.95,.07);
  box(p,snow,0,.98,2.75,2.3,.1,.5,.04);
  // Skis and a sledge left at the door.
  for(let i=0;i<4;i++){
    const ski=box(p,[0xd7372d,0xd7372d,0x2f6fc4,0x2f6fc4][i],-2.75+i*.17,1.2,2.95,.11,2.5,.04);
    ski.rotation.x=-.12;
  }
  const sledge=group(p,3.6,0,4.2);
  sledge.rotation.y=-.5;
  for(let i=0;i<4;i++)box(sledge,0xc98a4e,-.27+i*.18,.38,0,.14,.05,1.3);
  for(const d of [-1,1]){
    line(sledge,0x8a5a34,[[d*.3,.38,-.85],[d*.3,.12,-.78],[d*.3,.05,-.4],[d*.3,.05,.65]],.035,12);
    for(const z of [-.4,.4])box(sledge,0x8a5a34,d*.3,.2,z,.05,.34,.05);
  }
}

export function places(scene,economy){
  const models=[];
  const rock=economy?null:greyStone(true);
  function place(s,d,near=80){
    const x=center(s)+d,p=group(scene,x,height(s,x),-s);
    models.push([s,p,near]);
    return p;
  }
  const signs=stopSigns.map(({s,d,action},i)=>{
    const p=place(s,d);
    signpost(p,action,false,i<2?yellow:blue);
    box(p,snow,0,3.07,0,3.5,.13,.3,.05);
    ball(p,snow,0,.02,-.1,.62,.2,.55);
    return p;
  });
  const ropeway=createCableway(scene,economy,place);
  heroesCross(place(146,29,125));

  /* Bușteni: a wooden house under the snow, beside the first steps. */
  const house=place(4,10.5);
  cabin(house,'Bușteni',0xb8b2a6,0xe3d3b4,0xd2bd97);
  house.rotation.y=-.75;
  house.scale.setScalar(.8);
  for(const a of [-1,1])box(house,snow,1.86*a,5.83,0,4.7,.42,6.5,.16).rotation.z=-a*.68;

  /* Babele: a family of stone mushrooms left of the trail. */
  for(const [s,d,h,seed,lean] of [[115,-8.6,5.2,1,.5],[119.5,-12.6,4.5,4,-.3],[121.5,-7.4,3.4,7,.25],[113.5,-13.8,3.1,9,0]])
    mushroom(place(s,d),h,seed,rock,lean);
  /* The Sphinx shows its face to whoever stands by its sign. */
  const head=place(190,-12.6,110);
  sphinx(head,8.4,rock);
  head.rotation.y=Math.atan2(12.6,10);
  for(const [s,d,h,seed] of [[196,-7.6,2.6,3],[177,-15,3.6,6],[150,9.4,3.2,5],[139,-10,3.7,2]])mushroom(place(s,d),h,seed,rock,.2);
  crags.forEach((o,i)=>crag(place(o.s,o.d),o,i,rock));

  // Tall poles mark the trail over the plateau, where the snow hides the paint.
  for(const s of [16,98,110,134,152,172,188,226,238,262,274,294,308,322,336,350,364,378,392,406,420,434,447]){
    if(s>cliff.from&&s<cliff.to)continue;
    const d=Math.max(3.75,reach(s)+.55);
    pole(place(s,(s/2|0)%2?d:-d,64),s<180?yellow:blue);
  }
  const home=place(stops[4]+13,-3.4,110);
  hut(home);
  home.rotation.y=.3;
  for(const [,model] of models){
    // The rocks keep their frost, so they stay out of the merged details.
    const skins=model.children.filter(o=>rock&&o.material===rock);
    model.remove(...skins);
    batch(model);
    if(skins.length)model.add(...skins);
    if(!economy)model.traverse(o=>{if(o.isMesh&&!o.material.map?.isCanvasTexture)o.castShadow=o.receiveShadow=true;});
  }

  /* Smoke from the chimney of the hut. */
  const smoke=economy?[]:Array.from({length:9},()=>{
    const puff=new T.Sprite(new T.SpriteMaterial({map:fade,color:0xb9bfd0,transparent:true,depthWrite:false}));
    home.add(puff);
    return puff;
  });
  /* Chamois cross the far snow in leaps, then stop and look around. */
  const herd=[[214,-17.5,0],[218,-19,1.2],[222,-18,2.1],[318,-15.5,.6],[322,-17,1.7]].map(([s,d,phase])=>{
    const goat=animal(scene,'chamois');
    goat.root.traverse(o=>{if(o.isMesh)o.castShadow=!economy;});
    return {goat,s,d,phase};
  });

  const pointer=mesh(scene,light(0xffb01f),new T.ConeGeometry(.255,.39,5));
  pointer.name='stop-pointer';
  pointer.rotation.z=Math.PI;
  return (s,time,sign)=>{
    pointer.visible=!!sign&&sign.s-s<70;
    if(pointer.visible){
      pointer.position.set(sign.x,height(sign.s,sign.x)+3.62+.09*Math.sin(time*4),-sign.s);
      pointer.rotation.y=time*2;
    }
    for(const [at,model,near] of models)model.visible=Math.abs(at-s)<near;
    signs.forEach((post,i)=>{post.visible=stops[i]>=s-.65&&stops[i]<s+70;});
    ropeway(s);
    if(home.visible)smoke.forEach((puff,i)=>{
      const t=(time*.13+i/smoke.length)%1;
      puff.position.set(-2+t*2.6+.2*Math.sin(time+i),7.2+t*5,-1-t*.6);
      puff.scale.setScalar(.6+2.6*t);
      puff.material.opacity=.5*Math.sin(Math.PI*Math.min(1,t*1.4+.06))**.7*(1-t);
    });
    for(const {goat,s:from,d,phase} of herd){
      const {root}=goat;
      root.visible=Math.abs(from-s)<62;
      if(!root.visible)continue;
      const beat=((time*.075+phase*.02)%1+1)%1,run=ease(.05,.3,beat)-ease(.55,.8,beat),moving=beat>.05&&beat<.3||beat>.55&&beat<.8;
      const at=from+13*run+phase,x=center(at)+d,leap=moving?Math.abs(Math.sin(time*5+phase)):0;
      root.position.set(x,height(at,x)-.12+.55*leap,-at);
      root.rotation.set(moving?.18*Math.cos(time*5+phase):0,beat>.4&&beat<.8?-.1:Math.PI-.15,0);
      goat.animate(time+phase*3);
    }
  };
}
