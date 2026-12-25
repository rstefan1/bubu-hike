import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,line,mat,light,paint,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {surface} from '../../mountain/three/nature.js';
import {lump} from '../../mountain/three/winter.js';
import {puffs,chase,clamp} from '../../mountain/three/play.js';
import {gold,mint,pink,cream} from './objects.js';
import {center,height} from './path.js';

// Lică's kite climbs while Bubu runs and sinks while she stands. Six stone
// arches cross the trail, each with a ribbon over it or under it.
const gates=[[232,1],[243,0],[254,1],[264,0],[273,0],[282,1]].map(([s,over])=>({s,over}));
const ahead=5,under=3.95,above=6.15,top=7.7;
const colors=[pink,gold,mint,0x7c5be0,0xff8a3c,0x3aa0ea];

// A natural arch: a thick rope of rock bent over the trail.
export function arches(scene,economy){
  const stone=economy?mat(0xaeaaa0):surface('rock_face_03',0xf0efe6),grass=mat(0x7a9a42);
  stone.side=T.DoubleSide;
  for(const [k,{s}] of gates.entries()){
    const x=center(s),p=group(scene,x,height(s,x),-s);
    const foot=d=>height(s,x+d)-height(s,x)-.7;
    const curve=new T.CatmullRomCurve3([[-5.1,foot(-5.1)],[-4.75,2.4],[-3.7,4.5],[-1.5,5.15],[.9,5.05],[3.5,4.6],[4.7,2.5],[5.2,foot(5.2)]].map(([a,b],i)=>new T.Vector3(a+.12*Math.sin(i*3+k),b,.25*Math.sin(i*2+k))));
    const geo=new T.TubeGeometry(curve,detail?46:26,1,detail?14:9),at=geo.attributes.position,uv=geo.attributes.uv,rings=geo.parameters.radialSegments+1;
    const mid=new T.Vector3(),v=new T.Vector3();
    for(let i=0;i<at.count;i++){
      const t=Math.floor(i/rings)/geo.parameters.tubularSegments,a=(i%rings)/(rings-1)*Math.PI*2;
      curve.getPointAt(t,mid);
      v.fromBufferAttribute(at,i).sub(mid);
      // Thick feet, a slimmer span, and ledges all along.
      const r=.62+.75*Math.abs(2*t-1)**2.2+.1*Math.sin(a*3+t*19+k)+.08*Math.sin(a*5-t*37)+.07*Math.sin(t*61+k);
      v.multiplyScalar(r).add(mid);
      at.setXYZ(i,v.x,v.y,v.z);
      uv.setXY(i,uv.getX(i)*4,uv.getY(i)*1.4);
    }
    geo.computeVertexNormals();
    mesh(p,stone,geo);
    for(let j=0;j<5;j++){
      const m=curve.getPointAt(.34+.08*j);
      ball(p,grass,m.x,m.y+.6,m.z,.42,.13,.36,lump(j+k,2,.2));
    }
  }
}
function face(){
  return paint(256,256,c=>{
    const quarter=(color,pts)=>{c.fillStyle=color;c.beginPath();pts.forEach(p=>c.lineTo(...p));c.closePath();c.fill();};
    quarter('#f54873',[[128,0],[128,96],[0,96]]);quarter('#ffbf22',[[128,0],[256,96],[128,96]]);
    quarter('#22c9ab',[[0,96],[128,96],[128,256]]);quarter('#3a8fe8',[[256,96],[128,256],[128,96]]);
    c.strokeStyle='#fff6d6';c.lineWidth=7;
    c.beginPath();c.moveTo(128,0);c.lineTo(128,256);c.moveTo(0,96);c.lineTo(256,96);c.stroke();
    c.fillStyle='#fff6d6';c.beginPath();c.arc(128,104,50,0,7);c.fill();
    c.fillStyle='#2a1c14';
    for(const d of [-1,1]){c.beginPath();c.arc(128+d*19,96,7.5,0,7);c.fill();}
    c.lineWidth=6;c.strokeStyle='#2a1c14';c.beginPath();c.arc(128,104,26,.45,2.7);c.stroke();
    c.fillStyle='#ff9a9a';for(const d of [-1,1]){c.beginPath();c.arc(128+d*34,113,8,0,7);c.fill();}
  });
}
function bow(p,color,size=1){
  const o=group(p),m=mat(color);
  for(const d of [-1,1]){
    ball(o,m,d*.2*size,.02*size,0,.2*size,.13*size,.06*size).rotation.z=d*.3;
    line(o,m,[[0,0,0],[d*.1*size,-.24*size,.02],[d*.16*size,-.5*size,-.02]],.035*size,7);
  }
  ball(o,m,0,0,.03*size,.09*size);
  batch(o);
  return o;
}

export function kite(f){
  const p=group(f.root),shape=new T.BufferGeometry();
  // The diamond bends back at both sides.
  shape.setAttribute('position',new T.Float32BufferAttribute([0,1.05,0,-.95,.26,-.2,0,.26,.05,.95,.26,-.2,0,-1.05,0],3));
  shape.setAttribute('uv',new T.Float32BufferAttribute([.5,1,0,.625,.5,.625,1,.625,.5,0],2));
  shape.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);
  shape.computeVertexNormals();
  mesh(p,new T.MeshBasicMaterial({map:face(),side:T.DoubleSide}),shape);
  line(p,0x8a5a34,[[-.95,.26,-.23],[0,.26,.0],[.95,.26,-.23]],.022,10);
  const threads=Array.from({length:9},()=>box(f.root,light(0xfff7df),0,0,0,.026,.026,1));
  threads.forEach(o=>{o.material=threads[0].material;});
  // The tail: two bows of its own and one for each ribbon she catches.
  const tail=[cream,cream,...colors].map((c,i)=>({o:bow(f.root,c,.62),at:new T.Vector3(0,0,0),i}));
  const cords=tail.map(()=>{const o=box(f.root,threads[0].material,0,0,0,.018,.018,1);return o;});
  const prizes=gates.map(({s,over},i)=>{
    const x=center(s),root=group(f.root,x,height(s,x),-s);
    if(over)cylinder(root,0x7a5230,0,6.35,0,.035,.045,1.5);
    else cylinder(root,0xf4ead0,0,4.05,0,.014,.014,1.3,6);
    const o=bow(root,colors[i],1.25);
    o.position.y=over?7.2:3.35;
    const ring=mesh(root,light(0xffe27a),new T.TorusGeometry(.95,.045,6,32),0,over?7.05:3.1,0);
    return {root,o,ring};
  });
  const sparks=puffs(f.root,0xffe27a,16,.07),dust=puffs(f.root,0xd8d2c4,14,.12);
  const k={h:2.2,s:0,x:0,spin:0,roll:0,hit:0};
  let tug=null,was=0,told=0;
  f.begin=219;
  f.kite={k,gates,ahead,under,above};
  f.refresh=()=>{
    const n=f.state.step,g=gates[n];
    prizes.forEach((o,i)=>{o.root.visible=i>=n;});
    f.set(!n?'Aleargă și zmeul urcă! Trece-l pe deasupra arcului de stâncă, prin cercul cu panglică.':
      g.over?'Panglica e sus! Aleargă fără oprire, ca zmeul să urce.':
      'Panglica e jos! Oprește-te puțin: zmeul coboară. Apoi treci pe sub arc.',[],g.s-ahead+1.5,n+'/6');
    f.goal={s:g.s-ahead,x:center(g.s-ahead)};
  };
  f.tick=(x,s,dt)=>{
    const t=f.time,g=gates[f.state.step];
    f.back=2;f.tilt=1.65;
    // The camera follows the bends, so that it passes under the arches too.
    f.gaze=[Math.atan2(center(s+1)-center(s-8),9),0];
    sparks.tick(dt);dust.tick(dt);
    if(tug){
      // The kite is stuck in the wind and pulls her a few steps back.
      tug.left-=dt;
      const back=s-7.5*dt;
      f.carry={s:back,x:center(back)+(x-center(s))*.9,turn:Math.PI};
      if(tug.left<=0){tug=null;f.carry=null;}
    }
    f.pace=tug?0:1;
    const run=f.moving?clamp(f.input?.length()??1,0,1):0;
    k.hit=Math.max(0,k.hit-dt);
    k.h=clamp(k.h+(k.hit?-2.4:-3.1+6.4*run)*dt,1.25,top);
    was=k.s;
    k.s=s+ahead;
    k.x=chase(k.x||center(k.s),center(k.s)+(x-center(s))*.45+.22*Math.sin(t*1.7),6,dt);
    if(g&&!tug&&was&&was<g.s&&k.s>=g.s){
      const ok=g.over?k.h>above:k.h<under;
      if(ok){
        const n=f.state.step,y=height(g.s,center(g.s))+k.h;
        sparks.burst(k.x,y,-g.s,1.2,14);
        tail[n+2].at.set(k.x,y-1,-g.s);
        f.say(['Hop, peste arc! Zmeul are o panglică nouă.','Perfect, pe sub arc!','Ce sus zboară!','Bravo! Ai coborât exact la timp.','Încă una prinsă!','Ce coadă lungă are zmeul acum!'][n],1.8);
        f.sound('flutter');
        f.next(6);
        k.done=n;
      }else{
        k.hit=.7;k.spin=7;
        f.sound('cloth');
        dust.burst(k.x,height(g.s,center(g.s))+k.h,-g.s,1.2,12);
        tug={left:.75};
        k.s=was;
        f.miss(g.over?'Poc! Zmeul era prea jos. Ia-ți avânt și aleargă fără oprire.':
          'Poc! Zmeul era prea sus. Oprește-te înainte de arc, până coboară, apoi pornește.');
      }
    }else if(g&&!g.over&&!f.moving&&k.h<2.1&&t>told&&g.s-k.s<7){
      told=t+5;
      f.say('Zmeul e jos. Acum treci pe sub arc!',1.6);
    }
    k.spin=chase(k.spin,0,1.8,dt);
    fly(dt);
  };
  const a=new T.Vector3(),b=new T.Vector3();
  function rope(o,from,to){
    o.position.copy(from).add(to).multiplyScalar(.5);
    o.scale.z=from.distanceTo(to);
    o.lookAt(to);
  }
  function fly(dt){
    const t=f.time,ground=height(f.s,f.x);
    p.position.set(k.x,ground+k.h,-k.s);
    k.roll+=k.spin*dt;
    if(k.spin<.5)k.roll=chase(k.roll,Math.round(k.roll/Math.PI/2)*Math.PI*2,5,dt);
    // Lică rides on top of his kite.
    f.mate=[k.x-.15*Math.sin(k.roll),ground+k.h+1.45,-k.s-.1];
    p.rotation.set(-.3-.12*Math.sin(t*2.1),.16*Math.sin(t*1.3),.16*Math.sin(t*2)+k.roll);
    // The string hangs a little between her hand and the kite.
    const hand=new T.Vector3(f.x+.35,ground+1.25+f.jump,-f.s-.3),end=p.position,sag=.55*(1-k.h/12);
    const point=(u,out)=>out.lerpVectors(hand,end,u).setY(hand.y+(end.y-hand.y)*u-4*sag*u*(1-u));
    threads.forEach((o,i)=>rope(o,point(i/9,a),point((i+1)/9,b)));
    let before=p.localToWorld(b.set(0,-1.05,0)).clone();
    tail.forEach((o,i)=>{
      const shown=i<f.state.step+2,goal=before.clone().add(new T.Vector3(.16*Math.sin(t*4-i*.9),-.42,.12+.1*Math.sin(t*3-i)));
      o.o.visible=cords[i].visible=shown;
      if(!shown)return;
      if(o.at.distanceTo(goal)>7)o.at.copy(goal);
      o.at.lerp(goal,1-Math.exp(-(15-i)*dt));
      o.o.position.copy(o.at);
      o.o.rotation.z=.3*Math.sin(t*5-i);
      rope(cords[i],before,o.at);
      before=o.at;
    });
    prizes.forEach(({o,ring},i)=>{
      o.rotation.y=.8*Math.sin(t*2+i);
      ring.scale.setScalar(1+.07*Math.sin(t*5+i));
    });
  }
  f.settle=()=>{
    // Lică takes the kite along. The arches belong to the mountain.
    f.root.clear();
    f.carry=null;
  };
}
