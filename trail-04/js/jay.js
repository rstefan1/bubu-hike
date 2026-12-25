import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,mesh,light,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {crown} from '../../mountain/three/autumn.js';
import {puffs,hoop,chase,clamp} from '../../mountain/three/play.js';
import {center,height,beu} from './path.js';

// A Eurasian jay: pinkish brown, black tail, a barred blue patch on the wing.
function jay(parent){
  const root=group(parent),body=group(root),coat=0xbd8a72,black=0x1d1b1e,white=0xf5efe6,blue=0x3a8fe6;
  ball(body,coat,0,0,0,.2,.19,.34).rotation.x=-.3;
  ball(body,coat,0,.05,.16,.17,.17,.2);
  ball(body,white,0,.02,-.3,.12,.09,.14);
  ball(body,black,0,-.02,-.55,.085,.03,.3);
  const head=group(body,0,.2,.29);
  ball(head,coat,0,0,0,.145,.14,.155);
  for(let i=-2;i<3;i++)ball(head,i%2?black:white,i*.028,.125,-.01,.012,.03,.085).rotation.x=-.3;
  for(const d of [-1,1]){
    ball(head,black,d*.075,-.062,.105,.035,.028,.085);
    ball(head,0x9fd4f2,d*.118,.035,.075,.034,.034,.03);
    ball(head,0x0c0c10,d*.133,.036,.083,.021,.021,.02);
  }
  ball(head,white,0,-.09,.07,.07,.05,.08);
  const beak=mesh(head,black,new T.ConeGeometry(.045,.19,7),0,-.01,.21);
  beak.rotation.x=Math.PI/2;
  const acorn=group(head,0,-.045,.31);
  acornShape(acorn,.6);
  const wings=[-1,1].map(d=>{
    const wing=group(body,d*.15,.09,.06);
    ball(wing,coat,d*.13,0,0,.17,.035,.16);
    ball(wing,black,d*.33,0,-.1,.2,.026,.15);
    ball(wing,white,d*.29,.012,-.05,.1,.026,.075);
    for(let i=0;i<5;i++)ball(wing,i%2?0x173b78:blue,d*(.17+i*.036),.028,.075,.016,.02,.055);
    batch(wing);
    return wing;
  });
  for(const d of [-1,1])cylinder(body,0x8a6a55,d*.07,-.24,.03,.012,.014,.18,5);
  head.remove(acorn);
  batch(head);
  head.add(acorn);
  return {root,acorn,animate(time,flying,peck){
    wings.forEach((wing,i)=>{
      const d=i?1:-1;
      wing.rotation.z=flying?d*(.15+.95*Math.sin(time*17)):-d*1.25;
      wing.rotation.y=flying?0:d*.95;
    });
    head.rotation.x=peck?.75+.5*Math.sin(time*13):.12*Math.sin(time*2.3);
    body.rotation.x=flying?.12:peck?.42:-.12;
  }};
}
function acornShape(p,k=1){
  ball(p,0x9a6a2c,0,0,0,.075*k,.11*k,.075*k);
  ball(p,0x5f4a2b,0,.07*k,0,.085*k,.055*k,.085*k);
  cylinder(p,0x5f4a2b,0,.135*k,0,.01*k,.014*k,.06*k,5);
}
function sapling(p){
  cylinder(p,0x7a5a34,0,.42,0,.018,.035,.86,7);
  for(let i=0;i<9;i++){
    const a=i*2.4,y=.3+i*.075,o=ball(p,i%3?0x7da03f:0x5c8a30,.17*Math.cos(a),y,.17*Math.sin(a),.16,.02,.075);
    o.rotation.set(0,-a,.35);
  }
}

// A young oak: it grows from nothing to a little over Bubu's height.
function oak(p,foliage){
  const tree=group(p);
  cylinder(tree,0x7a644a,0,1.05,0,.06,.13,2.1,8);
  if(detail)for(let k=0;k<3;k++)mesh(tree,foliage,new T.PlaneGeometry(3.3,3.3),0,2.25,0).rotation.y=k*Math.PI/3;
  else for(let k=0;k<5;k++)ball(tree,k%2?0xb9a23c:0x8f9a3a,.55*Math.cos(k*1.26),2+k*.22,.55*Math.sin(k*1.26),.8,.66,.8);
  return tree;
}

// Clearings without oaks and acorns on the way to them, as [along, across].
const clearings=[[295,-3.3],[306,3.2],[317,-3.2],[328,3.4],[339,-3.3]];
const treats=[[287.5,.4,3.2],[298,-.8,3.9],[309,.9,2.6],[320,-.6,3.8],[331,.8,2.9]];
const P=281,first=283.5,last=343,wide=1.95,speed=3.7,fall=8.5;

export function jayFlight(f){
  const foliage=detail?crown((lit,u,v)=>[42+lit*16+u*8,48+v*16,24+lit*34]):null;
  const dust=puffs(f.root,0xd99a3c,18,.09),spray=puffs(f.root,0xd8fbf6,14,.09),gold=0xffd24b;
  const post=f.at(P,1.5,'Zboară cu gaița',2.15,1.7),end=f.at(342,0,'',1.5,1.5);
  cylinder(post.model,0x7a5a3c,0,.55,0,.34,.42,1.1,12);
  cylinder(post.model,0xcfa672,0,1.11,0,.33,.33,.03,12);
  const drop=f.hold('Lasă ghinda'),flyer=group(f.root),bird=jay(flyer);
  flyer.scale.setScalar(1.35);
  const planted=new Set(Array.isArray(f.state.done)?f.state.done:[]);
  const fields=clearings.map(([s,d],i)=>{
    const x=center(s)+d,root=group(f.root,x,height(s,x),-s);
    ball(root,0x8fae3e,0,-.05,0,wide,.2,wide);
    for(let k=0;k<11;k++){
      const a=k*2.4,r=.5*Math.sqrt(k)*.95,o=ball(root,k%3?0xa9c653:0x6f9434,r*Math.cos(a),.2,r*Math.sin(a),.05,.17,.05);
      o.rotation.z=.4*Math.sin(k*3);
    }
    const ring=hoop(root,wide,gold,.055),young=group(root,0,.1,0),tree=oak(root,foliage);
    ring.position.y=.2;
    sapling(young);
    tree.position.y=.05;
    return {i,s,x,root,ring,young,tree,grown:0};
  });
  const snacks=treats.map(([s,d,up])=>{
    const x=center(s)+d,o=group(f.root,x,height(s,x)+up,-s);
    mesh(o,light(gold),new T.TorusGeometry(.62,.035,6,28));
    acornShape(group(o),2.4);
    return {s,x,up,o,left:true};
  });
  const nuts=Array.from({length:3},()=>{const o=group(f.root);acornShape(o,1.8);o.visible=false;return {o,vy:0};});
  const aim=hoop(f.root,.42,0xffffff,.05);
  const show=()=>fields.forEach(o=>{
    const on=planted.has(o.i);
    o.young.visible=on&&!o.grown;
    o.ring.visible=!on&&f.state.step<5;
    o.tree.visible=o.grown>0;
    o.tree.scale.setScalar(Math.max(.01,o.grown));
  });
  const fly={s:P,x:0,alt:3,vx:0,vy:0,load:1,eyeX:0,at:{s:P,x:0}};
  f.fly=fly;f.fields=fields;f.planted=planted;f.snacks=snacks;
  const target=()=>fly.s+speed*Math.sqrt(2*Math.max(.5,fly.alt)/fall);
  const under=(s,x)=>fields.find(o=>!planted.has(o.i)&&Math.hypot(o.s-s,o.x-x)<wide);
  function start(){
    Object.assign(fly,{s:first,x:center(first),alt:3,vx:0,vy:0,eyeX:center(first),load:Math.max(1,fly.load)});
    snacks.forEach(o=>{o.left=o.o.visible=true;});
  }
  f.refresh=()=>{
    const n=f.state.step;
    show();
    post.model.visible=true;
    aim.visible=!!f.view;
    if(n>=5){
      snacks.forEach(({o})=>{o.visible=false;});
      f.set('Imaginează-ți că trec ani! Mergi mai departe și privește cum cresc stejarii gaiței.',[end],343,'5/6');
      return;
    }
    if(f.view)f.set('Prinde ghinde din aer. Când inelul alb ajunge într-o poiană, lasă ghinda!',[drop],P+1,'');
    else f.set('O gaiță pregătește provizii pentru iarnă. Ajut-o să ascundă ghinde în cele 5 poieni!',[post],P+1,n+'/5');
  };
  f.interact=()=>{
    if(!f.view){
      start();
      f.view={
        wide:true,showPlayer:true,exitLabel:'Lasă gaița să se odihnească',at:fly.at,
        adjust(dx,dt,dy){
          fly.vx=chase(fly.vx,dx*5.4,6,dt);
          fly.vy=chase(fly.vy,dy*3.1,6,dt);
          fly.x=clamp(fly.x+fly.vx*dt,center(fly.s)-5,center(fly.s)+5);
          fly.alt=clamp(fly.alt+fly.vy*dt,1.5,5.2);
        },
        aim(camera){
          const y=height(fly.s,center(fly.s))+fly.alt,far=camera.aspect<.86?4.3:3.4;
          camera.position.set(fly.eyeX,y+.95,-fly.s+far);
          camera.lookAt(fly.eyeX+(center(fly.s+7)-center(fly.s))*.5,y-1.15,-fly.s-6);
        }
      };
      f.sound('jay');f.sound('wings');
      return f.refresh();
    }
    if(!fly.load)return f.miss('Gușa gaiței e goală. Prinde întâi o ghindă din aer!');
    const nut=nuts.find(o=>!o.o.visible);
    if(!nut)return;
    fly.load--;
    nut.vy=0;
    nut.o.visible=true;
    nut.o.position.copy(flyer.position);
    f.sound('toss',{gain:.7});
  };
  f.tick=(x,s,dt)=>{
    dust.tick(dt);spray.tick(dt);
    const flying=!!f.view;
    if(f.state.step>=5){
      // Years pass while Bubu walks by.
      for(const o of fields)if(o.grown<1&&(o.grown||o.s-s<7)){
        if(!o.grown){f.sound('grow',{rate:.88+.06*o.i});dust.burst(o.x,height(o.s,o.x)+.3,-o.s,1);}
        o.grown=Math.min(1,o.grown+dt*.75);
        show();
      }
      if(s>341&&fields.every(o=>o.grown===1))return f.next(6);
    }
    if(!flying){
      flyer.position.set(post.x,height(P,post.x)+1.5,-P);
      flyer.rotation.set(0,.5,0);
      bird.acorn.visible=true;
      bird.animate(f.time,false,f.time%5>4);
      aim.visible=false;
      return;
    }
    fly.s+=speed*dt;
    fly.eyeX=chase(fly.eyeX,fly.x,5,dt);
    fly.at.s=fly.s;fly.at.x=center(fly.s);
    const ground=height(fly.s,center(fly.s));
    flyer.position.set(fly.x,ground+fly.alt,-fly.s);
    flyer.rotation.set(-.06*fly.vy,Math.PI-.06*fly.vx,.09*fly.vx,'YXZ');
    bird.acorn.visible=fly.load>0;
    bird.animate(f.time,true);
    for(const o of snacks){
      o.o.rotation.y=.5*Math.sin(f.time*2+o.s);
      if(!o.left||Math.hypot(o.s-fly.s,o.x-fly.x)>1.15||Math.abs(height(o.s,o.x)+o.up-ground-fly.alt)>1.15)continue;
      o.left=o.o.visible=false;
      fly.load++;
      f.sound('pop',{rate:1.2});
    }
    const spot=target(),ax=clamp(fly.x,center(spot)-5.4,center(spot)+5.4),hit=under(spot,ax);
    aim.position.set(ax,height(spot,ax)+.3,-spot);
    aim.material.color.set(hit?gold:0xffffff);
    aim.scale.setScalar(hit?1.5+.15*Math.sin(f.time*12):1);
    for(const nut of nuts){
      if(!nut.o.visible)continue;
      const p=nut.o.position;
      nut.vy-=fall*dt;
      p.y+=nut.vy*dt;p.z-=speed*dt;
      nut.o.rotation.x+=dt*6;
      const at=-p.z,floor=height(at,p.x);
      if(p.y>floor+.1)continue;
      nut.o.visible=false;
      const field=under(at,p.x);
      if(field){
        planted.add(field.i);
        f.state.done=[...planted];
        dust.burst(p.x,floor+.2,p.z,1.1);
        if(planted.size===5){f.view=null;f.next(6);f.say('Toate cele 5 poieni au ghinde! Gaița va găsi iarna multe, dar pe unele le va uita.',5);return;}
        f.sound('thud',{gain:.4});
        f.next(6);
        f.say(['Direct în poiană!','Bravo! Încă una ascunsă.','Ce ochi bun!','Aproape gata!'][planted.size-1]);
        continue;
      }
      const river=Math.abs(p.x-center(at)-beu.off(at))<2;
      (river?spray:dust).burst(p.x,floor+.2,p.z,.8,8);
      if(river)f.sound('plop');
      f.miss('Pe lângă! Dă drumul ghindei când inelul de pe jos se face auriu.');
    }
    f.counter=planted.size+'/5 · ghinde: '+fly.load;
    f.guide='';
    if(fly.s>last){
      start();
      const n=5-planted.size;
      f.say(n===1?'A mai rămas o poiană goală. Încă un zbor!':'Au mai rămas '+n+' poieni goale. Încă un zbor!',3);
    }
  };
  show();
  f.settle=()=>{
    fields.forEach(o=>{planted.add(o.i);o.grown=1;});
    f.state.step=5;
    show();
    drop.model.visible=aim.visible=false;
    snacks.forEach(({o})=>{o.visible=false;});
    nuts.forEach(({o})=>{o.visible=false;});
    flyer.position.set(post.x,height(P,post.x)+1.5,-P);
    flyer.rotation.set(0,.5,0);
  };
  f.animateScenery=time=>bird.animate(time,false,time%5>4);
}
