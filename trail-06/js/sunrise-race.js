import {group,ball,box,cylinder,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {person} from '../../mountain/three/people.js';
import {meter,hoop,puffs,chase,clamp,turnTo} from '../../mountain/three/play.js';
import {center,height,landings,stairs,reach} from './path.js';

// Up the stairs before the sun rises, next to a hiker in a hurry. He sprints,
// loses things and has to stop. Bubu climbs at her own pace and breathes on
// every landing. Nobody loses: they reach the top together.
const start=283.4,finish=347.4;
// Where he runs out of breath, one place after each landing.
const stalls=[290.4,305.5,323.5,340.6];
const inhale=1.1,breaths=2;
const lost=[
  {s:302.6,d:.85,say:'Ai găsit mănușa lui Luca! I-a căzut din grabă.'},
  {s:320.4,d:-.85,say:'Ai găsit busola lui Luca!'},
  {s:337.2,d:.85,say:'Ai găsit mărul lui Luca!'}
];
const boasts=['„Eu nu mă opresc!”','„Vă las în urmă!”','„Ajung primul! Uf…”'];

export function sunriseRace(f){
  const luca=person(f.root,{size:.94,jacket:0xf08a2c,trim:0xfff0c8,hat:0x2f6fb0,pack:0x2f6fb0,trousers:0x44506a,hair:0x3a2416,mitts:0xf2c6a2});
  const talk=f.at(start+.6,-1.5,'La întrecere!',1.8,1.8),give=f.at(stalls[3],-.8,'Dă-i apă',1.8,1.5);
  const breath=meter(f.root,0x58c56a,1.3),ring=hoop(f.root,1,0x9fdcff,.05),mist=puffs(f.root,0xffffff,14,.09),sweat=puffs(f.root,0x9fdcff,8,.05);
  const things=lost.map((o,i)=>{
    const x=center(o.s)+o.d,root=group(f.root,x,height(o.s,x)+.42,-o.s);
    if(!i){
      ball(root,0xd7372d,0,.02,0,.13,.17,.07);
      ball(root,0xd7372d,.14,-.02,0,.05,.09,.05).rotation.z=-.5;
      cylinder(root,0xfff0c8,0,-.16,0,.1,.1,.08,12);
    }else if(i===1){
      cylinder(root,0xc9a23c,0,0,0,.19,.19,.07,20).rotation.x=1.2;
      cylinder(root,0xf6f3e6,0,.02,.035,.155,.155,.03,20).rotation.x=1.2;
      box(root,0xd22922,0,.03,.06,.03,.22,.02).rotation.set(-.35,0,.5);
    }else{
      ball(root,0xd8342c,0,0,0,.17,.16,.17);
      cylinder(root,0x5d3a22,0,.17,0,.012,.012,.1,6);
      ball(root,0x5a9a4a,.06,.19,0,.07,.015,.035);
    }
    batch(root);
    return {...o,x,root,y:root.position.y,got:false,fallen:f.state.step>i+2};
  });
  const l={s:start+.6,d:-1.5,walk:0,to:start+.6,side:-1.5,bent:0};
  let air=1,rest=0,phase=0,puffed=0,ready=0,told=0,boasted=0;
  const n0=f.state.step;
  if(n0>1&&n0<5)l.s=l.to=stalls[n0-1];
  if(n0===5)l.s=l.to=stalls[3];
  f.begin=277;
  f.race={luca:l,things,get air(){return air;},get resting(){return rest>0;}};
  const landing=()=>landings[f.state.step-1];
  f.refresh=()=>{
    const n=f.state.step;
    phase=0;
    talk.arrow.visible=!n;
    if(!n)f.set('Luca vrea să ajungă primul la răsărit. Vorbește cu el!',[talk],start+1.6,'');
    else if(n<4)f.set(n===1?'Urcă spre palier (locul drept dintre trepte)! Bara arată câtă suflare ai.':'Urcă până la palierul următor. Dacă bara se golește, oprește-te puțin!',[],landings[n-1]+1.3,'Palier '+(n-1)+'/3');
    else if(n===4)f.set('Ultimele trepte! Luca nu mai poate. Ajută-l!',[give],stalls[3]+.6,'Palier 3/3');
    else f.set('Mai sunt câțiva pași. Urcați împreună spre răsărit!',[],finish+.4,'');
  };
  f.interact=o=>{
    if(o===talk){
      f.say('„Pe locuri, fiți gata… start!”',2.4);
      l.to=stalls[0];
      return f.next(6,'whistle');
    }
    const found=things.filter(t=>t.got).length;
    f.say(found?'„Mulțumesc, Bubu! Mi-ai adus și lucrurile. Mergem împreună?”':'„Mulțumesc, Bubu! Am fugit prea tare. Mergem împreună?”',4);
    f.next(6);
  };
  f.tick=(x,s,dt)=>{
    const n=f.state.step,t=f.time,on=s>stairs.from-1,at=landing(),flat=landings.some(p=>Math.abs(s-p)<2.6);
    mist.tick(dt);sweat.tick(dt);
    rest=Math.max(0,rest-dt);
    // Climbing takes breath, standing still gives it back.
    if(n&&n<5)air=clamp(air+dt*(f.moving&&on&&!flat?-.3:f.moving?0:flat?.42:.3),0,1);
    else air=chase(air,1,2,dt);
    if(air<=0&&!rest){
      rest=2.2;
      f.sound('pant');
      f.miss('Pfiu! Ai rămas fără suflare. Data viitoare oprește-te puțin înainte să se golească bara.');
    }
    if(rest){
      air=Math.max(air,.02);
      puffed-=dt;
      if(puffed<0){puffed=.55;mist.burst(x,height(s,x)+1.5,-s-.5,.5,3);}
    }
    f.pace=rest?0:!n?1:n===5?.5:on?.6:.8;
    f.back=1.2;f.up=.7;
    breath.root.visible=n>0&&n<5;
    breath.root.position.set(x,height(s,x)+2.75,-s);
    breath.set(air,air<.25?0xe0442f:air<.55?0xf0b52b:0x58c56a);
    // Two deep breaths on the landing, looking out over the valley.
    const here=n&&n<4&&s>at-1.3;
    ring.visible=!!here;
    f.goal=n&&n<4&&!here?{s:at,x:center(at)}:n===5?{s:finish,x:center(finish)}:here?{s,x}:null;
    if(here){
      if(!f.moving)phase+=dt/inhale;
      const k=phase%2,size=k<1?k:2-k;
      f.instruction=f.moving&&phase<.2?'Palier! Oprește-te și respiră adânc.':k<1?'Inspiră adânc pe nas…':'…și expiră încet pe gură.';
      ring.position.set(x,height(s,x)+.1,-s);
      ring.scale.setScalar(.9+.9*size);
      if(phase>1&&Math.floor(phase)!==boasted){
        boasted=Math.floor(phase);
        if(boasted%2){mist.burst(x,height(s,x)+1.4,-s-.6,.7,5);f.sound('blow',{gain:.6,rate:.8});}
        if(boasted===1){l.to=stalls[n];f.say(boasts[n-1],2);}
      }
      if(phase>=breaths*2){boasted=0;air=1;f.next(6);}
    }else if(n===5&&s>finish-.3){
      f.next(6);
      f.say('Ați ajuns odată cu soarele! Bravo, Bubu! Bravo, Luca!',4);
    }
    for(const o of things){
      if(!o.fallen&&l.s>o.s){o.fallen=true;if(Math.abs(o.s-s)<16)f.say('Lui Luca i-a căzut ceva! Ia-l tu.',2.4);}
      if(o.fallen&&!o.got&&Math.hypot(o.x-x,o.s-s)<.85){
        o.got=true;
        f.sound('sparkle');
        f.say(o.say,2.8);
      }
    }
    if(n===5)l.to=Math.max(l.to,Math.min(finish+.8,s+.4));
    // He keeps to the side Bubu leaves free.
    const mine=x-center(s),close=Math.abs(l.s-s)<2.6;
    if(n)l.side=close?(mine>.05?-1:mine<-.05?1:Math.sign(l.d)||-1)*Math.min(.95,reach(l.s)-.35):clamp(l.d,-.8,.8);
    if(n===4&&l.to-l.s<.1)l.side=-.8;
    move(dt,n===5?3.2:5.1);
    const tired=n>0&&n<5&&l.walk<.3&&l.s>stairs.from+2;
    l.bent=chase(l.bent,tired?1:0,5,dt);
    ready-=dt;
    if(tired&&ready<0){
      ready=.7;
      sweat.burst(luca.root.position.x,luca.root.position.y+1.75,-l.s,.9,3);
      if(Math.abs(s-l.s)<2&&t>told&&n<4){told=t+7;f.say('„Pfff… o clipă… nu mai pot!”',2);}
    }
    turnTo(luca.root,l.walk>.3?Math.PI:Math.atan2(x-luca.root.position.x,l.s-s),7,dt);
    pose(t);
  };
  function move(dt,speed){
    const gap=l.to-l.s,go=clamp(gap,0,speed*dt);
    l.s+=go;
    l.d=chase(l.d,l.side,4,dt);
    l.walk=chase(l.walk,go>.01?1:0,9,dt);
  }
  function pose(t){
    const px=center(l.s)+l.d;
    luca.root.position.set(px,height(l.s,px)-.02+l.bent*.025*Math.sin(t*9),-l.s);
    luca.animate(l.walk>.2?t*1.5:t,l.walk,f.state.step>5||!f.state.step?1:0);
    luca.head.rotation.x=.38*l.bent;
  }
  f.animateScenery=time=>{
    things.forEach(o=>{
      o.root.visible=o.fallen&&!o.got;
      o.root.position.y=o.y+.07*Math.sin(time*3+o.s);
      o.root.rotation.y=time*1.3;
    });
    if(f.state.step>5)pose(time);
  };
  f.settle=()=>{
    breath.root.visible=ring.visible=false;
    things.forEach(o=>{o.fallen=true;o.got=true;});
    // He enjoys the sunrise beside the trail.
    l.s=l.to=finish+2.6;l.d=-2.6;l.bent=0;l.walk=0;
    luca.root.rotation.y=1.9;
    pose(0);
  };
}
