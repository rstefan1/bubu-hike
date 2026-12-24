import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,line,mesh,mat,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';

// The flowers of the August crest, in clumps, built to be seen up close.
const petal=new T.SphereGeometry(1,detail?10:6,detail?6:4),leafy=new T.SphereGeometry(1,detail?9:5,detail?5:3);
const green=0x4d8236,deep=0x2f5f33,fresh=0x76a546;
const vec=list=>list.map(v=>new T.Vector2(...v));
const both=color=>{const m=mat(color);m.side=T.DoubleSide;return m;};
const inks={pink:both(0xe8558d),blue:both(0x2a4fe0),violet:both(0x8f5be0)};
const seeded=seed=>()=>((seed=seed*16807%2147483647)/2147483647);

// A leaf that grows from the point outwards.
function leaf(p,color,x,y,z,turn,rise,long,wide){
  const o=group(p,x,y,z);
  o.rotation.set(0,turn,rise,'YZX');
  ball(o,color,long*.5,0,0,long*.5,.012,wide,leafy);
}
// A low evergreen shrub with clusters of small pink trumpets.
function smirdar(p){
  const rand=seeded(41),bell=new T.LatheGeometry(vec([[.006,0],[.017,.02],[.022,.05],[.034,.068]]),detail?10:6);
  for(let i=0;i<13;i++){
    const a=i*2.4,r=.5*Math.sqrt(i/13),x=r*Math.cos(a),z=r*Math.sin(a)*.8,h=.42-.3*r+rand()*.08;
    line(p,0x6b4a33,[[x*.3,0,z*.3],[x*.75,h*.5,z*.75],[x,h,z]],.013,6);
    for(let k=0;k<15;k++){
      const b=k*2.4,at=.35+.65*k/15;
      leaf(p,k%3?deep:0x44773c,x*(.4+.6*at),h*at,z*(.4+.6*at),b,.35+.5*at,.115,.03);
    }
    if(i%4===3)continue;
    const head=group(p,x,h+.01,z);
    for(let k=0;k<6;k++){
      const b=k*Math.PI/3+i,o=group(head);
      o.rotation.set(.95*Math.sin(b),0,-.95*Math.cos(b));
      const flower=group(o,0,.035,0);
      mesh(flower,inks.pink,bell);
      for(let n=0;n<5;n++){const c=n*1.257;ball(flower,0xf37aa8,.042*Math.cos(c),.07,.042*Math.sin(c),.02,.006,.016,petal).rotation.set(0,-c,.35);}
      ball(flower,0xffe9c8,0,.074,0,.007,.012,.007,petal);
    }
  }
}
// One big blue funnel on a rosette of leaves, open to the sky.
function gentian(p){
  const rand=seeded(23),funnel=new T.LatheGeometry(vec([[.012,0],[.034,.05],[.05,.12],[.058,.19],[.082,.23]]),detail?20:10);
  for(let i=0;i<8;i++){
    const a=i*2.4,r=.44*Math.sqrt((i+.2)/8),o=group(p,r*Math.cos(a),0,r*Math.sin(a)*.85);
    for(let k=0;k<7;k++)leaf(o,k%2?green:fresh,0,.02,0,k*.9+i,.3,.13,.034);
    const h=.09+rand()*.05;
    cylinder(o,green,0,h/2,0,.01,.012,h,6);
    const f=group(o,0,h,0);
    f.rotation.set(.35*(rand()-.2),0,.35*(rand()-.5));
    ball(f,green,0,.02,0,.03,.045,.03,petal);
    mesh(f,inks.blue,funnel);
    for(let k=0;k<5;k++){
      const c=k*1.257;
      const tip=ball(f,0x3e66f2,.098*Math.cos(c),.238,.098*Math.sin(c),.045,.006,.034,petal);
      tip.rotation.set(0,-c,.25);
      ball(f,0x1b2c8f,.052*Math.cos(c),.2,.052*Math.sin(c),.008,.022,.008,petal);
    }
    ball(f,0xf5f0c4,0,.17,0,.012,.05,.012,petal);
  }
}
// Violet bells that hang with their mouths down.
function bellflower(p){
  const rand=seeded(67),bell=new T.LatheGeometry(vec([[.004,0],[.03,-.012],[.042,-.045],[.045,-.09],[.064,-.125]]),detail?20:10);
  for(let i=0;i<7;i++){
    const a=i*2.4,r=.4*Math.sqrt((i+.3)/7),o=group(p,r*Math.cos(a),0,r*Math.sin(a)*.8),h=.38+rand()*.16,lean=.1*(rand()-.5);
    line(o,green,[[0,0,0],[lean*.4,h*.6,0],[lean,h,.02]],.008,8);
    for(let k=0;k<6;k++)leaf(o,green,lean*.3*k/6,.03+k*.045,0,k*2.2,.75,.12,.013);
    for(let k=0;k<3;k++){
      const c=k*2.1+i,y=h-k*.095,x=lean*(y/h),u=.075*Math.cos(c),v=.075*Math.sin(c);
      line(o,green,[[x,y,0],[x+u*.7,y+.04,v*.7],[x+u,y+.012,v]],.005,6);
      const f=group(o,x+u,y+.01,v);
      ball(f,green,0,-.004,0,.02,.012,.02,petal);
      mesh(f,inks.violet,bell);
      for(let n=0;n<5;n++){const b=n*1.257;ball(f,0xa87bee,.066*Math.cos(b),-.13,.066*Math.sin(b),.024,.006,.02,petal).rotation.set(0,-b,.5);}
      ball(f,0xfff2c0,0,-.11,0,.008,.03,.008,petal);
    }
  }
}
// A small sun on a tall stem: long, slightly untidy rays.
function daisyLike(p,{ray,core,rays,long,wide,h:tall,seed}){
  const rand=seeded(seed);
  for(let i=0;i<6;i++){
    const a=i*2.4,r=.42*Math.sqrt((i+.2)/6),o=group(p,r*Math.cos(a),0,r*Math.sin(a)*.8),h=tall+rand()*.13;
    cylinder(o,green,0,h/2,0,.009,.012,h,6);
    for(let k=0;k<5;k++)leaf(o,k%2?green:fresh,0,.02,0,k*1.3+i,.25,.16,.045);
    for(const d of [0,Math.PI])leaf(o,green,0,h*.45,0,d+i,.75,.1,.022);
    const f=group(o,0,h,0);
    f.rotation.set(.5+.25*rand(),0,.3*(rand()-.5));
    // Where a visitor may sit.
    if(!i)p.userData.top=new T.Vector3(o.position.x,h+.03,o.position.z);
    for(let k=0;k<rays;k++){
      const c=k/rays*Math.PI*2,q=group(f);
      q.rotation.set(0,c,.08*Math.sin(k*2.7)-.04);
      ball(q,ray,.035+long*.5,0,0,long*(.5+.06*Math.sin(k*3.1)),.005,wide,petal);
    }
    ball(f,core,0,.008,0,.042,.02,.042,petal);
    for(let k=0;k<(detail?18:0);k++){
      const b=k*2.4,q=.038*Math.sqrt(k/18);
      ball(f,0xd9801c,q*Math.cos(b),.028-q*.2,q*Math.sin(b),.0055,.008,.0055,petal);
    }
  }
}
function dandelion(p){
  const rand=seeded(91);
  for(let i=0;i<6;i++){
    const a=i*2.4,r=.42*Math.sqrt((i+.2)/6),o=group(p,r*Math.cos(a),0,r*Math.sin(a)*.8),h=.2+rand()*.12;
    cylinder(o,0x9fb768,0,h/2,0,.01,.012,h,6);
    for(let k=0;k<7;k++)leaf(o,k%2?green:fresh,0,.015,0,k*.9+i,.2,.2,.03);
    for(let k=0;k<(detail?54:20);k++){
      const y=1-(k+.5)/(detail?54:20),q=Math.sqrt(1-y*y),b=k*2.4,t=group(o,0,h,0);
      t.rotation.set(0,b,Math.asin(y)*.9+.1,'YZX');
      ball(t,k%2?0xffd22e:0xf7b91d,.045*q+.018,0,0,.036,.005,.009,petal);
    }
  }
}
const kinds={
  smirdar,gentian,bellflower,dandelion,
  arnica:p=>daisyLike(p,{ray:0xffb31f,core:0xf08a1a,rays:13,long:.115,wide:.017,h:.42,seed:77}),
  daisy:p=>daisyLike(p,{ray:0xffffff,core:0xffc62b,rays:21,long:.075,wide:.0115,h:.34,seed:33})
};
export function plant(parent,kind){
  const root=group(parent);
  root.scale.setScalar(1.25);
  kinds[kind](root);
  batch(root);
  root.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  return root;
}

// A round, furry visitor.
export function bumblebee(parent){
  const root=group(parent),fur=[0x1d1712,0xf4b52a,0x1d1712,0xfff4dc];
  for(let i=0;i<4;i++)ball(root,fur[i],0,.05,.05-i*.032,.042-.004*Math.abs(i-1),.04-.004*Math.abs(i-1),.026);
  ball(root,0x1d1712,0,.048,.085,.024,.024,.02);
  for(const d of [-1,1]){
    line(root,0x1d1712,[[d*.008,.062,.098],[d*.018,.08,.112],[d*.03,.078,.124]],.003,5);
    for(let k=0;k<3;k++)line(root,0x1d1712,[[d*.025,.03,.045-k*.03],[d*.055,.028,.05-k*.036],[d*.06,0,.052-k*.04]],.0035,5);
  }
  batch(root);
  const wings=[-1,1].map(d=>{
    const w=group(root,d*.018,.085,.02);
    ball(w,0xdfe9f2,d*.045,0,-.012,.048,.003,.022,petal);
    return w;
  });
  return {root,fly(t,flying){wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(flying?.45+.6*Math.sin(t*95):.12);w.rotation.y=(i?1:-1)*(flying?0:.7);});}};
}
