import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,mat,paint,random,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {hoop,puffs,smooth,chase,clamp} from '../../mountain/three/play.js';
import {center,height} from './path.js';
import {weather} from './light.js';

// Three piles of stones have fallen in the fog. Bubu builds them up again,
// stone on stone. A stone that rests off its heavy side leans over, so she
// moves it until it lies level. A finished pile shows the way for a moment.
const sites=[
  {s:27,d:2.35,stones:[[.46,.2,.12],[.33,.17,-.1]]},
  {s:45,d:-2.35,stones:[[.47,.2,-.15],[.37,.18,.12],[.25,.15,-.07]]},
  {s:63,d:2.35,windy:true,stones:[[.47,.2,.14],[.37,.18,-.13],[.25,.15,.06]]}
];
const total=sites.reduce((n,o)=>n+o.stones.length,0);
// Where the fallen stones lie, seen from the pile towards the trail.
const lying=[[-1.7,-.9],[1.35,-1.15],[-.3,-1.75]];

// A flat stone, thick on its heavy side: heavy is where its weight sits.
function slab(parent,stone,[w,h,heavy],seed){
  const geo=new T.SphereGeometry(1,detail?26:12,detail?16:8),p=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const rough=1+.05*Math.sin(x*5+seed)*Math.cos(z*4-seed)+.03*Math.sin(x*11+z*9+seed*3);
    const flat=Math.sign(y)*Math.min(Math.abs(y),.62)/.62;
    const thick=1+Math.sign(heavy)*x*Math.min(.62,Math.abs(heavy)*4.4);
    // The underside stays flat; the bulge is on top.
    y=y<0?flat*.5*rough:flat*(.5+1*(thick-.5));
    p.setXYZ(i,x*w*rough,y*h*.62,z*w*.78*rough);
    uv.setXY(i,p.getX(i)*.9+seed*.3,p.getZ(i)*.9+p.getY(i)*.9);
  }
  geo.computeVertexNormals();
  return mesh(parent,stone,geo);
}

// Rounded crystals and a few lichens on the bare rock.
function granite(base){
  const map=paint(512,512,c=>{
    c.fillStyle=base;
    c.fillRect(0,0,512,512);
    const spots=(n,r,tones)=>{
      for(let i=0;i<n;i++){
        c.fillStyle=tones[i%tones.length];
        c.beginPath();c.ellipse(random()*512,random()*512,r*(.4+random()),r*(.3+.7*random()),random()*3,0,7);c.fill();
      }
    };
    spots(60,46,['#ffffff12','#20283012','#8a6e5014']);
    spots(5200,2.4,['#ffffff66','#30353d70','#5c636c60','#e8d8c050']);
    spots(26,9,['#b7bd7a88','#d8c06a66','#e6ead888']);
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return mat(0xffffff,map);
}

export function cairns(f){
  const grey=detail?granite('#9aa1a8'):mat(0x9aa0a6),pale=detail?granite('#c0b8a8'):mat(0xb9b2a4);
  let seed=1;
  const piles=sites.map((o,n)=>{
    const spot=f.at(o.s,o.d,'Clădește',1.7,2.1),base=spot.model;
    // The bottom ring never fell.
    for(let k=0;k<7;k++){
      const a=k*.9+n,q=slab(base,k%2?grey:pale,[.33+.05*(k%3),.24,.04],seed++);
      q.position.set(.42*Math.cos(a),.1,.36*Math.sin(a));
      q.rotation.y=a;
    }
    const bed=slab(base,grey,[.62,.24,.001],seed++);
    bed.position.y=.3;
    let y=.39;
    const stones=o.stones.map((q,k)=>{
      const body=group(f.root),skin=slab(body,k%2?pale:grey,q,seed++);
      skin.castShadow=true;
      const [w,h,heavy]=q,rest=y+h*.31;
      y+=h*.62;
      const [ds,out]=lying[k],s=o.s+ds,x=center(s)+o.d+Math.sign(o.d)*out;
      const at=f.at(s,x-center(s),'',.85,.75);
      const ground=height(s,x)+h*.3;
      return {w,h,heavy,body,rest,at,s,x,ground,site:n,k,turn:k*1.7+n};
    });
    return {...o,n,spot,stones,x:spot.x,floor:height(o.s,spot.x)};
  });
  const all=piles.flatMap(p=>p.stones);
  const dust=puffs(f.root,0xd9d5cc,14,.07),ring=hoop(f.root,.62,0xffd24b,.035);
  let carried=false,off=0,lean=0,level=0,phase='',time=0,from=0,clear=0,gust=0,told=0;
  const stone=()=>all[f.state.step],pile=()=>piles[stone()?.site??2];
  f.begin=14;
  f.cairns={all,piles,get carried(){return carried;},get phase(){return phase;},get off(){return off;},get gust(){return gust;}};
  const seat=o=>({x:piles[o.site].x-o.heavy,y:piles[o.site].floor+o.rest,z:-piles[o.site].s});
  function settleStone(o){
    const q=seat(o);
    o.body.position.set(q.x,q.y,q.z);
    o.body.rotation.set(0,0,0);
  }
  const pick=['Prima piatră e cea mai mare. Ia-o din iarbă!','Ia piatra următoare din iarbă.','Mai e una mică, pentru vârf. Ia-o!'];
  f.refresh=()=>{
    const o=stone(),p=pile();
    all.forEach((q,i)=>{
      if(i<f.state.step)settleStone(q);
      else if(q!==o||!carried&&!f.view){q.body.position.set(q.x,q.ground,-q.s);q.body.rotation.set(.08,q.turn,.1);}
    });
    if(f.view){
      f.set(p.windy?'← → mută piatra. Când vântul tace și piatra stă dreaptă, las-o jos!':'← → mută piatra până nu se mai înclină. Apoi las-o jos!',[p.spot],p.s+3.4,f.state.step+'/'+total);
      p.spot.action='Lasă piatra';
      p.spot.arrow.visible=false;
      return;
    }
    p.spot.action='Clădește';
    if(carried)f.set('Du piatra la grămadă.',[p.spot],p.s+3.4,f.state.step+'/'+total);
    else f.set((o.k||o.site?'':'O grămadă de pietre care arată drumul se numește momâie. ')+pick[o.k?o.k===p.stones.length-1&&o.k>1?2:1:0],[o.at],p.s+3.4,f.state.step+'/'+total);
  };
  function drop(){
    if(phase!=='hold')return;
    phase=Math.abs(off)<.075&&Math.abs(gust)<.05?'seat':'slide';
    time=0;from=off;
    if(phase==='slide')f.sound('scrape');
  }
  function build(){
    const p=pile(),o=stone(),side=Math.sign(p.d);
    off=(o.k%2?-1:1)*.42;lean=0;phase='hold';time=0;gust=0;
    f.put(p.s+.55,p.x-side*1.95,side>0?Math.PI/2:-Math.PI/2);
    const eye=new T.Vector3(),look=new T.Vector3();
    f.view={
      wide:true,showPlayer:true,exitLabel:'Lasă grămada',leap:drop,
      adjust(dx,dt){if(phase==='hold')off=clamp(off+dx*dt*.62,-.75,.75);},
      aim(camera){
        const tall=camera.aspect<.82,y=p.floor+.95;
        eye.set(p.x-side*(tall?.3:.55),y+.72,-p.s+(tall?4.3:3.3));
        look.set(p.x-side*(tall?.3:.5),y+(tall?.1:-.02),-p.s);
        camera.position.copy(eye);
        camera.lookAt(look);
      }
    };
    f.refresh();
  }
  f.interact=o=>{
    if(f.view)return drop();
    if(o===stone().at){
      carried=true;
      f.changed('scrape');
    }else if(carried)build();
  };
  f.tick=(x,s,dt)=>{
    dust.tick(dt);
    const o=stone(),p=pile();
    // The fog falls on the crest and lifts for a moment at each finished pile.
    clear=Math.max(0,clear-dt);
    weather.fog=chase(weather.fog,smooth(9,17,s)*(clear>0?.25:f.view?.5:1),clear>0?2.2:1.1,dt);
    ring.visible=!f.view;
    const mark=carried?p.spot:o.at;
    ring.position.set(mark.x,height(mark.s,mark.x)+.07,-mark.s);
    ring.scale.setScalar((carried?1.35:1)+.06*Math.sin(f.time*5));
    if(!f.view){
      carried&&=stone()===o;
      if(!phase&&!carried&&f.focus===o.at&&f.moving){carried=true;f.changed('scrape');}
      if(carried){
        // She holds it in front of her chest.
        const a=f.heading,y=height(s,x);
        o.body.position.set(x+1.02*Math.sin(a),y+.82+f.jump+(f.moving?.03*Math.sin(f.time*13):0),-s+1.02*Math.cos(a));
        o.body.rotation.set(0,a,0);
      }
      if(phase)phase='';
      return;
    }
    time+=dt;
    const q=seat(o);
    if(phase==='hold'){
      const calm=Math.sin(f.time*1.5)<.15;
      gust=p.windy?chase(gust,calm?0:.24*Math.sin(f.time*5.2),7,dt):0;
      const shift=off+gust;
      lean=chase(lean,-clamp(shift*1.75,-.55,.55),9,dt);
      o.body.position.set(q.x+shift,q.y+.035+.1*Math.abs(lean)+.012*Math.sin(f.time*3),q.z);
      o.body.rotation.set(0,0,lean);
      const steady=Math.abs(shift)<.06&&Math.abs(gust)<.05;
      level=steady?level+dt:0;
      if(level>.12&&f.time>told){told=f.time+1.6;f.sound('tick');f.say('Stă dreaptă. Las-o acum!',1);}
      return;
    }
    if(phase==='seat'){
      const u=Math.min(1,time/.28);
      o.body.position.set(q.x+from*(1-u),q.y+.035*(1-u),q.z);
      o.body.rotation.z=lean*(1-u);
      if(u<1)return;
      dust.burst(q.x,q.y-.08,q.z+.3,.35,6);
      phase='';carried=false;f.view=null;settleStone(o);
      f.sound('stone');
      dispatchEvent(new Event('resize'));
      const done=o.k===p.stones.length-1;
      if(done){
        clear=4.2;
        f.say(['Momâia e gata! Ceața se ridică o clipă: uite unde e următoarea.','Încă una! Ține-te de drum: a treia e în dreapta.','Trei momâi în picioare! Acum nimeni nu se mai rătăcește.'][p.n],3.6);
      }else f.say(['Prima stă! Cele mari stau jos, cele mici sus.','Stă ca pe masă!'][o.k]??'Stă!',2);
      f.next(total);
      return;
    }
    // It slides off on its heavy side, rolls in the grass and comes back.
    const way=Math.sign(from+gust)||1,u=time/.75;
    if(u<1){
      o.body.position.set(q.x+from+way*(.25+1.05*u),Math.max(p.floor+o.h*.4,q.y+.18*u-1.9*u*u),q.z+.55*u);
      o.body.rotation.z=lean-way*u*4.4;
      if(u>.7&&u-dt/.75<=.7){dust.burst(q.x+from+way,p.floor+.1,q.z+.5,.6,8);f.sound('thud',{gain:.6});}
      return;
    }
    if(u<1.7)return;
    phase='hold';off=clamp(from,-.45,.45);lean=0;
    f.say(Math.abs(gust)>.05?'A clătinat-o vântul. Așteaptă până se oprește piatra!':'A alunecat spre '+(way>0?'dreapta':'stânga')+'. Mut-o puțin spre '+(way>0?'stânga ←':'dreapta →'),2.8);
  };
  let last=0;
  // The rest of the fog lifts behind her.
  f.animateScenery=t=>{
    weather.fog*=Math.exp(-clamp(t-last,0,.14)*1.1);
    last=t;
  };
  f.settle=()=>{
    ring.visible=false;
    all.forEach(settleStone);
  };
}
