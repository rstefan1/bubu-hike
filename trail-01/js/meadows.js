import * as T from '../../mountain/three/vendor/three.module.min.js';
import {ball,box,cylinder,group,line,light,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {bush,pool,marker,compass,ring,sign,wood,water,metal,ivory} from './objects.js';
import {center,height} from './path.js';

export function map(f){
  const post=f.at(6,-1.56,'Ia harta',2.45);
  const p=post.model;
  sign(p,'Padiș  →  Ponor',2,2.38);
  box(p,ivory,0,1.22,.11,2.08,1.08,.1);
  line(p,0x125db2,[[-.92,.86,.18],[-.5,1.39,.18],[.12,1,.18],[.81,1.55,.18]],.039);
  const springs=[[-1.95,10],[1.94,15],[-1.94,21]].map(([d,s],i)=>{
    const o=f.at(s,d,'Marchează izvorul',1.65);
    pool(o.model);
    o.pin=ball(p,water,[-.5,.12,.81][i],[1.39,1,1.55][i],.22,.104);
    return o;
  });
  f.refresh=()=>{
    const n=f.state.step;
    springs.forEach((o,i)=>o.pin.visible=i<n-1);
    f.set(n?'Găsește izvoarele și trece-le pe hartă.':'Mergi la harta de lângă cabană.',
      n?[springs[n-1]]:[post],n?springs[n-1].s+.6:6,n?(n-1)+'/3':'');
  };
  f.interact=()=>f.next(4);
}

export function blueberries(f){
  const ripe=[];
  const sides=[-1,1,1,-1];
  const pairs=sides.map((side,i)=>[-1,1].map(d=>{
    const o=f.at(28+i*10,d*2.07,'Culege afine',1.65,1.68);
    o.fruit=bush(o.model,d===side);
    if(d===side)ripe.push(o);
    return o;
  }));
  f.refresh=()=>{
    const remaining=[];
    pairs.forEach((pair,i)=>{
      const picked=!!(f.state.mask&(1<<i));
      ripe[i].fruit.visible=!picked;
      if(!picked)remaining.push(...pair);
    });
    f.set('Culege doar afinele albastre. Cele verzi mai au de crescut.',remaining,59,
      f.state.step+'/4');
  };
  f.interact=o=>{
    const i=ripe.indexOf(o);
    if(i===-1)return f.miss('Încă sunt verzi. Încearcă tufa de vizavi.');
    f.state.mask|=1<<i;
    o.fruit.visible=false;
    f.say('Ai cules afine! Mai caută fructe albastre.',1.4);
    f.next(4);
  };
}

export function compassFork(f){
  const post=f.at(67,-1.62,'Rotește harta',3.3);
  const dial=compass(post.model);
  const forks=[-2.27,0,2.27].map((d,i)=>{
    const o=f.at(75,d,'Alege poteca',1.99,1.31);
    marker(o.model,[0xd52f21,0xfcc116,0x1548d6][i]);
    return o;
  });
  f.refresh=()=>{
    const n=f.state.step;
    dial.rotation.z=(n-2)*Math.PI/2;
    f.set(n<2?'Rotește harta până când N ajunge la acul roșu.':'Urmărește linia albastră. Mergi la marcajul potrivit.',
      n<2?[post]:forks,n<2?67:75);
  };
  f.interact=o=>{
    if(o!==post&&o!==forks[2])return f.miss('Privește culoarea traseului de pe hartă.');
    f.next(3);
  };
}

export function waterPath(f){
  const steps=[
    [88,-1.84,'Urmărește apa','Găsește pârâul după pod.'],
    [93,-1.84,'Privește în ponor','Unde dispare apa în pământ?'],
    [99,1.83,'Ascultă apa','Urmărește susurul de sub stânci.'],
    [105,1.83,'Descoperă izbucul','Caută locul unde apa revine la lumină.']
  ];
  const flowing=light(water);
  const channel=[];
  for(let s=86;s<=93.1;s+=.35){
    const x=center(s)-1.84;
    channel.push([x,height(s,x)+.09,-s]);
  }
  line(f.root,flowing,channel,.23,36);
  const sites=steps.map(([s,d,action],i)=>{
    const o=f.at(s,d,action,1.87);
    const p=o.model;
    if(i===3)pool(p);
    else if(i!==0){
      for(let j=0;j<9;j++){
        const a=j*Math.PI/8;
        ball(p,0x9d9586,.68*Math.cos(a),.76*Math.sin(a),0,.38,.38,.49,new T.IcosahedronGeometry(1));
      }
      ball(p,0x142632,0,.24,.14,.56,.52,.32);
      batch(p);
    }
    const drop=group(p,0,1.26,.47);
    ball(drop,flowing,0,0,0,.2);
    cylinder(drop,flowing,0,.18,0,.01,.19,.34);
    o.drop=drop;
    return o;
  });
  f.refresh=()=>{
    const n=f.state.step;
    sites.forEach((o,i)=>o.drop.visible=i===n);
    f.set(steps[n][3],[sites[n]],sites[n].s,n+'/4');
  };
  f.tick=()=>{sites[f.state.step].drop.position.y=1.26+Math.sin(f.time*3)*.1;};
  f.interact=()=>f.next(4);
}

function poles(p,h){
  for(const d of [-1,1]){
    const pole=group(p,.28*d,0,0);
    pole.rotation.z=d*.12;
    cylinder(pole,metal,0,h*.45,0,.052,.03,h*.9);
    cylinder(pole,0x113d56,0,h*.75,0,.065,.065,h*.34);
    cylinder(pole,0xf46d17,0,h,0,.093,.083,.32);
    ring(pole,.105*d,h,0,.13,0x2a211e);
  }
  batch(p);
}
export function trekking(f,config,bubu){
  const stands=[115,135].map(s=>[-1,1].map(d=>{
    const o=f.at(s,d*1.93,d===1?'Ia bețele lungi':'Ia bețele scurte',2.72);
    poles(o.model,d===1?2.16:1.04);
    sign(o.model,d===1?'Lungi':'Scurte',.48,1.35);
    return o;
  }));
  const gear=group(bubu.root);
  for(const d of [-1,1]){
    const pole=group(gear,d*.88,0,.48);
    cylinder(pole,metal,0,.42,0,.034,.02,1.03);
    cylinder(pole,0xf46d17,0,.95,0,.06,.06,.24);
  }
  f.cleanup=()=>gear.removeFromParent();
  f.refresh=()=>{
    const n=f.state.step;
    gear.visible=n>0;
    stands[0][0].model.visible=!n;
    f.set(n?'Acum cobori. Ce bețe te ajută să ajungi mai jos?':'Poteca urcă. Ce lungime alegi?',stands[n],stands[n][0].s,n+'/2');
  };
  f.tick=()=>gear.children.forEach((pole,i)=>pole.rotation.x=.22*Math.sin(10*f.time+i*Math.PI));
  f.interact=o=>{
    const n=f.state.step;
    if(o!==stands[n][n])return f.miss(n?'La coborâre lungești bețele.':'La urcare scurtezi bețele.');
    f.next(2);
  };
}

export function dolines(f,config){
  const clearings=[];
  const counts=[config.counts[1],config.counts[0],config.counts[2]];
  const groups=counts.map((count,i)=>{
    clearings.push(group(f.root));
    const s=153+i*16;
    for(let j=0;j<count;j++){
      const d=(j%2?1:-1)*2.65,t=s+3+Math.floor(j/2)*3.35;
      const x=center(t)+d;
      const p=group(clearings[i],x,height(t,x)+.15,-t);
      for(let k=0;k<4;k++){
        const r=1.06-k*.215;
        ball(p,[0x8caa38,0x4c7028,0x334016,0x191d12][k],0,.041*k,0,r,.12,r);
      }
      ring(p,0,.14,0,1.05).rotation.x=Math.PI/2;
      batch(p);
    }
    return [2,3,4].map((v,k)=>{
      const o=f.at(s,(k-1)*2.33,'Răspunde: '+v,1.32,1.23);
      sign(o.model,String(v),.78,.78);
      return o;
    });
  });
  f.refresh=()=>{
    const n=f.state.step;
    for(let i=0;i<groups.length;i++){
      clearings[i].visible=i===n;
      groups[i].forEach(o=>o.model.visible=i===n);
    }
    f.set('Numără dolinele aurii din poiană. Mergi la numărul ales.',groups[n],groups[n][0].s,n+'/3');
  };
  f.interact=o=>{
    const n=f.state.step;
    if(groups[n].indexOf(o)+2!==counts[n])return f.miss('Fiecare cerc auriu înseamnă o dolină. Numără încă o dată.');
    f.next(3);
  };
}
