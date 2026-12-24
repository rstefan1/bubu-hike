import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,line,mesh,mat,cloth,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {animal} from '../../mountain/three/animals.js';
import {puffs,clamp,smooth,chase,turnTo} from '../../mountain/three/play.js';
import {dwarfPine} from './plants.js';
import {bujor} from './bujor.js';
import {center,height} from './path.js';

// The child leads Bujor and sees what his nose finds: every smell is a ribbon
// of its own colour, visible only close to him. The hiker's ribbon is red. The
// others belong to somebody else and lead astray.
const knob=new T.IcosahedronGeometry(1,1),rock=new T.DodecahedronGeometry(1,0);
const red=0xf0342b,yellow=0xffc928,blue=0x3e8df2,violet=0xa85ae0;
const pace=1.75,range=4.7;

function glove(p){
  const wool=mat(0xe04a3a,cloth),cuff=mat(0xffd9a0,cloth);
  ball(p,wool,0,.1,0,.2,.09,.23);
  for(let i=0;i<4;i++)ball(p,wool,-.135+i*.09,.1,-.27-.03*Math.sin(i*1.1),.047,.06,.14);
  ball(p,wool,.215,.1,-.04,.06,.06,.13).rotation.y=-.6;
  box(p,cuff,0,.1,.24,.32,.13,.12,.04);
}
function bottle(p){
  cylinder(p,0x2d86c9,0,.1,0,.14,.14,.55);
  cylinder(p,0xdfe9ee,0,.42,0,.07,.13,.12);
  cylinder(p,0xf2b72f,0,.52,0,.075,.075,.11);
  cylinder(p,0xffffff,0,.13,0,.143,.143,.13);
}
function cap(p){
  const cotton=mat(0x3a8f63,cloth);
  ball(p,cotton,0,.12,0,.27,.22,.29);
  ball(p,cotton,0,.06,-.33,.23,.03,.2);
  ball(p,0xffe08a,0,.34,0,.035);
  line(p,0xffe08a,[[-.265,.13,0],[-.18,.265,0],[0,.345,0],[.18,.265,0],[.265,.13,0]],.011,12);
}
// Things that smell good to a dog, but not of the hiker.
function cheese(p){
  cylinder(p,0xf4dc8c,0,.17,0,.34,.36,.3,22);
  cylinder(p,0xe3bd58,0,.17,0,.365,.365,.1,22);
  box(p,0xd7433b,0,.335,0,.5,.03,.5).rotation.y=.4;
}
function mushrooms(p){
  for(const [x,z,k] of [[0,0,1],[.34,.12,.7],[-.28,.2,.8]]){
    cylinder(p,0xf1e3c8,x,.15*k,z,.09*k,.13*k,.32*k,10);
    ball(p,0x8a4e28,x,.33*k,z,.25*k,.14*k,.25*k,knob);
  }
}

const hunts=[
  {start:[93.4,1.3],name:'o mănușă',make:glove,
    red:[[94.6,1],[97.2,-1.4],[100,-2.9],[103,-.6],[105.4,1.8],[107.4,3.3]],
    others:[{color:yellow,way:[[94.8,1.2],[97.4,2.4],[100.2,.6],[102.8,-2],[105.6,-3.5]],kind:'fox',says:'Panglica galbenă era a unei vulpi! Drumețul are panglica roșie.'}]},
  {start:[114.4,.8],name:'o sticlă cu apă',make:bottle,
    red:[[115.6,.8],[118,2.7],[120.8,.7],[123.6,-2.4],[126.4,-.7],[128.8,3.2]],
    others:[
      {color:blue,way:[[115.7,.6],[118.4,-1.8],[121.2,-2.6],[123.4,.8],[125.4,3.5]],kind:'chamois',says:'Panglica albastră era a unei capre negre. Întoarce-te la cea roșie!'},
      {color:violet,way:[[117.4,1.6],[120.2,2.5],[123.2,.2],[126.8,-2.2],[129.4,-3.4]],make:cheese,says:'Brânză! Bujor o miroase cu poftă, dar nu e urma drumețului. Caută roșul!'}]},
  {start:[135.4,0],name:'o șapcă',make:cap,gap:[.47,.66],
    red:[[136.6,.1],[139,2.4],[141.6,1.2],[144.2,-2.3],[147.6,-.8],[151.2,3.2]],
    others:[
      {color:blue,way:[[136.8,-.1],[139.2,-2.2],[142,-1.2],[144.6,1.8],[146.4,3.6]],kind:'owl',says:'O bufniță care dormea! Mergem înapoi la panglica roșie.'},
      {color:violet,way:[[138.4,.6],[141.4,-.6],[145,.4],[148.8,-3.4]],make:mushrooms,says:'Ciuperci! Nu le atingem. Urma drumețului e roșie.'}]}
];

// A ribbon that twirls along its way. Its width fades away from the nose.
function ribbon(parent,way,color,gap){
  const curve=new T.CatmullRomCurve3(way.map(([s,d])=>{const x=center(s)+d;return new T.Vector3(x,0,-s);}),false,'centripetal');
  const n=Math.ceil(curve.getLength()/(detail?.16:.3)),points=curve.getSpacedPoints(n);
  const sides=points.map((p,i)=>{
    p.y=height(-p.z,p.x);
    const a=points[Math.max(0,i-1)],b=points[Math.min(n,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;
    return [-(b.z-a.z)/l,(b.x-a.x)/l];
  });
  const at=new Float32Array((n+1)*6),up=new Float32Array((n+1)*6),index=[];
  for(let i=0;i<=n;i++){up[i*6+1]=up[i*6+4]=1;}
  for(let i=0;i<n;i++){const q=i*2;index.push(q,q+1,q+2,q+1,q+3,q+2,q,q+2,q+1,q+1,q+2,q+3);}
  const geo=new T.BufferGeometry(),place=new T.BufferAttribute(at,3);
  geo.setAttribute('position',place);
  geo.setAttribute('normal',new T.BufferAttribute(up,3));
  geo.setAttribute('uv',new T.BufferAttribute(new Float32Array((n+1)*4),2));
  geo.setIndex(index);
  geo.boundingSphere=new T.Sphere(points[n>>1].clone(),60);
  const root=mesh(parent,new T.MeshBasicMaterial({color,transparent:!!detail,opacity:.86}),geo);
  // Small drops of scent that Bujor sniffs up on his way.
  const drops=[];
  for(let i=3;i<n;i+=Math.round(1.05*n/curve.getLength())){
    if(gap&&i/n>gap[0]&&i/n<gap[1])continue;
    const o=ball(parent,root.material,points[i].x,points[i].y+.55,points[i].z,.1,.1,.1,knob);
    drops.push({o,p:points[i],taken:false});
  }
  return {root,drops,end:points[n],points,draw(nose,reach,t){
    for(let i=0;i<=n;i++){
      const p=points[i],[u,v]=sides[i],far=Math.hypot(p.x-nose.x,p.z-nose.z),lost=gap&&i/n>gap[0]&&i/n<gap[1];
      const w=lost?0:.17*(1-smooth(reach-1.5,reach,far))*Math.min(1,i*.25);
      const roll=.85*Math.sin(i*(detail?.13:.24)-t*2.1),y=p.y+.42+.07*Math.sin(i*(detail?.2:.37)+t*2.6);
      const a=w*Math.cos(roll),b=w*Math.sin(roll)*.8,k=i*6;
      at[k]=p.x-u*a;at[k+1]=y-b;at[k+2]=p.z-v*a;
      at[k+3]=p.x+u*a;at[k+4]=y+b;at[k+5]=p.z+v*a;
    }
    place.needsUpdate=true;
    for(const q of drops){
      const far=Math.hypot(q.p.x-nose.x,q.p.z-nose.z);
      q.o.visible=!q.taken&&far<reach-.6;
      q.o.position.y=q.p.y+.5+.07*Math.sin(t*3+q.p.z);
      q.o.scale.setScalar(.095*(1-smooth(reach-2,reach-.6,far)));
    }
  },hide(){root.visible=false;for(const q of drops)q.o.visible=false;},reset(){root.visible=true;for(const q of drops)q.taken=false;}};
}

export function bujorNose(f){
  const joy=puffs(f.root,0xffe27a,16,.06),earth=puffs(f.root,0x7a5534,14,.07);
  const list=hunts.map(o=>{
    const [s,d]=o.start,spot=f.at(s,d,'Miroase, Bujor!',1.35,1.7);
    const stone=group(spot.model);
    ball(stone,0x8b8880,0,.16,0,.46,.3,.4,rock);
    // A paw sign on the stone tells where the dog can pick up the scent.
    ball(stone,0xfff4d0,0,.45,.02,.13,.03,.11);
    for(let i=0;i<4;i++)ball(stone,0xfff4d0,-.15+i*.1,.45,-.14-.05*Math.sin((i+.5)*.78),.045,.026,.05);
    const [es,ed]=o.red.at(-1),x=center(es)+ed,side=Math.sign(ed);
    const nest=group(f.root,x+side*.55,height(es,x+side*.55),-es-.5);
    dwarfPine(group(nest));
    nest.children[0].scale.setScalar(.75);
    const item=group(f.root);
    o.make(item);
    batch(item);
    const lures=o.others.map(q=>{
      const [ls,ld]=q.way.at(-1),out=Math.sign(ld),lx=center(ls)+ld+out*(q.kind==='chamois'?1.7:q.kind?1.15:.75),root=group(f.root,lx,height(ls,lx),-ls);
      let beast=null;
      if(q.kind){
        beast=animal(root,q.kind);
        beast.show(true);
        root.rotation.y=out>0?-1.1:1.1;
      }else{q.make(root);batch(root);}
      root.visible=false;
      return {...q,root,beast,out,home:root.position.clone(),since:-1,s:ls,x:center(ls)+ld};
    });
    return {...o,spot,nest,item,lures,goal:{s:es,x},home:new T.Vector3(x,height(es,x),-es)};
  });
  let on=false,ways=[],phase='',time=0,reach=range,quiet=0,side=1,helped=0,said=0;
  const mate={s:0,x:0,turn:Math.PI},eye=new T.Vector3(),look=new T.Vector3();
  let start=null,u=0;
  const hunt=()=>list[Math.min(list.length-1,f.state.step)];
  f.begin=87;
  f.nose={list,get phase(){return phase;},get ways(){return ways;}};
  f.refresh=()=>{
    const n=f.state.step,o=hunt();
    list.forEach((q,i)=>{
      if(i<n||q!==o||!on){
        q.item.visible=i<n;
        q.item.position.copy(q.home);
        q.item.position.y+=.05;
      }
    });
    if(on)return f.set('Condu-l pe Bujor cu nasul pe panglica roșie. Așa miroase drumețul!',[],o.start[0]+3,n+'/3');
    f.set(n?'Încă un miros! Mergi la piatra cu lăbuță.':'Un drumeț și-a pierdut lucrurile. Bujor le găsește după miros. Mergi la piatra cu lăbuță!',[o.spot],o.start[0]+1.2,n+'/3');
  };
  function clear(){
    for(const w of ways){
      w.root.removeFromParent();w.root.geometry.dispose();w.root.material.dispose();
      for(const q of w.drops)q.o.removeFromParent();
    }
    ways=[];
  }
  function leave(){
    on=false;phase='';
    clear();
    f.carry=null;f.view=null;
    Object.assign(bujor,{errand:null,dig:false,shown:false});
    dispatchEvent(new Event('resize'));
  }
  f.interact=()=>{
    const o=hunt();
    clear();
    ways=[{...ribbon(f.root,o.red,red,o.gap),color:red},...o.lures.map(q=>({...ribbon(f.root,q.way,q.color),color:q.color,lure:q}))];
    on=true;phase='lead';time=0;u=0;start=null;quiet=0;reach=range;helped=0;
    Object.assign(mate,{s:f.s,x:f.x,turn:f.heading});
    bujor.shown=true;
    bujor.errand={s:o.start[0]+.9,x:center(o.start[0]+.9)+o.start[1]};
    f.view={
      wide:true,showPlayer:true,exitLabel:'Ia o pauză',
      adjust(dx,dt,dy){
        if(phase!=='lead')return;
        const lead=Math.hypot(dx,dy)>.12;
        quiet=lead?0:quiet+dt;
        if(!lead){bujor.errand={s:bujor.s,x:bujor.x,face:bujor.errand?.face};return;}
        const [a,b]=[o.start[0]-1.5,o.goal.s+2.5],s=clamp(bujor.s+dy*pace,a,b),c=center(s);
        bujor.errand={s,x:clamp(bujor.x+dx*pace,c-4.1,c+4.1),face:Math.atan2(dx,-dy)};
      },
      aim(camera){
        const tall=camera.aspect<.82,{s,x}=bujor,y=height(s,x),c=x+(center(s)-x)*.35;
        start??=camera.position.clone();
        eye.set(c,Math.max(y,height(s-5,c))+(tall?4.7:3.7),-s+(tall?6.8:5.7));
        look.set(c+(x-c)*.5,y+.35,-s-(tall?1.4:1.9));
        if(u<1)eye.lerpVectors(start,eye,smooth(0,1,u));
        camera.position.copy(eye);
        camera.lookAt(look);
      }
    };
    f.tone(520,.12,700);
    f.refresh();
  };
  function escort(dt){
    // Bubu keeps to the side of him, out of the camera's way.
    const off=bujor.x-center(bujor.s);
    if(off>.7)side=-1;else if(off<-.7)side=1;
    const s=bujor.s-.2,x=clamp(bujor.x+side*2.1,center(s)-3.1,center(s)+3.1),ds=s-mate.s,dx=x-mate.x,far=Math.hypot(ds,dx);
    const go=far<.25?0:Math.min(far,dt*Math.min(6.4,far*3.2));
    if(go){mate.s+=ds/far*go;mate.x+=dx/far*go;}
    const to=go>dt*.8?Math.atan2(dx,-ds):Math.atan2(bujor.x-mate.x,mate.s-bujor.s),turn=to-mate.turn;
    mate.turn+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-9*dt));
    f.carry={s:mate.s,x:mate.x,turn:mate.turn,walk:go>dt*.8};
  }
  f.tick=(x,s,dt)=>{
    joy.tick(dt);earth.tick(dt);
    const o=hunt();
    for(const h of list)for(const q of h.lures){
      if(q.since<0)continue;
      q.since+=dt;
      q.beast?.animate(f.time);
      const t=q.since,r=q.root;
      r.scale.setScalar(Math.max(.01,smooth(0,.35,t)*(1+.15*Math.sin(Math.min(1,t/.5)*Math.PI))));
      if(!q.beast||t<2.3)continue;
      // The animal goes about its business, up the slope.
      const away=t-2.3,ax=q.home.x+q.out*away*3.4;
      turnTo(r,q.out*Math.PI/2,8,dt);
      r.position.set(ax,q.kind==='owl'?q.home.y+away*1.7:height(-q.home.z,ax)+.12*Math.abs(Math.sin(away*9)),q.home.z);
      if(away>2.6){r.visible=false;q.since=-1;}
    }
    if(on&&!f.view){leave();f.refresh();}
    if(!on)return;
    u=Math.min(1,u+dt*1.5);
    time+=dt;
    escort(dt);
    const nose={x:bujor.x,z:-bujor.s};
    reach=chase(reach,helped>0?7.4:range,2,dt);
    for(const w of ways)if(!w.gone)w.draw(nose,reach,f.time);
    if(phase==='lead'){
      for(const w of ways)if(!w.gone)for(const q of w.drops){
        if(q.taken||Math.hypot(q.p.x-nose.x,q.p.z-nose.z)>.62)continue;
        q.taken=true;
        const main=w.color===red;
        f.tone(main?440+22*w.drops.filter(p=>p.taken).length:300,.07);
      }
      if(quiet>5&&f.time>said){
        said=f.time+7;helped=1;
        f.say('Mută-l pe Bujor cu săgețile sau cu joystickul, de-a lungul panglicii roșii.',3.5);
      }
      const w=ways[0],lastRed=w.drops.findLastIndex(q=>q.taken);
      if(o.gap&&lastRed>=0&&f.time>said&&Math.abs((-w.drops[lastRed].p.z-o.red[0][0])/(o.goal.s-o.red[0][0])-o.gap[0])<.12){
        said=f.time+9;
        f.say('Vântul a rupt panglica! Caută mai departe, pe potecă în sus.',4);
      }
      for(const v of ways){
        if(!v.lure||v.gone||Math.hypot(v.lure.x-bujor.x,v.lure.s-bujor.s)>.95)continue;
        v.gone=true;v.hide();
        v.lure.root.visible=true;
        v.lure.root.position.copy(v.lure.home);
        v.lure.since=0;
        helped=1;said=f.time+4.5;
        f.miss(v.lure.says);
        f.say(v.lure.says,4.5);
      }
      if(Math.hypot(o.goal.x-bujor.x,o.goal.s-bujor.s)<.95){
        phase='dig';time=0;
        bujor.errand={...o.goal,face:Math.sign(o.goal.x-center(o.goal.s))*1.5+0};
        bujor.dig=true;
      }
      return;
    }
    if(phase==='dig'){
      const {x:ix,y:iy,z:iz}=o.home,out=Math.sign(o.goal.x-center(o.goal.s));
      if(Math.floor(time*6)!==Math.floor((time-dt)*6)){earth.burst(ix+out*.4,iy,iz,.5,4);f.tone(150+30*(Math.floor(time*6)%2),.05);}
      if(time<1)return;
      bujor.dig=false;bujor.happy=4;
      phase='show';time=0;
      o.item.visible=true;
      joy.burst(ix,iy+1.1,iz,1);
      f.tone([523,587,659][f.state.step],.4,[784,880,1047][f.state.step]);
      f.say('Bravo, Bujor! Ați găsit '+o.name+'.',3.2);
      return;
    }
    const k=Math.min(1,time/.6),{x:ix,y:iy,z:iz}=o.home,out=Math.sign(o.goal.x-center(o.goal.s));
    o.item.position.set(ix-out*.1,iy+.15+1.75*Math.sin(k*Math.PI/2),iz-.35);
    o.item.rotation.y=time*2.6;
    o.item.scale.setScalar(1.25*k);
    if(time<2)return;
    leave();
    o.item.scale.setScalar(1);
    f.next(3,0);
    if(f.state.step<3)f.say(f.state.step===1?'Mai sunt două lucruri. Acum sunt mai multe urme false!':'Mai e unul. Vântul a rupt panglica, fii atent!',3);
  };
  f.settle=()=>{
    clear();
    Object.assign(bujor,{errand:null,dig:false,shown:false});
    list.forEach(o=>{o.item.visible=true;o.item.position.copy(o.home);o.item.position.y+=.05;for(const q of o.lures)q.root.visible=!q.beast;});
  };
}
