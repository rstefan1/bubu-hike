import {group,ball,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {touch} from '../../mountain/three/choose.js';
import {meter,hoop,patch,chase,clamp,lerp,turnTo} from '../../mountain/three/play.js';
import {bear} from './bears.js';
import {center,height,bears as den} from './path.js';

// A bear with her curious cub, up the slope. Bubu stops, speaks slowly and
// walks back with her eyes on them, away from the cub. The bar over the bear
// shows how worried she is. Then the two cross the trail and leave.
const spot=172,back=156,crossing=179;
const words=['„Bună ziua, ursoaico…”','„…eu sunt Bubu…”','„…ai un pui frumos…”','„…plecăm încetișor.”'];
const beat=2,calmed=[0x58c56a,0xf0b52b,0xe0442f];

export function calmBear(f){
  const look=f.at(spot-.4,0,'',.1,1),print=f.at(crossing,.9,'Compară lăbuțele',1.1,1.7),speak=f.hold('Vorbește calm');
  const mother=bear(f.root),cub=bear(f.root,{cub:true}),bar=meter(f.root,calmed[0],2.1);
  const ring=hoop(f.root,1,0xffffff,.05),mark=hoop(f.root,1.15,0xffd24b,.06);
  // Paw prints in the mud where they crossed.
  const prints=group(f.root);
  for(let i=0;i<9;i++){
    const d=-3.6+i*.9,s=crossing+(i%2?.32:-.32),x=center(s)+d,p=group(prints,x,height(s,x)+.035,-s),big=i===5?1.25:1;
    p.rotation.y=-Math.PI/2;
    ball(p,0x4a3322,0,0,0,.2*big,.02,.15*big);
    for(let k=0;k<5;k++){
      const a=(k-2)*.36;
      ball(p,0x4a3322,.27*big*Math.sin(a),.0,-.03-.21*big*Math.cos(a),.05*big,.02,.06*big);
    }
  }
  batch(prints);
  const mud=patch(f.root,0x7a5638,3.6,.9,.45,0xa9764f);
  mud.position.set(center(crossing),height(crossing)+.03,-crossing);
  const spots={mother:{s:den.s,x:center(den.s)+den.d},cub:{s:den.s-2.4,x:center(den.s-2.4)-4.6}};
  const m={...spots.mother,walk:0},c={...spots.cub,walk:0,sit:0,mode:'play',left:1.5};
  let worry=.2,still=0,said=0,pulse=0,gone=0,rush=0,hush=0,scares=0,told=0,snort=0;
  f.begin=161;
  f.bear={get worry(){return worry;},get cub(){return c;},get ready(){const t=pulse%beat/beat;return t>.8||t<.1;},get gone(){return gone;}};
  if(f.state.step>4)gone=1;
  f.refresh=()=>{
    const n=f.state.step;
    f.grounded=n>0&&n<4;
    said=0;pulse=0;still=0;
    look.arrow.visible=false;
    if(!n)f.set('Ceva foșnește pe panta din stânga. Mergi încet și uită-te acolo!',[look],spot+.4,'');
    else if(n===1)f.set('O ursoaică și puiul ei! Oprește-te. Nu te mișca deloc.',[],spot+1.4,'');
    else if(n===2)f.set('Acum vorbește rar și calm. Apasă când inelul alb ajunge pe cel galben!',[speak],spot+1.4,'0/4');
    else if(n===3)f.set('Dă-te înapoi încet ('+(touch?'trage joystickul în jos':'↓ sau S')+'). Când bara se face roșie, stai și vorbește calm!',[speak],spot+1.4,'');
    else f.set('Stai liniștită și privește: ursoaica își ia puiul și pleacă.',[],back+3,'');
    print.arrow.visible=false;
  };
  const calm=()=>{const t=pulse%beat/beat;return t>.8||t<.1;};
  f.interact=o=>{
    const n=f.state.step;
    if(o===print){
      f.say('Laba ursoaicei e mai mare decât toată fața lui Bubu! Ursul calcă pe toată talpa, ca noi.',4);
      return f.next(5);
    }
    if(n===2){
      if(!calm()){
        worry=Math.min(.9,worry+.12);
        return f.miss('Prea repede! Așteaptă ca inelul să ajungă pe cel galben.');
      }
      f.say(words[said++],2.2);
      f.sound('murmur');
      worry=Math.max(.12,worry-.18);
      pulse=beat*.12;
      f.counter=said+'/4';
      if(said===4)f.next(5);
      return;
    }
    if(hush>0)return;
    // While she talks the cub sits down and listens.
    hush=1.1;
    worry=Math.max(0,worry-.2);
    if(c.mode!=='home'){c.mode='sit';c.left=1.5;}
    f.say(['„Rămâi la mama ta, micuțule…”','„Suntem prieteni…”','„Încet, încetișor…”'][said++%3],1.8);
    f.sound('murmur');
  };
  const go=(o,s,x,speed,dt)=>{
    const ds=s-o.s,dx=x-o.x,far=Math.hypot(ds,dx),pace=Math.min(speed,far*3);
    if(far>.05){o.s+=ds/far*pace*dt;o.x+=dx/far*pace*dt;}
    o.walk=chase(o.walk,pace>.25?1:0,8,dt);
    return far;
  };
  f.tick=(x,s,dt)=>{
    const n=f.state.step,t=f.time,wary=n>0&&n<4;
    const away=Math.atan2(m.x-x,-(m.s-s));
    f.face=wary?away:undefined;
    f.gaze=wary?[-.3,.05]:undefined;
    f.pace=n===3?.43:n&&n<4?.4:n?1:.72;
    f.back=n?1.6:0;f.up=n?.5:0;
    hush=Math.max(0,hush-dt);rush=Math.max(0,rush-dt);snort-=dt;
    bar.root.visible=wary;
    ring.visible=mark.visible=n===2;
    f.goal=n===3?{s:back,x:center(back)}:n===4&&gone<.72||n===1||n===2?{s,x}:null;
    if(!n){
      if(s>spot-2.2){f.next(5);worry=.7;f.sound('bear',{at:m,gain:.8});}
    }else if(n===1){
      if(f.moving){
        still=0;
        worry=Math.min(.95,worry+dt*.35);
        if(t>told){told=t+2.4;f.miss('Stai pe loc! Orice mișcare o neliniștește.');}
      }else{
        still+=dt;
        worry=Math.max(.45,worry-dt*.12);
        if(still>2)f.next(5);
      }
    }else if(n===2){
      pulse+=dt;
      const k=pulse%beat/beat;
      ring.scale.setScalar(k<.1?1.15:lerp(3.1,1.15,clamp(k/.95,0,1)));
      ring.material.color.setHex(calm()?0x8be36a:0xffffff);
      for(const o of [ring,mark])o.position.set(x,height(s,x)+.1,-s);
    }else if(n===3){
      const near=Math.hypot(c.s-s,c.x-x);
      worry+=dt*(f.moving?.15:-.17)+(near<3.4?dt*.34:0);
      if(near<3.4&&t>told){told=t+4;f.say('Puiul vine la tine! Vorbește-i, apoi depărtează-te. Nu sta între el și mama lui.',3);}
      if(s>spot+.6&&f.moving&&t>told){told=t+3;f.say('Nu înainte! Dă-te înapoi, încet.',2);}
      worry=clamp(worry,0,1);
      if(worry>=1){
        // She only warns: a few steps, a snort, and she stops.
        worry=.62;rush=1.3;scares++;
        c.mode='home';c.left=2;
        f.sound('bear',{at:m,gain:1.4});
        f.say(scares>1?'Oprește-te des și apasă ca să vorbești calm. Așa se liniștește.':'Mrrr! Ursoaica te avertizează: prea repede. Stai pe loc și vorbește calm.',3);
      }
      if(s<back+.6){
        f.next(5);
        f.say('Foarte bine! Nu fugim niciodată de urs: el aleargă mult mai repede.',4.5);
        c.mode='home';
      }
    }else if(n===4){
      worry=Math.max(0,worry-dt*.3);
      gone=Math.min(1,gone+dt/8.5);
      if(gone>.72&&f.limit<crossing)f.set('Drumul e liber. Vezi urmele din noroi?',[print],crossing+1.5,'');
    }
    // The mother grazes, watches or takes a few steps.
    if(n<4){
      const home=spots.mother,to=rush>0?{s:lerp(home.s,s,.3),x:lerp(home.x,x,.3)}:home;
      go(m,to.s,to.x,rush>0?5.5:1.6,dt);
      turnTo(mother.root,wary?Math.atan2(x-m.x,m.s-s):1.9,4,dt);
    }
    // The cub plays, then comes to see who that is.
    if(n<4){
      c.left-=dt;
      let speed=1.4,to=spots.cub;
      if(n===3&&c.mode==='come'){to={s,x};speed=4.8;}
      if(n===3&&c.mode==='sit')speed=0;
      if(c.mode==='play')to={s:spots.cub.s+1.1*Math.sin(t*.7),x:spots.cub.x+1.2*Math.cos(t*.5)};
      if(n===3&&c.left<=0){
        c.mode=c.mode==='come'?'sit':'come';
        c.left=c.mode==='come'?2.2:1;
        if(c.mode==='come')f.sound('cub',{at:c});
      }
      const far=Math.hypot(to.s-c.s,to.x-c.x);
      if(c.mode==='come'&&far<1.9)speed=0;
      if(speed)go(c,to.s,to.x,c.mode==='home'?4:speed,dt);else c.walk=chase(c.walk,0,8,dt);
      const look3=c.mode==='come'||c.mode==='sit'||n===1||n===2;
      turnTo(cub.root,look3?Math.atan2(x-c.x,c.s-s):Math.atan2(to.x-c.x,c.s-to.s),5,dt);
      c.sit=chase(c.sit,(c.mode==='sit'&&n===3||n===1||n===2)&&c.walk<.3?1:0,6,dt);
    }
    bar.root.scale.setScalar(clamp(Math.hypot(m.x-x,m.s-s)/7.5,1.2,3.4));
    bar.set(1-worry*.95,calmed[worry<.4?0:worry<.72?1:2]);
    if(n===3)f.counter='Ursoaica e '+(worry<.4?'liniștită':worry<.72?'atentă':'neliniștită');
    f.animateScenery(t);
  };
  // Over the trail and up the other side, the cub behind its mother.
  const route=k=>{
    const {s,x}=spots.mother,cx=center(crossing);
    const legs=[[0,s,x],[.35,crossing+1,cx-4.2],[.62,crossing,cx+4.5],[1,crossing+13,cx+21]];
    let i=1;
    while(i<3&&legs[i][0]<k)i++;
    const [a,s0,x0]=legs[i-1],[b,s1,x1]=legs[i],q=clamp((k-a)/(b-a),0,1);
    return {s:lerp(s0,s1,q),x:lerp(x0,x1,q)};
  };
  f.animateScenery=time=>{
    const leaving=gone>0,show=gone<1;
    mother.root.visible=cub.root.visible=show;
    prints.visible=mud.visible=gone>.6;
    if(leaving){
      const p=route(gone),q=route(gone+.02),young=gone>.06?route(gone-.055):null;
      Object.assign(m,p);m.walk=1;
      mother.root.rotation.y=Math.atan2(q.x-p.x,p.s-q.s);
      if(young){
        const to=route(gone-.035);
        cub.root.rotation.y=Math.atan2(to.x-c.x,c.s-to.s);
        c.s=chase(c.s,young.s,3,.04);c.x=chase(c.x,young.x,3,.04);
      }
      c.walk=1;c.sit=0;
    }
    const n=f.state.step,graze=(1-m.walk)*(n>0&&n<4?0:Math.sin(time*.8)>-.2?1:.55);
    mother.root.position.set(m.x,height(m.s,m.x),-m.s);
    cub.root.position.set(c.x,height(c.s,c.x)+.12*c.walk*Math.abs(Math.sin(time*8)),-c.s);
    mother.animate(time,{walk:m.walk,graze});
    cub.animate(time,{walk:c.walk,graze:0,sit:c.sit});
    bar.root.position.set(m.x,height(m.s,m.x)+2.1+.3*bar.root.scale.y,-m.s);
  };
  f.settle=()=>{
    gone=1;f.face=f.gaze=undefined;f.grounded=false;
    for(const o of [bar.root,ring,mark])o.visible=false;
  };
}
