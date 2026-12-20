import * as T from '../../mountain/three/vendor/three.module.min.js';
import {ball,box,cylinder,group,mesh,paint,batch,line} from '../../mountain/three/shared/art.js?v=20261219-6';

export const gold=0xffbf22,water=0x26c4fa,wood=0x854325,ivory=0xffefbb,metal=0xaac6d5;
const pebble=new T.IcosahedronGeometry(1,0);
const berry=new T.SphereGeometry(1,9,7);
export function ring(p,x,y,z,r,color=gold){
  return mesh(p,color,new T.TorusGeometry(r,.038,6,24),x,y,z);
}
export function sign(p,text,y=1.25,width=1.7){
  cylinder(p,wood,0,y/2,0,.065,.09,y);
  box(p,0x522d17,0,y,0,width,.46,.12,.045);
  const map=paint(512,128,c=>{
    c.fillStyle='#ffedb9';
    c.font='bold 80px sans-serif';
    c.textAlign='center';
    c.fillText(text,256,92,478);
  });
  mesh(p,new T.MeshBasicMaterial({map,transparent:true}),new T.PlaneGeometry(width,.43),0,y,.065);
}
export function pool(p){
  for(let i=0;i<13;i++){
    const a=2*Math.PI*i/13;
    ball(p,0x968974,.71*Math.cos(a),.16,.65*Math.sin(a),.24,.19,.25,pebble);
  }
  ball(p,water,0,.18,0,.7,.09,.63);
  ring(p,0,.27,0,.32,ivory).rotation.x=Math.PI/2;
  for(let i=-1;i<=1;i++){
    const h=i===0?1.12:.8;
    ball(p,0x656961,i*.37,h*.39,-.48,.37,h*.62,.38,pebble);
  }
  line(p,water,[[0,.95,-.31],[0,.91,-.08],[0,.28,.14]],.085);
  batch(p);
}
export function bush(p,ripe){
  const leaves=group(p);
  const fruit=group(p);
  for(let i=0;i<10;i++){
    const a=i*2.4,x=.56*Math.cos(a),z=.53*Math.sin(a);
    const y=.86+.25*Math.sin(i*4);
    line(leaves,wood,[[0,0,0],[x*.75,y*.52,z*.75],[x,y,z]],.023,5);
    for(let j=0;j<6;j++){
      const b=j*2.4;
      const leaf=ball(leaves,[0x417620,0x71a734,0x318440][j%3],
        x*.94+Math.cos(b)*.13,y-j*.1,z*.94+Math.sin(b)*.13,.14,.08,.28,berry);
      leaf.rotation.set(.5,b,.3);
    }
    for(let k=0;k<3;k++){
      const u=x*1.1+(k-1)*.134,v=y+.058-(k%2)*.15,w=z*1.12+.09;
      ball(fruit,ripe?0x2437a1:0xadd637,u,v,w,.118,.115,.118,berry);
      ball(fruit,ripe?0x131445:0x6daa0a,u,v+.05,w+.097,.041,.039,.022,berry);
    }
  }
  batch(leaves);
  batch(fruit);
  return fruit;
}

export function marker(p,color){
  cylinder(p,wood,0,.69,0,.09,.11,1.55);
  box(p,ivory,0,1.29,.1,.54,.53,.09);
  cylinder(p,color,0,1.29,.18,.19,.19,.06).rotation.x=Math.PI/2;
}

export function compass(p){
  cylinder(p,wood,0,.66,0,.16,.23,1.46);
  const housing=group(p,0,1.59,0);
  housing.rotation.x=-.41;
  cylinder(housing,0xecc88a,0,0,0,.96,.96,.16,40).rotation.x=Math.PI/2;
  ring(housing,0,0,.09,.94);
  const dial=group(housing,0,0,.12);
  for(const x of [-.54,0,.54])
    line(dial,x>0?0x1841bb:wood,[[0,-.8,0],[0,-.12,0],[x,.44,0]],.045);
  line(dial,0x191b22,[[-.12,.51,0],[-.12,.8,0],[.12,.51,0],[.12,.8,0]],.038);
  cylinder(housing,0xdb2319,0,1.08,.12,.01,.14,.39);
  return dial;
}
