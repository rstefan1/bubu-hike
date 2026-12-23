import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,batch,random} from '../../mountain/three/shared/art.js?v=20261219-6';
import {bujor} from './bujor.js';
import {center,height} from './path.js';

const slab=new T.DodecahedronGeometry(1,1);
const rounded=new T.DodecahedronGeometry(1,0);

function stable(p,seed){
  // Sunk in the soil, grass at the rim, lichen on top.
  ball(p,0x8d8b84,0,.02,0,.98,.17,.86,slab).rotation.y=seed;
  ball(p,0xa19e95,0,.09,.02,.83,.125,.7,slab).rotation.y=seed+.5;
  for(let i=0;i<15;i++){
    const a=i*2.4+seed,r=.96;
    const o=ball(p,i%2?0x7d9b46:0x65853a,r*Math.cos(a),.09,.86*r*Math.sin(a),.05,.17,.05,rounded);
    o.rotation.set(.5*Math.sin(a),0,-.5*Math.cos(a));
  }
  for(let i=0;i<8;i++){
    const a=i*2.4+seed,r=.16+.055*i;
    ball(p,i%3?0xd9c545:0xb9cda0,r*Math.cos(a),.205-r*.05,r*.8*Math.sin(a),.09+.02*(i%3),.02,.075);
  }
}
function loose(p,seed){
  const body=group(p,0,.38,0);
  ball(body,seed%2?0x98948d:0x7f7d79,0,.06,0,.72,.42,.64,rounded).rotation.set(.2,seed,.12);
  for(let i=0;i<7;i++){
    const a=i*.9+seed;
    ball(p,0x6d6b68,.55*Math.cos(a),.07,.5*Math.sin(a),.15,.11,.14,rounded).rotation.y=a;
  }
  return body;
}

export function scree(f){
  // Small rubble covers the slope outside the walking line.
  for(let k=0;k<4;k++){
    const s=397+k*14,p=group(f.root,center(s),height(s),-s);
    for(let i=0;i<88;i++){
      const ds=(random()-.5)*14,d=(random()<.5?-1:1)*(1.9+random()**1.4*6),r=.07+random()**2*.34;
      const x=center(s+ds)+d;
      ball(p,[0x8a8781,0x74726e,0xa19d94][i%3],x-p.position.x,height(s+ds,x)-p.position.y+.03,-ds,r*1.2,r*.75,r,rounded).rotation.y=i;
    }
    batch(p);
  }
  const rows=[397,411,425,439].map((s,i)=>[-1.85,0,1.85].map((d,j)=>{
    const o=f.at(s,d,'Încearcă piatra',1.25,1.5);
    o.correct=j===[2,0,1,2][i];
    if(o.correct)stable(o.model,i+1);
    else o.body=loose(o.model,i*3+j);
    o.home=o.model.position.x;
    o.rock=0;
    return o;
  }));
  // Loose stones roll to the verge once the way has been found.
  const aside=(row,t)=>row.forEach((o,j)=>{
    if(!o.body)return;
    const side=j<1||(j===1&&row[2].correct)?-1:1;
    const x=o.home+side*t*(4.05-Math.abs(o.d)+(j===1?.55:0));
    o.model.position.x=x;
    o.model.position.y=height(o.s,x);
    o.body.rotation.z=-side*t*4.4;
  });
  let cleared=f.state.step,roll=1;
  rows.slice(0,cleared).forEach(row=>aside(row,1));
  f.refresh=()=>{
    const n=f.state.step;
    f.set(['Grohotiș: pietre care se mișcă! Apropie‑te și vezi care piatră stă neclintită.',
      'Caută lespedea lată, prinsă în pământ, cu iarbă în jur.',
      'Petele galbene de licheni arată că piatra nu s‑a mișcat de mulți ani.',
      'Încă un rând și suntem aproape de vârf!'][n],rows[n],rows[n][0].s-.95,n+'/4');
  };
  bujor.heel=true;
  f.tick=(x,s,dt)=>{
    if(roll<1){
      roll=Math.min(1,roll+dt*1.4);
      aside(rows[cleared-1],roll*(2-roll));
    }
    for(const o of rows[f.state.step]){
      if(!o.body)continue;
      const near=Math.hypot(o.x-x,o.s-s)<1.75;
      o.rock+=((near?1:0)-o.rock)*(1-Math.exp(-6*dt));
      o.body.rotation.z=o.rock*.17*Math.sin(f.time*8.5+o.d);
      o.body.rotation.x=o.rock*.08*Math.sin(f.time*7.1);
      if(o===f.focus)o.action=o.rock>.4?'Calcă pe ea (se clatină)':'Calcă pe ea';
    }
  };
  f.interact=o=>{
    if(!o.correct){
      o.rock=2.6;
      return f.miss('Se clatină! Bubu pune piciorul înapoi. Caută piatra prinsă în pământ.');
    }
    cleared=f.state.step+1;
    roll=0;
    f.next(rows.length);
  };
  f.settle=()=>{
    bujor.heel=false;
    rows.forEach(row=>aside(row,1));
  };
}
