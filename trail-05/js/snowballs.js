import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,box,ball,cylinder,line,mesh,mat,light,batch,detail,fade} from '../../mountain/three/shared/art.js?v=20261219-6';
import {lump} from '../../mountain/three/winter.js';
import {person} from '../../mountain/three/people.js';
import {puffs,meter,hoop,chase,clamp,lerp,smooth} from '../../mountain/three/play.js';
import {snowshoe,buckle} from './outfit.js';
import {weather} from './light.js';
import {center,height,drift,fresh} from './path.js';

// The mountain rescuers camp here for an exercise. Bubu rolls snowballs, which
// grow only in fresh snow, and closes the gaps in their wall against the wind.
const wallD=-4.9,field0=191,field1=217.2,wide=5.9;
const gaps=[{s:200.6,r:.62},{s:206.6,r:.8},{s:212.8,r:.98}];
const begins=[[196.5,1.6],[201,3.6],[208.5,2.4]];
const growth=.037,small=.3,near=.56;

export function tent(p,color=0xe2632a){
  const cloth=mat(color),dark=mat(0x3a2a35);
  const dome=mesh(p,cloth,new T.SphereGeometry(1,detail?26:12,detail?12:7,0,Math.PI*2,0,Math.PI/2));
  dome.scale.set(1.75,1.45,1.55);
  const flap=mesh(p,dark,new T.CircleGeometry(.62,20),-1.52,.55,.35);
  flap.rotation.set(0,-Math.PI/2+.12,0);
  flap.scale.y=.9;
  for(const a of [.5,-.5,2.6,-2.6])line(p,0xf6e7c8,[[1.5*Math.cos(a),.75,1.35*Math.sin(a)],[2.5*Math.cos(a),0,2.3*Math.sin(a)]],.012,3);
  for(const a of [.78,-.78])line(p,0x2b333d,[-1,-.6,0,.6,1].map(t=>[1.78*Math.cos(a)*Math.sin(t*1.5),1.48*Math.cos(t*1.5),1.6*Math.sin(a)*Math.sin(t*1.5)]),.02,18);
  ball(p,0xf5f9ff,.3,1.36,0,.7,.16,.6);
}

export function snowballs(f){
  const snow=mat(0xf4f8ff),start=f.at(186.5,0,'Pune rachetele de zăpadă',1.05,1.6);
  const pair=group(start.model);
  for(const d of [-.4,.4]){const o=group(pair,d,.04,0);snowshoe(o);o.rotation.y=-d*.4;}
  // The wall: big balls set side by side, smaller ones on top.
  const wx=s=>center(s)+wallD,wall=group(f.root);
  f.solid=[];
  for(let i=0,s=196.8;s<216.6;s+=1.24,i++){
    if(gaps.some(o=>Math.abs(o.s-s)<o.r+.62))continue;
    const r=.68+.05*Math.sin(i*2),y=height(s,wx(s));
    f.solid.push({s,x:wx(s),r:r*.8});
    ball(wall,snow,wx(s),y+r*.8,-s,r,r*.96,r,lump(i+1,2,.05));
    ball(wall,snow,wx(s)+.06,y+r*2,-s-.25,r*.62,r*.58,r*.62,lump(i+5,2,.06));
  }
  batch(wall);
  const tentX=center(206)+7.6;
  tent(group(f.root,tentX,height(206,tentX)-.05,-206));
  const px=center(203.4)+6.6,rescuer=person(f.root,{size:1.02,jacket:0xd7281f,trim:0xf6c631,trousers:0x23262e,hat:0x23262e,helmet:null,hair:0x4a3020,pack:0x23262e});
  rescuer.root.position.set(px,height(203.4,px)-.02,-203.4);
  rescuer.root.rotation.y=-1.25;

  const dust=puffs(f.root,0xffffff,20,.11);
  const holes=gaps.map((o,i)=>{
    const x=wx(o.s),y=height(o.s,x),spot=f.at(o.s,wallD+1.5,'',.1,1),ring=mesh(f.root,light(0xffb01f),new T.TorusGeometry(o.r,.045,6,30),x+.25,y+o.r*.86,-o.s);
    ring.rotation.y=Math.PI/2;
    const plug=ball(f.root,snow,x,y+o.r*.86,-o.s,o.r*1.04,o.r,o.r*1.04,lump(i+20,2,.05));
    return {...o,x,y,spot,ring,plug};
  });
  const model=group(f.root),skin=group(model);
  ball(skin,snow,0,0,0,1,1,1,lump(8,2,.05));
  // Crumbs of ice and grass show that it rolls.
  for(let i=0;i<11;i++){
    const y=1-2*(i+.5)/11,q=Math.sqrt(1-y*y),a=i*2.4;
    ball(skin,i%3?0xc9d9f0:0x9c8a5a,.985*q*Math.cos(a),.985*y,.985*q*Math.sin(a),.1,.05,.1);
  }
  batch(skin);
  const bar=meter(f.root,0x58c56a,1.35);
  // The bare tracks: flat quads, laid where the ball has rolled.
  const count=230,points=new Float32Array(count*12),place=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage),geo=new T.BufferGeometry();
  geo.setAttribute('position',place);
  geo.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:count*12},(_,i)=>i%3===1?1:0),3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:count},()=>[0,0,1,0,1,1,0,1]).flat(),2));
  geo.setIndex(Array.from({length:count},(_,i)=>[0,1,2,0,2,3].map(k=>4*i+k)).flat());
  const track=new T.Mesh(geo,detail?new T.MeshBasicMaterial({map:fade,color:0x6f8dc2,transparent:true,opacity:.6,depthWrite:false}):light(0xb9cae4));
  track.frustumCulled=false;
  f.root.add(track);
  let laid=0;
  const cells=new Map(),cell=(x,s)=>Math.floor(x/.62)+','+Math.floor(s/.62);
  function lay(x,s,w,dx,ds){
    const l=Math.hypot(dx,ds)||1,u=dx/l,v=ds/l,h=.34;
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],k)=>{
      const qx=x+a*w*v+b*h*u,qs=s-a*w*u+b*h*v;
      points.set([qx,height(qs,qx)+.045,-qs],((laid%count)*4+k)*3);
    });
    laid++;
    place.needsUpdate=true;
  }
  const snowball={s:0,x:0,r:small,home:null};
  let rolled=0,cheer=0,told=0,pushing=false,lastLay=null;
  f.snowball=snowball;f.holes=holes;
  const which=()=>f.state.step-1;
  function fetch(){
    const n=which();
    if(n<0||n>2)return;
    const [s,d]=begins[n];
    Object.assign(snowball,{s,x:center(s)+d,r:small,home:null,n});
    lastLay=null;
  }
  f.refresh=()=>{
    const n=which();
    buckle(n>=0);
    pair.visible=n<0;
    holes.forEach((o,i)=>{o.plug.visible=i<n;o.ring.visible=i===n;});
    if(snowball.n!==n)fetch();
    if(n<0)return f.set('Zăpada e adâncă și moale: Bubu se afundă! Pune-ți rachetele de zăpadă.',[start],start.s+1.5,'');
    f.set(['Salvamontiștii își fac un zid contra vântului. Împinge bulgărele prin zăpadă proaspătă, ca să crească!','Gaura asta e mai mare! Fă un bulgăre mai mare. Pe urme vechi nu mai crește.','Ultima gaură, cea mai mare. Rostogolește un bulgăre uriaș!'][n],[holes[n].spot],field1,n+'/3');
    holes[n].spot.arrow.visible=false;
  };
  f.interact=()=>{
    f.next(4);
    f.say('Racheta ține greutatea pe mai multă zăpadă, așa că nu te mai afunzi.',3.6);
  };
  const room=s=>smooth(field0-2,field0+2,s)*(1-smooth(field1,field1+3,s));
  f.reach=s=>lerp(3.12,wide,room(s));
  f.tick=(x,s,dt)=>{
    dust.tick(dt);
    const n=which(),deep=fresh(s);
    weather.way=[1,0];
    weather.gust=chase(weather.gust,n<0?.1:.42-.12*n,2,dt);
    cheer=Math.max(0,cheer-dt);
    rescuer.animate(f.time,0,cheer>0||f.time%9<1.6?1:0);
    if(n<0){f.pace=1-.55*deep;f.sink=.32*deep;model.visible=bar.root.visible=false;return;}
    f.sink=.03*deep;
    f.back=2.4;f.up=1.9;
    const o=snowball,hole=holes[n];
    model.visible=true;
    if(o.home!==null){
      // Into the gap.
      o.home=Math.min(1,o.home+dt*2.2);
      const e=smooth(0,1,o.home);
      model.position.set(lerp(o.x,hole.x,e),lerp(height(o.s,o.x)+o.r*.88,hole.y+hole.r*.86,e)+.35*Math.sin(Math.PI*e),lerp(-o.s,-hole.s,e));
      bar.root.visible=false;
      if(o.home<1)return;
      dust.burst(hole.x+.4,hole.y+hole.r,-hole.s,1.2);
      f.sound('snow');f.sound('thud',{gain:.7});
      cheer=2.4;
      const done=n;
      f.next(4);
      if(done<2)f.say(['Perfect! Nu mai trece vântul pe aici.','Bravo! Mai e o singură gaură.'][done],2.8);
      return;
    }
    const dx=o.x-x,ds=o.s-s,far=Math.hypot(dx,ds),touch=o.r+near;
    const hx=Math.sin(f.heading),hs=-Math.cos(f.heading);
    const facing=(dx*hx+ds*hs)/(far||1);
    pushing=f.moving&&far<touch+.12&&facing>(pushing?.25:.6);
    if(pushing){
      // It rolls ahead of her and swings round to where she faces.
      let a=Math.atan2(dx,ds);
      const way=Math.atan2(hx,hs)-a,turn=Math.atan2(Math.sin(way),Math.cos(way));
      a+=clamp(turn,-3.4*dt,3.4*dt);
      const bx=x+Math.sin(a)*touch,bs=s+Math.cos(a)*touch;
      // There is always room left to walk round it.
      const open=o.r>=hole.r&&Math.abs(bs-hole.s)<2.2;
      const nx=clamp(bx,center(o.s)+wallD+(open?1.2:touch+1.1),center(o.s)+wide-touch-.25),ns=clamp(bs,field0+2,field1-touch-1.2);
      if(Math.hypot(nx-bx,ns-bs)>.02)f.put(clamp(ns-Math.cos(a)*touch,field0-3,field1),nx-Math.sin(a)*touch);
      const mx=nx-o.x,ms=ns-o.s,went=Math.hypot(mx,ms);
      o.x=nx;o.s=ns;
      if(went>1e-4){
        f.sound.hold('loop-sledge',.22,.75);
        const axis=new T.Vector3(-ms,0,-mx).normalize();
        skin.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,went/o.r));
        rolled+=went;
        const key=cell(o.x,o.s),old=cells.get(key);
        // Fresh snow sticks to it. Its own last steps still count as fresh.
        if(old===undefined||rolled-old<1.3){
          if(old===undefined)cells.set(key,rolled);
          o.r=Math.min(hole.r+.1,o.r+went*growth);
        }else if(o.r<hole.r&&f.time>told){f.say('Pe urme vechi nu mai e zăpadă moale. Ia-o pe lângă ele!',2.4);told=f.time+7;}
        if(!lastLay||Math.hypot(o.x-lastLay[0],o.s-lastLay[1])>.45){
          if(lastLay)lay(o.x,o.s,.25+o.r*.75,o.x-lastLay[0],o.s-lastLay[1]);
          lastLay=[o.x,o.s];
        }
      }
    }else if(far<touch-.2&&!f.jump){
      // She does not walk through it.
      const k=(touch-.18)/(far||1);
      f.put(o.s-ds*k,clamp(o.x-dx*k,center(o.s)-wide,center(o.s)+wide));
    }
    f.pace=chase(f.pace??1,pushing?1-.34*o.r:1,6,dt);
    model.scale.setScalar(o.r);
    model.position.set(o.x,height(o.s,o.x)+o.r*.88,-o.s);
    const ready=o.r>=hole.r;
    bar.root.visible=true;
    bar.root.position.set(o.x,height(o.s,o.x)+o.r*2+.42,-o.s);
    bar.set((o.r-small+.06)/(hole.r-small+.06),ready?0xffb01f:0x58b7e8);
    hole.ring.scale.setScalar(ready?1+.07*Math.sin(f.time*7):1);
    f.goal=far>touch+.5?{x:o.x,s:o.s}:ready?{x:hole.x+1,s:hole.s}:{x,s};
    f.instruction=ready?'E destul de mare! Împinge-l în gaura din zid, la inelul auriu.':
      far>touch+1.5?'Mergi la bulgăre și împinge-l prin zăpadă proaspătă.':['Împinge bulgărele prin zăpadă proaspătă, ca să crească!','Gaura e mai mare. Pe urme vechi nu mai crește, ia-o pe unde nu ai fost.','Un bulgăre uriaș! Caută locuri neatinse.'][n];
    if(Math.hypot(hole.x+.9-o.x,hole.s-o.s)<1.25||o.x<hole.x+1.5&&Math.abs(o.s-hole.s)<1){
      if(ready){o.home=0;f.sound('whoosh',{gain:.7});}
      else if(f.time>told){f.miss('Prea mic: vântul trece pe lângă el. Mai rostogolește-l puțin!');told=f.time+3.5;}
    }
  };
  f.settle=()=>{
    buckle(true);
    weather.gust=0;
    pair.visible=model.visible=bar.root.visible=false;
    holes.forEach(o=>{o.plug.visible=true;o.ring.visible=false;});
  };
  f.animateScenery=time=>rescuer.animate(time,0,time%9<1.8?1:0);
}
