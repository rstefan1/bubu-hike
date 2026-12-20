import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,batch,light,glow} from '../../mountain/three/shared/art.js?v=20261219-6';
import {ring,metal} from './objects.js';
import {center,height} from './path.js';

const limestone=new T.DodecahedronGeometry(1,0);

function tunnel(parent){
  const walls=group(parent);
  for(let s=289;s<=304;s+=1.75){
    const x=center(s),y=height(s);
    for(const d of [-1,1]){
      const wall=ball(walls,0x44404a,x+d*5.74,y+2.62,-s,1.76,5.4,2.1,limestone);
      wall.rotation.x=.28*Math.sin(s);
      wall.rotation.z=.14*d;
      ball(walls,0x554f51,x+d*3.86,y+5.33,-s,1.6,2.7,2.12,limestone);
    }
    ball(walls,0x353544,x,y+8.1,-s,6.2,1.53,2.51,limestone);
  }
  batch(walls);
}

function lantern(p){
  cylinder(p,0x29403a,0,.24,0,.14,.12,.52);
  cylinder(p,metal,0,.49,0,.21,.15,.22);
  cylinder(p,light(0xffde76),0,.61,0,.18,.18,.046);
  ring(p,0,.02,0,.082,metal);
}

function minerals(p,kind){
  const calcite=new T.MeshLambertMaterial({color:0x5d5552});
  const base=group(p);
  for(let i=0;i<7;i++){
    const a=2.4*i;
    const c=group(base,i ? .54*Math.cos(a):0,0,i ? .54*Math.sin(a):0);
    const h=i?1.26+.73*Math.sin(i):2.73;
    if(kind!==0)cylinder(c,calcite,0,h*.5,0,.054,.4,h,8);
    if(kind!==1)cylinder(c,calcite,0,3.98-h*.5,0,.45,.048,h,8);
  }
  if(kind!==1)ball(base,0x62584f,0,4.87,0,1.23,1.12,1.46,limestone);
  if(kind===2)cylinder(base,calcite,0,2,0,.37,.45,4.1,9);
  batch(base);
  return calcite;
}

function bat(parent){
  const body=group(parent);
  body.wings=[];
  ball(body,0x251d29,0,0,0,.124,.23,.13);
  for(const d of [-1,1]){
    cylinder(body,0x251d29,d*.069,.21,0,.012,.06,.17,6);
    const wing=group(body,d*.08,0,0);
    body.wings.push(wing);
    ball(wing,0x362238,d*.23,.045,0,.29,.135,.041);
    ball(wing,0x362238,d*.51,.17,0,.22,.077,.034).rotation.z=d*.52;
  }
  return body;
}

export function gallery(f,config,bubu){
  tunnel(f.root);
  const lamp=f.at(286,-1.7,'Ia lanterna',1.72);
  ball(lamp.model,0x74675b,0,.22,0,.61,.41,.62,limestone);
  lantern(group(lamp.model,0,.6,0));
  const held=group(bubu.root,.76,.44,.38);
  lantern(held);
  const beam=group(f.root);
  const dot=light(0xffe379);
  for(let j=0;j<9;j++)ball(beam,dot,0,0,.1+j*.104,.027);
  const pool=glow(f.root,0,0,0,2.45,0xffd480,.58);
  const features=[291,296,300].map((s,i)=>{
    const side=i===1?1:-1;
    const o=f.at(s,side*2.08,'',1.56,1.73);
    o.rock=minerals(group(o.model,side*1.14,0,0),i);
    o.aim=new T.Vector3(o.x+side*.96,o.model.position.y+[2.19,1.32,1.72][i],-s);
    return o;
  });
  const exit=f.at(304,1.34,'Stinge lanterna',2.11);
  const bats=Array.from({length:5},()=>bat(f.root));
  const hints=['Ia lanterna de la intrarea în galerie.',
    'Apropie-te de formațiunea care atârnă din tavan.',
    'Luminează vârful care crește din podea.',
    'Descoperă locul unde cele două s-au unit.',
    'Se aud lilieci. Stinge lanterna ca să nu-i deranjezi.'];
  const names=['Stalactită · Atârnă din tavan.','Stalagmită · Crește de jos.','Coloană · Unește podeaua și tavanul.'];
  let lit=0,flight=null;
  f.refresh=()=>{
    const n=f.state.step;
    const target=[lamp,...features,exit][n];
    lamp.model.visible=n===0;
    held.visible=n>0;
    beam.visible=pool.visible=false;
    features.forEach((o,i)=>o.rock.color.setHex(n>i+1?0xffdf9f:0x5d5552));
    f.set(hints[n],[target],target.s+.16);
  };
  f.interact=()=>{
    if(!f.state.step){f.next(5);return;}
    held.visible=false;
    flight=f.time;
    f.set('Privește cum ies liliecii din galerie!',[],304);
  };
  f.tick=(x,s,dt)=>{
    f.inGallery=s>286;
    const i=f.state.step-1;
    const o=features[i];
    if(o){
      // Stay within reach to examine the formation. Walking away
      // before it is illuminated cancels the observation.
      const close=f.focus===o;
      beam.visible=pool.visible=close;
      lit=close?lit+dt:0;
      const t=Math.min(lit/1.18,1);
      o.rock.color.setRGB(.11+.89*t,.09+.64*t,.08+.26*t);
      if(close){
        beam.position.set(x,height(s,x)+.97,-s);
        beam.scale.z=beam.position.distanceTo(o.aim);
        beam.lookAt(o.aim);
        pool.position.copy(o.aim);
        f.counter=Math.round(t*100)+'%';
      }else f.counter='';
      if(t>=1){
        lit=0;
        f.say(names[i],2.65);
        f.next(5);
      }
    }
    const age=flight===null?0:f.time-flight;
    bats.forEach((bat,j)=>{
      const t=Math.max(0,age-.12*j);
      bat.position.set(center(304)+Math.sin(j*2.1+t*2)*2.1,height(304)+2.57+Math.cos(j+t*4)*.35,
        -306-j*.54-t*4.8);
      for(const wing of bat.wings)
        wing.rotation.z=Math.sign(wing.position.x)*Math.sin(j+f.time*(t?19:5))*.74;
    });
    if(age>2.25)f.next(5);
  };
  f.cleanup=()=>{
    held.removeFromParent();
    for(const bat of bats)bat.visible=false;
  };
}
