import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,box,cylinder,ball,mat,mesh,paint,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {height} from './path.js';
import {cream,gold} from './objects.js';

const aluminium=mat(0xc2cdd4,null,.55);
const plastic=mat(0x55c6e1,null,.32);

function shell(p,material,profile){
  const points=profile.map(([r,y])=>new T.Vector2(r,y));
  mesh(p,material,new T.LatheGeometry(points,[12,20,28][detail]));
}

function bottle(p){
  shell(p,plastic,[[0,-.31],[.15,-.35],[.22,-.34],[.24,-.29],[.22,-.23],
    [.24,-.19],[.22,-.14],[.22,.16],[.24,.2],[.22,.24],[.24,.28],
    [.21,.35],[.105,.45],[.105,.55]]);
  cylinder(p,0xf5ffff,0,.01,0,.227,.227,.27);
  for(const y of [-.11,.13])cylinder(p,0x1383bb,0,y,0,.23,.23,.025);
  ball(p,0x1870bb,0,0,.225,.075,.088,.012);
  cylinder(p,0x1870bb,0,.095,.225,.002,.07,.115);
  cylinder(p,0x1671cd,0,.49,0,.13,.13,.035);
  cylinder(p,0x114fa6,0,.58,0,.12,.12,.12);
}
function carton(p){
  box(p,0xba7741,0,0,0,.88,.59,.65,.015);
  for(const side of [-1,1]){
    box(p,0xe0a362,side*.223,.307,0,.434,.025,.65);
    box(p,0x94542e,side*.414,0,.326,.012,.59,.006);
  }
  box(p,0xe9bc81,0,.321,0,.145,.006,.66);
  box(p,0xe9bc81,0,.21,.328,.145,.22,.008);
  const label=paint(128,80,c=>{
    c.fillStyle='#fffaed';c.fillRect(0,0,128,80);
    c.fillStyle='#49382c';
    for(let i=0;i<22;i++)c.fillRect(9+i*5,10,1+i*i%5,36);
    c.fillRect(9,53,85,5);c.fillRect(9,64,60,5);
  });
  mesh(p,mat(0xffffff,label),new T.PlaneGeometry(.31,.19),-.2,.05,.334);
  for(const x of [.21,.31]){
    box(p,0x553320,x,-.105,.33,.022,.13,.01);
    for(const d of [-1,1])box(p,0x553320,x+d*.017,-.057,.33,.02,.06,.01).rotation.z=d*.7;
  }
}
function can(p){
  shell(p,mat(0xdb3435,null,.24),[[.245,-.36],[.29,-.29],[.29,.29],[.245,.36]]);
  for(const d of [-1,1]){
    cylinder(p,aluminium,0,d*.362,0,.253,.253,.032);
    cylinder(p,0x84959f,0,d*.378,0,.225,.225,.005);
    cylinder(p,aluminium,0,d*.381,0,.205,.205,.005);
    cylinder(p,cream,0,d*.259,0,.292,.292,.025);
  }
  ball(p,0x263542,0,.386,.092,.09,.005,.075);
  box(p,aluminium,0,.4,-.052,.133,.024,.18,.011);
  ball(p,0x657481,0,.414,-.084,.043,.005,.047);
  ball(p,cream,0,0,.28,.18,.18,.028);
  ball(p,0xff9422,0,0,.3,.144,.144,.025);
  ball(p,0x3e983b,.083,.15,.29,.085,.035,.02).rotation.z=.5;
}

function wheelieBin(p,color){
  const dark=0x203142;
  const body=box(p,color,0,.84,0,1.36,1.36,1.05,.075);
  // Clone the shared cube on low detail before tapering its base.
  body.geometry=body.geometry.clone();
  const pos=body.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    if(pos.getY(i)<0)pos.setXYZ(i,pos.getX(i)*.84,pos.getY(i),pos.getZ(i)*.84);
  }
  body.geometry.computeVertexNormals();
  for(const side of [-1,1]){
    cylinder(p,dark,side*.58,.2,-.33,.205,.205,.16).rotation.z=Math.PI/2;
    cylinder(p,0x94a2ac,side*.665,.2,-.33,.093,.093,.025).rotation.z=Math.PI/2;
    box(p,color,side*.49,.105,.32,.14,.19,.16,.025);
    box(p,color,side*.568,.86,.48,.052,1.07,.062,.015).rotation.z=-side*.084;
    box(p,dark,side*.52,1.65,-.53,.14,.24,.14,.04);
  }
  cylinder(p,dark,0,1.74,-.55,.058,.058,1.54).rotation.z=Math.PI/2;
  box(p,dark,0,1.51,0,1.44,.085,1.14,.035);
  box(p,color,0,1.615,0,1.48,.15,1.18,.06);
  box(p,dark,0,1.69,0,1.03,.024,.42,.01);
  box(p,0x09131f,0,1.704,0,.94,.01,.34);
  box(p,dark,0,1.59,.589,.51,.08,.063,.022);
  box(p,0xfff9e9,0,.906,.51,1.02,.82,.04,.019).rotation.x=.062;
}

export function recycling(f){
  // The retired musical puzzle also used step. Keep its stop completion only.
  if(!f.state.recycling){
    f.state.recycling=true;
    f.state.step=0;
  }
  const packages=f.restoring ? [] : [
    [292,-2.65,'sticla de plastic',bottle,1],
    [295,2.65,'cutia de carton',carton,0],
    [298,-2.65,'doza de metal',can,1]
  ].map(([s,d,name,draw,bin])=>{
    const o=f.at(s,d,'Ridică '+name,1.35,1.55);
    const item=group(o.model,0,draw===bottle ? .26 : .32,0);
    draw(item);
    item.rotation.z=draw===carton?0:-1.55;
    item.rotation.y=draw===can?-.63:.35;
    return {o,item,name,bin};
  });
  const bins=[-2.7,2.7].map((d,i)=>{
    const o=f.at(301,d,i?'Plastic și metal':'Hârtie și carton',2.24,1.65);
    const color=i?gold:0x267ce1;
    wheelieBin(o.model,color);
    const icon=group(o.model,0,.88,.55);
    icon.scale.set(.62,.62,.18);
    icon.rotation.x=.062;
    if(i){
      bottle(group(icon,-.39,0,0));
      can(group(icon,.38,0,0));
    }else carton(icon);
    return o;
  });
  f.settle=()=>{
    for(const {o,item} of packages){
      o.model.removeFromParent();
      item.removeFromParent();
    }
  };
  let carried;
  f.refresh=()=>{
    const n=Math.floor(f.state.step/2),holding=f.state.step%2;
    const current=packages[n];
    for(const [i,{o,item}] of packages.entries()){
      o.model.visible=i>=n;
      item.visible=i>=n;
    }
    carried=holding?current.item:null;
    if(carried){
      f.root.add(carried);
      carried.rotation.set(0,0,-.2);
      carried.scale.setScalar(.78);
    }
    const message=holding?'Sortează '+current.name+'. Privește desenele de pe coșuri.':
      'Ridică '+current.name+' din '+(current.o.d<0?'stânga.':'dreapta.');
    f.set(message,holding?bins:[current.o],301,n+'/3');
  };
  f.tick=(x,s)=>{
    if(carried)carried.position.set(x+.61,height(s,x)+f.jump+.94+.05*Math.sin(6*f.time),-s+.34);
  };
  f.interact=o=>{
    if(carried){
      const current=packages[Math.floor(f.state.step/2)];
      if(o!==bins[current.bin]){
        f.miss(current.bin?'Plasticul și metalul merg în coșul galben.':'Cartonul merge în coșul albastru.');
        return;
      }
      carried.visible=false;
      carried=null;
    }
    f.next(packages.length*2);
  };
}
