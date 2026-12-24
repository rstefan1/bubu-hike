import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,mat,light,paint,batch,random,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {puffs,hoop,clamp,lerp,smooth,chase} from '../../mountain/three/play.js';
import {edelweiss} from './plants.js';
import {iceValley,basins,bend,floor} from './ice-valley.js';
import {center,height} from './path.js';

// Scratched rocks by the trail tell of the ice age. Bubu rides a glacier down
// the valley and digs the beds of three lakes, the sun melts the ice, and on
// the bare rock a seed of edelweiss takes root.
const total=5,X=center(196)+165,S=178,Y=height(S,X)+2;
const snowfalls=[[3,-1.8],[10.5,1.5],[19,.9],[26.5,-2.1],[35.5,2],[42.5,.4]];
const end=52,wide=3.6;
const rock=new T.DodecahedronGeometry(1,0),knob=new T.IcosahedronGeometry(1,1);

function scratched(){
  const map=paint(512,512,c=>{
    c.fillStyle='#a5a39c';c.fillRect(0,0,512,512);
    for(let i=0;i<1500;i++){c.fillStyle=['#ffffff38','#3a3d4230','#c9b99a40'][i%3];c.fillRect(random()*512,random()*512,3,3);}
    // All the scratches run the same way, as the ice did.
    for(let i=0;i<34;i++){
      const y=i*15+random()*8,a=random()*150,b=512-random()*150,w=1.5+random()*4;
      for(const [d,color] of [[0,'#55575c'],[w*.8,'#e2dfd6']]){
        c.strokeStyle=color;c.lineWidth=w*(d?.5:1);c.beginPath();c.moveTo(a,y+d);c.lineTo(b,y+d+random()*6);c.stroke();
      }
    }
  });
  return mat(0xffffff,map);
}
function hump(p,skin,w,h,l){
  const geo=new T.SphereGeometry(1,detail?28:14,detail?16:9,0,Math.PI*2,0,Math.PI*.56),v=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
    uv.setXY(i,.5+x*.48,.5+z*.48);
    v.setXYZ(i,x*w*(1+.06*Math.sin(z*5)),y*h*(1+.09*Math.sin(x*4+z*3)),z*l);
  }
  geo.computeVertexNormals();
  return mesh(p,skin,geo);
}

export function glacier(f){
  const skin=scratched();
  const first=f.at(178,2.55,'Atinge stânca',1.75,1.6),second=f.at(198,-2.6,'Privește valea',2.7,1.6),third=f.at(216.5,2.75,'Suflă sămânța',2.75,1.75);
  hump(first.model,skin,1.35,.95,1.1).rotation.y=.5;
  hump(group(first.model,1.2,0,-.9),skin,.9,.6,.8).rotation.y=.5;
  // The ice left this boulder standing on a smaller one.
  hump(second.model,skin,1.2,.6,1).rotation.y=.4;
  ball(second.model,0x7f7c78,.05,1.25,0,1.02,.78,.85,rock).rotation.y=.7;
  ball(second.model,0x96918a,-.35,.62,.35,.2,.16,.2,rock);
  // A ledge with a drift of snow, a bare slab and a crack with some soil.
  const side=1,ledge=group(third.model,.55,0,-.1);
  ledge.rotation.y=-side*Math.PI/2;
  for(const [x,y,z,w,h,l] of [[-1.35,.45,-.25,1,.78,.85],[0,.42,-.3,1.05,.78,.85],[1.35,.45,-.22,1,.78,.85],[.55,1.2,-1.35,1.4,.95,.75],[-.9,1.05,-1.3,1.1,.8,.75]])
    ball(ledge,x>0?0x9a978f:0x87857e,x,y,z,w,h,l,rock).rotation.y=x*2;
  ball(ledge,0xf6fafd,-1.3,1.12,.1,.62,.17,.5,knob);
  ball(ledge,0xe3edf5,-1.0,1.08,.36,.36,.12,.27,knob);
  const slab=hump(group(ledge,0,.93,.08),skin,.56,.24,.5);
  slab.rotation.y=Math.PI/2;
  const crack=group(ledge,1.3,1.1,.1);
  ball(crack,0x4a3423,0,-.02,0,.42,.1,.3,knob);
  for(let i=0;i<16;i++)ball(crack,[0x7a9b45,0x65853a][i%2],.4*Math.cos(i*2.4),.09,.28*Math.sin(i*2.4),.022,.13,.022,rock).rotation.z=.4*Math.sin(i);
  batch(crack);
  const blooms=[[0,0,.9],[-.24,.12,.62],[.25,.09,.7]].map(([x,z,k],i)=>{
    const o=group(ledge,1.3+x,1.08,.1+z);
    edelweiss(o);
    o.rotation.y=(i-1)*.3;
    return {o,k};
  });
  const seed=group(f.root);
  ball(seed,0x5b3b22,0,0,0,.035,.06,.035,knob);
  for(let i=0;i<14;i++){
    const a=i*2.4,r=.13*Math.sqrt((i+1)/14);
    const o=cylinder(seed,0xffffff,r*.5*Math.cos(a),.12,r*.5*Math.sin(a),.004,.004,.17,4);
    o.rotation.set(r*3.2*Math.sin(a),0,-r*3.2*Math.cos(a));
    ball(seed,0xffffff,r*Math.cos(a),.2,r*Math.sin(a),.03,.03,.03,knob);
  }
  batch(seed);
  const aim=hoop(f.root,.24,0xffd24b,.025);
  const chips=puffs(f.root,0xdfe9f2,26,.13),dust=puffs(f.root,0x8d8a86,22,.17);
  const press=f.hold('Sapă aici!'),blow=f.hold('');
  let valley=null,sky=null,mode='',phase='',time=0,head=0,x=0,size=.8,push=0,hits=0,warm=0,speed=0,back=null,u=0,start=null;
  let sx=0,sy=0,land=0,told=0,slip=0;
  const eye=new T.Vector3(),look=new T.Vector3(),b=()=>basins[Math.min(2,f.state.step)];
  f.begin=170;
  f.glacier={basins,get phase(){return phase;},get mode(){return mode;},get head(){return head;},get x(){return x;},get warm(){return warm;},get sx(){return sx;},get valley(){return valley;}};
  f.refresh=()=>{
    const n=f.state.step,count=n<3?n+'/3':'';
    blooms.forEach(({o,k})=>{o.visible=n>=total;o.scale.setScalar(k);});
    seed.visible=aim.visible=mode==='seed';
    press.action=phase==='dig'?'Sapă!':'';
    if(mode==='ride')return f.set(phase==='dig'?'Aici stânca e moale. Apasă de câteva ori: gheața sapă o groapă adâncă!':
      '← → condu ghețarul până la inelul auriu. Prinde ninsorile: din ele crește gheața. Ocolește stâncile tari!',phase==='dig'?[press]:[],first.s+1,count);
    if(mode==='melt')return f.set('Ține apăsat ↑ (sau joystickul în sus): soarele urcă și topește gheața.',[],second.s+1);
    if(mode==='seed')return f.set('← → du sămânța acolo unde poate prinde rădăcini.',[],third.s+1);
    if(n<3)f.set(n?'Ghețarul te așteaptă. Atinge iar stânca zgâriată!':'Cine a zgâriat stânca asta? Un ghețar: un râu de gheață, care curge foarte încet. Atinge stânca!',[first],first.s+1.2,count);
    else if(n===3)f.set('Un bolovan uriaș, adus de gheață și lăsat aici. Ce s-a întâmplat când s-a încălzit?',[second],second.s+1.2);
    else f.set('Gheața a plecat și a lăsat stânca goală. Oare ce poate crește aici?',[third],third.s+1.2);
  };
  function build(){
    valley??=iceValley(f.root,X,Y,S);
    if(!sky){
      sky=group(valley.root);
      const flakes=light(0xffffff);
      for(const [t,d] of snowfalls){
        const p=group(sky,bend(t)+d,floor(t),-t),cloud=group(p,0,5.4,0);
        for(const [a,c,r] of [[0,0,.95],[.95,.1,.7],[-.95,-.1,.72],[.4,.35,.7],[-.4,-.3,.65]])ball(cloud,0xe9f1f8,a,.12*Math.sin(a*5),c,r,r*.62,r*.8,knob);
        batch(cloud);
        const list=Array.from({length:detail?26:14},(_,i)=>{
          const o=ball(p,flakes,1.25*Math.cos(i*2.4)*Math.sqrt(((i*5)%13)/13),0,1.1*Math.sin(i*2.4)*Math.sqrt(((i*5)%13)/13),.055,.055,.055,rock);
          return {o,v:(i*.618)%1};
        });
        sky.userData[t]={p,list,cloud,t,x:bend(t)+d,left:1};
      }
      const sun=group(valley.root),blaze=light(0xffd65a),halo=light(0xfff1bd);
      blaze.fog=halo.fog=false;
      ball(sun,halo,0,0,-.4,2.7,2.7,.1,new T.SphereGeometry(1,24,12));
      ball(sun,blaze,0,0,0,2.1,2.1,.1,new T.SphereGeometry(1,24,12));
      sky.sun=sun;
      sky.ring=group(valley.root);
      hoop(sky.ring,2.35,0xffd24b,.09);
      const tip=mesh(sky.ring,light(0xffd24b),new T.ConeGeometry(.62,.95,5),0,3.3,0);
      tip.rotation.z=Math.PI;
    }
  }
  function open(kind){
    mode=kind;u=0;start=null;time=0;
    back={s:f.s,x:f.x,turn:f.heading};
    f.tone(300,.5,520);
  }
  function close(){
    mode='';phase='';
    f.view=null;f.carry=null;
    if(back)f.put(back.s,back.x,back.turn);
    back=null;
    if(valley)valley.root.visible=false;
    dispatchEvent(new Event('resize'));
  }
  const place=(kind,dt,camera)=>{
    // A short flight from the trail would cross the mountains, so it starts there.
    camera.position.copy(eye);
    camera.lookAt(look);
  };
  function ride(){
    build();
    open('ride');
    valley.root.visible=true;
    const n=f.state.step;
    size=.8+.1*n;speed=0;push=0;hits=0;
    // The way it has come so far is carved already.
    for(let t=-6;t<(n?basins[n-1].t+2:-1);t+=.5)valley.carve(n?lerp(bend(t),t<basins[n-1].t?basins.find(q=>q.t+3>t).x:basins[n-1].x,.7):bend(t),t,.95);
    for(let k=0;k<n;k++)valley.dig(k,1);
    valley.refresh();
    head=n?basins[n-1].t+2:-1;
    x=n?basins[n-1].x:bend(head);
    phase='slide';
    f.view={
      wide:true,showPlayer:true,exitLabel:'Coboară de pe ghețar',at:{s:S+head,x:X,light:60},leap(){if(phase==='dig')dig();},
      adjust(dx,dt,dy){
        if(phase!=='slide')return;
        const c=bend(head);
        speed=chase(speed,(dy<-.3?1.7:dy>.3?4.6:3.4)*(slip>0?.35:1),3,dt);
        x=clamp(x+dx*dt*3.5,c-wide,c+wide);
      },
      aim(camera){
        const tall=camera.aspect<.82,y=floor(head);
        eye.set(X+x*.62+bend(head)*.3,Y+y+(tall?8.4:6.3),-S-head+(tall?10.8:8.6));
        look.set(X+x*.72+bend(head+6)*.2,Y+y+(tall?.2:.5),-S-head-(tall?4:4.6));
        if(phase==='dig'||phase==='down'){look.z+=2.2;eye.y-=.5;}
        place('ride',0,camera);
      }
    };
    f.refresh();
  }
  function dig(){
    if(phase!=='dig'||push>.02)return;
    hits++;push=1;
    valley.dig(f.state.step,hits/4);
    valley.refresh();
    const q=b();
    dust.burst(X+q.x,Y+floor(q.t+q.r)+.3,-S-q.t-q.r*.9,1.5,14);
    chips.burst(X+x,Y+floor(head)+2.2,-S-head+1,.8,8);
    f.tone([130,120,110,98][hits-1],.35,60);
    if(hits<4)return f.say(['Scrrr! Gheața roade stânca.','Pietrele prinse în gheață zgârie ca șmirghelul.','Încă o dată!'][hits-1],1.6);
    phase='down';time=0;
    f.say('Ce groapă adâncă! Peste mii de ani, aici va fi Lacul '+q.name+'.',3.4);
  }
  function melt(){
    build();
    open('melt');
    valley.root.visible=true;
    sky.ring.visible=false;
    for(let t=-6;t<end;t+=.5){const q=basins.find(o=>o.t+3>t)??basins[2];valley.carve(lerp(bend(t),q.x,.7),t,1.05);}
    basins.forEach((_,k)=>valley.dig(k,1));
    valley.refresh();
    for(const o of valley.hard)o.o.visible=false;
    head=end;x=basins[2].x;size=1.1;warm=0;phase='sun';
    let hot=0;
    f.view={
      wide:true,exitLabel:'Înapoi la potecă',at:{s:S+30,x:X,light:60},
      adjust(dx,dt,dy){
        hot=chase(hot,phase==='sun'&&dy>.15?1:0,5,dt);
        warm=clamp(warm+hot*dt/7.5,0,1);
      },
      aim(camera){
        const tall=camera.aspect<.82,v=smooth(0,1,warm);
        eye.set(X+lerp(3.4,2.2,v)*(tall?.4:1),Y+(tall?8:3.8)-v*.8,-S-(tall?68:64)+v*2);
        look.set(X-.3,Y-6.8,-S-(tall?40:37));
        place('melt',0,camera);
      }
    };
    f.refresh();
  }
  function plant(){
    open('seed');
    phase='drift';sx=-.2;sy=2.95;land=0;
    const cam=new T.Vector3();
    f.view={
      wide:true,exitLabel:'Lasă sămânța',at:{s:third.s,x:third.x,light:110},
      adjust(dx,dt){if(phase==='drift')sx=clamp(sx+dx*dt*1.5,-1.75,1.75);},
      tap(px){if(phase==='drift')sx=clamp(sx+Math.sign(px)*.45,-1.75,1.75);},
      aim(camera){
        const tall=camera.aspect<.82;
        ledge.updateWorldMatrix(true,false);
        eye.copy(ledge.localToWorld(cam.set(.05,tall?2.75:2.45,tall?5.6:3.75)));
        look.copy(ledge.localToWorld(cam.set(.05,tall?1.75:1.72,0)));
        start??=camera.position.clone();
        if(u<1)eye.lerpVectors(start,eye,smooth(0,1,u));
        place('seed',0,camera);
      }
    };
    f.refresh();
  }
  f.interact=o=>{
    if(o===press)return dig();
    if(o===first)ride();
    else if(o===second)melt();
    else if(o===third)plant();
  };
  f.ready=o=>!mode||o===press&&phase==='dig';
  function sliding(dt){
    const q=b();
    slip=Math.max(0,slip-dt);
    if(phase==='slide'){
      const was=head;
      head=Math.min(end,head+speed*dt);
      x+=(bend(head)-bend(was))*.9;
      for(const o of valley.hard){
        const gap=x-o.x;
        if(o.hit||Math.abs(head-.6-o.t)>.7||Math.abs(gap)>1.9)continue;
        o.hit=true;slip=1.1;
        x+=Math.sign(gap||1)*.7;
        chips.burst(X+o.x,Y+floor(o.t)+1.4,-S-o.t,1.1,12);
        f.tone(110,.3,70);
        f.say('Stâncă tare! Gheața doar o lustruiește. Ocolește-o!',2.2);
      }
      for(const [t] of snowfalls){
        const c=sky.userData[t];
        if(c.left<1||Math.abs(head-1.2-c.t)>1||Math.abs(x-c.x)>1.75)continue;
        c.left=.99;size=Math.min(1.25,size+.09);
        f.tone(700,.12,980);
        f.say('Ninsoare! Ghețarul crește.',1.4);
      }
      if(head>q.t+.4&&Math.abs(x-q.x)<1.7){
        phase='dig';hits=0;push=0;
        f.tone(330,.2,250);
        return f.changed(0);
      }
      if(head>q.t+3.2){
        phase='retreat';
        f.miss('Ai trecut pe lângă stânca moale. Ghețarul se retrage și mai încearcă o dată!');
      }
    }else if(phase==='retreat'){
      head-=dt*6.5;
      x=chase(x,bend(head),2,dt);
      if(head<q.t-7.5){phase='slide';speed=0;for(const o of valley.hard)if(o.t>head)o.hit=false;}
    }else if(phase==='dig')x=chase(x,q.x,3,dt);
    else if(phase==='down'){
      time+=dt;
      if(time>1.5){
        phase='slide';speed=.6;hits=0;
        if(f.state.step===2){
          close();
          f.next(total,0);
          f.say('Trei gropi săpate în stâncă! Mergi mai sus, la bolovanul uriaș.',4);
          return;
        }
        f.next(total,0);
        return;
      }
    }
    if(Math.floor(f.time*8)!==Math.floor((f.time-dt)*8)&&valley.carve(x,head,size)){
      valley.refresh();
      if(phase==='slide')dust.burst(X+x+1.8*Math.sin(f.time*9),Y+floor(head)+.3,-S-head,.6,3);
    }
  }
  function falling(dt){
    // The seed swings down like a little parachute.
    if(phase==='drift'){
      sy-=dt*.52;
      sx=clamp(sx+dt*.2*Math.sin(f.time*1.7),-1.75,1.75);
      if(sy<1.24){
        phase='landed';time=0;
        land=sx>.72?1:sx<-.6?-1:0;
        if(land>0){f.tone(523,.3,784);f.say('Un pic de pământ într-o crăpătură, la soare. Aici prinde rădăcini!',3.6);}
        else{f.miss(land<0?'Brr, zăpadă! Aici sămânța îngheață. Vântul o ridică iar.':'Stânca lustruită e goală: rădăcinile n-au unde intra. Vântul o ridică iar.');f.say(f.message,3);}
      }
    }else{
      time+=dt;
      if(land<=0){
        if(time>1.1){sy=1.24+(time-1.1)*2.1;sx=chase(sx,0,1.6,dt);}
        if(sy>2.95){phase='drift';sy=2.95;}
      }else{
        sx=chase(sx,1.3,5,dt);sy=chase(sy,1.12,5,dt);
        blooms.forEach(({o,k},i)=>{
          const p=clamp((time-.9-i*.45)/1.5,0,1);
          o.visible=p>0;
          o.scale.set(k*Math.max(.01,p),k*Math.max(.01,p**.7),k*Math.max(.01,p));
        });
        if(time>1.2&&time-dt<=1.2)f.tone(587,.5,988);
        if(time>2.6&&time-dt<=2.6)f.say('Floarea de colț! O privim, dar nu o rupem niciodată.',3);
        if(time>5){close();return f.next(total,0);}
      }
    }
    const p=ledge.localToWorld(eye.set(sx,sy,.12));
    seed.position.copy(p);
    seed.rotation.set(.25*Math.sin(f.time*1.9),0,.3*Math.cos(f.time*1.7));
    seed.scale.setScalar(phase==='landed'&&land>0?Math.max(.01,1.5*(1-time)):1.5);
    // A ring below shows where it would land.
    aim.visible=phase==='drift';
    aim.position.copy(ledge.localToWorld(eye.set(sx,Math.abs(sx)<.6?1.23:1.27,.14)));
  }
  f.tick=(px,s,dt)=>{
    chips.tick(dt);dust.tick(dt);
    if(mode&&!f.view){close();return f.refresh();}
    if(!mode)return;
    u=Math.min(1,u+dt*1.3);
    if(mode==='seed')return falling(dt);
    push=Math.max(0,push-dt*2.4);
    if(mode==='ride'){
      sliding(dt);
      if(!mode)return;
      f.view.at.s=S+head;
      const press=Math.sin(Math.min(1,push)*Math.PI);
      valley.flow(head,x,size,press);
      valley.cover(head);
      valley.rubble(head,x,size,clamp(.2+head/45,0,1));
      const seat=head-2.5,y=Y+valley.surface(seat,head,size)-press*.5-.12;
      f.carry={s:S+seat,x:X+valley.at(seat+.6),y:y+.04*Math.sin(f.time*7)*(speed>1&&phase==='slide'?1:0),turn:Math.PI-.18*Math.sin(f.time*.8)};
      const q=b(),r=sky.ring;
      r.visible=phase!=='down';
      r.position.set(q.x,floor(q.t)+1.15+.08*Math.sin(f.time*4),-q.t);
      r.scale.setScalar(q.r/3.3*(1+.03*Math.sin(f.time*5)));
      for(const [t] of snowfalls){
        const c=sky.userData[t];
        c.p.visible=c.left>0&&t>head-9;
        if(c.left<1)c.left=Math.max(0,c.left-dt*.9);
        c.cloud.scale.setScalar(.35+.65*c.left);
        for(const k of c.list)k.o.position.y=5-((f.time*.42+k.v)%1)*4.7;
      }
      sky.sun.visible=false;
      return;
    }
    // Melting.
    const gone=smooth(.04,.94,warm);
    head=lerp(end,-8.5,gone);
    valley.flow(head,basins[2].x*(1-gone),lerp(1.1,.75,gone));
    // The rubble stays where the ice stood longest.
    valley.rubble(end,basins[2].x,1.05,1);
    valley.thaw(warm,head,f.time);
    sky.sun.visible=true;
    sky.sun.position.set(-2.6,lerp(-4,5,warm),-9);
    sky.sun.quaternion.setFromEuler(new T.Euler(0,Math.PI,0));
    for(const [t] of snowfalls)sky.userData[t].p.visible=false;
    const lake=basins.findIndex(q=>head<q.t-q.r&&head>q.t-q.r-5);
    if(lake>=0&&told!==lake+1){told=lake+1;f.tone([784,659,523][lake],.4);f.say('Apa umple groapa: '+['Lacul Bucura, cel mai mare lac de munte făcut de ghețari la noi!','Lacul Ana!','Lacul Lia!'][lake],3);}
    if(warm>=1&&phase==='sun'){phase='done';time=0;f.instruction='Așa s-au născut lacurile din Retezat.';}
    if(phase==='done'&&(time+=dt)>3){
      close();
      valley.dispose();valley=sky=null;
      f.next(total,0);
    }
  };
  f.settle=()=>{
    if(valley){valley.dispose();valley=sky=null;}
    seed.visible=aim.visible=false;
    blooms.forEach(({o,k})=>{o.visible=true;o.scale.setScalar(k);});
  };
}
