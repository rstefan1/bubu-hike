import * as T from '../../mountain/three/vendor/three.module.min.js';
import {ball,box,cylinder,group,line,light,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {bush,pool,marker,compass,ring,sign,wood,water,metal,ivory} from './objects.js';
import {center,height,sinks} from './path.js';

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
  const rack=f.at(111,-1.84,'Ia bețele',2.08);
  poles(rack.model,1.56);
  const ascent=f.at(117,1.82,'Scurtează bețele',2.05);
  const descent=f.at(129,-1.82,'Lungește bețele',2.05);
  marker(ascent.model,0x1350d2);
  marker(descent.model,0x1350d2);
  const end=f.at(145,1.72,'Strânge bețele',1.8);
  sign(end.model,'Poiana');
  const stops=[rack,ascent,descent,end];
  const hints=['Ia bețele de lângă potecă.','Reglează bețele la începutul urcușului.',
    'Pregătește bețele pentru coborâre.','La intrarea în poiană poți strânge bețele.'];
  const gear=group(bubu.root);
  for(const d of [-1,1]){
    const pole=group(gear,d*.83,.83,.44);
    cylinder(pole,metal,0,-.47,0,.041,.025,.97);
    cylinder(pole,0xf46d17,0,.02,0,.06,.06,.25);
    ring(pole,d*.06,.05,0,.086);
  }
  f.cleanup=()=>gear.removeFromParent();
  f.refresh=()=>{
    const n=f.state.step;
    gear.visible=n>0;
    rack.model.visible=!n;
    f.set(hints[n],[stops[n]],stops[n].s);
  };
  let stride=0,prev;
  f.tick=(x,s,dt)=>{
    if(prev)stride+=Math.hypot(x-prev.x,s-prev.s)*2.65;
    prev={x,s};
    const length=[1,1,.77,1.18][f.state.step];
    gear.children.forEach((pole,i)=>{
      pole.scale.y+=(length-pole.scale.y)*(1-Math.exp(-7*dt));
      pole.rotation.x=-.48+.38*Math.sin(stride+i*Math.PI);
    });
  };
  f.interact=()=>f.next(stops.length);
}

export function dolines(f){
  const ripple=light(0x56deff);
  const hollows=sinks.map(({s,x,side,r})=>{
    const o=f.at(s,side*2.35,'Ascultă dolina',1.42,1.95);
    const rim=[],base=height(s,x);
    for(let i=0;i<=36;i++){
      const a=i*Math.PI/18,u=x+r*Math.cos(a),v=s+r*Math.sin(a);
      rim.push([u,height(v,u)+.11,-v]);
    }
    const edge=line(f.root,0xf8c254,rim,.045,54);
    const spring=group(f.root,x,base+.25,-s);
    ball(spring,water,0,0,0,.78,.22,.78);
    const drops=[];
    for(let i=0;i<12;i++)drops.push(ball(f.root,ripple,0,0,0,.068));
    return {o,edge,spring,drops,s,x,r};
  });
  f.refresh=()=>{
    const n=f.state.step;
    hollows.forEach(({edge,spring},i)=>{
      edge.visible=i===n;
      spring.visible=i<=n;
    });
    const target=hollows[n].o;
    f.set('Apropie-te de marginea dolinei și ascultă apa.',[target],target.s+.55);
  };
  let flow=null;
  f.tick=(px,ps)=>{
    f.overlook=Math.abs(ps-hollows[f.state.step].s)<5;
    hollows.forEach(({drops,s,x,r},j)=>{
      const running=j===f.state.step;
      drops.forEach((drop,i)=>{
        drop.visible=running;
        if(!running)return;
        const t=(i/12+f.time*(flow ? .74 : .22))%1;
        const a=i*2.4+t*2.7;
        const u=x+r*(1-t)*Math.cos(a),v=s+r*(1-t)*Math.sin(a);
        drop.position.set(u,height(v,u)+.24,-v);
      });
    });
    if(!flow)return;
    const age=f.time-flow.start;
    if(age>flow.note*.2){
      f.tone([740,498,622,392,270,190][flow.note%6],.24);
      flow.note++;
    }
    if(age>1.32){
      flow=null;
      f.next(hollows.length);
    }
  };
  f.interact=()=>{
    flow={start:f.time,note:0};
    const messages=['Apa se adună în adâncitură.','Apa se strecoară prin crăpăturile calcarului.',
      'Auzi pârâul de sub potecă?'];
    f.set(messages[f.state.step],[],f.limit);
  };
}
