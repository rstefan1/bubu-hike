import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,line,mesh,light,fade,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {lump} from '../../mountain/three/winter.js';
import {hoop,puffs,chase,clamp} from '../../mountain/three/play.js';
import {firefly} from './firefly.js';
import {center,height} from './path.js';

// Eight fireflies are late for the party. Each moves in its own way. The ones
// she finds line up behind Bubu like the coaches of a train.
const size=.52,end=447;
const guests=[
  {s:404,d:1.7,move:'rest',tip:'Un licurici stă pe floarea din dreapta. Atinge-l ușor și vine după tine!',hi:'Primul vagon! Licuriciul te urmează.'},
  {s:409,d:-1.6,move:'bob',tip:'Acesta urcă și coboară. Ajungi la el când e jos.',hi:'Doi! Trenul crește.'},
  {s:414.5,d:1.2,move:'ring',tip:'Se învârte în jurul buturugii. Ieși-i în cale!',hi:'L-ai prins din urmă!'},
  {s:420,d:-.4,move:'high',tip:'E prea sus! Sari după el cu Space sau ↥.',hi:'Ce săritură!'},
  {s:426,d:.6,move:'shy',tip:'Acesta e sfios și fuge dacă alergi. Oprește-te lângă el și stai nemișcată!',hi:'Ai avut răbdare. Acum are încredere în tine.'},
  {s:432,d:0,move:'zigzag',tip:'Zboară dintr-o parte în alta a potecii. Așteaptă-l pe margine!',hi:'Șase licurici!'},
  {s:437.5,d:0,move:'blink',tip:'Luminează doar câteodată. Ține minte unde a clipit!',hi:'L-ai găsit pe întuneric!'},
  {s:443,d:0,move:'loop',tip:'Ultimul face looping-uri! Prinde-l când coboară sau sari.',hi:'Trenul e complet!'}
];
const dens=[[-1.9,-1.2],[1.8,.4],[-.4,1.7]];

export function fireflyTrain(f){
  const list=guests.map((g,i)=>{
    const cage=group(f.root);
    cage.scale.setScalar(size);
    // A soft pool of light on the grass under each lamp.
    const halo=detail?mesh(f.root,new T.MeshBasicMaterial({map:fade,color:0xc8f060,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),new T.PlaneGeometry(2.6,2.6)):null;
    if(halo)halo.rotation.x=-Math.PI/2;
    return {...g,i,cage,halo,draw:firefly(cage),s:g.s,x:center(g.s)+g.d,h:1.2,lit:true,calm:0,joined:0,at:new T.Vector3()};
  });
  const mask=()=>f.state.found||0,has=o=>!!(mask()&(1<<o.i));
  // The flower, the stump and the bushes they play around.
  const props=group(f.root),place=(s,d)=>{const x=center(s)+d;return group(props,x,height(s,x),-s);};
  const flower=place(guests[0].s,guests[0].d);
  line(flower,0x4c8a3a,[[0,0,0],[.05,.4,.03],[0,.82,0]],.025,8);
  for(let k=0;k<9;k++){const a=k*.698;ball(flower,0xf3f0ff,.2*Math.cos(a),.84,.2*Math.sin(a),.12,.03,.075).rotation.y=-a;}
  ball(flower,0xffc62e,0,.87,0,.1,.06,.1);
  for(const d of [-1,1])ball(flower,0x4c8a3a,d*.13,.28,0,.14,.02,.06).rotation.z=d*.5;
  const stump=place(guests[2].s,guests[2].d);
  cylinder(stump,0x6b4a30,0,.3,0,.42,.55,.8);
  cylinder(stump,0xd9b27c,0,.705,0,.4,.4,.02);
  for(const r of [.12,.22,.32]){const o=mesh(stump,0xa87c4c,new T.TorusGeometry(r,.008,4,24),0,.72,0);o.rotation.x=Math.PI/2;}
  for(let k=0;k<4;k++)ball(stump,0x5b7d3a,.5*Math.cos(k*1.7),.1,.5*Math.sin(k*1.7),.2,.12,.2,lump(k,2,.2));
  for(const [ds,d] of dens){
    const o=place(guests[6].s+ds,d*1.35);
    for(let k=0;k<5;k++)ball(o,k%2?0x3c6b38:0x4a7d40,.3*Math.cos(k*2.4),.2+.08*k,.3*Math.sin(k*2.4),.33,.28,.33,lump(k+3,2,.25));
  }
  batch(props);
  // The party gate at the end of this stretch, with paper lanterns.
  const gate=group(f.root),gx=center(end+1.5);
  gate.position.set(gx,height(end+1.5),-end-1.5);
  for(const d of [-1,1])cylinder(gate,0x6b4a30,d*2.9,1.5,0,.09,.13,4);
  const cord=Array.from({length:9},(_,k)=>{const u=k/4-1;return [u*2.9,3.35-.55*(1-u*u),0];});
  line(gate,0x3a2a20,cord,.022,24);
  const lamps=cord.slice(1,-1).map(([x,y],k)=>{
    const o=group(gate,x,y-.28,0),m=light([0xff7a9c,0xffd23c,0x63e6c8,0xff9a4a][k%4]);
    ball(o,m,0,0,0,.2,.23,.2);
    box(o,0x3a2a20,0,.23,0,.12,.04,.12);box(o,0x3a2a20,0,-.23,0,.12,.04,.12);
    return m;
  });
  const stars=puffs(f.root,0xe6ff7a,18,.06),mark=hoop(f.root,.75,0xe6ff7a,.04);
  // Where Bubu has walked: the train follows the same way.
  let trail=[],met=0,told=0;
  const first=()=>list.find(o=>!has(o));
  f.begin=400;
  f.train={list,has,first,end};
  f.refresh=()=>{
    const o=first();
    f.set(o?o.tip:'Toți cei opt licurici sunt în tren! Du-i prin poarta cu lampioane.',[],o?o.s+3.4:end+1.8,f.state.step+'/8');
    if(!o)f.goal={s:end+1,x:center(end+1)};
  };
  const behind=dist=>{
    let left=dist;
    for(let k=trail.length-1;k>0;k--){
      const a=trail[k],b=trail[k-1],l=Math.hypot(a.s-b.s,a.x-b.x);
      if(l>=left){const u=left/(l||1);return {s:a.s+(b.s-a.s)*u,x:a.x+(b.x-a.x)*u};}
      left-=l;
    }
    const o=trail[0]??{s:f.s,x:f.x};
    return {s:o.s-left,x:center(o.s-left)+(o.x-center(o.s))};
  };
  function roam(o,dt){
    const t=f.time+o.i*1.3,at=(ds,dd,h)=>{o.s=o.home.s+ds;o.x=center(o.s)+o.home.d+dd;o.h=h;};
    o.home??={s:guests[o.i].s,d:guests[o.i].d};
    o.lit=true;
    if(o.move==='rest')at(0,0,1.12+.03*Math.sin(t*2));
    if(o.move==='bob')at(.3*Math.sin(t*.7),.5*Math.sin(t*.9),2.7+1.75*Math.sin(t*1.25));
    if(o.move==='ring')at(1.55*Math.sin(t*1.55),1.55*Math.cos(t*1.55),1.3+.2*Math.sin(t*3));
    if(o.move==='high')at(.5*Math.sin(t*.8),.7*Math.sin(t*1.1),3.1+.1*Math.sin(t*2.3));
    if(o.move==='zigzag')at(.7*Math.sin(t*.8),2.55*Math.sin(t*1.7),1.3+.25*Math.sin(t*4));
    if(o.move==='loop')at(1.5*Math.sin(t*1.7),1.6*Math.sin(t*.6),2.45+1.35*Math.cos(t*1.7));
    if(o.move==='blink'){
      const beat=t%2.1,k=Math.floor(t/2.1)%3,[ds,d]=dens[k];
      at(ds*.9,d*.8,1.25);
      o.lit=beat<.95;
    }
    if(o.move==='shy'){
      const away=Math.hypot(f.s-o.s,f.x-o.x),still=!f.moving&&away<6;
      o.calm=still?o.calm+dt:Math.max(0,o.calm-dt*3);
      let goalS=o.s,goalX=o.x,rate=1.2;
      if(o.calm>.7){goalS=f.s+.25;goalX=f.x;rate=1.7;}
      else if(f.moving&&away<3.6){
        // It darts to the other side, never far from its home.
        const side=f.x>center(o.s)?-1:1;
        goalS=clamp(f.s+3.4,o.home.s-2.5,o.home.s+2.6);goalX=center(goalS)+side*2.3;rate=6;
      }else{goalS=o.home.s+.4*Math.sin(t);goalX=center(goalS)+o.home.d;}
      o.s=chase(o.s,goalS,rate,dt);o.x=chase(o.x,goalX,rate,dt);
      o.h=chase(o.h,o.calm>.7?1.4:2,3,dt);
    }
  }
  function join(o){
    f.state.found=mask()|(1<<o.i);
    o.joined=f.time;
    o.coach=f.state.step;
    stars.burst(o.x,height(o.s,o.x)+o.h,-o.s,1,12);
    // Each coach adds a note to the tune of the train.
    f.say(o.hi,2.2);
    f.next(9,[392,440,494,523,587,659,698,784][f.state.step]);
  }
  f.tick=(x,s,dt)=>{
    stars.tick(dt);
    f.back=1.6;f.up=.5;
    const last=trail.at(-1);
    if(!last||Math.hypot(last.s-s,last.x-x)>.12){trail.push({s,x});if(trail.length>90)trail.shift();}
    for(const o of list){
      if(has(o)||o.joined)continue;
      roam(o,dt);
      const near=Math.hypot(o.s-s,o.x-x),body=1.25+f.jump;
      if(near<(o.move==='blink'?1.05:.95)&&o.h<body+1.05&&o.h>body-1.3&&(o.lit||near<.8))join(o);
      if(!f.root.parent)return;
    }
    const next=first();
    mark.visible=!!next&&(next.lit||next.move!=='blink');
    if(next){
      f.goal={s:next.s,x:next.x};
      mark.position.set(next.x,height(next.s,next.x)+.12,-next.s);
      mark.scale.setScalar(1+.1*Math.sin(f.time*5));
      if(next.move==='shy'&&f.moving&&Math.hypot(next.s-s,next.x-x)<3.6&&f.time>told){told=f.time+5;f.say('S-a speriat! Oprește-te și așteaptă să vină el la tine.',2.4);}
      if(next.move==='high'&&Math.hypot(next.s-s,next.x-x)<1&&!f.jump&&f.time>told){told=f.time+4;f.say('Acum sari!',1.2);}
    }else if(s>end&&!met){met=1;f.say('Uite și ghețarul Focul Viu! Începe petrecerea!',3);return f.next(9);}
    pose(f.time,dt);
  };
  const goal=new T.Vector3();
  function pose(t,dt){
    for(const o of list){
      if(has(o)||o.joined){
        if(f.state.step>8){
          // At the party they dance in the air round the present.
          const a=t*.55+o.i*Math.PI/4,s=457+2.6*Math.cos(a),px=center(458)-2.4+3*Math.sin(a);
          goal.set(px,height(s,px)+3+.5*Math.sin(t*1.7+o.i*2),-s);
        }else{
          const {s,x}=behind(1.25+.62*(o.coach??o.i));
          goal.set(x+.13*Math.sin(t*2.2+o.i),height(s,x)+1.35+.16*Math.sin(t*3.1-o.i*.7),-s);
        }
        const fresh=clamp((t-o.joined)*1.6,.12,1);
        if(!o.joined&&!o.set){o.at.copy(goal);o.set=true;}
        o.at.lerp(goal,1-Math.exp(-12*fresh*dt));
      }else o.at.set(o.x,height(o.s,o.x)+o.h,-o.s);
      const dim=o.lit||has(o);
      o.draw(true,o.at.x/size,o.at.y/size,o.at.z/size,t+o.i*2.1);
      o.cage.visible=dim;
      if(o.halo){
        o.halo.visible=dim;
        o.halo.position.set(o.at.x,height(-o.at.z,o.at.x)+.07,o.at.z);
        o.halo.material.opacity=.2+.1*Math.sin(t*3.7+o.i);
      }
    }
    lamps.forEach((m,k)=>{m.color.setHSL([.95,.13,.45,.08][k%4],1,.62+.07*Math.sin(t*2+k));});
  }
  // Those found before a break wait in the train again.
  list.filter(has).forEach((o,k)=>{o.coach=k;});
  let last=0;
  f.animateScenery=time=>{const dt=clamp(time-last,0,.14);last=time;pose(time,dt);};
  f.settle=()=>{
    mark.removeFromParent();
    f.state={...f.state,step:9,found:255};
    list.forEach((o,k)=>{o.coach??=k;o.lit=true;});
  };
}
