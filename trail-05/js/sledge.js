import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,line,mesh,mat,light,cloth,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {touch} from '../../mountain/three/choose.js';
import {lump} from '../../mountain/three/winter.js';
import {person} from '../../mountain/three/people.js';
import {puffs,patch,chase,clamp,lerp,smooth,turnTo} from '../../mountain/three/play.js';
import {center,height,stops,swells} from './path.js';

// A girl has a white patch on her cheek, the first sign of frostbite. Bubu
// covers it, then takes her on the rescue sledge down to the warm hut,
// through the gates that her father, on skis, shows them.
const spot=296,begin=302,door=stops[4]-8,edge=5.1;
const gates=[[313,0],[325.5,2.3],[340,-1.6],[353,-3.2],[366,.8],[382,3],[395,.2],[409,-2.9],[423,1.4],[436,-.4]];
const stones=[[319,-1.6],[332.5,2.7],[347,1.4],[360,-2.6],[374.5,-.4],[388.5,3.9],[402,.6],[415.5,-3.3],[416.5,2.9],[430,-1.9]];

function sledge(p){
  const wood=0xc98a4e,dark=0x8a5a34,red=mat(0xd7281f);
  for(let i=0;i<5;i++)box(p,wood,-.36+i*.18,.36,.05,.15,.06,2.15,.02);
  for(const z of [-.75,.1,.85])box(p,dark,0,.3,z,.86,.07,.1,.02);
  for(const d of [-1,1]){
    line(p,red,[[d*.38,.6,1.42],[d*.38,.42,1.5],[d*.38,.16,1.32],[d*.38,.05,.9],[d*.38,.04,0],[d*.38,.05,-1.05]],.045,26);
    for(const z of [-.75,.1,.85])box(p,dark,d*.38,.18,z,.06,.28,.07);
  }
  line(p,red,[[-.38,.6,1.42],[0,.62,1.46],[.38,.6,1.42]],.04,10);
  box(p,red,0,.5,-1,.86,.26,.05,.04);
  box(p,0xffffff,0,.5,-1.035,.07,.19,.02);
  box(p,0xffffff,0,.5,-1.035,.19,.07,.02);
}
function skis(p,color){
  for(const d of [-1,1]){
    const ski=box(p,color,d*.13,.03,.12,.11,.035,1.75,.02);
    ski.rotation.y=d*.02;
    box(p,color,d*.13,.085,1.04,.1,.03,.24,.015).rotation.x=-.5;
  }
}
// Who the wind cannot nip: the scarf goes round the cheeks.
function shawl(p){
  p.scale.setScalar(.74);
  const wool=mat(0xd7372d,cloth),ring=mesh(p,wool,new T.TorusGeometry(.13,.058,10,26),0,1.475,.03);
  ring.rotation.x=Math.PI/2-.12;
  ring.scale.z=1.35;
  box(p,wool,.1,1.27,.17,.11,.36,.05,.02).rotation.x=-.08;
}

export function rescueSledge(f){
  const family=group(f.root),look=f.at(spot,-1.9,'Privește obrazul',1.75,1.7);
  const girl=person(family,{size:.74,jacket:0xe0528a,trim:0xffd9e6,trousers:0x584a86,boots:0x7a4a2e,hat:0x7b57b8,hair:0x8a4f22,braids:true});
  const father=person(family,{size:1.02,jacket:0x2f7d6b,trim:0xf0c04a,trousers:0x343f4f,hat:0x274f8c,hair:0x3b2a20,beard:true,mitts:0x3a3f47});
  skis(father.root,0xf0c04a);
  for(const [i,arm] of father.arms.entries()){
    const rod=cylinder(arm,0x2b333d,(i?.03:-.03),-.95,-.12,.014,.012,1.35,6);
    rod.rotation.x=.42;
  }
  const {head}=girl,pale=new T.MeshLambertMaterial({color:0xfdfefe}),spotOn=ball(head,pale,.077,.089,.115,.034,.03,.016);
  spotOn.rotation.set(0,.62,.2);
  const scarf=group(girl.root);
  shawl(scarf);

  const sled=group(f.root),body=group(sled),shade=patch(f.root,0x5f7eb4,.75,1.75,.4,0xa7b6d6);
  sledge(body);
  batch(body);
  body.scale.z=1.3;
  const blanket=group(sled);
  ball(blanket,mat(0x3568ad,cloth),0,.5,-.62,.36,.14,.36);
  box(blanket,mat(0xfff1d2,cloth),0,.63,-.62,.5,.03,.1,.01);
  const board=f.at(begin-1.4,.9,'Urcă pe sanie',1.5,1.8);
  const spray=puffs(f.root,0xffffff,26,.12);
  const flags=gates.map(([s,d],i)=>{
    const x=center(s)+d,root=group(f.root),cloths=[];
    for(const side of [-1,1]){
      const px=x+side*1.6,y=height(s,px),pole=group(root,px,y,-s);
      cylinder(pole,0xf6f8fb,0,.85,0,.035,.045,1.9,8);
      cylinder(pole,0x1f63bf,0,1.2,0,.05,.05,.3,8);
      ball(pole,0xf5f9ff,0,0,0,.3,.12,.3);
      cloths.push(box(pole,light(0xf26a1f),side*-.3,1.6,0,.56,.34,.03));
    }
    return {i,s,x,root,cloths,passed:null};
  });
  const rocks=stones.map(([s,d],i)=>{
    const x=center(s)+d,y=height(s,x),root=group(f.root,x,y,-s),r=.62+.16*(i%3);
    ball(root,0x6f7682,0,r*.35,0,r,r*.78,r*.92,lump(i+2,2,.16));
    ball(root,0xf7faff,0,r*.86,-.04,r*.88,r*.36,r*.8,lump(i+4,2,.1));
    batch(root);
    return {s,x,r,hit:false};
  });
  // Where the father skis: a soft line from gate to gate.
  const lane=s=>{
    if(s<=gates[0][0])return lerp(0,gates[0][1],smooth(begin,gates[0][0],s));
    for(let i=1;i<gates.length;i++)if(s<gates[i][0])return lerp(gates[i-1][1],gates[i][1],smooth(gates[i-1][0],gates[i][0],s));
    return gates.at(-1)[1]*(1-smooth(gates.at(-1)[0],door,s));
  };
  const ride={on:false,s:begin,x:center(begin)+.9,v:0,a:0,y:0,vy:0,air:0,spin:0,passed:0,seen:0,told:0,done:0};
  f.ride=ride;f.gates=flags;f.rocks=rocks;
  f.begin=289;
  const how=touch?'Virezi cu joystickul. În sus grăbești, în jos frânezi.':'Cu ← → virezi, cu ↑ grăbești, cu ↓ frânezi.';
  function seat(){
    girl.root.rotation.set(0,0,0);
    girl.root.position.set(0,-.13,-1.02);
    girl.legs.forEach((leg,i)=>leg.rotation.set(-1.42,0,(i?1:-1)*.24));
    const up=ride.air>.12;
    girl.arms.forEach((arm,i)=>arm.rotation.set(up?-2.7:-1.05,0,(i?1:-1)*(up?.35:.05)));
  }
  const put=(who,s,x,turn)=>{who.root.position.set(x,height(s,x)-.02,-s);who.root.rotation.y=turn;};
  function place(){
    sled.position.set(ride.x,ride.y,-ride.s);
    const ahead=.9,rise=(height(ride.s+ahead,ride.x)-height(ride.s-ahead,ride.x))/(2*ahead);
    sled.rotation.set(-Math.atan(ride.air>.05?ride.vy*.05:rise),Math.PI-ride.a-ride.spin,0,'YXZ');
    shade.position.set(ride.x,height(ride.s,ride.x)+.07,-ride.s);
    shade.rotation.z=-ride.a;
  }
  f.refresh=()=>{
    const n=f.state.step;
    scarf.visible=n>0;
    pale.color.setHex(n?0xf9ddd2:0xfdfefe);
    look.arrow.visible=!n&&!f.view;
    look.action=f.view?'Pune-i fularul pe obraz':'Privește obrazul';
    if(n<2){
      family.add(girl.root);
      put(girl,spot,center(spot)-1.9,.55);
      ride.y=height(ride.s,ride.x);
      place();
    }
    if(!n)f.set(f.view?'Pata albă e pielea care începe să înghețe. Fetița nici n-o mai simte! Acoper-o.':'O fetiță și tatăl ei s-au oprit. Ceva e în neregulă cu obrazul ei.',[look],spot+1.4,'');
    else if(n===1)f.set('Trebuie s-o ducem repede la căldură, la cabană. Sania Salvamont e gata: urcă în față!',[board],begin+1,'');
    else f.set(how+' Treci printre steaguri!',[],stops[4],'Porți 0/'+gates.length);
  };
  f.interact=o=>{
    if(o===look){
      if(!f.view){
        f.view={wide:true,exitLabel:'Înapoi pe potecă',aim(camera){
          const at=head.localToWorld(new T.Vector3(0,.09,0)),eye=head.localToWorld(new T.Vector3(.42,.16,1.15*Math.max(1,.8/camera.aspect)));
          camera.position.copy(eye);
          camera.lookAt(at);
        }};
        return f.refresh();
      }
      f.view=null;
      f.sound('cloth');
      f.next(3);
      return f.say('Bravo! Niciodată nu frecăm obrazul și nu punem zăpadă pe el: pielea înghețată se rănește ușor.',4.5);
    }
    f.next(3);
  };
  function board3(s){
    // After a pause she goes on from where she was.
    ride.on=true;
    if(s>begin+3)Object.assign(ride,{s:Math.min(s,door-6),x:center(Math.min(s,door-6))+lane(s),v:4});
    ride.y=height(ride.s,ride.x);
    flags.forEach(o=>{if(o.s<ride.s)o.passed=o.passed??false;});
    sled.add(girl.root);
    board.arrow.visible=false;
  }
  function slide(dt){
    const {x:dx,y:dy}=f.input??{x:0,y:0},d=ride.x-center(ride.s),ending=ride.s>door-7;
    const soft=smooth(edge-1.1,edge,Math.abs(d));
    let goal=dy>.3?11.5:dy<-.3?4.6:8.6;
    goal=lerp(goal,4,soft);
    if(ending)goal=Math.max(0,(door-ride.s)*1.1);
    ride.v=chase(ride.v,goal,goal<ride.v?1.7:.9,dt);
    const grip=ride.air>.08?.6:3.4;
    ride.a=chase(ride.a,clamp(dx*.62-soft*Math.sign(d)*.5+(ending?clamp(-d*.12,-.3,.3):0),-.7,.7),grip,dt);
    ride.s+=ride.v*Math.cos(ride.a)*dt;
    ride.x+=ride.v*Math.sin(ride.a)*dt;
    ride.x=clamp(ride.x,center(ride.s)-edge,center(ride.s)+edge);
    // Over the crest of a snow wave the sledge takes off.
    const ground=height(ride.s,ride.x);
    ride.vy-=13*dt;
    const y=ride.y+ride.vy*dt;
    if(y<=ground){
      const climb=clamp((ground-ride.y)/Math.max(dt,.01),-7,6.5);
      if(ride.air>.22){
        spray.burst(ride.x,ground,-ride.s,1.5,14);
        f.sound('thud');f.sound('spray');
      }
      ride.air=0;ride.vy=climb;ride.y=ground;
    }else{
      if(ride.air<=.2&&ride.air+dt>.2){f.say('Hop! Ține-te bine!',1.3);f.sound('lift');}
      ride.air+=dt;ride.y=y;
    }
    if(ride.air<.1)f.sound.hold('loop-sledge',.1+.04*ride.v,.7+.04*ride.v);
    ride.spin=ride.spin>0?Math.max(0,ride.spin-dt*5.5):0;
    for(const o of rocks){
      if(o.hit||ride.air>.12||Math.hypot(o.s-ride.s-.8,o.x-ride.x)>o.r+.42)continue;
      // Nobody is hurt: the sledge turns once round the stone.
      o.hit=true;
      ride.spin=Math.PI*2;
      ride.v=2.6;
      f.sound('spray');f.sound('stone');
      ride.x+=Math.sign(ride.x-o.x||1)*.8;
      spray.burst(o.x,height(o.s,o.x)+.4,-o.s,1.5,18);
      f.miss('Piruetă! Era o piatră sub zăpadă. Ocolește movilițele gri.');
    }
    for(const o of flags){
      if(o.passed!==null||ride.s<o.s)continue;
      o.passed=Math.abs(ride.x-o.x)<1.65;
      o.cloths.forEach(c=>c.material.color.setHex(o.passed?0x37b24d:0x9aa5b1));
      if(o.passed){
        ride.passed++;
        f.sound.step(ride.passed-1);
        if(ride.passed===1)f.say('Prima poartă! Urmele tatălui îți arată drumul cel mai bun.',2.6);
      }else if(f.time>ride.told){
        ride.told=f.time+5;
        f.say('Pe lângă! Virează mai devreme, spre steagurile următoare.',2.4);
      }
    }
    if(soft>.5&&f.time>ride.told){ride.told=f.time+5;f.say('Aici zăpada e adâncă și sania merge greu. Întoarce-te la mijloc!',2.2);}
    f.counter='Porți '+ride.passed+'/'+gates.length;
    const next=flags.find(o=>o.passed===null);
    f.goal=next?{s:next.s,x:next.x}:{s:door,x:center(door)};
  }
  f.tick=(x,s,dt)=>{
    const n=f.state.step,t=f.time;
    spray.tick(dt);
    if(n<2){
      put(father,spot+.95,center(spot+.95)-3.1,.8);
      father.animate(t+.4,0,0);
      girl.animate(t,0,0);
      f.back=0;f.up=0;
      shade.visible=true;
      return;
    }
    if(!ride.on)board3(s);
    if(ride.s<door-.35&&!ride.done)slide(dt);
    else{
      if(!ride.done)f.say(ride.passed===gates.length?'Toate porțile! Ești pilot de sanie!':'Am ajuns! Ai trecut prin '+ride.passed+' din '+gates.length+' porți.',4);
      ride.done+=dt;
      ride.v=0;
    }
    f.grounded=true;
    f.back=1.5+ride.v*.13;f.up=.75;
    place();
    girl.animate(t,0,0);
    seat();
    const a=ride.a+ride.spin,front=.72;
    f.carry={s:ride.s+front*Math.cos(a),x:ride.x+front*Math.sin(a),y:ride.y+.36,turn:Math.PI-a};
    if(ride.v>5&&ride.air<.05&&Math.abs(ride.a)>.3&&t*9%1<.35){spray.burst(ride.x-Math.sin(a),ride.y,-ride.s+Math.cos(a),.6,2);f.sound('spray',{gain:.5});}
    // The father skis ahead and waits at the hut.
    const fs=Math.min(ride.s+8.5,door+3.4),fx=center(fs)+(ride.s+8.5>door+3.4?-2.6*smooth(door+3.4,door+8.5,ride.s+8.5):lane(fs));
    const lean=(center(fs+1)+lane(fs+1)-center(fs)-lane(fs));
    const px=father.root.position.x;
    put(father,fs,chase(px||fx,fx,ride.done?3:9,dt),father.root.rotation.y);
    turnTo(father.root,ride.done?0:Math.PI-Math.atan(lean),7,dt);
    father.animate(t,0,ride.done?1:0);
    if(!ride.done){
      father.legs.forEach(leg=>{leg.rotation.x=0;});
      father.arms.forEach(arm=>{arm.rotation.x=-.55;});
      father.root.rotation.z=clamp(lean*.4,-.22,.22);
    }else father.root.rotation.z=0;
    if(ride.done>1.6){
      f.carry=null;
      f.put(ride.s,ride.x+1.5);
      f.next(3);
    }
  };
  f.settle=()=>{
    f.view=null;
    f.grounded=false;
    scarf.visible=true;
    pale.color.setHex(0xf4a596);
    if(!f.time)Object.assign(ride,{s:door-.3,x:center(door-.3)+.2,a:0,spin:0});
    ride.y=height(ride.s,ride.x);
    ride.air=0;
    place();
    family.add(girl.root);
    walkers.forEach(o=>{
      o.from=f.time?[ride.s+(o.who===father?3:0),ride.x-center(ride.s)-1.4]:o.to;
    });
  };
  const walkers=[{who:girl,to:[stops[4]+3.6,-2.9]},{who:father,to:[stops[4]+4.4,-4.1]}];
  let began=null;
  f.animateScenery=time=>{
    // They go on to the door of the hut and wave.
    began??=time;
    const t=f.time?clamp((time-began)/4,0,1):1;
    for(const o of walkers){
      const s=lerp(o.from[0],o.to[0],t),x=center(s)+lerp(o.from[1],o.to[1],t);
      put(o.who,s,x,t<1?Math.PI:.45);
      o.who.root.rotation.z=0;
      o.who.animate(time,t<1&&o.who===girl?1:0,t===1&&o.who===girl?1:0);
    }
  };
}
