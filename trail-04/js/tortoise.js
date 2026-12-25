import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,mesh,mat,paint,line,light,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {crown} from '../../mountain/three/autumn.js';
import {puffs,patch,meter,chase,clamp} from '../../mountain/three/play.js';
import {center,height} from './path.js';

// Hermann's tortoise: a high yellow shell with black blotches.
function tortoise(parent){
  const root=group(parent),body=group(root);
  const map=paint(512,256,c=>{
    c.fillStyle='#c9a53f';
    c.fillRect(0,0,512,256);
    for(let row=0;row<4;row++)for(let i=0;i<10;i++){
      const w=51.2,x=(i+(row%2?.5:0))*w,y=row*44-14;
      const g=c.createRadialGradient(x+w/2,y+24,2,x+w/2,y+24,30);
      g.addColorStop(0,'#e0c25a');g.addColorStop(.62,'#b8902f');g.addColorStop(1,'#5b4218');
      for(const at of [x,x-512]){
        c.save();c.translate(at-x,0);
        c.fillStyle=g;c.fillRect(x+1.5,y+1.5,w-3,41);
        c.fillStyle='#2b2113';
        c.beginPath();c.ellipse(x+w*.34,y+26,8,13,.4,0,7);c.fill();
        c.beginPath();c.ellipse(x+w*.72,y+17,6,9,-.5,0,7);c.fill();
        c.restore();
      }
    }
    c.fillStyle='#6b4f20';c.fillRect(0,150,512,8);
  });
  const dome=new T.SphereGeometry(1,28,18);
  ball(body,mat(0xffffff,map),0,.3,0,.47,.41,.56,dome);
  ball(body,0x8f7330,0,.27,0,.52,.1,.61,dome);
  ball(body,0xb59a4e,0,.21,0,.42,.1,.5,dome);
  const skin=0x77693f,dark=0x4b4229;
  const neck=group(root,0,.27,.44);
  ball(neck,skin,0,0,.1,.09,.09,.17);
  ball(neck,skin,0,.045,.29,.115,.1,.135);
  ball(neck,0x9a8a55,0,.005,.345,.085,.055,.09);
  for(const d of [-1,1]){
    ball(neck,0x14100a,d*.088,.075,.345,.026,.028,.026);
    ball(neck,0xffffff,d*.1,.086,.362,.007);
  }
  const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([d,e])=>{
    const leg=group(root,d*.36,.2,e*.36);
    ball(leg,skin,d*.05,-.06,0,.115,.15,.12);
    ball(leg,dark,d*.07,-.17,.05,.1,.05,.12);
    for(let i=-1;i<2;i++)ball(leg,0xd8cba0,d*.07+i*.05,-.18,.16,.017,.017,.03);
    return leg;
  });
  ball(root,skin,0,.19,-.6,.04,.04,.09);
  // out: 0 hidden in the shell, 1 looking around. step moves the legs.
  return {root,animate(time,out,step){
    neck.position.z=.2+.24*out;
    neck.scale.setScalar(.6+.4*out);
    neck.rotation.set(-.12*out+.05*Math.sin(time*2),.3*out*Math.sin(time*.9)*(1-step),0);
    body.position.y=-.09*(1-out)+.012*step*Math.sin(time*9);
    legs.forEach((leg,i)=>{
      const phase=time*5+(i===0||i===3?0:Math.PI);
      leg.scale.setScalar(.45+.55*out);
      leg.rotation.x=.45*step*Math.sin(phase);
      leg.position.y=.2-.04*(1-out)+.04*step*Math.max(0,Math.cos(phase));
    });
  }};
}

// A bough the wind broke off, with all its leaves: it shades the trail.
function bough(parent,foliage,r,turn){
  const root=group(parent);
  root.rotation.y=turn;
  for(let i=0;i<5;i++){
    const a=i*1.26,h=r*(.8+.16*(i%3));
    line(root,0x5d4a38,[[-.5*r*Math.cos(a),.02,-.5*r*Math.sin(a)],[0,.3*r,0],[.75*r*Math.cos(a),h,.75*r*Math.sin(a)]],.045,6);
  }
  if(detail)for(let i=0;i<5;i++){
    const o=mesh(root,foliage,new T.PlaneGeometry(2.5*r,1.85*r),0,.78*r,0);
    o.rotation.set((i%2?1:-1)*.16,i*Math.PI/5,.12*Math.sin(i*3));
  }
  else for(let i=0;i<9;i++){
    const a=i*2.4,q=r*.21*Math.sqrt(i);
    ball(root,[0xe08a2c,0xc9622a,0xf0b23c][i%3],q*Math.cos(a),r*(.95-.05*i),q*Math.sin(a),r*.42,r*.32,r*.42);
  }
  return root;
}

// The boughs, as [along the trail, across, size], in the order she meets them.
const groups=[[[134,.35,1.05]],[[142,-.55,1.05],[144.6,.6,1.1]],[[152,-.2,1.35],[153.4,1.35,.95]],[[160.5,.9,1.05],[162,-.8,1.2],[163.8,.4,1.05]]];
const begin=[127,137.5,147.5,156.5],finish=169,cover=1.5;

export function tortoisePath(f){
  const foliage=detail?crown():null,dust=puffs(f.root,0xd9762c,20,.1),spray=puffs(f.root,0xd8fbf6,16,.1);
  const stop=f.at(begin[f.state.step]??finish,0,'',2.3,0),pet=tortoise(stop.model);
  pet.root.rotation.y=Math.PI;
  pet.root.scale.setScalar(1.3);
  const power=meter(stop.model,0xffc23a,1.5);
  power.root.position.y=1.65;
  const sun=group(power.root,-1.08,0,.03);
  mesh(sun,light(0xffc23a),new T.CircleGeometry(.17,16));
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,ray=mesh(sun,light(0xffc23a),new T.PlaneGeometry(.045,.12),.26*Math.sin(a),.26*Math.cos(a),0);
    ray.rotation.z=-a;
  }
  const boughs=groups.flatMap((list,n)=>list.map(([s,d,r],i)=>{
    const x=center(s)+d,root=bough(f.root,foliage,r,n*2+i),shade=patch(f.root,0x241d2c,r*1.45,r*1.45,.55);
    return {n,s,x,r,root,shade,fall:0,off:false,speed:0};
  }));
  const pose=o=>{
    const y=height(o.s,o.x);
    o.root.position.set(o.x,(o.off&&o.x<center(o.s)?height(o.s,center(o.s)-3.3):y)-o.fall,-o.s);
    o.shade.position.set(o.x,y+.06,-o.s);
    o.shade.visible=!o.off;
  };
  // Off the trail: over the edge to the river, or to the foot of the cliff.
  const aside=o=>{
    o.off=true;
    const left=o.x<center(o.s);
    o.x=center(o.s)+(left?-4.9:3.95);
    if(left){o.fall=9;o.root.visible=false;}
  };
  for(const o of boughs){
    if(o.n<f.state.step)aside(o);
    pose(o);
  }
  const shell={x:stop.x,s:stop.s,r:.5};
  f.solid=[shell];
  let at=stop.s,charge=.7,walk=0,out=.7,shy=0,told=0;
  // A practice run comes up from afar too, so the tortoise is not startled.
  f.begin=111;
  f.boughs=boughs;f.pet=stop;
  const place=()=>{
    stop.s=shell.s=at;stop.x=shell.x=center(at);
    stop.model.position.set(stop.x,height(at,stop.x)+.02,-at);
    pet.root.rotation.y=Math.PI-Math.atan(center(at+.5)-center(at-.5));
  };
  const text=['Țestoasa merge doar la soare: el e bateria ei! Aleargă înainte și împinge creanga care ține umbră pe potecă.',
    'Încă două crengi! Împinge-le de pe potecă, ca să treacă soarele.','Creanga asta e mai mare. Împinge-o până la margine!',
    'Ultimele crengi! Fă-i țestoasei drum însorit până la stânci.'];
  f.refresh=()=>{
    f.set(text[f.state.step],[stop],171.5,f.state.step+'/4');
    stop.arrow.visible=false;
  };
  f.interact=()=>{};
  f.tick=(x,s,dt)=>{
    f.back=2.6;f.up=1.5;
    dust.tick(dt);spray.tick(dt);
    let pushing=false;
    for(const o of boughs){
      if(o.off){
        // The last push carries it over the edge.
        const end=center(o.s)+(o.x<center(o.s)?-4.7:3.95);
        if(o.x!==end&&o.root.visible){o.x+=clamp(end-o.x,-5*dt,5*dt);pose(o);}
        if(o.root.visible&&o.fall>0&&o.fall<9){
          o.speed+=12*dt;o.fall+=o.speed*dt;
          o.root.rotation.z+=dt;
          if(o.fall>=5){
            o.fall=9;o.root.visible=false;
            spray.burst(o.x-1.5,height(o.s,center(o.s)-3.3)-4,-o.s,1.7);
            f.sound('splash',{at:o,far:.4,gain:1.3});
          }
          pose(o);
        }
        continue;
      }
      const ds=o.s-s,dx=o.x-x,far=Math.hypot(ds,dx);
      if(f.moving&&far<o.r+.42&&f.jump<.5){
        // It slides across the trail, away from her.
        const way=Math.abs(dx)>.08?Math.sign(dx):Math.sign(o.x-center(o.s))||1;
        o.x+=way*dt*(3.3-o.r*.7);
        o.root.rotation.y+=way*dt*1.4;
        pushing=true;
        f.sound('rustle',{gain:.6});
        if(Math.random()<dt*4)dust.burst(o.x,height(o.s,o.x)+.5,-o.s,.5,4);
        const d=o.x-center(o.s);
        if(Math.abs(d)>2.45){
          o.off=true;
          f.sound(d<0?'whoosh':'thud');
          dust.burst(o.x,height(o.s,o.x)+.6,-o.s,1);
          if(d<0){o.fall=.01;o.speed=0;}
        }
        pose(o);
      }
    }
    f.pace=chase(f.pace??1,pushing?.5:1,9,dt);
    const shaded=boughs.find(o=>!o.off&&Math.hypot(o.s-at,o.x-center(at))<o.r*1.45+.1);
    charge=clamp(charge+(shaded?-.7:.6)*dt,0,1);
    // She is protected: too close, and she hides in her shell.
    shy=Math.hypot(at-s,stop.x-x)<1.15?1.1:Math.max(0,shy-dt);
    if(shy===1.1&&f.time>told){f.say('Prea aproape! Țestoasa s-a ascuns în carapace. Fă-i loc.',2.6);told=f.time+3;}
    const awake=charge>.12&&!shy&&s>108;
    walk=chase(walk,awake?1:0,5,dt);
    out=chase(out,awake?1:shy?0:.35,5,dt);
    at=Math.min(finish,at+walk*dt*1.75*(charge>.5?1:.55+.9*charge));
    if(shaded&&charge<.13&&f.time>told){f.say('E la umbră și i s-a terminat bateria. Împinge creanga de lângă ea!',3);told=f.time+4;}
    power.set(charge,charge<.3?0xe2542e:charge<.6?0xf0982c:0xffc23a);
    place();
    pet.animate(f.time,out,walk);
    const next=boughs.find(o=>!o.off&&o.s>at-1.5);
    f.goal=next?{x:next.x,s:next.s}:stop;
    if(next&&Math.hypot(next.x-x,next.s-s)<2)f.goal={x,s};
    const n=f.state.step;
    if(n<3&&at>begin[n+1]){f.next(4);f.say('Merge mai departe! Uite cum i se umple bateria la soare.',3);}
    else if(at===finish)f.next(4);
  };
  place();
  pet.animate(0,.7,0);
  f.settle=()=>{
    at=finish;
    place();
    stop.x=center(at)+3.1;
    stop.model.position.set(stop.x,height(at,stop.x)+.02,-at);
    pet.root.rotation.y=-Math.PI/2;
    power.root.visible=false;
    for(const o of boughs)if(!o.off){aside(o);pose(o);}
  };
  f.animateScenery=time=>pet.animate(time,1,0);
}
