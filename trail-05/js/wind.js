import {hoop,chase,clamp} from '../../mountain/three/play.js';
import {crags,center,height,reach} from './path.js';
import {weather} from './light.js';

// Gusts sweep the plateau. Bubu runs from rock to rock in the calm and hides
// from each gust on the side without rime feathers: they grow into the wind.
const calm=2.7,warn=1.05,blow=2.1,end=174;
const lee=({s,d,wind:[wx,ws]})=>({s:s-ws*1.95,x:center(s)+d-wx*1.95});
// Whether a place lies in the lee of a rock.
const hidden=(o,x,s)=>{
  const dx=x-center(o.s)-o.d,ds=s-o.s,[wx,ws]=o.wind,down=-(dx*wx+ds*ws),side=Math.abs(dx*ws-ds*wx);
  return down>.4&&down<3.3&&side<1.45;
};
const zone=s=>crags.find(o=>o.s>s-2.5)??crags.at(-1);

export function gustRun(f){
  const spots=crags.map(o=>{const {s,x}=lee(o);return f.at(s,x-center(s),'',1.5,.9);}),finish=f.at(end+.5,0,'',1.5,1);
  const ring=hoop(spots[0].model,1.05,0xffb01f,.045);
  ring.position.y=.09;
  let phase='calm',left=2.4,wind=crags[0].wind,way=[1,0],safe=null,blown=0,thrown=false,misses=0;
  f.begin=109;
  f.wind={get phase(){return phase;},crags,lee};
  const text={
    calm:'E liniște. Aleargă la următoarea stâncă!',
    warn:'Vine rafala! Ascunde-te lângă stâncă, pe partea fără pene albe.',
    blow:'Rafală! Stai ascunsă, stânca te apără.'
  };
  const enter=(next,time)=>{phase=next;left=time;f.instruction=text[next];};
  f.refresh=()=>{
    const n=f.state.step;
    f.set(n||phase!=='calm'?text[phase]:'Penele albe de pe stânci sunt chiciură: ceață înghețată. Cresc spre vânt, deci partea fără pene e ferită. Fugi acolo!',[spots[n]??finish],end+1,n+'/6');
    ring.visible=!n;
    for(const o of spots.slice(1))o.arrow.visible=false;
  };
  f.interact=()=>{};
  f.tick=(x,s,dt)=>{
    f.back=1.5;f.up=.5;
    f.pace=.82;
    const n=f.state.step,mist=Math.max(0,1-Math.max(0,Math.abs(s-143)-14)/12);
    weather.fog=chase(weather.fog,mist*.34,1.6,dt);
    const next=crags[n];
    f.goal=next?n?{s:next.s,x:center(next.s)+next.d}:lee(next):null;
    left-=dt;
    safe=crags.find(o=>hidden(o,x,s))??null;
    if(phase==='calm'){
      weather.gust=chase(weather.gust,.04,4,dt);
      if(s>end){f.next(n+1);return;}
      if(left<=0){
        // The wind of the place where she is, or is heading.
        wind=(safe??zone(s)).wind;
        way=[-wind[0],wind[1]];
        weather.way=way;
        enter('warn',warn);
        f.sound('gust',{gain:.5,far:.4});
      }
      return;
    }
    if(phase==='warn'){
      weather.gust=chase(weather.gust,.4,5,dt);
      if(left<=0){enter('blow',blow);f.sound('gust');blown=0;thrown=false;}
      return;
    }
    weather.gust=chase(weather.gust,1,7,dt);
    const held=safe&&safe.wind===wind;
    // Behind a rock it is a little quieter.
    f.sound.hold('loop-ridge',held?.5:.85,held?1:1.15);
    if(!held){
      // It carries her along and a little back, never into a rock.
      if(!thrown){
        thrown=true;
        f.instruction='Rafala te împinge! În loc deschis, vântul e mai tare decât tine.';
        f.say(['Te-a prins vântul! Caută partea fără pene albe.','Hopa! Penele arată spre vânt. Treci în partea cealaltă a stâncii.','Rafala te-a împins. Data viitoare fugi mai devreme!'][misses++%3],2.8);
        f.sound('slip');
      }
      blown=chase(blown,5.4,5,dt);
      const from=Math.max(crags[Math.max(0,n-1)].s-7,110);
      const ps=Math.max(Math.min(s,from),s-(wind[1]?blown:blown*.55)*dt),px=clamp(x-wind[0]*blown*dt,center(ps)-reach(ps)+.3,center(ps)+reach(ps)-.3);
      if(crags.every(o=>Math.hypot(ps-o.s,px-center(o.s)-o.d)>1.4))f.put(ps,px,Math.atan2(wind[0],-wind[1])+.35*Math.sin(f.time*14));
    }
    if(left>0)return;
    enter('calm',calm);
    const at=safe?crags.indexOf(safe):-1;
    if(held&&!thrown&&at>=n){
      f.state.step=at;
      f.next(7);
      if(at===0)f.say('Bravo! Stânca te-a ferit. Acum caută singură partea fără pene.',3.2);
      else if(at===1)f.say('Mai departe bate din față. Uită-te la pene!',3);
      else if(at===3)f.say('Aici vântul s-a răsucit: vine din dreapta.',3);
      else if(at===5)f.say('Gata, ultima rafală! Fugi la Sfinx.',3);
    }
  };
  let last=0;
  f.settle=()=>{ring.visible=false;last=0;};
  // The fog lifts slowly behind her.
  f.animateScenery=time=>{
    const dt=last?Math.min(.14,time-last):0;
    last=time;
    weather.fog*=Math.exp(-dt*.9);
    weather.gust*=Math.exp(-dt*3);
  };
}
