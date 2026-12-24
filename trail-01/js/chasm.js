import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,mesh,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {surface} from '../../mountain/three/nature.js';
import {stoneSkin} from '../../mountain/three/stone.js';
import {lump} from '../../mountain/three/winter.js';
import {center,height,rim} from './path.js';

// The great sinkhole under the balconies: three limestone walls that rise out
// of the clouds. An echo comes back after as many seconds as their number, so
// they stand 22 units away for each of them,
// nearer than the painted ridges of the horizon. The angle turns to the right.
export const balcony={s:206,d:-2.35};
export const second=22;
export const walls=[
  {turn:-.52,seconds:2,wide:.17,tall:12},
  {turn:.03,seconds:3,wide:.17,tall:21},
  {turn:.56,seconds:1,wide:.17,tall:7}
];
const x0=center(balcony.s)+balcony.d,y0=height(balcony.s,x0);
// A point seen from the balcony at this turn, this far away and this high.
export const across=(turn,far,up=0)=>new T.Vector3(x0-far*Math.cos(turn),y0+up,-balcony.s-far*Math.sin(turn));
for(const w of walls){
  w.far=w.seconds*second;
  w.hit=across(w.turn,w.far-w.far*.05,1.6+w.seconds*.8);
}

function swift(p){
  const o=group(p),dark=0x2c2f38;
  ball(o,dark,0,0,0,.09,.08,.34);
  const wings=[-1,1].map(d=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.16,0,0,.12,d*.85,0,.34, 0,0,.12,0,0,-.16,d*.85,0,.34],3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));
    geo.computeVertexNormals();
    return {o:mesh(o,dark,geo),d};
  });
  return {o,flap(a){for(const w of wings)w.o.rotation.z=w.d*a;}};
}

export function chasm(scene,economy){
  const root=group(scene);
  const haze=new T.Color(0xb4cbe0);
  for(const [i,w] of walls.entries()){
    const at=across(w.turn,w.far),p=group(root,at.x,at.y,at.z),r=w.far*w.wide,low=-12-w.seconds*2.4,k=.12+.16*w.seconds;
    // Its face looks at the balcony.
    p.rotation.y=Math.PI/2-w.turn;
    const stone=economy?null:surface('rock_face_03',0xf0efe6);
    const rock=stoneSkin(p,(a,v)=>{
      const up=low+(w.tall-low)*v,flute=1+.05*Math.sin(a*9+i)+.035*Math.sin(a*17+up*.13)+.03*Math.sin(up*1.3/w.seconds+Math.sin(a*3)*2);
      const top=v>.93?Math.sqrt(Math.max(0,1-((v-.93)/.07)**2)):1,lean=1.18-.24*v;
      return [r*lean*flute*top*Math.sin(a),up+(v>.6?w.tall*.07*Math.sin(a*2+i*2)*(v-.6):0),r*.55*lean*flute*top*Math.cos(a)];
    },{stone,nu:72,nv:40});
    rock.material.fog=false;
    // Limestone is pale.
    rock.material.color.setScalar(economy?2.35:1.75);
    rock.material.emissive.copy(haze).multiplyScalar(k*.55);
    rock.castShadow=rock.receiveShadow=false;
    // Small spruces and grass on the top.
    const green=new T.MeshLambertMaterial({color:new T.Color(0x3b6b3c).lerp(haze,k*.45)}),lawn=new T.MeshLambertMaterial({color:new T.Color(0x7d9c45).lerp(haze,k*.4)});
    green.fog=lawn.fog=false;
    const wood=group(p);
    ball(wood,lawn,0,w.tall-.35*w.seconds,0,r*.82,.7*w.seconds,r*.44,lump(i+2,2,.1));
    for(let j=0;j<12;j++){
      const a=j*2.4,q=.72*Math.sqrt((j+.5)/12),h=(1.5+1.1*Math.abs(Math.sin(j*3.1)))*w.seconds**.85;
      for(let m=0;m<2;m++)mesh(wood,green,new T.ConeGeometry(h*(.24-.07*m),h*.7,7),r*q*Math.sin(a),w.tall+h*(.3+.32*m),r*.44*q*Math.cos(a));
    }
    batch(wood);
  }
  // Clouds fill the bottom of the sinkhole.
  const white=new T.MeshLambertMaterial({color:0xf2f7fb,emissive:0x8b9aa8}),clouds=[];
  white.fog=false;
  for(let i=0;i<(detail?34:20);i++){
    const turn=-.95+1.9*((i*.618)%1),far=13+72*((i*.377+.1)%1),o=group(root),w=5+far*.13;
    const at=across(turn,far,-8.5-far*.045);
    o.position.copy(at);
    for(let k=0;k<3;k++)ball(o,white,(k-1)*w*.55,.4*Math.sin(i+k*2),(k%2)*w*.3,w*(.75-.12*k),1.6+far*.022,w*.6,lump(i+k,2,.16));
    batch(o);
    clouds.push({o,at,i});
  }
  // Rocks along the broken edge.
  const edge=group(root),pale=economy?0xb9b6aa:surface('rock_face_03',0xf0efe6);
  for(let i=0;i<20;i++){
    const s=192+i*1.6,x=center(s)-rim-.35-.3*Math.sin(i*3);
    ball(edge,pale,x,height(s,x)-.1,-s,.55+.25*Math.sin(i*5),.5+.3*Math.cos(i*7),.7,lump(i,2,.24));
  }
  batch(edge);
  const flock=Array.from({length:detail?14:9},(_,i)=>({...swift(root),i}));
  const out={burst:-1};
  root.userData.flock=out;
  return Object.assign(out,{update(s,time){
    root.visible=s>140&&s<268;
    if(!root.visible)return;
    clouds.forEach(({o,at,i})=>{o.position.set(at.x+1.2*Math.sin(time*.11+i),at.y+.35*Math.sin(time*.3+i*2),at.z+1.6*Math.cos(time*.09+i));});
    const since=out.burst<0?9:time-out.burst;
    for(const {o,flap,i} of flock){
      const w=walls[since<9?1:i%3],a=time*(.5+.06*(i%4))+i*1.7,wild=since<9?Math.max(0,1-since/9):0;
      const spread=(4+i%5*1.6)*(1+wild),far=w.far*.72*(1-.45*wild*Math.min(1,since*.8));
      const p=across(w.turn,far,4.5+i%4*1.3+Math.sin(a*1.7)*(1+3*wild));
      const px=p.x+spread*Math.cos(a),pz=p.z+spread*1.4*Math.sin(a);
      o.rotation.set(0,Math.atan2(px-o.position.x,pz-o.position.z)+Math.PI,.35);
      o.position.set(px,p.y,pz);
      flap(.25+.55*Math.sin(time*13+i*2)*(Math.sin(time*.9+i)>-.2?1:.1));
    }
  }});
}
