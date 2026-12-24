import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,line,mesh,mat,paint,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {hoop,puffs,smooth,clamp} from '../../mountain/three/play.js';
import {lump} from '../../mountain/three/winter.js';
import {center,height,dial} from './path.js';

// A clock laid on the meadow. Bubu walks round it and pushes the long hand:
// one whole turn is one hour, and the short hand creeps along.
const full=Math.PI*2,hand=3.75,near=.78;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const format=t=>{const m=Math.round(t);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0');};

export function giantClock(f,{now,walk}){
  const start=now[0]*60+now[1],goals=[start,start+60,start+walk],cx=center(dial.s),y=height(dial.s,cx);
  const root=group(f.root,cx,y,-dial.s);
  const face=paint(1024,1024,c=>{
    c.translate(512,512);
    c.fillStyle='#8b6a45';c.beginPath();c.arc(0,0,511,0,7);c.fill();
    c.fillStyle='#fbf3da';c.beginPath();c.arc(0,0,488,0,7);c.fill();
    c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<60;i++){
      c.save();c.rotate(i*Math.PI/30);
      c.fillStyle='#17332c';
      if(i%5)c.fillRect(-3,-482,6,20);else c.fillRect(-6,-482,12,42);
      c.restore();
    }
    for(let i=1;i<=12;i++){
      const a=i*Math.PI/6;
      c.fillStyle='#17332c';c.font='bold 92px sans-serif';
      c.fillText(String(i),338*Math.sin(a),-338*Math.cos(a)+6);
      // The minutes, smaller, next to their hour.
      c.fillStyle='#2468b8';c.font='bold 36px sans-serif';
      c.fillText(String(i===12?0:i*5),418*Math.sin(a),-418*Math.cos(a)+3);
    }
    c.strokeStyle='#e3d3a4';c.lineWidth=5;c.beginPath();c.arc(0,0,262,0,7);c.stroke();
  });
  const disc=mesh(root,new T.MeshLambertMaterial({map:face}),new T.CircleGeometry(dial.r,detail?96:40),0,.07,0);
  disc.rotation.x=-Math.PI/2;
  disc.receiveShadow=true;
  const edge=group(root);
  cylinder(edge,0x6f5233,0,-.06,0,dial.r+.03,dial.r+.1,.24,detail?96:40);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,q=ball(edge,i%3?0x8f9297:0xb5aa9a,(dial.r+.3)*Math.sin(a),.08,-(dial.r+.3)*Math.cos(a),.24,i%3?.16:.25,.21,lump(i,2,.2));
    q.rotation.y=a;
  }
  batch(edge);
  const wood=mat(0x2f6fc4),dark=mat(0x7a4326);
  // The long hand is a beam on a small wheel, at the height of her chest.
  const long=group(root),beam=group(long);
  box(beam,wood,0,.5,-hand*.5,.17,.2,hand,.04);
  for(const d of [-1,1])line(beam,wood,[[0,.5,-hand-.42],[d*.3,.5,-hand+.05]],.075,4);
  box(beam,wood,0,.5,-hand+.02,.62,.15,.12,.04);
  cylinder(beam,0x5a5f68,0,.3,-hand+.35,.035,.035,.42);
  const wheel=group(long,.0,.17,-hand+.35);
  mesh(wheel,0x33363c,new T.TorusGeometry(.13,.045,8,24));
  for(let i=0;i<3;i++){const s=box(wheel,0xb8bec8,0,0,0,.24,.03,.03);s.rotation.z=i*Math.PI/3;}
  batch(beam);
  // The short hand lies flat, so she can walk over it.
  const short=group(root);
  box(short,dark,0,.11,-1.05,.26,.05,2.1,.02);
  const tip=mesh(short,dark,new T.ConeGeometry(.3,.55,3),0,.11,-2.3);
  tip.rotation.set(-Math.PI/2,0,0);tip.scale.set(1,1,.09);
  const hub=group(root);
  cylinder(hub,0x5a3a22,0,.32,0,.3,.36,.6);
  cylinder(hub,0xe2a733,0,.66,0,.17,.24,.12);
  batch(hub);
  const ring=hoop(root,.7,0xffb52b,.04),stars=puffs(f.root,0xffd24b,16,.07);
  ring.position.y=.12;
  let t=start-10,still=0,told=0,ticks=0,pushed=0,win=0;
  f.begin=dial.s-7.5;
  f.reach=s=>Math.max(3.12,Math.abs(s-dial.s)<dial.r+1?dial.r+1.2:0);
  f.clock={goals,get t(){return t;},hand};
  const show=()=>{
    long.rotation.y=-full*(t%60)/60;
    short.rotation.y=-full*t/720;
    wheel.rotation.z=-t*1.1;
  };
  const tips=[
    'Acum e '+format(start)+', dar ceasul a rămas în urmă. Împinge limba mare, cea albastră, 10 minute înainte: până la '+Math.round(start%60/5)+'.',
    'Drumul până la cabană durează o oră și '+walk%60+' de minute. Întâi ora: împinge limba mare un tur întreg!',
    'Mai adaugă '+walk%60+' de minute și afli la ce oră ajungem.'
  ];
  f.refresh=()=>{
    const n=f.state.step;
    if(!win&&n)t=goals[n-1];
    show();
    f.set(tips[Math.min(n,2)],[],dial.s+dial.r+2,'Ceasul arată '+format(t));
  };
  f.interact=()=>{};
  f.tick=(x,s,dt)=>{
    stars.tick(dt);
    const n=f.state.step,ds=s-dial.s,dx=x-cx,r=Math.hypot(ds,dx),goal=goals[n];
    const wide=smooth(dial.r+4.5,dial.r+1.5,r);
    f.up=3.1*wide;f.back=2.4*wide;
    f.pace=1;
    if(win){
      win+=dt;
      if(win>1.3){win=0;f.next(3,[523,659,880][n]);}
      return;
    }
    const a=t%60/60*full,at=Math.atan2(dx,ds),off=wrap(at-a),gap=near/Math.max(r,.9);
    let moved=0;
    // She leans on the beam from either side, or jumps over it.
    if(r>.55&&r<hand+.75&&Math.abs(off)<gap&&f.jump<.35&&f.moving){
      moved=(off<0?1:-1)*(gap-Math.abs(off));
      const next=clamp(t+moved/full*60,start-40,start+walk+45);
      moved=next-t;
      t=next;
      pushed=.25;
      f.pace=.72;
    }else if(pushed>0){pushed-=dt;f.pace=.72;}
    show();
    if(Math.floor(t/5)!==ticks){if(ticks)f.tone(t%60<2.5||t%60>57.5?660:430,.05);ticks=Math.floor(t/5);}
    f.counter='Ceasul arată '+format(t);
    const h=hand-.7;
    // Where to push: behind the hand, close to its tip.
    ring.visible=Math.abs(goal-t)>2;
    const way=goal>t?-1:1,b=a+way*(near+.1)/h;
    ring.position.set(h*Math.sin(b),.12,-h*Math.cos(b));
    ring.scale.setScalar(1+.08*Math.sin(f.time*5));
    f.goal=pushed>0?null:{s:dial.s+h*Math.cos(b),x:cx+h*Math.sin(b)};
    still=f.moving?0:still+dt;
    if(Math.abs(goal-t)<2.6&&still>.35){
      t=goal;show();win=.01;
      f.counter='Ceasul arată '+format(t);
      const tipAt=[cx+hand*Math.sin(t%60/60*full),y+.6,-dial.s-hand*Math.cos(t%60/60*full)];
      stars.burst(...tipAt,.9,16);
      f.tone(784,.3);
      f.say(['Exact! E '+format(start)+'.','Un tur întreg: a trecut o oră! Uite, și limba mică s-a mutat cu un număr.','Ajungem la '+format(goal)+', cu mult înainte să se întunece!'][n],3);
      return;
    }
    if(still>1.4&&f.time>told&&r<dial.r+.5){
      told=f.time+5;
      const left=Math.round((goal-t)/5)*5;
      if(left<0)f.say('Ai trecut cu '+-left+' minute. Împinge limba înapoi, din partea cealaltă!',3);
      else if(left>0&&ticks!==Math.floor((n?goals[n-1]:start-10)/5))f.say('Mai sunt '+left+(left<20?' minute':' de minute')+'. Fiecare liniuță mică e un minut.',3);
    }
  };
  f.settle=()=>{ring.visible=false;t=goals[2];show();};
}
