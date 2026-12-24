import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,line,mesh,mat,paint,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {surface} from '../../mountain/three/nature.js';
import {strip} from '../../mountain/three/water.js';
import {puffs,hoop,patch,chase,clamp,lerp,smooth} from '../../mountain/three/play.js';
import {center,height} from './path.js';

// After the rain the trail is all mud. Old trunks lie across it: Bubu jumps
// from one to the next, and meets those who live in dead wood.
// Each trunk is [from, to, left, right], then how high it is and what it does.
const mud=[372.3,432.6];
const trunks=[
  [373.8,378,-.75,.75],
  [380,383.8,.7,2.1,{guest:'salamander'}],
  [385.7,389.2,-1,.4],
  [391.2,392.7,-2.6,1.5,{guest:'fungus'}],
  [394.7,396.2,-1.1,2.8],
  [398.2,401.6,-.8,.7,{sinks:true}],
  [403.5,407.2,-2.3,-.9,{guest:'larva'}],
  [409.1,412.2,-.7,.8,{sinks:true}],
  [414.1,415.6,-1.6,2.3],
  [417.5,421.2,.6,2,{guest:'woodpecker'}],
  [423,424.8,-.9,.9,{top:.78}],
  [426.7,431,-.75,.75]
];
const story={
  salamander:'O salamandră! Ziua se ascunde sub buștenii umezi. Nu o atinge: pielea ei e otrăvitoare.',
  fungus:'Iasca e o ciupercă tare ca lemnul. Ea desface trunchiul mort și îl face din nou pământ.',
  larva:'În lemn trăiește larva croitorului alpin. Peste câteva veri iese un gândac albastru, cu antene lungi.',
  woodpecker:'Ciocănitoarea neagră! Caută în lemnul vechi furnici și larve.'
};
const order=['salamander','fungus','larva','woodpecker'];

function salamander(p){
  const o=group(p),skin=mat(0x15130f,null,.5),yellow=mat(0xf2c21d,null,.4);
  line(o,skin,[[0,.075,.26],[.02,.08,.05],[-.03,.075,-.16],[.05,.05,-.42],[.14,.03,-.62]],.062,14);
  ball(o,skin,0,.085,.34,.075,.05,.095);
  for(const d of [-1,1]){
    ball(o,yellow,d*.045,.125,.33,.024,.012,.034);
    ball(o,mat(0x050505,null,.8),d*.062,.11,.385,.014);
    for(const z of [.18,-.18])line(o,skin,[[d*.04,.07,z],[d*.15,.06,z+.05],[d*.19,.015,z+.1]],.022,5);
  }
  for(let i=0;i<8;i++)ball(o,yellow,.036*(i%2?1:-1)+.02*Math.sin(i),.125-.004*i,.22-i*.075,.026,.014,.038);
  o.scale.setScalar(1.55);
  return time=>{o.rotation.y=2.6+.12*Math.sin(time*1.6);o.position.y=.004*Math.sin(time*3);};
}
function fungus(p){
  const tones=[0x6f665d,0x9b8b78,0xc6b59a,0xe9dfca];
  for(let i=0;i<5;i++){
    const o=group(p,-1.4+i*.62,-.12+.09*(i%2),.68);
    tones.forEach((c,k)=>{ball(o,c,0,-.035*k,.02*k,.26-.045*(3-k)*.6,.05,.2-.012*(3-k));});
    o.scale.setScalar(1+.25*Math.sin(i*2));
  }
  return ()=>{};
}
function larva(p){
  ball(p,0x241710,0,.02,.02,.2,.2,.03);
  const o=group(p,0,.02,0);
  for(let i=0;i<7;i++)ball(o,i%2?0xf2e3b8:0xe6d19c,.03*Math.sin(i*.9),.02*Math.cos(i),.3-i*.085,.1-.004*i,.095-.004*i,.062);
  ball(o,0x7a4420,.01,.02,.37,.07,.065,.045);
  return time=>{o.position.z=-.16+.16*Math.sin(time*1.5);o.rotation.z=.2*Math.sin(time*1.1);};
}
function woodpecker(p){
  const dead=detail?surface('bark_willow'):mat(0xa39a8c);
  if(detail)dead.color.setRGB(2.7,2.55,2.3);
  cylinder(p,dead,0,1.7,0,.2,.3,3.6,12);
  ball(p,0x2a1c12,0,1.72,.235,.09,.12,.03);
  const o=group(p,0,1.42,.42),black=mat(0x17171b,null,.25);
  ball(o,black,0,0,0,.105,.2,.115).rotation.x=.12;
  ball(o,black,0,-.27,-.03,.05,.2,.03).rotation.x=-.2;
  const head=group(o,0,.21,.0);
  ball(head,black,0,.03,0,.075,.085,.095);
  ball(head,0xcc2420,0,.095,.01,.05,.03,.09);
  ball(head,0xf6f2df,.062,.04,-.045,.016);ball(head,0xf6f2df,-.062,.04,-.045,.016);
  const beak=mesh(head,0xe8e0c8,new T.ConeGeometry(.026,.2,6),0,.02,-.17);
  beak.rotation.x=-Math.PI/2;
  o.scale.setScalar(1.35);
  return time=>{const t=time%2.6;head.rotation.x=t<.9?.45*Math.abs(Math.sin(t*28)):-.15;};
}
const guests={salamander,fungus,larva,woodpecker};

export function logPath(f){
  const bark=detail?surface('bark_willow',0xffffff):mat(0x7d6d58),moss=[0x5c8a30,0x7da03f];
  if(detail)bark.color.setRGB(1.55,1.35,1.15);
  const cut=new T.MeshLambertMaterial({map:paint(256,256,c=>{
    c.fillStyle='#5b432c';c.fillRect(0,0,256,256);
    c.fillStyle='#d8b27a';c.beginPath();c.arc(128,128,116,0,7);c.fill();
    c.strokeStyle='#a8793f';
    for(let r=12;r<112;r+=11){c.lineWidth=2+r%3;c.beginPath();c.ellipse(128+r*.04,128,r,r*.95,.3,0,7);c.stroke();}
  })});
  const color=new T.Color(),wet=new T.Color(0x4a301c),dry=new T.Color(0x7a5534);
  strip(f.root,new T.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x55483a}),detail?16:8,detail?150:60,(u,v)=>{
    const s=lerp(mud[0]-.4,mud[1]+.4,v),edge=Math.sin(Math.PI*Math.min(1,Math.min(v,1-v)*22+.12)/2);
    const d=(u*2-1)*(3.75+.35*Math.sin(s*1.3))*edge,x=center(s)+d;
    color.copy(wet).lerp(dry,clamp(.5+.5*Math.sin(x*2.1+s)*Math.cos(s*1.7-x)+(Math.abs(d)>3?.4:0),0,1));
    return {xyz:[x,height(s,x)+(Math.abs(d)>3.4?-.03:.045+.015*Math.sin(x*5+s*3)),-s],st:[x,s],color};
  },true);
  // The sky shines in the puddles.
  for(let i=0;i<13;i++){
    const s=mud[0]+3+i*4.5,x=center(s)+(i%2?1:-1)*(1.7+.9*Math.sin(i*2.3));
    patch(f.root,0xbfcfcb,.55+.25*Math.sin(i*5),.3+.1*Math.sin(i*3),.38).position.set(x,height(s,x)+.075,-s);
  }
  const splash=puffs(f.root,0x5b3a20,26,.13),logs=trunks.map(([from,to,left,right,more={}],i)=>{
    const long=to-from>right-left,s=(from+to)/2,x=center(s)+(left+right)/2,top=more.top??.5,root=group(f.root,x,height(s,x),-s);
    const body=group(root),r=(long?right-left:to-from)/2*.98,l=(long?to-from:right-left)+.1;
    if(more.top){
      cylinder(body,bark,0,top/2-.1,0,r,r*1.12,top+.2,detail?22:10);
      const face=mesh(body,cut,new T.CircleGeometry(r*.99,detail?24:10),0,top+.004,0);
      face.rotation.x=-Math.PI/2;
    }else{
      // Half sunk in the mud, so only its back shows.
      const log=group(body,0,top-r,0);
      if(!long)log.rotation.y=Math.PI/2;
      const slope=long?Math.atan((height(to,x)-height(from,x))/(to-from)):0;
      log.rotation.x=slope;
      const o=cylinder(log,bark,0,0,0,r*.96,r,l,detail?20:9);
      o.rotation.x=-Math.PI/2;
      for(const e of [-1,1]){
        const face=mesh(log,cut,new T.CircleGeometry(r*.97,detail?20:9),0,0,e*(l/2+.004));
        if(e<0)face.rotation.y=Math.PI;
      }
      for(let k=0;k<(more.sinks?0:7);k++){
        const a=(k*1.7)%2-1,z=((k*.37)%1-.5)*l*.9;
        ball(log,moss[k%2],r*Math.sin(a)*.96,r*Math.cos(a)*.96,z,.2+.05*(k%3),.045,.26).rotation.z=-a;
      }
      const stub=cylinder(log,bark,r*.8,r*.55,l*.28,.05,.09,.5,6);
      stub.rotation.z=-.9;
    }
    batch(body);
    let live=null;
    if(more.guest){
      const [gx,gy,gz]={salamander:[-.35,top+.0,-1.2],fungus:[.2,.24,.02],larva:[.28,.2,l/2+.03],woodpecker:[1.55,-.1,-.9]}[more.guest];
      live=guests[more.guest](group(root,gx,gy,gz));
    }
    return {i,from,to,left,right,top,root,body,live,guest:more.guest,sinks:more.sinks,depth:0,s,x};
  });
  const on=(o,x,s)=>s>o.from-.12&&s<o.to+.12&&x-center(o.s)>o.left-.14&&x-center(o.s)<o.right+.14;
  const under=(x,s)=>logs.find(o=>on(o,x,s));
  f.floor=(x,s)=>{const o=under(x,s);return o?Math.max(0,o.top-o.depth):0;};
  const spots=order.map(name=>logs.find(o=>o.guest===name)).map(o=>({...f.at(o.s,o.x-center(o.s),'',1.8,1.2),log:o}));
  const items=spots.map(o=>{o.arrow.visible=false;return o;}),end=f.at(434.2,0,'',1.6,1);
  const ring=hoop(f.root,.5,0xffd24b,.04);
  let safe=null,back=null,falls=0;
  f.logs=logs;
  f.begin=mud[0]-4;
  f.refresh=()=>{
    const n=f.state.step;
    f.set(['Potecă plină de noroi! Sari din buștean în buștean.','Mai departe! Cine mai trăiește în lemnul vechi?','Doi bușteni plutesc: când te urci pe ei, se scufundă. Nu te opri!',
      'Ascultă! Cineva ciocănește în lemn, mai în față.','Încă trei sărituri și ești pe uscat!'][n],[items[n]??end],452,n+'/5');
  };
  f.interact=()=>{};
  f.tick=(x,s,dt)=>{
    f.back=1.2;f.up=.7;
    splash.tick(dt);
    for(const o of logs){
      o.live?.(f.time);
      if(!o.sinks)continue;
      const stands=!f.jump&&!back&&on(o,x,s);
      const was=o.depth;
      o.depth=clamp(o.depth+(stands?.28:-.35)*dt,0,.6);
      o.body.position.y=-o.depth+.02*Math.sin(f.time*2+o.i);
      if(stands&&was<.02&&o.depth>=.02)f.tone(170,.25,120);
    }
    const next=logs.find(o=>o.from>s-.2&&!on(o,x,s));
    ring.visible=!!next&&s>mud[0]-4;
    if(next){
      const rs=clamp(s+2.6,next.from+.6,(next.from+next.to)/2);
      ring.position.set(next.x,height(rs,next.x)+next.top-next.depth+.04,-rs);
      f.goal={s:rs,x:next.x};
    }else f.goal=null;
    if(back){
      back.t=Math.min(1,back.t+dt/.75);
      const e=smooth(0,1,back.t),bs=lerp(back.s,back.to.s,e),bx=lerp(back.x,back.to.x,e);
      f.carry={s:bs,x:bx,y:lerp(height(back.s,back.x),height(back.to.s,back.to.x)+back.to.top,e)+1.1*Math.sin(Math.PI*e)};
      if(back.t===1){back=null;f.carry=null;}
      return;
    }
    if(f.jump)return;
    const here=under(x,s);
    if(here&&here.top-here.depth>.04){
      safe=here;
      const n=f.state.step;
      if(items[n]?.log===here){
        f.next(5,[523,587,659,784][n]);
        f.say(story[here.guest],6);
      }
      return;
    }
    if(s>mud[1]){if(f.state.step===4)f.next(5);return;}
    if(s<mud[0])return;
    // Squelch! She hops back to the last trunk that held her.
    const last=here?logs[Math.max(0,here.i-1)]:safe??[...logs].reverse().find(o=>o.to<s);
    const to=last?{s:last.sinks?logs[last.i-1].s:last.s,x:last.sinks?logs[last.i-1].x:last.x,top:last.sinks?logs[last.i-1].top:last.top}:{s:mud[0]-1,x:center(mud[0]-1),top:0};
    splash.burst(x,height(s,x)+.1,-s,1.15);
    f.tone(130,.35,70);
    f.say(['Fleosc! Noroi până la genunchi. Ia-ți avânt și sari din mers.','Fleosc! Sari chiar de la capătul bușteanului.','Fleosc! Uită-te la inelul auriu: acolo aterizezi.'][falls++%3],2.6);
    back={t:0,s,x,to};
  };
  f.settle=()=>{ring.visible=false;logs.forEach(o=>{o.depth=0;o.body.position.y=0;});};
  f.animateScenery=time=>logs.forEach(o=>o.live?.(time));
}
