import {crags} from './path.js';
import {weather} from './light.js';

// The rime tells where the wind comes from. Each rock among the Babe turns
// the wind its own way: find the feathers, then shelter on the other side.
// The gust blows only once Bubu is safe.
export function rimeRocks(f){
  const rocks=crags.map(({s,d,wind:[wx,ws]},i)=>{
    const side=(k,action)=>{
      const o=f.at(s+ws*k*2,d+wx*k*2,action,1.5,.95);
      o.windy=k>0;
      return o;
    };
    return {s,i,sides:[side(1,''),side(-1,'')]};
  });
  let blow=0,push=0;
  const rock=()=>rocks[f.state.step>>1];
  f.refresh=()=>{
    const n=f.state.step,{s,sides}=rock(),shelter=n%2;
    for(const r of rocks)for(const o of r.sides)o.model.visible=r===rock();
    for(const o of sides)o.action=shelter?'Adăpostește-te aici':'De aici bate vântul';
    f.set(shelter?'Vine o rafală! Unde te ferește stânca de vânt?':
      n===2?'De aici nu se văd pene. Ocolește stânca și caută-le: de unde bate vântul?':
      n?'Printre stânci, vântul s-a răsucit iar. Uită‑te la pene: de unde bate acum?':
      'Penele albe de pe stâncă sunt chiciură: ceață înghețată. Cresc spre vânt. De unde bate?',
      blow?[]:sides,s+4,(n>>1)+'/3');
  };
  f.interact=o=>{
    const {i}=rock();
    if(f.state.step%2===0){
      if(!o.windy)return f.miss('Aici piatra e goală. Caută partea cu pene albe de gheață.');
      f.next(6);
      return f.say(['Da! Penele arată spre vânt: vine din stânga.','Așa e! Aici vântul vine din față.','Bravo! De data asta vine din dreapta.'][i],2.6);
    }
    if(o.windy){
      push=.8;
      return f.miss('Brr! Aici te bate vântul în plin. Treci în partea cealaltă.');
    }
    blow=2.6;
    f.tone(150,1.2);
    f.refresh();
    f.say('Rafala trece pe lângă tine. Stânca te apără!',2.5);
  };
  f.tick=(x,s,dt)=>{
    // Fog lies between the rocks.
    const near=Math.max(0,1-Math.max(0,Math.abs(s-145)-26)/14);
    weather.fog+=(near*.5-weather.fog)*(1-Math.exp(-dt*1.6));
    push=Math.max(0,push-dt);
    const strong=blow?1:push?.7:.06*near;
    // The gust comes from the feathers of this rock.
    const [wx,ws]=crags[rock().i].wind;
    weather.way=[-wx,ws];
    weather.gust+=(strong-weather.gust)*(1-Math.exp(-dt*5));
    if(!blow)return;
    blow-=dt;
    if(blow>0)return;
    blow=0;
    f.next(6);
  };
  f.settle=()=>{
    for(const r of rocks)for(const o of r.sides)o.model.visible=false;
    clear();
  };
  // The fog lifts slowly behind her.
  let last=0;
  const clear=()=>{last=0;};
  f.animateScenery=time=>{
    const dt=last?Math.min(.14,time-last):0;
    last=time;
    weather.fog*=Math.exp(-dt*.9);
    weather.gust*=Math.exp(-dt*3);
  };
}
