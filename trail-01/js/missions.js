import {group,ball,box,cylinder,light,star,line} from '../../mountain/three/shared/art.js?v=20261219-6';
import {field} from './field.js';
import {gift,sparkles,wings,dandelions} from './meadows.js';
import {birds,kite,marks} from './karst.js';
import {cream,gold,wood,pink,mint,giftBox} from './objects.js';
import {tasks} from './missions-data.js';

function chimes(f){
  const song=[1,0,2,2,1];
  const notes=[[292,-2.5],[294,2.65],[295,-3.45]].map(([s,d],i)=>{
    const o=f.at(s,d,'Cântă '+(i+1),2.6,1.28);
    const color=[mint,pink,gold][i];
    o.crystal=group(o.model);
    cylinder(o.crystal,color,0,.8,0,.46,.36,1.6,6);
    cylinder(o.crystal,color,0,1.88,0,.01,.46,.56,6);
    for(let j=0;j<=i;j++)ball(o.crystal,cream,.21*(j-i/2),1.31,.45,.085);
    return o;
  });
  let played=null,at=0;
  f.refresh=()=>{
    const n=f.state.step;
    const score=song.map((v,i)=>i<n?'✓':i===n?'【'+(v+1)+'】':v+1).join(' ');
    f.set('Alege cristalul cu '+(song[n]+1)+(song[n]===0?' punct. ':' puncte. ')+score,notes,295);
  };
  f.interact=o=>{
    const i=notes.indexOf(o);
    played=o;at=f.time;
    f.tone([392,494,587][i],.55);
    if(i===song[f.state.step])f.next(song.length,0);
    else f.say('Încearcă nota '+(song[f.state.step]+1)+'. Melodia te așteaptă!');
  };
  f.tick=()=>{
    if(played)played.crystal.position.y=.36*Math.max(0,1-(f.time-at)*2);
  };
}

function peek(f){
  const rows=[319,345,368].map((s,i)=>[-2.85,2.85].map((d,j)=>{
    const o=f.at(s,d,'Cucu!',1.95,1.44);
    cylinder(o.model,cream,0,.54,0,.19,.3,1.1);
    ball(o.model,0xd9472a,0,1,0,.82,.52,.78);
    for(let k=-1;k<=1;k++)ball(o.model,cream,k*.38,1.25,.64-.17*Math.abs(k),.111);
    o.hiddenHere=j===[1,0,0][i];
    o.glints=group(o.model);
    for(let k=0;k<6;k++){
      const a=k*Math.PI/3;
      ball(o.glints,light(0xfffc5c),Math.cos(a),.76*Math.sin(a),0,.085);
    }
    o.glints.visible=o.hiddenHere;
    return o;
  }));
  f.refresh=()=>{
    const n=f.state.step;
    rows.forEach((row,i)=>row.forEach(o=>o.model.visible=i>=n));
    f.set('Lică se ascunde după o ciupercă. Unde vezi scântei?',rows[n],rows[n][0].s,n+'/3');
  };
  f.tick=()=>{
    for(const o of rows[f.state.step]){
      o.glints.position.y=1+.14*Math.sin(f.time*3);
      o.glints.rotation.z=f.time;
    }
  };
  f.interact=o=>{
    if(!o.hiddenHere)return f.say('Psst… uite luminițele de lângă cealaltă ciupercă!');
    f.next(3);
  };
}

function camp(f){
  const tent=f.at(390,-4.05,'Ridică pânza',2.92,2.14);
  const p=group(tent.model);
  p.rotation.y=Math.PI/2;
  box(p,0x337481,0,.12,0,2.7,.16,2.3);
  const roof=group(p);
  const stakes=[-1,1].map(d=>{
    box(roof,d===1?pink:gold,d*.68,1.18,0,.09,2.56,2.52).rotation.z=d*.57;
    const o=f.at(390+d*1.95,-2.9,'Fixează sfoara',1.22,1.55);
    cylinder(o.model,wood,0,.29,0,.08,.08,.78);
    ball(o.model,gold,0,.68,0,.13);
    const end=p.worldToLocal(o.model.position.clone());
    o.rope=line(p,cream,[[0,2.28,1.2],[d*1.38,.9,1.28],[end.x,end.y+.6,end.z]],.035);
    return o;
  });
  const lamp=ball(p,light(0xfff883),0,1.55,.93,.24);
  f.refresh=()=>{
    const n=f.state.step;
    lamp.visible=false;
    roof.scale.y=n?1:.14;
    stakes.forEach((o,i)=>o.rope.visible=!!(f.state.tied&(1<<i)));
    tent.action=n?'Aprinde felinarul':'Ridică pânza';
    f.set(['Ridică pânza cortului din stânga.','Leagă cortul de cei doi țăruși.',
      'Mai e o sfoară de prins.','Aprinde felinarul din cort.'][n],
      n===0||n===3?[tent]:stakes.filter(o=>!o.rope.visible),392,n+'/4');
  };
  f.interact=o=>{
    if(o!==tent)f.state.tied=(f.state.tied||0)|(1<<stakes.indexOf(o));
    if(f.state.step===3)lamp.visible=true;
    f.next(4);
  };
}

function party(f){
  const gift=f.at(458,-2.95,'Deschide cadoul',1.96,2);
  const lid=giftBox(gift.model);
  const colors=[0xffde41,0xff5588,0x48fff1].map(light);
  const stars=tasks.map((_,i)=>star(gift.model,colors[i%3],0,0,0,.26));
  let start=0;
  f.refresh=()=>f.set('Deschide cadoul din stânga, la Focul Viu!',[gift],458);
  f.interact=()=>{
    start=f.time;
    f.celebrating=true;
    f.set('Stelele tale dansează! Mulțumesc că ai venit cu mine!',[],458);
  };
  let chord=0;
  f.tick=()=>{
    const t=f.time-start;
    if(start){
      lid.rotation.x=-1.98*Math.min(1,t*3);
      if(t>=chord*.36&&chord<5)f.tone([392,494,587,784,988][chord++],.6);
    }
    stars.forEach((o,i)=>{
      o.visible=!!start;
      const a=i*Math.PI*2/stars.length;
      const k=Math.min(1,Math.max(0,(t-i*.06)*.65));
      const y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);
      o.position.set(k*(-1.05+1.76*Math.sin(a)**3),1+k*(2.25+y*.116),-2*k);
      o.rotation.z=(1-k)*6+.14*Math.sin(t*5+i);
    });
    if(start&&t>5)f.next(1);
  };
}

const missions={gift,sparkles,wings,dandelions,blue:f=>marks(f,false),birds,kite,
  chimes,peek,camp,yellow:f=>marks(f,true),party};

export function challenge(scene,task,state,tone,save,complete){
  const f=field(scene,state,tone,save,complete);
  missions[task.type](f);
  f.refresh();
  return f;
}
