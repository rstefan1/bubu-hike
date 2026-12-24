import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,line,light,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {spruce,surface} from '../../mountain/three/nature.js';
import {lump} from '../../mountain/three/winter.js';
import {stoneSkin} from '../../mountain/three/stone.js';
import {person} from '../../mountain/three/people.js';
import {puffs,hoop,chase,clamp,turnTo} from '../../mountain/three/play.js';
import {center,height} from './path.js';

// The marks on the trees and rocks have faded. Bubu paints them again, and a
// family that lost its way walks after her from one mark to the next.
// first: what has to be cleaned before the paint.
const signs=[
  {s:136,d:-2.7,rock:false},
  {s:153,d:2.7,rock:true,first:'moss'},
  {s:169,d:-2.7,rock:false,first:'scribble'},
  {s:186,d:2.75,rock:true,help:true}
];
const half=.4,dot=.245,step=.094,middle=1.32;
const white=0xfdfcf4,blue=0x1253cc,moss=0x4f7a32;
const words={
  moss:'Mușchiul acoperă semnul! Freacă-l cu peria.',
  white:'Vopsește pătratul alb. Mișcă pensula cu săgețile sau joystickul.',
  blue:'Acum punctul albastru, în mijloc!'
};

// The tree and the rock both have an upright face towards the hiker. The
// paint lies on it: bend(x) is how far it curves back.
function tree(p,mats){
  const trunk=new T.CylinderGeometry(.36,.56,8,detail?22:12,8),at=trunk.attributes.position;
  for(let i=0;i<at.count;i++){
    const y=at.getY(i)+4,a=Math.atan2(at.getX(i),at.getZ(i)),flare=1+.55*Math.max(0,1-y/.75)**2*(1+.5*Math.sin(a*5));
    at.setX(i,at.getX(i)*flare);at.setZ(i,at.getZ(i)*flare);
  }
  trunk.computeVertexNormals();
  mesh(p,mats.bark,trunk,0,3.85,-.53).castShadow=true;
  for(let i=0;i<9;i++){
    const a=i*2.4,y=2.6+i*.42;
    if(Math.cos(a)>.75&&y<3.2)continue;
    line(p,0x5b4028,[[.3*Math.sin(a),y,-.53+.3*Math.cos(a)],[.8*Math.sin(a),y+.1,-.53+.8*Math.cos(a)],[1.3*Math.sin(a),y-.12,-.53+1.3*Math.cos(a)]],.028,6);
  }
  if(detail)for(let k=0;k<3;k++){
    const o=mesh(p,mats.fir,new T.PlaneGeometry(6,10.5),0,7.9,-.53);
    o.rotation.y=k*Math.PI/3+.4;
    o.castShadow=true;
  }else for(const [y,r,h,c] of [[4.4,2.2,4,0x296543],[6.4,1.7,4,0x33864c],[8.4,1.1,3.4,0x3c9457]])
    mesh(p,c,new T.ConeGeometry(r,h,9),0,y+.8,-.53);
  return x=>.5-Math.sqrt(Math.max(0,.25-x*x))-.014;
}
function rock(p,mats){
  const o=stoneSkin(p,(a,v)=>{
    const r=(1.12-.35*v)*Math.sqrt(Math.max(0,1-v**5))*(1+.1*Math.sin(a*3+v*4)+.06*Math.cos(a*7-v*9));
    return [1.02*r*Math.sin(a),-.25+2.55*v,Math.min(.0,-.62+r*Math.cos(a)*1.05)];
  },{stone:mats.stone});
  o.castShadow=true;
  if(!mats.stone)o.material.color.setHex(0xffffff).multiplyScalar(2.1);
  for(const [x,y,w] of [[-.7,2,.3],[.55,2.12,.26],[.9,.2,.34],[-.08,2.26,.42]])ball(p,0x6a8c43,x,y,-.62,w,.12,w,lump(x*9,2,.2));
  return ()=>-.016;
}
function snail(p){
  const o=group(p),skin=0xd9b98c;
  const body=group(o);
  ball(body,skin,0,.028,0,.05,.032,.14);
  ball(body,skin,0,.055,.13,.036,.036,.045);
  for(const d of [-1,1]){
    line(body,skin,[[d*.014,.08,.145],[d*.025,.12,.165],[d*.034,.15,.17]],.006,5);
    ball(body,0x2b2018,d*.034,.152,.17,.01);
  }
  const shell=group(o,0,.095,-.025);
  ball(shell,0xb56a35,0,0,0,.055,.09,.09);
  for(const d of [-1,1])for(let k=0;k<3;k++)
    mesh(shell,k%2?0xe8b878:0x7d4420,new T.TorusGeometry(.066-.024*k,.009,5,14),d*(.034+.011*k),0,0).rotation.y=Math.PI/2;
  const spot=ball(shell,blue,0,.055,0,.05,.045,.05);
  spot.visible=false;
  return {root:o,body,spot};
}
function brush(p){
  const o=group(p),tilt=group(o);
  tilt.rotation.set(1.02,0,-.42);
  cylinder(tilt,0xc98a4b,0,.62,0,.034,.026,.62,12);
  ball(tilt,0xc98a4b,0,.95,0,.038,.05,.038);
  cylinder(tilt,0xb9c2c8,0,.27,0,.062,.05,.13,14);
  const hair=[];
  for(let i=0;i<12;i++){
    const a=i*2.4,r=.045*Math.sqrt(i/12);
    hair.push(cylinder(tilt,light(white),r*Math.cos(a),.11,r*Math.sin(a),.022,.012,.22,6));
  }
  const paint=hair[0].material;
  hair.forEach(h=>{h.material=paint;});
  return {root:o,paint};
}

export function trailMarks(f){
  const mats={bark:detail?surface('bark_willow'):0x7a5a3c,fir:detail?spruce():null,stone:detail?surface('rock_face_03',0xe8edfa):null};
  const places=signs.map(sign=>{
    const o=f.at(sign.s,sign.d,'Vopsește semnul',2.5,1.85);
    o.bend=(sign.rock?rock:tree)(o.model,mats);
    o.fresh=group(o.model);
    // The finished mark: a white square with a blue dot, both following the bark.
    const square=new T.PlaneGeometry(half*2,half*2,10,1),round=new T.RingGeometry(0,dot,36,6);
    for(const [geo,lift] of [[square,0],[round,.012]]){
      const q=geo.attributes.position;
      for(let i=0;i<q.count;i++)q.setZ(i,lift-o.bend(q.getX(i))+.004);
      mesh(o.fresh,light(lift?blue:white),geo,0,middle,0);
    }
    // What is left of the old one.
    o.old=group(o.model);
    const pale=light(sign.rock?0xc9c9c0:0xb8a88f),faint=light(sign.rock?0x93a3b8:0x7d7f8c);
    for(let i=0;i<34;i++){
      const x=half*(.33*(i%6)-.83+.09*Math.sin(i*7)),y=half*(.33*Math.floor(i/6)-.83+.1*Math.cos(i*5)),r=.022+.045*Math.abs(Math.sin(i*2.3));
      const b=mesh(o.old,Math.hypot(x,y)<dot?faint:pale,new T.CircleGeometry(r,7),x,middle+y,.001*i-o.bend(x)-.006);
      b.scale.y=1.5;
      b.rotation.y=sign.rock?0:Math.asin(x/.5)*.8;
    }
    if(sign.first==='moss')for(let i=0;i<9;i++)
      ball(o.old,0x5b8538,half*Math.sin(i*2.4)*Math.sqrt(i/9),middle+half*Math.cos(i*2.4)*Math.sqrt(i/9),.0,.17,.15,.045,lump(i,2,.25));
    if(sign.first==='scribble'){
      const red=light(0xa3392f);
      const wild=Array.from({length:9},(_,i)=>[(i%2?1:-1)*(.3-.012*i),middle-.31+i*.077,.0]);
      line(o.old,red,wild.map(([x,y])=>[x,y,.02-o.bend(x)]),.018,60);
    }
    batch(o.old);
    return o;
  });

  // One set of cells serves the mark she is painting: spots of paint that
  // appear under the brush.
  const easel=group(f.root),spot=new T.CircleGeometry(.082,9),crumb=new T.CircleGeometry(.011,6);
  const coats={white:light(white),blue:light(blue)},chalk=light(0xfff3c4),guide=light(0xffe27a);
  const greens=[0x5f9040,0x4a762e,0x79a84f].map(color=>new T.MeshLambertMaterial({color,emissive:0x1c2c10}));
  const cells=[];
  for(let j=0;j<9;j++)for(let i=0;i<9;i++){
    const x=(i-4)*step,y=(j-4)*step;
    const cell={x,y,inside:Math.hypot(x,y)<dot-.02,on:{},age:{}};
    for(const [k,name] of ['white','blue','moss'].entries()){
      if(name==='blue'&&!cell.inside)continue;
      const o=name==='moss'?ball(easel,greens[(i*5+j*3+i*j)%3],x+.02*Math.sin(i*4+j),middle+y+.02*Math.cos(j*5+i),0,.085,.075,.05,lump(i*3+j,1,.3)):mesh(easel,coats[name],spot,x,middle+y,0);
      o.lift=.004+.006*k+.0006*((i*7+j*3)%5);
      cell[name]=o;
    }
    cell.hint=mesh(easel,chalk,crumb,x,middle+y,0);
    cells.push(cell);
  }
  const frame=group(easel);
  for(const d of [-1,1]){
    box(frame,guide,d*(half+.05),middle,.03,.014,half*2+.11,.01);
    box(frame,guide,0,middle+d*(half+.05),.03,half*2+.11,.014,.01);
  }
  const circle=hoop(easel,dot+.035,0xffe27a,.008);
  circle.rotation.x=0;
  circle.position.set(0,middle,.05);
  const tool=brush(easel),mate=brush(easel),visitor=snail(easel),drops=puffs(easel,white,16,.018),dust=puffs(easel,moss,18,.03);
  const hand={x:-.3,y:.3,goal:null},ana={x:.35,y:-.35};
  const tuft=c=>.07+.03*Math.abs(Math.sin(c.x*31+c.y*47));
  let coat=null,place=null,rub=0,pop=0,told=0,shy=0,wide=0;

  // The lost family.
  const family=[
    person(f.root,{size:1.02,jacket:0x2f6f9f,trim:0xf5d06b,cap:0x2f6f9f,hair:0x4b3020,pack:0xc4502f,trousers:0x5b6148,mitts:0xf2c6a2}),
    person(f.root,{size:.95,jacket:0xd2577c,trim:0xffeccc,cap:0xf0c14b,hair:0x7a4a26,braids:true,trousers:0x40506e,mitts:0xf2c6a2}),
    person(f.root,{size:.68,jacket:0xf2a531,trim:0xffffff,cap:0x3e9d6a,hair:0xa8642e,braids:true,trousers:0x4d6ea0,mitts:0xf6cfae})
  ].map((who,i)=>({who,s:0,d:0,to:0,side:0,walk:0,i}));
  const spots=n=>n<0?{s:130.6,side:1}:{s:signs[n].s+1.5,side:-Math.sign(signs[n].d)};
  function settle(n,now=false){
    const {s,side}=spots(n);
    family.forEach((o,i)=>{
      o.to=s+[0,1.1,-.9][i];
      o.side=side*[2.45,2.15,1.95][i];
      if(now){o.s=o.to;o.d=o.side;}
    });
  }
  settle(f.state.step-1,true);
  let cheer=0;

  const sequence=o=>[...(signs[places.indexOf(o)].first==='moss'?['moss']:['white']),'blue'];
  const left=()=>cells.filter(c=>c[coat]&&!c.on[coat]);
  f.crew={hand,left,get coat(){return coat;},family};
  function begin(name){
    coat=name;
    tool.paint.color.set(name==='moss'?0xd8c08a:name==='white'?white:blue);
    circle.visible=name==='blue';
    frame.visible=name!=='blue';
  }
  function open(o){
    place=o;
    const index=places.indexOf(o),info=signs[index];
    easel.position.copy(o.model.position);
    const early=info.first==='moss';
    for(const c of cells){
      c.on={};c.age={};
      const bend=o.bend(c.x);
      for(const name of ['white','blue','moss']){
        const m=c[name];
        if(!m)continue;
        m.position.z=m.lift-bend;
        m.rotation.y=info.rock||name==='moss'?0:Math.asin(clamp(c.x/.5,-1,1));
        // Under the moss the white is still good. Moss is what goes away.
        m.visible=early&&name!=='blue';
        if(m.visible)m.scale.setScalar(name==='moss'?tuft(c):1);
      }
      c.hint.position.z=.03-bend;
    }
    o.old.visible=!early;
    Object.assign(hand,{x:-.34,y:.34,goal:null});
    Object.assign(ana,{x:.34,y:-.34});
    mate.root.visible=!!info.help;
    visitor.root.visible=info.first==='scribble';
    visitor.spot.visible=false;
    visitor.at=-.52;
    shy=0;
    begin(sequence(o)[0]);
  }
  function brushOn(x,y,r){
    let n=0;
    for(const c of cells){
      const m=c[coat];
      if(!m||c.on[coat]||Math.hypot(c.x-x,c.y-y)>r)continue;
      c.on[coat]=true;
      c.age[coat]=0;
      if(coat!=='moss')m.visible=true;
      n++;
    }
    return n;
  }
  f.begin=128;
  f.refresh=()=>{
    const n=f.state.step,o=places[n],info=signs[n];
    easel.visible=!!f.view;
    places.forEach((p,i)=>{
      p.fresh.visible=i<n;
      p.old.visible=i>n||i===n&&!f.view;
      p.arrow.visible=i===n;
    });
    if(!info)return;
    o.action=f.view?'':info.first==='moss'?'Curăță semnul':'Vopsește semnul';
    const text=f.view?(info.help&&coat==='white'?'Ana te ajută! Vopsiți împreună pătratul alb.':coat==='white'&&info.first==='scribble'?'Cineva a mâzgălit semnul. Acoperă tot cu alb!':words[coat]):
      n?'Familia te urmează! Caută semnul următor, pe '+(info.rock?'o stâncă din ':'un copac din ')+(info.d<0?'stânga.':'dreapta.'):
      'O familie s-a rătăcit: semnele s-au șters de la ploaie și soare. Vopsește-l pe primul!';
    f.set(text,[o],info.s+.8,n+'/4');
    o.arrow.visible=!f.view;
  };
  f.interact=o=>{
    if(f.view)return;
    f.view={wide:true,exitLabel:'Lasă pensula',
      adjust(dx,dt,dy=0){
        if(dx||dy)hand.goal=null;
        const g=hand.goal,l=g?Math.hypot(g.x-hand.x,g.y-hand.y):0,go=1.25*dt;
        if(g&&l<go){Object.assign(hand,g);hand.goal=null;}
        else if(g){hand.x+=(g.x-hand.x)/l*go;hand.y+=(g.y-hand.y)/l*go;}
        hand.x=clamp(hand.x+dx*go,-half-.04,half+.04);
        hand.y=clamp(hand.y+dy*go,-half-.04,half+.04);
        rub=chase(rub,dx||dy||g?1:0,12,dt);
      },
      // A touch on the picture sends the brush there.
      tap(nx,ny,camera){
        const at=new T.Vector3(nx,ny,.5).unproject(camera).sub(camera.position),k=(easel.position.z-camera.position.z)/at.z;
        hand.goal={x:clamp(camera.position.x+at.x*k-easel.position.x,-half,half),y:clamp(camera.position.y+at.y*k-easel.position.y-middle,-half,half)};
      },
      aim(camera){
        const {x,y,z}=easel.position,portrait=camera.aspect<1,dist=portrait?2.25/Math.max(.45,camera.aspect):2.5;
        camera.position.set(x+.16,y+middle+.12,z+dist);
        camera.lookAt(x,y+middle+(portrait?.12:.14),z);
        camera.fov=44;
        camera.updateProjectionMatrix();
      }};
    open(o);
    f.tone(440,.2,560);
    f.refresh();
  };
  function finish(){
    const n=f.state.step;
    f.view=null;
    easel.visible=false;
    // They come up from behind, on the free side of the trail.
    settle(n);
    for(const p of family)if(p.s<f.s-6.5)p.s=f.s-6.5-p.i*.6;
    cheer=f.time+4.5;
    f.say(['„Uite un punct albastru! Pe aici!”','„Încă un semn! Suntem pe drumul bun!”','„Semnul se vede de departe. Bravo, Bubu!”','„Am găsit drumul! Mulțumim, Bubu!”'][n],3.6);
    f.next(4);
  }
  f.tick=(x,s,dt)=>{
    drops.tick(dt);dust.tick(dt);
    if(f.view&&coat){
      const info=signs[f.state.step];
      const n=brushOn(hand.x,hand.y,.125);
      if(n){
        if(coat==='moss')dust.burst(hand.x,middle+hand.y,.12,.28,3);
        else if(f.time>pop){pop=f.time+.09;f.tone(coat==='blue'?380+240*(hand.y+half):300+200*(hand.y+half),.07);}
      }
      if(info.help&&coat==='white'){
        // Ana starts from the opposite corner.
        const next=left().sort((a,b)=>Math.hypot(a.x-ana.x,a.y-ana.y)-Math.hypot(b.x-ana.x,b.y-ana.y))[0];
        if(next){
          const l=Math.hypot(next.x-ana.x,next.y-ana.y)||1,go=Math.min(l,.55*dt);
          ana.x+=(next.x-ana.x)/l*go;ana.y+=(next.y-ana.y)/l*go;
          brushOn(ana.x,ana.y,.09);
        }
      }else if(info.help)mate.root.visible=false;
      if(visitor.root.visible&&visitor.at>-.5&&!shy&&Math.hypot(visitor.x-hand.x,visitor.y-hand.y)<.13&&!visitor.spot.visible){
        shy=2.2;
        visitor.spot.material=tool.paint.clone();
        visitor.spot.visible=true;
        f.tone(700,.18,420);
        f.say('Hopa! Melcul are acum o pată de vopsea pe cochilie.',2.6);
      }
      if(left().length<=1){
        left().forEach(c=>{c.on[coat]=true;c.age[coat]=0;if(coat!=='moss')c[coat].visible=true;});
        const list=sequence(places[f.state.step]),after=list[list.indexOf(coat)+1];
        if(after){
          f.tone(620,.25,820);
          begin(after);
          f.refresh();
        }else wide=.55;
        if(!after)coat=null;
      }
    }else if(f.view&&!coat){
      wide-=dt;
      if(wide<=0)finish();
    }
    if(f.time>told&&!f.view&&f.state.step===0&&s<133){told=1e9;f.say('„Pe unde o luăm? Nu se mai vede niciun semn!”',3.4);}
    if(f.view)paint(dt);
    walk(dt);
    f.animateScenery(f.time);
  };
  function paint(dt){
    const t=f.time;
    for(const c of cells){
      for(const name of ['white','blue','moss']){
        const m=c[name];
        if(!m||c.age[name]===undefined)continue;
        const a=c.age[name]=Math.min(1,c.age[name]+dt*6);
        if(name==='moss'){m.visible=a<1;m.scale.setScalar(tuft(c)*(1-a));}
        else m.scale.setScalar(.45+.6*a-.05*Math.max(0,a-.8)*5);
      }
      c.hint.visible=!!coat&&!!c[coat]&&!c.on[coat]&&coat!=='moss';
    }
    const glow=1+.02*Math.sin(t*5);
    frame.scale.set(glow,1,1);
    circle.scale.setScalar(1+.03*Math.sin(t*5));
    const wob=rub*Math.sin(t*26);
    tool.root.visible=!!coat;
    tool.root.position.set(hand.x,middle+hand.y+.008*wob,.05-place.bend(hand.x)*.8);
    tool.root.rotation.z=.09*wob;
    mate.root.position.set(ana.x,middle+ana.y,.05);
    mate.root.rotation.set(0,0,.85+.12*Math.sin(t*20));
    // A snail crosses the fresh paint and hides when the brush comes.
    shy=Math.max(0,shy-dt);
    if(!shy)visitor.at+=dt*.045;
    visitor.x=visitor.at;visitor.y=-.31+.05*Math.sin(visitor.at*5);
    const inside=shy?.25:1;
    visitor.body.scale.z=chase(visitor.body.scale.z,inside,9,dt);
    visitor.root.position.set(visitor.x,middle+visitor.y,.035-place.bend(clamp(visitor.x,-.45,.45)));
    visitor.root.rotation.set(0,Math.PI/2,0);
    if(Math.abs(visitor.at)>.6)visitor.root.visible=false;
  }
  function walk(dt){
    for(const o of family){
      const gap=o.to-o.s,go=clamp(gap,-2*dt,(3.4-.25*o.i)*dt);
      o.s+=go;
      o.d=chase(o.d,o.side,2.2,dt);
      o.walk=chase(o.walk,Math.abs(go)>.005?1:0,9,dt);
    }
  }
  let before=0;
  f.animateScenery=time=>{
    const dt=clamp(time-before,0,.14);
    before=time;
    for(const o of family){
      const x=center(o.s)+o.d,{root}=o.who,happy=time<cheer&&o.walk<.4;
      root.position.set(x,height(o.s,x)-.02+(happy&&o.i===2?.14*Math.abs(Math.sin(time*8)):0),-o.s);
      o.who.animate(time+o.i*.4,o.walk,happy&&o.i!==1?1:0);
      const lost=!f.state.step&&o.walk<.3;
      if(lost){o.who.head.rotation.y=.8*Math.sin(time*1.3+o.i*2);}
      turnTo(root,o.walk>.3?Math.PI:Math.atan2((f.x||x)-x,o.s-f.s),7,dt||1);
    }
  };
  f.settle=()=>{
    easel.removeFromParent();
    places.forEach(o=>{o.old.visible=false;o.fresh.visible=true;});
    settle(3,!f.time);
    // They stay for a while, then rest where they can see the last mark.
    const pose=f.animateScenery;
    f.animateScenery=time=>{walk(clamp(time-before,0,.14));pose(time);};
  };
}
