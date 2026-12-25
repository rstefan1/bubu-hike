import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,line,mesh,light,mat,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {blob,limb,skin} from '../../mountain/three/people.js';
import {surface} from '../../mountain/three/nature.js';
import {crown} from '../../mountain/three/autumn.js';
import {puffs,meter,hoop,chase,lerp,clamp,smooth} from '../../mountain/three/play.js';
import {center,height} from './path.js';

// A red deer stag, 1.35 at the shoulder. It stands on y=0 and faces +z.
function stag(parent){
  const root=group(parent),body=group(root),coat=0x8a5a34,dark=0x4d3424,pale=0xcfae84;
  skin(body,[
    blob(coat,[0,1.13,-.42],[.27,.31,.42],.14),blob(coat,[0,1.1,.1],[.25,.29,.45],.14),blob(coat,[0,1.16,.48],[.24,.33,.32],.12),
    blob(pale,[0,1.2,-.8],[.17,.2,.1],.06),blob(0x6f4a2c,[0,1.36,-.1],[.13,.1,.62],.08),
    ...[-1,1].flatMap(d=>[limb(coat,[d*.15,1.05,.5],[d*.15,.6,.5],.12,.062,.08),limb(coat,[d*.16,1.02,-.56],[d*.17,.66,-.5],.17,.08,.1)])
  ],[-.42,.52,-1.02],[.84,1.06,1.96],1.6);
  for(const [d,z,bend] of [[-1,.5,0],[1,.5,0],[-1,-.5,-.12],[1,-.5,-.12]]){
    line(body,dark,[[d*.15,.66,z],[d*.155,.34,z+bend],[d*.155,.08,z+bend+.03]],.042,8);
    ball(body,0x1c1613,d*.155,.055,z+bend+.05,.058,.06,.085);
  }
  ball(body,0x8a5a34,0,1.24,-.9,.045,.1,.05);
  // Neck and head turn about the shoulders.
  const neck=group(root,0,1.22,.6);
  skin(neck,[
    limb(0x5f412b,[0,-.02,0],[0,.62,.34],.19,.125,.1),limb(0x4c3323,[0,-.12,.1],[0,.36,.36],.13,.1,.08)
  ],[-.32,-.4,-.3],[.64,1.24,.94],1.5);
  const head=group(neck,0,.68,.38);
  skin(head,[
    blob(coat,[0,.02,.02],[.115,.125,.15],.06),limb(coat,[0,0,.1],[0,-.07,.36],.085,.062,.06),blob(0x2a1c17,[0,-.06,.41],[.056,.05,.04],.03),
    blob(pale,[0,-.1,.2],[.06,.04,.14],.04)
  ],[-.2,-.22,-.2],[.4,.42,.7],1.1);
  const ears=[-1,1].map(d=>{
    const ear=group(head,d*.1,.08,-.04);
    ball(ear,coat,d*.1,.035,0,.12,.05,.035).rotation.z=d*.35;
    ball(ear,0xe2c7a0,d*.1,.035,.018,.085,.028,.024).rotation.z=d*.35;
    return ear;
  });
  for(const d of [-1,1]){
    ball(head,0x120c0a,d*.1,.045,.1,.022,.027,.027);
    ball(head,0xffffff,d*.115,.056,.115,.007);
    // The antlers: a beam that sweeps back, up and in, with five tines.
    const horn=0xa98a62,tip=0xe8dcc0,beam=[[.05,.12,-.02],[.17,.32,-.13],[.33,.55,-.2],[.4,.8,-.14],[.35,1.04,-.02]].map(([x,y,z])=>[d*x,y,z]);
    line(head,horn,beam,.026,18);
    for(const [from,to] of [[[.08,.16,-.04],[.12,.24,.28]],[[.13,.25,-.1],[.24,.36,.17]],[[.31,.52,-.2],[.44,.62,.07]],[[.39,.78,-.15],[.52,.96,-.05]],[[.38,.9,-.09],[.24,1.08,-.16]]]){
      const [a,b]=[from,to].map(([x,y,z])=>[d*x,y,z]),mid=a.map((v,i)=>(v+b[i])/2-(i===1?.03:0));
      line(head,horn,[a,mid,b],.017,6);
      ball(head,tip,...b,.019);
    }
  }
  const jaw=ball(head,0x6d4a2f,0,-.12,.26,.045,.026,.13);
  batch(body);
  // up: 0 grazing, 1 looking out. roar throws the head back.
  return {root,neck,head,animate(time,up,look=0,roar=0,ear=0){
    const chew=(1-up)*Math.sin(time*5);
    neck.rotation.set(lerp(1.72+.05*Math.sin(time*1.3),0,up)-.35*roar,look*.55*up,0);
    head.rotation.set(lerp(-.42+.05*chew,.12,up)-.75*roar,look*.55*up,0);
    jaw.position.y=-.12-.075*roar-.008*Math.max(0,chew);
    ears.forEach((e,i)=>{e.rotation.y=(i?-1:1)*(.25*Math.sin(time*2+i)+.8*ear*Math.sin(time*26));e.rotation.z=(i?1:-1)*.3*ear;});
    body.scale.y=1+.006*Math.sin(time*2)+.02*roar;
  }};
}

// Three trees to hide behind, then the place with the best view.
const covers=[[227,2.15],[235.5,-2.1],[243.5,2.1]],view=250.3,from=218.5;
const S=257.6,side=.4;
const twigs=[[231.5,.3],[231.9,-1.5],[239.6,.9],[240,-.7],[247,1.5],[247.3,0],[246.8,-1.6]];

export function stagWatch(f){
  const bark=detail?surface('bark_willow'):mat(0x9a9184),foliage=detail?crown():null;
  if(detail)bark.color.setRGB(2.5,2.45,2.3);
  const burst=puffs(f.root,0xb9803c,14,.08),gold=0xffd24b;
  const places=covers.map(([s,d],i)=>{
    const o=f.at(s-.9,d,'',1.5,1.3),tx=center(s)+Math.sign(d)*3.75,tree=group(f.root,tx,height(s,tx)-.2,-s);
    cylinder(tree,bark,0,4.2,0,.34,.62,8.6,detail?16:8);
    for(let k=0;k<6;k++){
      const root=mesh(tree,bark,new T.ConeGeometry(.3,1.5,6),.48*Math.cos(k+.3),.34,.48*Math.sin(k+.3));
      root.rotation.set(.45*Math.sin(k+.3),0,-.45*Math.cos(k+.3));
    }
    if(detail)for(let k=0;k<3;k++)mesh(tree,foliage,new T.PlaneGeometry(9,9),0,9.6,0).rotation.y=k*Math.PI/3+i;
    else for(let k=0;k<5;k++)ball(tree,[0xe08a2c,0xc9622a,0xf0b23c][k%3],1.6*Math.cos(k*1.26),8.6+k*.3,1.6*Math.sin(k*1.26),1.9,1.6,1.9);
    const ring=hoop(o.model,1.25,gold,.035);
    ring.position.y=.07;
    return {...o,item:o,ring,s:s-.9};
  });
  const goal=f.at(view,-.2,'',1.5,1.2);
  const ring=hoop(goal.model,1.05,gold,.035);
  ring.position.y=.07;
  const sticks=twigs.map(([s,d],k)=>{
    const x=center(s)+d,o=group(f.root,x,height(s,x)+.05,-s);
    for(let i=0;i<4;i++)line(o,0x5f452f,[[-.5+.1*i,.02,-.12+.09*i],[0,.05+.03*i,.05*i-.1],[.5-.08*i,.02,.14-.1*i]],.028,5);
    o.rotation.y=k*1.1;
    return {o,s,x,heard:false};
  });
  const deer=group(f.root,center(S)+side,height(S,center(S)+side)-.02,-S),model=stag(deer);
  deer.rotation.y=-1.12;
  const alarm=meter(deer,0xf0982c,1.5);
  alarm.root.position.y=3.35;
  alarm.root.rotation.y=1.12;
  // graze, listen (the warning), look, and what happens after a slip or at the end.
  let mode='graze',left=2.6,turn=0,up=0,worry=0,ear=0,back=null,roar=0,heard=0;
  f.deer={get mode(){return mode;}};
  const text={
    graze:'Cerbul paște și nu te vede. Mergi încet spre copacul marcat!',
    listen:'A ciulit urechile… Oprește-te!',
    look:'Se uită spre tine! Stai nemișcată, ca o statuie.'
  };
  const enter=(next,time)=>{mode=next;left=time;f.instruction=text[next]??f.instruction;};
  f.refresh=()=>{
    const n=f.state.step,at=places[n]?.item??goal;
    f.set(f.s<from?'Se aude ceva din pădure… Treci prin tuneluri și ascultă.':text[mode]??text.graze,[at],view+.6,n+'/4');
    places.forEach(({ring:o},i)=>{o.visible=i===n;});
    ring.visible=n===3;
  };
  f.interact=()=>{};
  const checkpoint=()=>f.state.step?{s:covers[f.state.step-1][0]-.9,x:center(covers[f.state.step-1][0]-.9)+covers[f.state.step-1][1]}:{s:from+1,x:center(from+1)};
  f.tick=(x,s,dt)=>{
    burst.tick(dt);
    // Its call echoes through the tunnels long before she sees it.
    const calls=[194,212];
    if(mode!=='end'&&heard<2&&s>calls[heard]&&f.state.step===0){
      heard++;
      f.sound('stag',{gain:.6,far:.8,pan:.3});
      f.say(heard===1?'Auzi? Un răget lung, ca de vacă supărată. Ce o fi?':'E un cerb! Toamna, masculii „boncănesc”: așa se cheamă răgetul lor.',4.6);
      roar=1;
    }
    roar=mode==='end'?roar:Math.max(0,roar-dt*.8);
    const near=s>from;
    // The stag is not to hear her, and she is to hear him.
    f.quiet=heard>0;
    if(f.instruction!==text[mode]&&near&&text[mode])f.instruction=text[mode];
    f.pace=near?.56:1;
    f.back=near?1.4:0;f.up=near?-.5:0;
    left-=dt;
    if(mode==='end'){
      const t=5.2-left;
      up=chase(up,1,4,dt);
      roar=smooth(.8,1.5,t)*(1-smooth(4,4.8,t));
      if(turn<2&&t>[1,2.7][turn]){f.sound('stag',{rate:[1.03,.95][turn]});turn++;}
      model.animate(f.time,up,.2,roar,0);
      if(left<=0){f.view=null;f.next(4);}
      return;
    }
    if(back){
      // On tiptoe back to the last tree.
      back.t=Math.min(1,back.t+dt/1.1);
      const e=smooth(0,1,back.t);
      f.carry={s:lerp(back.from.s,back.to.s,e),x:lerp(back.from.x,back.to.x,e),turn:Math.PI};
      if(back.t===1){back=null;f.carry=null;worry=0;enter('graze',3);}
    }else if(!near){
      if(left<0)enter('graze',2.4);
    }else{
      if(left<=0){
        if(mode==='graze'){enter('listen',.85);f.sound('tick');}
        else if(mode==='listen')enter('look',[1.7,2.3,1.5,2][turn%4]);
        else{turn++;enter('graze',[3,2.3,3.3,2.6][turn%4]);}
      }
      for(const twig of sticks){
        if(twig.heard||f.jump>.15||Math.hypot(twig.s-s,twig.x-x)>.62)continue;
        twig.heard=true;
        f.sound('twig');
        burst.burst(twig.x,height(twig.s,twig.x),-twig.s,.5,8);
        f.say('Trosc! Ai călcat pe o creangă uscată. Oprește-te!',2.4);
        if(mode==='graze')enter('listen',.75);
      }
      const seen=mode==='look'&&(f.moving||f.jump>0);
      worry=clamp(worry+(seen?2.6:-.5)*dt,0,1);
      if(worry===1){
        f.sound('oops');
        f.say('Te-a zărit! Bubu se retrage în vârful picioarelor. Mergi doar când cerbul paște.',3.6);
        back={t:0,from:{s,x},to:checkpoint()};
        sticks.forEach(o=>{if(o.s>back.to.s)o.heard=false;});
      }else{
        const n=f.state.step,at=places[n]?.item??goal;
        if(Math.hypot(at.s-s,at.x-x)<1.35){
          if(n<3){f.next(4);f.say(['Bine ascunsă! Cerbul paște mai departe.','Și mai aproape! Ferește-te de crengile uscate de pe jos: trosnesc.','Încă puțin! De la următorul semn se vede cel mai bine.'][n],3.4);}
          else{
            mode='end';left=5.2;turn=0;
            ring.visible=goal.arrow.visible=false;
            f.instruction='Privește! Cerbul își cheamă cerboaicele.';
            f.view={wide:true,showPlayer:true,locked:true,aim(camera){
              const y=height(s,x),far=camera.aspect<.86?6.6:4.7,dx=deer.position.x-x,dz=deer.position.z+s,l=Math.hypot(dx,dz);
              camera.position.set(x-dx/l*far+1.5,y+2,-s-dz/l*far);
              camera.lookAt(x+dx*.62,y+1.75,-s+dz*.62);
            }};
          }
        }
      }
    }
    up=chase(up,mode==='graze'?0:mode==='listen'?.55:1,mode==='listen'?9:6,dt);
    ear=chase(ear,mode==='listen'?1:0,10,dt);
    alarm.root.visible=near&&worry>0;
    alarm.set(worry,worry>.6?0xe2542e:0xf0982c);
    model.animate(f.time,up,.55,roar,ear);
  };
  f.settle=()=>{
    alarm.root.visible=ring.visible=false;
    places.forEach(({ring:o})=>{o.visible=false;});
    // It lets her pass and grazes on, beside the trail.
    const x=center(S)-5.4;
    deer.position.set(x,height(S,x)-.02,-S);
  };
  // It stays there, grazing, and looks up now and then.
  f.animateScenery=time=>{const t=time%11;model.animate(time,smooth(7,7.6,t)*(1-smooth(9.6,10.4,t)),.55);};
}
