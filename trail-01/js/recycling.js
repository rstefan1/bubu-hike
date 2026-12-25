import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,box,cylinder,ball,mat,mesh,line,light,paint,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {lump} from '../../mountain/three/winter.js';
import {plate,puffs,chase,clamp,smooth} from '../../mountain/three/play.js';
import {center,height} from './path.js';
import {cream} from './objects.js';

const aluminium=mat(0xc2cdd4,null,.55);
const plastic=mat(0x55c6e1,null,.32),glass=mat(0xa9dcc4,null,.6),deep=mat(0x2c7d46,null,.6);

function shell(p,material,profile){
  const points=profile.map(([r,y])=>new T.Vector2(r,y));
  mesh(p,material,new T.LatheGeometry(points,[12,20,28][detail]));
}

function bottle(p){
  shell(p,plastic,[[0,-.31],[.15,-.35],[.22,-.34],[.24,-.29],[.22,-.23],
    [.24,-.19],[.22,-.14],[.22,.16],[.24,.2],[.22,.24],[.24,.28],
    [.21,.35],[.105,.45],[.105,.55]]);
  cylinder(p,0xf5ffff,0,.01,0,.227,.227,.27);
  for(const y of [-.11,.13])cylinder(p,0x1383bb,0,y,0,.23,.23,.025);
  ball(p,0x1870bb,0,0,.225,.075,.088,.012);
  cylinder(p,0x1870bb,0,.095,.225,.002,.07,.115);
  cylinder(p,0x1671cd,0,.49,0,.13,.13,.035);
  cylinder(p,0x114fa6,0,.58,0,.12,.12,.12);
}
function carton(p){
  box(p,0xba7741,0,0,0,.88,.59,.65,.015);
  for(const side of [-1,1]){
    box(p,0xe0a362,side*.223,.307,0,.434,.025,.65);
    box(p,0x94542e,side*.414,0,.326,.012,.59,.006);
  }
  box(p,0xe9bc81,0,.321,0,.145,.006,.66);
  box(p,0xe9bc81,0,.21,.328,.145,.22,.008);
  const label=paint(128,80,c=>{
    c.fillStyle='#fffaed';c.fillRect(0,0,128,80);
    c.fillStyle='#49382c';
    for(let i=0;i<22;i++)c.fillRect(9+i*5,10,1+i*i%5,36);
    c.fillRect(9,53,85,5);c.fillRect(9,64,60,5);
  });
  mesh(p,mat(0xffffff,label),new T.PlaneGeometry(.31,.19),-.2,.05,.334);
  for(const x of [.21,.31]){
    box(p,0x553320,x,-.105,.33,.022,.13,.01);
    for(const d of [-1,1])box(p,0x553320,x+d*.017,-.057,.33,.02,.06,.01).rotation.z=d*.7;
  }
}
function can(p){
  shell(p,mat(0xdb3435,null,.24),[[.245,-.36],[.29,-.29],[.29,.29],[.245,.36]]);
  for(const d of [-1,1]){
    cylinder(p,aluminium,0,d*.362,0,.253,.253,.032);
    cylinder(p,0x84959f,0,d*.378,0,.225,.225,.005);
    cylinder(p,aluminium,0,d*.381,0,.205,.205,.005);
    cylinder(p,cream,0,d*.259,0,.292,.292,.025);
  }
  ball(p,0x263542,0,.386,.092,.09,.005,.075);
  box(p,aluminium,0,.4,-.052,.133,.024,.18,.011);
  ball(p,0x657481,0,.414,-.084,.043,.005,.047);
  ball(p,cream,0,0,.28,.18,.18,.028);
  ball(p,0xff9422,0,0,.3,.144,.144,.025);
  ball(p,0x3e983b,.083,.15,.29,.085,.035,.02).rotation.z=.5;
}

function wheelieBin(p,color){
  const dark=0x203142;
  const body=box(p,color,0,.84,0,1.36,1.36,1.05,.075);
  // Clone the shared cube on low detail before tapering its base.
  body.geometry=body.geometry.clone();
  const pos=body.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    if(pos.getY(i)<0)pos.setXYZ(i,pos.getX(i)*.84,pos.getY(i),pos.getZ(i)*.84);
  }
  body.geometry.computeVertexNormals();
  for(const side of [-1,1]){
    cylinder(p,dark,side*.58,.2,-.33,.205,.205,.16).rotation.z=Math.PI/2;
    cylinder(p,0x94a2ac,side*.665,.2,-.33,.093,.093,.025).rotation.z=Math.PI/2;
    box(p,color,side*.49,.105,.32,.14,.19,.16,.025);
    box(p,color,side*.568,.86,.48,.052,1.07,.062,.015).rotation.z=-side*.084;
    box(p,dark,side*.52,1.65,-.53,.14,.24,.14,.04);
  }
  cylinder(p,dark,0,1.74,-.55,.058,.058,1.54).rotation.z=Math.PI/2;
  box(p,dark,0,1.51,0,1.44,.085,1.14,.035);
  box(p,color,0,1.615,0,1.48,.15,1.18,.06);
  box(p,dark,0,1.69,0,1.03,.024,.42,.01);
  box(p,0x09131f,0,1.704,0,.94,.01,.34);
  box(p,dark,0,1.59,.589,.51,.08,.063,.022);
  box(p,0xfff9e9,0,.906,.51,1.02,.82,.04,.019).rotation.x=.062;
}

// Glass goes in the green bin.
function jar(p){
  shell(p,glass,[[0,-.32],[.2,-.32],[.25,-.27],[.25,.13],[.2,.21],[.19,.25]]);
  cylinder(p,0xe8c14a,0,.29,0,.215,.215,.1);
  cylinder(p,cream,0,-.07,0,.256,.256,.2);
  ball(p,0xd9433a,0,-.07,.245,.075,.07,.03);
  ball(p,0x4d9a3a,.03,.01,.255,.04,.02,.015);
}
function flask(p){
  shell(p,deep,[[0,-.42],[.17,-.42],[.19,-.38],[.19,.06],[.16,.16],[.075,.29],[.068,.48],[.085,.49],[.085,.53],[.06,.54]]);
  cylinder(p,cream,0,-.14,0,.196,.196,.24);
  ball(p,0xf0902c,0,-.14,.19,.07,.07,.02);
}
function paper(p){
  const print=paint(128,128,c=>{
    c.fillStyle='#f4f0e2';c.fillRect(0,0,128,128);
    c.fillStyle='#3a3733';c.fillRect(8,8,112,15);
    for(let i=0;i<11;i++){c.fillRect(8,32+i*8,50,3);if(i>5)c.fillRect(68,32+i*8,50,3);}
    c.fillStyle='#8ba3b3';c.fillRect(68,32,50,42);
  });
  const roll=mesh(p,mat(0xffffff,print),new T.CylinderGeometry(.17,.17,.86,18,1,false));
  roll.rotation.z=Math.PI/2;
  for(const d of [-1,1]){
    cylinder(p,0xd8d2c0,d*.431,0,0,.165,.165,.004).rotation.z=Math.PI/2;
    cylinder(p,0x8f897b,d*.434,0,0,.07,.07,.004).rotation.z=Math.PI/2;
  }
  cylinder(p,0xc23b32,0,0,0,.178,.178,.05).rotation.z=Math.PI/2;
}

const rubbish=[
  {name:'sticla de plastic',draw:bottle,bin:1},{name:'cutia de carton',draw:carton,bin:0},
  {name:'borcanul',draw:jar,bin:2},{name:'doza de metal',draw:can,bin:1},
  {name:'ziarul',draw:paper,bin:0},{name:'sticla de suc',draw:flask,bin:2}
];
const kinds=[
  {color:0x267ce1,css:'#0f4fa8',word:'HÂRTIE',icons:[carton],tell:'Coșul albastru e pentru hârtie și carton.'},
  {color:0xf4b41a,css:'#5a3c00',word:'PLASTIC, METAL',icons:[bottle,can],tell:'Coșul galben e pentru plastic și metal.'},
  {color:0x2f9e4f,css:'#11602a',word:'STICLĂ',icons:[jar,flask],tell:'Coșul verde e pentru sticlă.'}
];
// She throws from the line towards three bins on wheels, with a hoop each.
const line0=293.2,row=301,rim=2.5,flight=.85;

function hoopBin(p,{color,css,word,icons}){
  wheelieBin(p,color);
  const icon=group(p,0,.88,.55);
  icon.scale.set(.58,.58,.18);
  icon.rotation.x=.062;
  icons.forEach((draw,i)=>draw(group(icon,icons.length>1?i*.78-.39:0,0,0)));
  // The board, the ring and its net.
  const stand=group(p);
  for(const d of [-1,1])box(stand,0x203142,d*.5,2.1,-.62,.07,1.5,.07);
  box(stand,color,0,3.05,-.6,1.78,1.2,.05);
  box(stand,light(0xfffdf4),0,3.05,-.57,1.64,1.06,.03);
  plate(stand,1.6,.36,c=>{
    c.fillStyle=css;c.font='bold 58px sans-serif';c.textAlign='center';c.fillText(word,160,52,306);
  },320).position.set(0,3.33,-.545);
  for(const [w,h,x,y] of [[.66,.04,0,3.05],[.66,.04,0,2.68],[.04,.4,-.31,2.865],[.04,.4,.31,2.865]])box(stand,color,x,y,-.55,w,h,.01);
  const ring=mesh(stand,0xff6a2a,new T.TorusGeometry(.5,.035,8,28),0,rim,0);
  ring.rotation.x=Math.PI/2;
  box(stand,0x203142,0,rim,-.55,.12,.06,.14);
  const net=light(0xf4f1e6);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=a+(i%2?.5:-.5);
    line(stand,net,[[.5*Math.cos(a),rim,.5*Math.sin(a)],[.42*Math.cos((a+b)/2),rim-.26,.42*Math.sin((a+b)/2)],[.34*Math.cos(b),rim-.52,.34*Math.sin(b)]],.011,4);
  }
  batch(stand);
}

export function recycling(f){
  const x0=center(line0),mid=center(row);
  const sack=f.at(line0,-1.5,'Aruncă la coș',1.75,1.9);
  // A sack with what careless visitors have left behind.
  ball(sack.model,0x7d8f5a,0,.36,0,.5,.46,.46,lump(3,2,.12));
  cylinder(sack.model,0x6b7c4b,0,.82,0,.4,.3,.22,18);
  const bins=kinds.map((kind,i)=>{
    const root=group(f.root),o={root,home:(i-1)*2.35+.35,i,shake:0};
    hoopBin(root,kind);
    o.at=(t,out=new T.Vector3())=>{
      const slide=f.state.step>4?.75*Math.sin(t*.8):0,x=mid+o.home+slide;
      return out.set(x,height(row,mid+o.home*.6),-row);
    };
    return o;
  });
  const items=f.restoring?[]:rubbish.map(({draw})=>{const o=group(f.root);draw(o);o.visible=false;return o;});
  const chalk=light(0xffa22e),dots=Array.from({length:13},(_,i)=>ball(f.root,chalk,0,0,0,.05+.003*i));
  const spotColor=light(0xffd23c),spot=mesh(f.root,spotColor,new T.TorusGeometry(.42,.055,6,32));
  spot.rotation.x=Math.PI/2;
  const court=group(f.root,x0,height(line0,x0)+.05,-line0-.55);
  box(court,light(0xfff8e4),0,0,0,2.6,.02,.09);
  const party=puffs(f.root,0xffe27a,16,.07),dust=puffs(f.root,0xcbbd9c,12,.09);
  const hand=new T.Vector3(),from=new T.Vector3(),to=new T.Vector3(),p=new T.Vector3();
  let turn=0,goal=null,shot=null,misses=0,phase=0,ready=0,parked=0,slow=0;
  f.begin=286.5;
  const n=()=>f.state.step-1,thing=()=>rubbish[n()];
  const pace=1.1,standS=()=>line0+Math.min(2,misses)*pace;
  const base=()=>Math.atan2(mid-center(standS()),row-standS());
  const reachOf=ph=>row-line0-.5+2.6*Math.sin(ph)-Math.min(2,misses)*pace;
  function landing(out,ph=phase){
    const a=base()+turn,d=reachOf(ph),s=standS();
    return out.set(center(s)+d*Math.sin(a),height(row,mid)+rim,-s-d*Math.cos(a));
  }
  // Which hoop the thing would fall through if it were thrown now.
  const under=spotAt=>bins.find(o=>{const b=o.at(f.time+flight,p);return Math.abs(b.x-spotAt.x)<.68&&Math.abs(b.z-spotAt.z)<.95;});
  f.basket={bins,rubbish,under:()=>f.view&&!shot&&f.state.step?under(landing(to))?.i??-1:-1,
    get turn(){return turn;},need:i=>Math.atan2(bins[i].at(f.time+flight+.3,p).x-center(standS()),row-standS())-base(),get flying(){return !!shot;}};
  const label=()=>{sack.action=!f.view?(f.state.step?'Aruncă la coș':'Ridică sacul'):shot?'':'Aruncă!';};
  f.refresh=()=>{
    const k=f.state.step,name=thing()?.name;
    f.set(!f.view?(k?'Continuă aruncările de la linia albă!':'Niște turiști au lăsat ambalaje la Portal. Ridică sacul din stânga și joacă baschet!'):
      (k===1?'Țintește cu ← → coșul potrivit pentru ':'Acum ')+name+(k===1?'. Apasă „Aruncă!” când cercul e verde.':k===5?'! Atenție, coșurile se plimbă.':'. Care e coșul potrivit?'),
      [sack],row+1,(f.state.points||0)+' puncte · '+Math.max(0,k-1)+'/6');
    sack.arrow.visible=!f.view;
    items.forEach((o,i)=>{o.visible=!!f.view&&i===n();});
    label();
  };
  f.interact=()=>{
    if(f.view)return shoot();
    ready=f.time+.35;
    misses=0;
    f.view={wide:true,showPlayer:true,exitLabel:'Lasă aruncările',
      adjust(dx,dt){
        if(dx)goal=null;
        else if(goal!==null)turn=chase(turn,goal,6,dt);
        turn=clamp(turn+dx*dt*.62,-.6,.6);
      },
      tap(nx,ny,camera){
        const at=new T.Vector3(nx,ny,.5).unproject(camera).sub(camera.position),k=(-row-camera.position.z)/at.z;
        goal=clamp(Math.atan2(camera.position.x+at.x*k-center(standS()),row-standS())-base(),-.6,.6);
      },
      aim(camera){
        const portrait=camera.aspect<.86,s=slow||line0,x=center(s),y=height(s,x),b=Math.atan2(mid-x,row-s),back=portrait?6.4:5.2;
        camera.position.set(x-back*Math.sin(b)+.9,y+(portrait?5.4:4.7),-s+back*Math.cos(b));
        camera.lookAt((x+2*mid)/3,height(row,mid)+(portrait?1.9:1.6),-row);
        camera.fov=portrait?Math.min(78,38/camera.aspect):50;
        camera.updateProjectionMatrix();
      }};
    if(!f.state.step){f.sound('begin');return f.next(7,'');}
    f.refresh();
  };
  function shoot(){
    if(shot||f.time<ready)return;
    landing(to);
    const bin=under(to);
    if(bin){bin.at(f.time+flight,to);to.y+=rim;}
    shot={t:0,bin,from:from.copy(hand).clone(),to:to.clone(),stage:'fly',item:items[n()],spin:4+n()};
    f.sound('toss');
    label();
  }
  function land(){
    const {bin}=shot;
    if(!bin){
      misses++;
      shot.stage='bounce';shot.t=0;
      dust.burst(shot.to.x,height(row,mid),shot.to.z,.7,8);
      f.sound('thud',{gain:.4});
      return f.miss(misses>1?'Aproape! Apasă când cercul se face verde, deasupra coșului.':'Pe lângă! Bubu face un pas în față. Mai încearcă!');
    }
    if(bin.i!==thing().bin){
      misses++;
      bin.shake=.7;
      shot.stage='back';shot.t=0;shot.from.copy(shot.to);
      return f.miss('Hop, înapoi! '+kinds[bin.i].tell);
    }
    const points=Math.max(1,3-misses);
    f.state.points=(f.state.points||0)+points;
    shot.stage='in';shot.t=0;
    party.burst(shot.to.x,shot.to.y+.1,shot.to.z,1.1,14);
    f.sound('basket');
    f.say((points===3?'Coș de trei puncte! ':points===2?'Două puncte! ':'Un punct! ')+kinds[bin.i].tell,2.6);
  }
  const arc=(u,a,b,out,up=2.1)=>out.lerpVectors(a,b,u).setY(a.y+(b.y-a.y)*u+4*up*u*(1-u));
  f.tick=(x,s,dt)=>{
    const t=f.time;
    party.tick(dt);dust.tick(dt);
    if(f.view&&f.state.step){
      const want=standS();
      slow=chase(slow||want,want,5,dt);
      f.put(slow,center(slow),Math.PI-base()-turn);
      hand.set(center(slow)+.62,height(slow,center(slow))+1.75+.05*Math.sin(t*5),-slow-.15);
      if(!shot)phase+=dt*2*Math.PI/(misses?4.6:3.9);
    }
    const aiming=f.view&&f.state.step&&!shot;
    dots.forEach(o=>{o.visible=!!aiming;});
    spot.visible=!!aiming;
    if(aiming){
      landing(to);
      const good=under(to);
      spotColor.color.set(good?0x49e06a:0xffd23c);
      spot.position.copy(to);
      spot.scale.setScalar(good?1.22:1);
      dots.forEach((o,i)=>arc((i+1)/14,hand,to,o.position));
      const item=items[n()];
      item.position.copy(hand);
      item.rotation.set(.1,.5+.3*Math.sin(t*2),-.2);
      item.scale.setScalar(.8);
    }
    if(shot){
      shot.t+=dt;
      const {item,stage}=shot,u=shot.t;
      item.rotation.x-=shot.spin*dt*(stage==='in'?.4:1);
      if(stage==='fly'){
        arc(Math.min(1,u/flight),shot.from,shot.to,item.position);
        if(u>=flight)land();
      }else if(stage==='in'){
        item.position.copy(shot.bin.at(t,p));
        item.position.y+=rim-3.4*u*u-1.1*u;
        item.scale.setScalar(.8*clamp(1.5-u*1.6,.35,1));
        if(u>.55)item.visible=false;
        if(u>1.25){shot=null;misses=0;goal=null;ready=t+.2;f.next(7);label();}
      }else if(stage==='bounce'){
        // It hops on the ground, then Lică brings it back.
        const ground=height(row,mid)+.3;
        if(u<.7){item.position.set(shot.to.x+.6*u,Math.max(ground,shot.to.y-9*u*u),shot.to.z-.5*u);if(u>.5)item.position.y=ground+.5*Math.sin((u-.5)/.2*Math.PI);shot.from.copy(item.position);}
        else arc(Math.min(1,(u-.7)/.7),shot.from,hand,item.position,1.2);
        if(u>1.4){shot=null;label();}
      }else{
        arc(Math.min(1,u/.95),shot.from,hand,item.position,1.7);
        if(u>.95){shot=null;label();}
      }
      if(shot?.stage==='bounce'&&u>.6)f.mate=[item.position.x,item.position.y+.75,item.position.z];
      else f.mate=undefined;
    }
    pose(t,dt);
  };
  function pose(t,dt){
    for(const o of bins){
      o.shake=Math.max(0,o.shake-dt);
      o.at(t,o.root.position);
      o.root.rotation.z=.16*o.shake*Math.sin(t*38);
      if(!parked)continue;
      // Done: the bins roll to the side and leave the trail free.
      const k=smooth(0,2.2,t-parked),s=row-2+o.i*1.9,x=center(s)+3.75;
      p.set(x,height(s,x)-.02,-s);
      o.root.position.lerp(p,k);
      o.root.rotation.set(0,-.95*k,0);
    }
  }
  let last=0;
  f.animateScenery=time=>{const dt=clamp(time-last,0,.14);last=time;pose(time,dt);};
  f.settle=()=>{
    parked=f.time||-9;
    items.forEach(o=>o.removeFromParent());
    dots.forEach(o=>o.removeFromParent());
    spot.removeFromParent();
    court.removeFromParent();
    sack.model.removeFromParent();
    pose(f.time||0,0);
  };
}
