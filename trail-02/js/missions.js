import * as T from '../../mountain/three/vendor/three.module.min.js';
import {spring} from './spring.js';
import {group,ball,box,cylinder,light,paint,mesh} from '../../mountain/three/shared/art.js?v=20261219-6';
import {field} from '../../mountain/three/field.js';
import {label} from '../../mountain/three/landmarks.js';
import * as path from './path.js';
import {flock} from './sheep.js';
import {marker} from './places.js';

const wood=0x874325,cream=0xffefbf,gold=0xffb52b,blue=0x226dcc;
const sides=[-2.65,2.65];

// Each row spans both sides of the trail. Reveal only the current pair so
// the next answer can't be collected before the previous one.
function choices(f,rows,question,hint){
  f.refresh=()=>{
    const i=f.state.step;
    for(const row of rows)for(const o of row)o.model.visible=row===rows[i];
    f.set(question(i),rows[i],rows[i][0].s,i+'/'+rows.length);
  };
  f.settle=()=>{
    for(const row of rows)for(const o of row)o.model.visible=o.correct;
  };
  f.interact=o=>{
    if(!o.correct)return f.miss(hint(f.state.step));
    f.next(rows.length);
  };
}

function fog(f){
  const rows=[23,38,53,68].map((s,i)=>sides.map((d,j)=>{
    const o=f.at(s,d,'Verifică',2.62,1.34);
    o.correct=j===[0,1,1,0][i];
    marker(o.model,!o.correct&&i%2===0,!o.correct&&i%2?blue:undefined);
    return o;
  }));
  choices(f,rows,()=> 'Caută banda roșie pe fond alb.',i=>i%2?'Banda trebuie să fie roșie.':'Caută o dungă, nu un punct.');
  const mist=f.root.parent.fog,normal=mist.density;
  f.tick=(_,s)=>{mist.density=normal+.062*path.clamp((s-9)/8,0,1);};
  const settle=f.settle;
  f.settle=()=>{settle();mist.density=normal;};
}

function herbarium(f,{flowers}){
  const colors=[0xf03173,0x345afa,0x9d4af2,0xffc21d];
  const clues=['roz','albastră','mov','galbenă'];
  const rows=flowers.map((flower,i)=>sides.map((d,j)=>{
    const o=f.at(95+i*16,d,'Fotografiază',2,1.42);
    o.correct=j===[1,0,0,1][i];
    const k=o.correct?i:(i+2)%4;
    for(let n=-1;n<=1;n++){
      const p=group(o.model,n*.36,0,n===0?.12:0);
      p.rotation.z=-n*.24;
      const h=n===0?1.27:.89;
      cylinder(p,0x39752b,0,h/2,0,.026,.045,h);
      ball(p,0x559d37,.14,.53,0,.22,.073,.1).rotation.z=.62;
      for(let a=0;a<6;a++){
        const t=a*Math.PI/3;
        ball(p,colors[k],.18*Math.cos(t),h+.18*Math.sin(t),0,.19,.12,.1).rotation.z=t;
      }
      ball(p,0xffda73,0,h,.1,.13);
    }
    return o;
  }));
  choices(f,rows,i=>flowers[i].name+' · Caută floarea '+clues[i]+'.',i=>flowers[i].says);
}

function hat(f){
  const hats=[170,185,201].map((s,i)=>{
    const o=f.at(s,i===1?2.5:-2.5,'Prinde',2.86,1.65);
    const p=o.hat=group(o.model);
    cylinder(p,gold,0,0,0,.73,.77,.09);
    cylinder(p,cream,0,.22,0,.32,.44,.44);
    cylinder(p,0xdf3434,0,.12,0,.42,.45,.13);
    return o;
  });
  f.refresh=()=>{
    const o=hats[f.state.step];
    hats.forEach(h=>h.model.visible=h===o);
    f.set('Sari lângă pălărie ca s-o prinzi!', [o],o.s,f.state.step+'/3');
  };
  f.interact=()=>f.say('Folosește Space sau ↥ pentru salt.');
  f.tick=()=>{
    const p=hats[f.state.step].hat;
    p.position.y=2.04+.17*Math.sin(f.time*4);
    p.rotation.z=.24*Math.cos(f.time*4);
    if(f.focus&&f.jump>.61)f.next(3);
  };
  f.settle=()=>{f.root.visible=false;};
}

function sheepfold(f,{situations}){
  const animate=flock(f.root);
  f.tick=(_,distance)=>animate(distance,f.time);
  const rows=situations.map(({labels,right},i)=>{
    const s=226+i*13;
    return labels.map((text,j)=>{
      const o=f.at(s,(j-1)*2.65,text,2.06,1.18);
      o.correct=j===right;
      cylinder(o.model,wood,0,.72,0,.075,.09,1.5);
      box(o.model,wood,0,1.43,0,2.44,.68,.16);
      label(o.model,text,2.35,.64,1.43,.09);
      return o;
    });
  });
  choices(f,rows,i=>situations[i].ask,i=>situations[i].why);
}

function lakes(f){
  const shapes=['rotund','alungit','cu două părți'];
  const rows=shapes.map((shape,i)=>sides.map((d,j)=>{
    const o=f.at(347+i*15,d,'Alege lacul',2.55,1.45);
    o.correct=j===[1,0,1][i];
    const k=o.correct?i:(i+1)%3;
    cylinder(o.model,wood,0,.9,0,.075,.09,1.8);
    box(o.model,wood,0,1.53,0,2.1,1.58,.2,.08);
    box(o.model,0xd4e399,0,1.53,.1,1.94,1.42,.09);
    for(const x of k===2?[-.36,.36]:[0]){
      ball(o.model,blue,x,1.53,.15,k===1?.83:k===2?.41:.59,k===1?.26:k===2?.42:.59,.09);
    }
    return o;
  }));
  choices(f,rows,i=>'Pe care hartă vezi un lac '+shapes[i]+'?',()=> 'Privește conturul albastru de pe cealaltă hartă.');
}

function clock(f,{now,walk}){
  const start=now[0]*60+now[1];
  const format=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  const duration=Math.floor(walk/60)+' h '+walk%60+' min';
  const o=f.at(409,2.6,'Adaugă 10 minute',4.4);
  const check=f.at(409,-2.6,'Verifică ora',2.24);
  cylinder(check.model,wood,0,.81,0,.09,.11,1.66);
  box(check.model,wood,0,1.59,0,2.62,.76,.17);
  label(check.model,'Groapa Seacă',2.54,.69,1.59,.1);
  const p=group(o.model,0,1.12,0);
  cylinder(o.model,wood,0,1.44,0,.1,.1,2.88);
  cylinder(p,wood,0,1.74,.1,1.3,1.3,.19,64).rotation.x=Math.PI/2;
  const face=paint(512,512,c=>{
    c.fillStyle='#fffae5';
    c.fillRect(0,0,512,512);
    c.translate(256,256);
    c.fillStyle='#142d39';
    c.textAlign='center';
    c.textBaseline='middle';
    c.font='bold 62px sans-serif';
    for(let i=1;i<=12;i++){
      const a=i*Math.PI/6;
      c.fillText(String(i),194*Math.sin(a),-194*Math.cos(a)+4);
    }
    for(let i=0;i<60;i++){
      c.rotate(Math.PI/30);
      if(i%5===4)c.fillRect(-4,-252,8,17);
      else c.fillRect(-2,-252,4,8);
    }
  });
  mesh(p,new T.MeshBasicMaterial({map:face}),new T.CircleGeometry(1.235,64),0,1.74,.2);
  const minute=group(p,0,1.74,.25),hour=group(p,0,1.74,.32);
  box(minute,blue,0,.365,0,.062,.77,.05);
  box(hour,wood,0,.23,0,.098,.54,.06);
  ball(p,0xcd492c,0,1.74,.38,.093);
  const setTime=t=>{
    minute.rotation.z=-Math.PI*t/30;
    hour.rotation.z=-Math.PI*t/360;
  };
  f.refresh=()=>{
    const t=start+f.state.step*10;
    setTime(t);
    f.set('',[o,check],409,'Ceasul tău arată '+format(t));
  };
  const button=matchMedia('(any-pointer:coarse)').matches?'Atinge butonul':'Apasă E';
  f.tick=()=>{
    const goal='Acum e ora '+format(start)+'. Până la cabană faci '+duration+'. ';
    const instruction=f.focus===check?button+' pentru a verifica ora sosirii.':
      f.focus===o?button+' pentru +10 min. Verifică ora la panoul din stânga.':
      f.state.step?'Verifică ora sosirii la panoul din stânga.':'Mergi la ceas și setează ora sosirii.';
    f.instruction=goal+instruction;
  };
  f.interact=target=>{
    if(target===o){
      f.state.step=(f.state.step+1)%13;
      return f.changed(480+f.state.step*42);
    }
    if(f.state.step*10===walk)return f.next(f.state.step+1);
    if(f.state.step*10>walk){
      f.state.step=0;
      f.changed();
      return f.miss('Ai trecut de ora sosirii. Pornim iar de la '+format(start)+'.');
    }
    f.miss('E prea devreme. Mai adaugă minute la ceas.');
  };
  f.settle=()=>setTime(start+walk);
}

function bridge(f,{holes}){
  const s=437;
  const deck=group(f.root,path.center(s),path.height(s),-s);
  deck.rotation.y=-Math.atan((path.center(s+4)-path.center(s-4))/8);
  box(deck,0x239db7,0,-.4,0,26,.1,5.3);
  for(const d of [-1,1])box(deck,wood,d*2.7,-.13,0,.2,.21,7.6);
  const boards=[];
  for(let i=-9;i<=9;i++){
    const plank=box(deck,i%2?0xc88045:0xd59962,0,.012,i*.4,6.6,.1,.38);
    if(i===5||i===2||i===-1||i===-4)boards.push(plank);
  }
  boards.reverse();
  const pile=f.at(429,-2.55,'Ia o scândură',1.64);
  for(const z of [-1.4,1.4])box(pile.model,wood,0,.065,z,1.02,.21,.25);
  const stacks=boards.map((_,i)=>box(pile.model,i%2?0xd59962:0xb57541,0,.27+i*.2,0,.67,.2,3.8));
  const edge=f.at(433,1.55,'Pune scândura',1.24,1.45);
  const hammer=group(edge.model,0,.76,0);
  cylinder(hammer,wood,0,0,0,.074,.074,.93);
  box(hammer,0x555966,0,.42,0,.63,.24,.21);
  f.refresh=()=>{
    const n=Math.floor(f.state.step/2),carry=f.state.step%2;
    boards.forEach((b,i)=>b.visible=i<n);
    stacks.forEach((b,i)=>b.visible=i<holes-n-carry);
    hammer.visible=!!carry;
    f.set(carry?'Du scândura la ciocan.':'Ia o scândură din stânga.',[carry?edge:pile],433,n+'/'+holes);
  };
  f.interact=()=>f.next(holes*2);
  f.settle=()=>{
    boards.forEach(b=>b.visible=true);
    pile.model.visible=edge.model.visible=false;
  };
}

const missions={fog,herbarium,'windy-hat':hat,sheepfold,spring,'cirque-lakes':lakes,'arrival-clock':clock,footbridge:bridge};
export function challenge(scene,task,state,tone,save,complete){
  const f=field(path,scene,state,tone,save,complete);
  missions[task.type](f,task.config);
  f.refresh();
  return f;
}

export function keepScenery(scene,task,live){
  if(task.type==='station')return;
  if(!live&&(task.type==='windy-hat'||task.type==='sheepfold'))return;
  const f=live||field(path,scene,{step:0});
  if(!live)missions[task.type](f,task.config);
  f.retire();
  if(task.type==='windy-hat'||task.type==='sheepfold'){
    f.dispose();
    return;
  }
  return s=>{f.root.visible=Math.abs(s-path.stops[task.segment])<95;};
}
