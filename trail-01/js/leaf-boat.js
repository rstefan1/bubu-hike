import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,mesh,line,mat,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {lump} from '../../mountain/three/winter.js';
import {puffs,chase,clamp,smooth} from '../../mountain/three/play.js';
import {center,height,brook} from './path.js';

// A leaf boat sails down the brook of the Ponor meadow. The stream carries it
// to the near bank and Bubu blows it back. It goes round stones, picks up
// ants and ends where the water does: in the ponor.
const launch=96.5,end=brook.to-1.6,parts=[104,112,119];
// b runs across the brook: -1 the far bank, 1 the near one.
const stones=[[100.5,.55],[104.5,-.45],[107.6,.6],[110.8,.05],[114,.62],[116.6,-.5],[119.6,.5],[122.3,.62]];
const ants=[[102.4,-.1],[109,-.45],[113.6,-.35],[118,.45],[121,-.4]];

function ant(p){
  const o=group(p),skin=mat(0x7c2d18,null,.35);
  ball(o,skin,0,.13,.17,.085,.08,.115);
  ball(o,skin,0,.13,0,.055,.055,.075);
  ball(o,skin,0,.15,-.14,.075,.07,.08);
  for(const d of [-1,1]){
    ball(o,0x14100f,d*.045,.18,-.19,.022);
    line(o,skin,[[d*.03,.2,-.19],[d*.07,.3,-.22],[d*.1,.31,-.31]],.009,5);
    for(let k=0;k<3;k++)line(o,skin,[[d*.04,.12,.05-k*.06],[d*.13,.16,.09-k*.09],[d*.18,0,.12-k*.12]],.01,5);
  }
  batch(o);
  o.scale.setScalar(1.25);
  return o;
}
function boat(p){
  const o=group(p),leaf=new T.PlaneGeometry(1,1,10,16),at=leaf.attributes.position,color=[],c=new T.Color();
  for(let i=0;i<at.count;i++){
    const u=at.getX(i)*2,v=at.getY(i)+.5,w=.42*Math.sin(Math.PI*v**.8)**.7;
    at.setXYZ(i,u*w,.05+.24*u*u*(w/.42)+.3*Math.max(0,v-.72)**1.4*3+.12*Math.max(0,.2-v)*3,.62-v*1.35);
    c.setHex(Math.abs(u)<.08||Math.abs((v*9+Math.abs(u)*2.2)%1-.5)<.06?0xc7e27a:0x5fa53a);
    color.push(c.r,c.g,c.b);
  }
  leaf.setAttribute('color',new T.Float32BufferAttribute(color,3));
  leaf.computeVertexNormals();
  mesh(o,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x1c2f10}),leaf);
  // A twig for a mast, a petal for a sail.
  cylinder(o,0x7a5230,0,.62,-.05,.018,.026,1.1,6);
  const sail=new T.PlaneGeometry(.62,.72,6,8),q=sail.attributes.position;
  for(let i=0;i<q.count;i++){
    const u=q.getX(i)/.31,v=q.getY(i)/.72+.5,w=.31*(1-.55*v);
    q.setXYZ(i,u*w,.36+v*.72,-.05-.16*(1-u*u)*Math.sin(Math.PI*v));
  }
  sail.computeVertexNormals();
  mesh(o,new T.MeshLambertMaterial({color:0xff7aa0,side:T.DoubleSide,emissive:0x4a1426}),sail);
  return o;
}

export function leafBoat(f){
  const start=f.at(launch-1.4,-2.55,'Pune barca pe apă',1.5,1.6),blow=f.hold('Suflă!');
  const place=(o,s,b,up=0)=>o.position.set(brook.x(s)+b*brook.half,brook.y(s)+up,-s);
  for(const [i,[s,b]] of stones.entries()){
    const o=group(f.root);
    place(o,s,b,-.12);
    ball(o,i%2?0x9b978c:0xb0aca0,0,0,0,.4,.42,.36,lump(i+11,2,.16));
    ball(o,0x6f8f45,-.05,.27,.04,.2,.12,.18,lump(i+3,2,.12));
  }
  const crew=ants.map(([s,b])=>{
    const root=group(f.root);
    cylinder(root,0x8a6238,0,.02,0,.045,.05,.62,7).rotation.z=Math.PI/2;
    ball(root,0x79b043,.24,.07,.03,.12,.02,.07);
    return {s,b,root,who:ant(root),aboard:false,missed:false};
  });
  const ship=boat(f.root),breath=puffs(f.root,0xffffff,14,.08),splash=puffs(f.root,0xe6fbff,16,.07);
  const v={s:launch,b:.75,vb:0,speed:0,spin:0,turn:0,stuck:0,sink:0},n0=f.state.step;
  if(n0>1)v.s=[0,launch,...parts][n0]??launch;
  crew.forEach(o=>{if(o.s<v.s)o.aboard=true;});
  let told=0,air=0;
  f.begin=90;
  f.boat={v,stones,ants:crew,get blow(){return blow;}};
  const saved=()=>crew.filter(o=>o.aboard).length;
  f.refresh=()=>{
    const n=f.state.step;
    ship.visible=n<5;
    if(!n)f.set('Apa iese din munte aici, dintr-un izbuc. Pune barca de frunză pe apă!',[start],launch+1,'');
    else if(n<4)f.set('Aleargă pe lângă barcă! „Suflă” o împinge spre malul celălalt. Ocolește pietrele și culege furnicile.',[blow],end+1,saved()+'/5 furnici');
    else f.set('Ponorul! E gaura prin care pârâul intră în pământ. Privește!',[],end+1.5,saved()+'/5 furnici');
    start.arrow.visible=!n;
  };
  f.interact=o=>{
    if(o===start){f.sound('plop');splash.burst(brook.x(launch),brook.y(launch),-launch,.8,10);return f.next(6);}
    if(air>0)return;
    air=.32;
    const away=Math.hypot(f.s-v.s,f.x-brook.x(v.s));
    breath.burst(f.x-.8,height(f.s,f.x)+1.2,-f.s-.6,.7,6);
    f.sound('blow');
    if(away>5.2)return f.miss('Barca e prea departe. Aleargă lângă ea, apoi suflă!');
    v.vb=Math.max(-2.4,v.vb-1.55);
  };
  f.tick=(x,s,dt)=>{
    const n=f.state.step,t=f.time;
    air=Math.max(0,air-dt);
    breath.tick(dt);splash.tick(dt);
    f.gaze=n?[-.3,.1]:undefined;
    f.back=n?1.3:0;f.up=n?.6:0;
    f.pace=n&&n<4?.72:1;
    f.goal=n&&n<4?{s:Math.max(s,v.s),x}:null;
    if(n===4){
      // Round and round, then down with the water.
      v.sink+=dt;
      if(v.sink>1&&v.sink-dt<=1){
        crew.forEach(o=>{o.aboard=true;o.ashore=true;});
        f.say(saved()===5?'Furnicile sar pe mal. Le-ai salvat pe toate!':'Furnicile sar pe mal.',3);
      }
      if(v.sink>1.3&&v.sink-dt<=1.3)f.sound('splash',{rate:.8});
      if(v.sink>3.4)f.next(6);
    }else if(n){
      v.stuck=Math.max(0,v.stuck-dt);
      const behind=v.s-s;
      // The boat waits in the grass if Bubu stays behind.
      v.speed=chase(v.speed,v.stuck?0:behind>3?.25:1.95,3,dt);
      if(behind>3.4&&t>told){told=t+4;f.say('Barca s-a oprit în iarbă și te așteaptă.',2);}
      v.vb+=(.95-1.5*v.vb)*dt;
      v.b=clamp(v.b+v.vb*dt/brook.half*1.15,-.8,.78);
      if(Math.abs(v.b)>=.78)v.vb*=.4;
      v.s=Math.min(end,v.s+v.speed*dt);
      for(const o of stones){
        const ds=o[0]-v.s,db=(o[1]-v.b)*brook.half;
        if(ds>.1&&ds<.8&&Math.abs(db)<.58&&!v.stuck){
          v.stuck=.9;v.speed=-.7;v.spin=6.5;
          v.vb=-1.6*Math.sign(db||1);
          if(o[1]<0)v.vb=1.2;
          f.sound('stone',{at:{s:v.s,x:brook.x(v.s)}});
          splash.burst(brook.x(v.s),brook.y(v.s),-v.s,.8,8);
          if(t>told){told=t+4;f.say('Poc! O piatră. Suflă mai devreme, ca barca să treacă pe partea liberă.',2.6);}
        }
      }
      for(const o of crew){
        if(o.aboard||o.missed)continue;
        if(Math.hypot(o.s-v.s,(o.b-v.b)*brook.half)<.72){
          o.aboard=true;
          f.sound('sparkle',{rate:.94+.05*saved()});
          f.counter=saved()+'/5 furnici';
          f.say(['O furnică e la bord!','Încă o furnică salvată!','Echipajul crește!'][saved()%3],1.6);
        }else if(v.s>o.s+1.2)o.missed=true;
      }
      if(n<4&&v.s>(parts[n-1]??Infinity)&&n<3)f.next(6,'');
      else if(v.s>=end-.05)f.next(6);
    }
    v.spin=chase(v.spin,0,1.6,dt);
    v.turn=v.turn+v.spin*dt;
    if(!v.spin||v.spin<.6)v.turn=chase(v.turn,Math.round(v.turn/(Math.PI*2))*Math.PI*2,4,dt);
    f.animateScenery(t);
  };
  let before=0;
  f.animateScenery=time=>{
    const dt=clamp(time-before,0,.14),q=smooth(.8,3.2,v.sink),a=v.sink*3.4;
    before=time;
    place(ship,v.s,v.b,.02+.03*Math.sin(time*3.1));
    if(v.sink){
      const r=1.05*(1-q);
      ship.position.set(brook.x(brook.to)+r*Math.sin(a),brook.y(brook.to)-.15-1.9*q,-brook.to+r*Math.cos(a));
    }
    ship.rotation.set(.05*Math.sin(time*2.3),v.turn-v.vb*.12+(v.sink?-a:0),.06*Math.sin(time*2.7));
    ship.scale.setScalar(1-.75*q);
    let seat=0;
    for(const [i,o] of crew.entries()){
      if(o.ashore){
        // They wait on the grass, waving their feelers.
        const s=end-1.2-i*.5,x=center(s)-3.05-.25*(i%2);
        o.root.position.set(x,height(s,x)+.02+.05*Math.abs(Math.sin(time*5+i)),-s);
        o.root.rotation.set(0,-1.2+.4*Math.sin(i*4),0);
        o.root.children[0].visible=o.root.children[1].visible=false;
      }else if(o.aboard){
        const k=seat++;
        o.root.children[0].visible=o.root.children[1].visible=false;
        o.root.position.copy(ship.localToWorld(new T.Vector3((k%2?.13:-.13),.1,-.28+.17*k)));
        o.root.rotation.set(0,ship.rotation.y,0);
      }else{
        if(o.missed)o.s=Math.min(end-.6,o.s+1.2*dt);
        place(o.root,o.s,o.b,.02+.03*Math.sin(time*2.6+i));
        o.root.rotation.set(0,.3*Math.sin(time+i*2),.07*Math.sin(time*3+i));
      }
    }
  };
  f.settle=()=>{
    ship.visible=false;
    crew.forEach(o=>{o.ashore=true;});
    f.gaze=undefined;
    f.animateScenery(0);
  };
}
