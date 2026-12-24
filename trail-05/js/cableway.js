import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,box,ball,cylinder,line,mesh,light,paint,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {label} from '../../mountain/three/landmarks.js';
import {center,height,docks,clamp,ease,mix,altitude} from './path.js';

// The cable car from Bușteni to Babele. Two cabins hang on their own ropes:
// while one climbs, the other comes down.
const [low,high]=docks,rim=83.5,apart=5.2;
const lowest=height(low.s,center(low.s)+low.d),top=height(high.s,center(high.s)+high.d);
export const floor=.16;
// Where a cabin hangs, u from 0 at the lower station to 1 at the upper one.
export function hang(u,track=0){
  const s=mix(low.s,high.s,u),x=mix(center(low.s)+low.d,center(high.s)+high.d,u)-track*apart;
  const line=mix(lowest,top+5,clamp((s-low.s)/(rim-low.s),0,1))-1.9*Math.sin(Math.PI*clamp((s-low.s)/(rim-low.s),0,1));
  return {s,x,y:line-5*ease(rim-1,high.s,s)+.05};
}
// The share of the way where the ride reaches an altitude.
export const shareAt=metres=>{
  let a=0,b=1;
  for(let i=0;i<30;i++){
    const m=(a+b)/2;
    if(altitude(mix(low.s,high.s,m))<metres)a=m;else b=m;
  }
  return b;
};
export const arm=3.75;

const red=0xc92f26,cream=0xfff1d2,steel=0x4d5a66,dark=0x2b333d;
export const scale={min:-10,max:5,foot:.86,tall:1.5};
export const onScale=t=>scale.foot+(t-scale.min)/(scale.max-scale.min)*scale.tall;
// The graph: temperature across, altitude up.
export const graph={w:1.5,h:1.36,x:1.02,y:1.86,z:-1.16};
export const plot=(metres,degrees)=>[
  graph.x-graph.w/2+graph.w*(.2+.74*(degrees+8)/12),
  graph.y-graph.h/2+graph.h*(.17+.72*(metres-900)/1400)
];

function shell(p,tint,economy){
  box(p,dark,0,.02,0,3.6,.16,2.7);
  box(p,0xb7c0c9,0,.115,0,3.4,.03,2.5);
  for(const x of [-1.72,1.72])for(const z of [-1.27,1.27])box(p,tint,x,1.5,z,.15,2.9,.15,.03);
  box(p,tint,0,.45,-1.29,3.5,.72,.1);
  box(p,cream,0,.7,-1.35,3.52,.1,.03);
  box(p,tint,-1.74,.45,0,.1,.72,2.6);
  for(const z of [-.95,.95])box(p,tint,1.74,.45,z,.1,.72,.7);
  for(const z of [-1.29,1.29])box(p,cream,0,2.62,z,3.5,.16,.1);
  box(p,tint,0,2.84,0,3.75,.26,2.85,.09);
  box(p,0xf5f9ff,0,3,0,3.5,.13,2.6,.06);
  for(const x of [-.58,.58])box(p,dark,x,1.7,-1.29,.05,1.75,.06);
  if(!economy){
    const glass=new T.MeshPhongMaterial({color:0xcfe6ff,transparent:true,opacity:.13,shininess:120,specular:0xffffff,depthWrite:false});
    mesh(p,glass,new T.PlaneGeometry(3.4,1.8),0,1.7,-1.31);
  }
  line(p,steel,[[0,2.95,0],[.16,3.3,0],[.1,3.6,0],[0,arm-.05,0]],.07,10);
  box(p,steel,0,arm,0,.16,.2,1.5,.04);
  for(const z of [-.55,-.2,.2,.55])cylinder(p,dark,0,arm+.12,z,.13,.13,.1,14).rotation.z=Math.PI/2;
}
function thermometer(p){
  const face=paint(256,1024,c=>{
    c.fillStyle='#fffaf0';c.fillRect(0,0,256,1024);
    c.strokeStyle='#8a4b2a';c.lineWidth=14;c.strokeRect(7,7,242,1010);
    c.textAlign='right';c.textBaseline='middle';
    // The board spans from 0.2 under the scale to 0.2 above it.
    const at=t=>1024*(1-(onScale(t)-scale.foot+.3)/(scale.tall+.5));
    for(let t=scale.min;t<=scale.max;t++){
      const big=t%5===0;
      c.fillStyle=t<0?'#2360b8':t?'#c4362b':'#1f2a33';
      c.fillRect(150,at(t)-3,big?52:28,big?8:5);
      if(big){c.font='bold 66px sans-serif';c.fillText(t>0?'+'+t:t<0?'−'+-t:'0',138,at(t));}
    }
  });
  const tall=scale.tall+.5,o=group(p,-1.12,0,-1.14);
  box(o,0x7a4525,0,scale.foot-.3+tall/2,-.03,.58,tall+.06,.05);
  mesh(o,new T.MeshBasicMaterial({map:face}),new T.PlaneGeometry(.52,tall),0,scale.foot-.3+tall/2,.002);
  const tube=.17;
  cylinder(o,0xdfe9f2,tube,scale.foot+tall/2-.22,.02,.045,.045,scale.tall+.2,10);
  ball(o,light(0xd8322a),tube,scale.foot-.12,.05,.085);
  const column=group(o,tube,scale.foot-.1,.075);
  const mercury=cylinder(column,light(0xd8322a),0,.5,0,.032,.032,1,8);
  const guess=group(o,.36,0,.08);
  mesh(guess,light(0xffc21f),new T.ConeGeometry(.085,.2,4)).rotation.z=Math.PI/2;
  guess.visible=false;
  return {root:o,column,mercury,guess};
}
function chart(p){
  const board=paint(768,696,c=>{
    const x=t=>768*(.2+.74*(t+8)/12),y=m=>696*(1-(.17+.72*(m-900)/1400));
    c.fillStyle='#fffaf0';c.fillRect(0,0,768,696);
    c.strokeStyle='#8a4b2a';c.lineWidth=16;c.strokeRect(8,8,752,680);
    c.lineWidth=3;c.font='bold 46px sans-serif';
    c.textBaseline='middle';
    for(const m of [1000,1500,2000,2200]){
      c.strokeStyle=m===2200?'#e0a51c':'#b9cbdd';
      c.beginPath();c.moveTo(x(-8),y(m));c.lineTo(x(4),y(m));c.stroke();
      c.textAlign='right';c.fillStyle=m===2200?'#a86f00':'#24333f';
      c.fillText(String(m),x(-8)-12,y(m)+(m===2000?14:m===2200?-10:0));
    }
    for(let t=-8;t<=4;t+=2){
      c.strokeStyle=t?'#d5e0ea':'#24333f';
      c.beginPath();c.moveTo(x(t),y(930));c.lineTo(x(t),y(2290));c.stroke();
      c.textAlign='center';c.fillStyle=t<0?'#2360b8':t?'#c4362b':'#24333f';
      if(t%4===0)c.fillText(t>0?'+'+t:t<0?'−'+-t:'0',x(t),y(930)+34);
    }
    c.textAlign='left';c.fillStyle='#24333f';c.font='bold 36px sans-serif';
    c.fillText('m',26,40);c.textAlign='right';c.fillText('°C',738,666);
  });
  box(p,0x7a4525,graph.x,graph.y,graph.z-.03,graph.w+.08,graph.h+.08,.05);
  mesh(p,new T.MeshBasicMaterial({map:board}),new T.PlaneGeometry(graph.w,graph.h),graph.x,graph.y,graph.z+.002);
}

export const car={};
function station(p,name,wide){
  const wall=0xbfc3c8,wood=0x93552e;
  box(p,wall,0,1.1,0,wide,3.6,6.4);
  for(let i=0;i<9;i++)box(p,i%2?wood:0x824725,0,3.05+i*.3,0,wide-.1,.29,6.3);
  for(const d of [-1,1])box(p,dark,d*wide*.28,1.6,3.23,wide*.2,1.5,.08);
  for(const d of [-1,1])for(const e of [-1,1])box(p,light(0xffdf9a),d*wide*.28+e*wide*.047,1.6,3.28,wide*.08,1.3,.03);
  box(p,0x5a3520,0,1.3,3.23,1.5,2.5,.1);
  box(p,0x4a2c1c,0,5.85,0,wide+1.4,.24,7.8);
  box(p,0xf5f9ff,0,6.16,0,wide+1.2,.48,7.6,.16);
  for(let i=0;i<13;i++)cylinder(p,0xdcecff,-wide/2-.4+i*(wide+.8)/12,5.55-.07*(i*5%3),3.86,.05,.004,.45+.17*(i*7%4),5);
  box(p,0x2c5f48,0,4.35,3.3,wide*.82,.95,.12);
  label(p,name,wide*.8,.93,4.35,3.38);
}
export function createCableway(scene,economy,place){
  station(place(16.4,-9.6,95),'Telecabina Bușteni',9.4);
  const upper=place(98.6,-10.4,95);
  station(upper,'Telecabina Babele',9.4);
  // The pylon on the rim carries both tracks.
  const {x}=hang((rim-low.s)/(high.s-low.s)),y0=hang((rim-low.s)/(high.s-low.s)).y+arm;
  const pylon=group(scene,x-apart/2,0,-rim),base=height(rim,x-apart/2);
  for(const d of [-1,1])for(const e of [-1,1])
    line(pylon,steel,[[d*1.1,base-2,e*1.1],[d*.7,(base+y0)/2,e*.7],[d*.4,y0+.5,e*.4]],.11,8);
  for(let i=0;i<7;i++){
    const y=base+i*(y0-base)/7,r=1.05-.6*(y-base)/(y0-base);
    for(const e of [-1,1]){
      line(pylon,steel,[[-r,y,e*r],[0,y+.6,e*r],[r,y+1.2,e*r]],.05,3);
      line(pylon,steel,[[e*r,y,-r],[e*r,y+.6,0],[e*r,y+1.2,r]],.05,3);
    }
  }
  box(pylon,steel,0,y0+.45,0,apart+1.8,.34,.6);
  for(const d of [-1,1])box(pylon,dark,d*apart/2,y0+.16,0,.3,.26,1.4);
  batch(pylon);
  const ropes=group(scene),pieces=[];
  for(const track of [0,1]){
    const points=Array.from({length:27},(_,i)=>{const {s,x,y}=hang(i/26,track);return [x,y+arm+.27,-s];});
    // Into the winding rooms at both ends.
    points.unshift([points[0][0],points[0][1]+.05,-low.s+8]);
    points.push([points.at(-1)[0],points.at(-1)[1]+.05,-high.s-6]);
    if(track)line(ropes,0x39434d,points,.045,120);
    // The rope of the red cabin comes in pieces: those behind it would hang
    // right in front of the camera during the ride.
    else for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      pieces.push([-(a[2]+b[2])/2,line(ropes,0x39434d,[a,a.map((v,k)=>(v+b[k])/2),b],.045,4)]);
    }
  }
  const cabin=group(scene),twin=group(scene);
  shell(cabin,red,economy);
  chart(cabin);
  shell(twin,0x2a5f9c,economy);
  batch(cabin);batch(twin);
  const meter=thermometer(cabin),dots=group(cabin);
  cabin.traverse(o=>{if(o.isMesh)o.castShadow=!o.material.transparent;});
  twin.traverse(o=>{if(o.isMesh)o.castShadow=!o.material.transparent;});
  Object.assign(car,{cabin,twin,meter,dots,u:0,
    move(u,riding=false){
      car.u=u;
      const here=mix(low.s,high.s,u);
      for(const [s,rope] of pieces)rope.visible=!riding||s>here-.6||s<here-13;
      for(const [p,share,track] of [[cabin,u,0],[twin,1-u,1]]){
        const at=hang(share,track);
        p.position.set(at.x,at.y,-at.s);
      }
      return hang(u);
    },
    show(degrees){
      const h=onScale(degrees)-scale.foot+.1;
      meter.mercury.scale.y=h;
      meter.mercury.position.y=h/2;
    },
    dot(metres,degrees,color=0xd8322a){
      const [x,y]=plot(metres,degrees),last=dots.children.findLast(o=>o.userData.at);
      const o=ball(dots,light(color),x,y,graph.z+.04,.045);
      if(last)line(dots,light(0xd8322a),[last.userData.at,[(last.userData.at[0]+x)/2,(last.userData.at[1]+y)/2,graph.z+.03],[x,y,graph.z+.03]],.013,4);
      o.userData.at=[x,y,graph.z+.03];
    }
  });
  car.move(0);
  car.show(2);
  return s=>{
    const near=s<128;
    cabin.visible=twin.visible=ropes.visible=pylon.visible=near;
  };
}
