import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,batch,random,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {puffs,hoop,clamp,smooth,chase} from '../../mountain/three/play.js';
import {bujor} from './bujor.js';
import {center,height,gullies} from './path.js';

// Three gullies of loose stones cross the trail. Bujor waits while Bubu steps
// over on the stones that lichens grow on, then she calls him. Two at once
// set the stones off.
const slab=new T.DodecahedronGeometry(1,1),rounded=new T.DodecahedronGeometry(1,0);
const plans=[
  {firm:[[399.5,-.7],[401.3,.6],[403.2,-.5],[405.1,.5]],loose:[[401.4,-1.5],[403.3,1.6]],lanes:[]},
  {firm:[[419.5,.8],[421.2,-.6],[423,-1.7],[424.8,-.3],[426.6,.9]],loose:[[421.4,1.4],[423.1,.5],[425.1,-2.1]],lanes:[]},
  {firm:[[441.3,-.8],[442.9,.5],[445.3,-.5],[447,.8],[449.3,-.4]],loose:[[443,-1.6],[445.4,1.6]],lanes:[444.1,448.2]}
];
const total=plans.length*2,grip=.86,period=3.8;

// Sunk in the soil, with old lichens on top.
function firmStone(p,seed){
  ball(p,0x8d8b84,0,.03,0,.98,.2,.86,slab).rotation.y=seed;
  ball(p,0xa8a59c,0,.12,.02,.83,.14,.7,slab).rotation.y=seed+.5;
  for(let i=0;i<13;i++){
    const a=i*2.4+seed,r=.14+.052*i;
    ball(p,i%3?0xe2c93a:0xc3d3a4,r*Math.cos(a),.255-r*.05,r*.8*Math.sin(a),.1+.025*(i%3),.022,.085,slab);
  }
}
function looseStone(p,seed){
  const body=group(p,0,.34,0);
  ball(body,seed%2?0x98948d:0x7f7d79,0,.02,0,.76,.36,.66,rounded).rotation.set(.2,seed,.12);
  for(let i=0;i<7;i++){
    const a=i*.9+seed;
    ball(p,0x6d6b68,.6*Math.cos(a),.07,.54*Math.sin(a),.16,.11,.14,rounded).rotation.y=a;
  }
  return body;
}

export function oneByOne(f){
  const greys=[0x8a8781,0x74726e,0xa19d94,0x7d7974];
  const fields=gullies.map(([from,to],n)=>{
    const {firm,loose,lanes}=plans[n],mid=(from+to)/2,bed=group(f.root,center(mid),0,-mid),live=[];
    const stones=[...firm.map(q=>[...q,true]),...loose.map(q=>[...q,false])].map(([s,d,ok],i)=>{
      const x=center(s)+d,p=group(f.root,x,height(s,x),-s);
      const body=ok?null:looseStone(p,n*4+i);
      if(ok)firmStone(p,n*3+i+1);
      batch(p.children[0]===body?group(p):p);
      return {s,x,ok,p,body,rock:0};
    });
    const many=detail?300:130;
    for(let i=0;i<many;i++){
      const s=from+.2+random()*(to-from-.4),d=(random()*2-1)*(i%3?3.6:8.5),x=center(s)+d,r=.09+random()**2*(Math.abs(d)>3.3?.42:.2);
      if(stones.some(o=>Math.hypot(o.s-s,o.x-x)<.82+r))continue;
      const o=ball(i%6?bed:f.root,greys[i%4],0,0,0,r*1.25,r*.8,r,rounded),y=height(s,x)+r*.25;
      o.rotation.set(i,i*2,0);
      if(i%6)o.position.set(x-bed.position.x,y,mid-s);
      else{o.position.set(x,y,-s);live.push({o,x,s,y,r,side:Math.sign(d)||1,v:.6+random()});}
    }
    batch(bed);
    // Solid rock at both ends, a safe place to wait.
    const ledges=[from-1.35,to+1.35].map((s,k)=>{
      const x=center(s),p=group(f.root,x,height(s,x),-s);
      for(const [a,b,w] of [[0,0,1.5],[-1.6,.2,1.15],[1.55,-.15,1.2]])ball(p,k?0x9a968c:0x908d86,a,-.06,b,w,.17,1.05,slab).rotation.y=a+k+n;
      batch(p);
      return {s,x};
    });
    const stay=f.at(from-1.4,-.2,'Stai aici, Bujor!',0,1.75),call=f.at(to+1.5,.2,'Cheamă-l pe Bujor!',0,1.7);
    const rollers=lanes.map((s,i)=>{
      const o=group(f.root);
      ball(o,0x6f6c68,0,0,0,.42,.38,.4,rounded);
      ball(o,0x8d8983,.2,.13,.1,.26,.24,.25,rounded);
      batch(o);
      return {o,s,shift:i*1.7,x:0,on:false,cue:false};
    });
    return {from,to,stones,firm:stones.filter(o=>o.ok),live,ledges,stay,call,rollers};
  });
  const dust=puffs(f.root,0xb4aca0,24,.15),spark=puffs(f.root,0xffe27a,14,.06),ring=hoop(f.root,.62,0xffd24b,.035);
  let quake=0,off=0,slip=0,last=null,route=null,back=null,warned=false,shown=0;
  const now=()=>fields[Math.min(fields.length-1,f.state.step>>1)],told=()=>f.state.step%2===1;
  const inside=(g,s)=>s>g.from+.15&&s<g.to-.15;
  const wait=g=>({s:g.from-1.5,x:center(g.from-1.5)-1.55});
  f.begin=392;
  f.scree={fields,get now(){return now();},get crossing(){return !!route;},get quake(){return quake;},get slip(){return slip;}};
  f.refresh=()=>{
    const n=f.state.step,g=now(),count=(n>>1)+'/3';
    f.limit=0;
    if(!told()){
      return f.set(n?'Încă un grohotiș! Întâi spune-i lui Bujor să aștepte.':'Grohotiș: pietre rupte de îngheț, care o pot lua la vale! Trecem unul câte unul. Spune-i lui Bujor să aștepte.',[g.stay],g.to+2.6,count);
    }
    if(route)return f.set('Vine Bujor! Stai pe loc până trece.',[],g.to+2.6,count);
    f.set(n===5?'Mai cad și pietre! Treci când drumul e liber. Calcă pe pietrele cu licheni.':'Calcă doar pe pietrele cu pete galbene: sunt licheni. Ei cresc doar pe pietre care nu se mișcă de mult.',[g.call],g.to+2.6,count);
  };
  function rumble(text){
    quake=1;slip=0;off=0;
    f.sound('rockfall');
    f.miss(text);
    f.say(text,3.6);
  }
  // She slides a little and scrambles back to the last firm place.
  function fall(text){
    const g=now();
    slip=.001;
    back=last??{s:g.from-1.2,x:center(g.from-1.2)};
    back={...back,fs:f.s,fx:f.x,way:Math.sign(f.x-center(f.s))||1};
    quake=Math.max(quake,.55);
    f.sound('slip');
    f.say(text,3);
  }
  f.ready=o=>!slip&&!quake&&!route&&(o!==now().call||f.s>now().to+.1);
  f.interact=o=>{
    const g=now();
    if(o===g.stay){
      bujor.errand={...wait(g),face:Math.PI};
      last=null;
      f.sound('bark',{at:bujor,gain:.6});
      f.next(total);
      f.say('Bujor stă și așteaptă. Acum treci tu!',2.4);
      return;
    }
    if(o!==g.call||route)return;
    route=[...g.firm.map(({s,x})=>({s,x})),{s:g.to+1.8,x:center(g.to+1.8)-1.7}];
    f.changed('whistle');
    f.say('Bujor, vino!',1.6);
  };
  function dogWalks(g){
    const {errand}=bujor,goal=route[0];
    bujor.errand={...goal,run:true};
    if(!errand||Math.hypot(bujor.s-goal.s,bujor.x-goal.x)>.4)return;
    route.shift();
    f.sound('step-rock',{at:bujor,gain:1.6});
    if(route.length)return;
    route=null;
    bujor.errand=null;bujor.happy=4;
    spark.burst(bujor.x,height(bujor.s,bujor.x)+1.1,-bujor.s,.8);
    const n=f.state.step;
    f.next(total);
    if(f.state.step<total)f.say(['Bravo! Ați trecut unul câte unul.','Al doilea e gata! Mai e unul.'][n>>1],2.6);
  }
  f.tick=(x,s,dt)=>{
    dust.tick(dt);spark.tick(dt);
    const g=now();
    // While he crosses, the camera stands back to show all of the gully.
    f.back=route?6.5:1.1;f.up=route?2.6:.9;
    // Loose stones pour down the slope and come to rest.
    if(quake){
      quake=Math.max(0,quake-dt/1.7);
      for(const h of fields){
        if(h!==g)continue;
        for(const q of h.live){
          const t=1-quake,go=smooth(0,.85,t)*2.6*q.v;
          const nx=q.x+q.side*go*(quake?1:0);
          q.o.position.set(quake?nx:q.x,(quake?height(q.s,nx)+q.r*.4+.16*Math.abs(Math.sin(t*22+q.v*9))*quake:q.y),-q.s);
          q.o.rotation.z=-q.side*go*3;
        }
        if(random()<dt*16){const q=h.live[Math.floor(random()*h.live.length)];if(q)dust.burst(q.o.position.x,q.o.position.y,q.o.position.z,.45,3);}
      }
    }
    for(const o of g.stones){
      if(o.ok)continue;
      const near=Math.hypot(o.x-x,o.s-s)<1.05;
      o.rock=chase(o.rock,near?1:0,7,dt);
      o.body.rotation.set(o.rock*.1*Math.sin(f.time*8.1),0,o.rock*.2*Math.sin(f.time*9.5));
    }
    for(const r of g.rollers){
      // It rattles and raises dust above, before it comes down.
      const t=(f.time+r.shift)%period,u=(t-1.1)/1.5,c=center(r.s);
      if(t<1.1&&!r.cue&&s>g.from-6){r.cue=true;dust.burst(c-6.4,height(r.s,c-6.4)+.4,-r.s,.7,8);if(told())f.sound('rockfall',{at:{s:r.s,x:c-6.4},gain:.6,rate:1.3});}
      if(t>1.1)r.cue=false;
      r.on=u>0&&u<1;
      r.o.visible=u>-.7;
      const k=clamp(u,0,1);
      r.x=c-6.6+13.6*k;
      r.o.position.set(r.x,height(r.s,r.x)+.36+(r.on?.22*Math.abs(Math.sin(k*17)):0),-r.s);
      r.o.rotation.z=-k*15;
      r.o.scale.setScalar(clamp((u+.7)*3,.01,1)*clamp((1-u)*9,.01,1));
    }
    const goal=told()?g.firm.find(o=>o.s>Math.max(s,last?.s??0)+.35)??g.call:g.stay;
    f.goal=route?null:{s:goal.s,x:goal.x};
    ring.visible=!route&&!slip;
    ring.position.set(goal.x,height(goal.s,goal.x)+.3,-goal.s);
    ring.scale.setScalar(1.25+.07*Math.sin(f.time*5));
    if(route&&!quake)dogWalks(g);
    const in_=inside(g,s);
    f.pace=in_?.72:1;
    if(slip){
      const u=slip+=dt,{way,fs,fx}=back;
      if(u<.75){
        const go=1.15*Math.sin(Math.min(1,u/.75)*Math.PI/2);
        f.carry={s:fs-.25*go,x:clamp(fx+way*go,center(fs)-3,center(fs)+3),turn:Math.PI+way*.6*Math.sin(u*16)};
        if(Math.floor(u*8)!==Math.floor((u-dt)*8))dust.burst(f.carry.x,height(f.carry.s,f.carry.x)+.1,-f.carry.s,.5,4);
      }else{
        const t=smooth(.75,1.35,u),from=f.carry;
        f.carry={s:from.s+(back.s-from.s)*t,x:from.x+(back.x-from.x)*t,turn:Math.PI,walk:true};
        if(u>1.35){f.carry=null;f.put(back.s,back.x,Math.PI);slip=0;off=0;}
      }
      return;
    }
    if(!in_){off=0;if(s<g.from)last=null;return;}
    if(route){
      // Both on the loose stones.
      const n=route.length;
      route=null;
      bujor.errand={...wait(g),face:Math.PI,run:true};
      last={s:g.to+1.3,x:center(g.to+1.3)};
      rumble('Doi deodată! Pietrele au pornit la vale. Stai pe stânca sigură cât trece Bujor.');
      fall(f.message);
      f.refresh();
      f.say('Doi deodată! Pietrele au pornit la vale. Stai pe stânca sigură cât trece Bujor.',4);
      return;
    }
    if(!told()){
      if(!warned||f.time>shown){
        warned=true;shown=f.time+1;
        const text='Bujor vine după tine și pietrele pornesc! Întoarce-te și spune-i să aștepte.';
        rumble(text);fall(text);
      }
      return;
    }
    if(f.jump>.05)return;
    for(const r of g.rollers)if(r.on&&Math.abs(s-r.s)<.62&&Math.abs(x-r.x)<.85)return fall('Atenție, cad pietre! Așteaptă pe o piatră cu licheni până trec.');
    const under=g.stones.find(o=>Math.hypot(o.s-s,o.x-x)<grip);
    if(under?.ok){
      if(last!==under){last=under;f.sound.tone(440+30*g.firm.indexOf(under));spark.burst(under.x,height(under.s,under.x)+.3,-under.s,.4,4);}
      off=0;
      return;
    }
    off+=dt;
    if(off>.42)fall(under?'Se clatină! Piatra asta nu are licheni. Caută petele galbene.':'Pietrele mici alunecă! Calcă doar pe pietrele mari, cu pete galbene.');
  };
  f.settle=()=>{
    route=null;
    Object.assign(bujor,{errand:null,heel:false});
    ring.visible=false;
    fields.forEach(g=>g.rollers.forEach(r=>{r.o.visible=false;}));
  };
}
