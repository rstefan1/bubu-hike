import {group,box,cylinder,ball} from '../../mountain/three/shared/art.js?v=20261219-6';
import {height} from './path.js';
import {cream,gold,mint,pink} from './objects.js';

function bottle(p){
  cylinder(p,0x53cbea,0,0,0,.24,.25,.68);
  cylinder(p,mint,0,.43,0,.105,.24,.18);
  cylinder(p,0x104eae,0,.57,0,.125,.125,.13);
  cylinder(p,cream,0,.01,0,.25,.255,.27);
  ball(p,0x1870bb,0,.01,.25,.09,.11,.025);
}
function carton(p){
  box(p,0xca803e,0,0,0,.88,.62,.65,.025);
  box(p,0xe9aa5c,0,.31,0,.9,.05,.67);
  box(p,cream,0,0,0,.17,.68,.68);
  box(p,0xfffcf0,-.24,.02,.332,.22,.13,.01);
}
function can(p){
  cylinder(p,pink,0,0,0,.29,.29,.73);
  for(const d of [-1,1])cylinder(p,0xd7e9ef,0,d*.37,0,.28,.28,.06);
  ball(p,cream,0,0,.29,.19,.19,.025);
  ball(p,0xff8522,0,0,.31,.14,.14,.025);
}

export function recycling(f){
  // The retired musical puzzle also used step. Keep its stop completion only.
  if(!f.state.recycling){
    f.state.recycling=true;
    f.state.step=0;
  }
  const packages=[
    [292,-2.65,'sticla de plastic',bottle,1],
    [295,2.65,'cutia de carton',carton,0],
    [298,-2.65,'doza de metal',can,1]
  ].map(([s,d,name,draw,bin])=>{
    const o=f.at(s,d,'Ridică '+name,1.35,1.55);
    const item=group(o.model,0,.39,0);
    draw(item);
    item.rotation.z=draw===carton?0:-1.22;
    item.rotation.y=.35;
    return {o,item,name,bin};
  });
  const bins=[-2.7,2.7].map((d,i)=>{
    const o=f.at(301,d,i?'Plastic și metal':'Hârtie și carton',2.24,1.65);
    const color=i?gold:0x267ce1;
    box(o.model,color,0,.78,0,1.36,1.48,1.05,.08);
    box(o.model,0x163446,0,1.55,0,1.46,.13,1.16,.045);
    box(o.model,color,0,1.68,-.46,1.43,.2,.26,.055);
    for(const side of [-1,1])ball(o.model,0x243747,side*.6,.13,-.37,.15);
    const icon=group(o.model,0,.81,.56);
    icon.scale.setScalar(.78);
    if(i){
      bottle(group(icon,-.39,0,0));
      can(group(icon,.38,0,0));
    }else carton(icon);
    return o;
  });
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
