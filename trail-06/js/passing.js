import {person} from '../../mountain/three/people.js';
import {center,height,landings,stops,clamp} from './path.js';

// On the narrow stairs to the summit Bubu meets other hikers, each time on a
// landing. She goes on or makes room, and they do what the rules say.
const looks={
  down:{jacket:0x3b7d4f,trim:0xe7c56a,hat:0xc9822f,cap:0xc9822f,pack:0xc9822f,trousers:0x4a4f5c,mitts:0xf2c6a2,beard:true},
  first:{size:.98,jacket:0x2f5a99,trim:0xf0f0f0,hat:0x3aa86b,pack:0x3aa86b,hair:0x3a2416,mitts:0xf2c6a2},
  second:{size:.94,jacket:0xf08a2c,trim:0xfff0c8,hat:0x7b4aa8,pack:0x7b4aa8,trousers:0x44506a,hair:0xe0b04c,braids:true,mitts:0xf2c6a2},
  rescue:{jacket:0xd32f2f,trim:0xffd23c,hat:0xf3f3f3,helmet:0xf3f3f3,pack:0xb71c1c,trousers:0x23282f}
};
const talks=[
  {ask:'Tu urci, drumețul coboară. Cine trece primul? Urci mai departe pe trepte sau faci loc pe margine?',
    mid:'Urc mai departe',side:'Fac loc pe margine',right:'mid',
    no:'Cel care coboară se dă la o parte. Celui care urcă îi e mai greu să se oprească și să pornească iar.',
    yes:'Da! Drumețul se trage pe margine: „Urcă, te rog!” Tu mergi mai departe.'},
  {ask:'Ai obosit, iar din spate vin doi drumeți. Unde te odihnești? În mijloc, pe trepte, sau pe margine?',
    mid:'Mă opresc pe trepte',side:'Mă opresc pe margine',right:'side',
    no:'Aici i-ai încurca pe cei care urcă și coboară. Cine se oprește se trage pe margine.',
    yes:'Bravo! Tu îți tragi sufletul pe margine, iar drumeții trec liniștiți.'},
  {ask:'Coboară doi salvamontiști, grăbiți! Cine trece primul? Urci mai departe sau faci loc?',
    mid:'Urc mai departe',side:'Fac loc pe margine',right:'side',
    no:'Salvamontiștii merg să ajute pe cineva. Toată lumea le face loc, și cine urcă, și cine coboară.',
    yes:'Exact! Salvamontiștii trec repede, să ajute pe cineva.'}
];
export function rightOfWay(f){
  const choices=talks.map((o,i)=>{
    const at=landings[i];
    return {side:f.at(at+.2,2.2,o.side,1.5,1.05),mid:f.at(at+2.1,0,o.mid,1.5,1.05)};
  });
  // Everybody walks along s, d; goal is a list of places still to reach.
  const walker=(look,s,d,speed)=>({who:person(f.root,look),s,d,speed,goal:[],step:0,seen:false});
  const down=walker(looks.down,309,-.75,2.6);
  const pair=[walker(looks.first,0,-.75,3.5),walker(looks.second,0,-.6,3.5)];
  const rescue=[walker(looks.rescue,348,-.7,5.2),walker({...looks.rescue,size:.96,hair:0x3a2416},350,-.55,5.2)];
  const all=[down,...pair,...rescue];
  const top=[[352.4,-4.6],[353.4,-5.7]];
  let watching=null;

  f.refresh=()=>{
    const n=f.state.step,o=talks[n],{mid,side}=choices[n]??{};
    if(!o)return;
    if(watching)f.set(o.yes,[],landings[n]+2.6,n+'/3');
    else f.set(o.ask,[mid,side],landings[n]+2.6,n+'/3');
  };
  f.interact=o=>{
    const n=f.state.step,rule=talks[n];
    if(o!==choices[n][rule.right])return f.miss(rule.no);
    if(!n){
      down.goal=[[297.5,-2.35]];
      f.next(3);
      return f.say(rule.yes,5);
    }
    watching=n===1?pair:rescue;
    f.tone(660);
    if(n===1)pair.forEach((p,i)=>{p.seen=true;p.s=landings[1]-10-1.7*i;p.goal=[[347,p.d],top[i]];});
    else rescue.forEach((p,i)=>{p.goal=[[landings[2]-26-2*i,p.d]];});
    f.refresh();
  };
  f.tick=(x,s,dt)=>{
    const n=f.state.step;
    // They come into sight only when Bubu gets near, and wait for her answer.
    if(!n&&s>287&&!down.seen){down.seen=true;down.goal=[[landings[0]+4.3,-.75]];}
    if(n===2&&s>landings[2]-11&&!rescue[0].seen)rescue.forEach((p,i)=>{p.seen=true;p.goal=[[landings[2]+5+1.9*i,p.d]];});
    // The hiker goes on down once she has passed.
    if(n&&!down.goal.length&&down.d<-2&&s>302)down.goal=[[295.5,-1.4],[284,-1.2],[stops[3]+1,-2.4]];
    f.pace=watching?0:1;
    if(watching&&watching.every(p=>n===1?p.s>landings[1]+6:p.s<landings[2]-7)){
      watching=null;
      f.pace=1;
      return f.next(3);
    }
    walk(dt,x,s);
  };
  function walk(dt,x,s){
    for(const p of all){
      const {root}=p.who;
      root.visible=p.seen&&(x===undefined||p.s>s-13);
      if(!root.visible&&!p.goal.length)continue;
      const [to,side]=p.goal[0]??[p.s,p.d],ds=to-p.s,dd=side-p.d,far=Math.hypot(ds,dd),go=Math.min(far,p.speed*dt);
      if(far>.02){p.s+=ds/far*go;p.d+=dd/far*go;}
      else p.goal.shift();
      p.step+=((far>.05?1:0)-p.step)*(1-Math.exp(-dt*8));
      const px=center(p.s)+p.d;
      root.position.set(px,height(p.s,px)-.02,-p.s);
      const rest=x===undefined||p.s>346?2.1:Math.atan2(x-px,p.s-s);
      const way=(far>.05?Math.atan2(dd,-ds):rest)-root.rotation.y;
      root.rotation.y+=Math.atan2(Math.sin(way),Math.cos(way))*(1-Math.exp(-dt*7));
      // The one who made room waves her on.
      p.who.animate(f.time+p.speed,p.step,p===down&&p.d<-2&&p.step<.3?1:0);
    }
  }
  // Resumed later: those she has met are already where they were going.
  if(f.state.step>1)settle(pair);
  function settle(list){list.forEach((p,i)=>{p.seen=true;p.goal=[];[p.s,p.d]=top[i];});}
  let last;
  f.settle=()=>{if(!f.time){settle(pair);walk(1,undefined,0);}};
  f.animateScenery=time=>{
    walk(clamp(time-(last??time),0,.14),undefined,0);
    last=time;
  };
}
