import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,mesh,light,mat,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {lump} from '../../mountain/three/winter.js';
import {hoop,puffs,chase,clamp} from '../../mountain/three/play.js';
import {cream} from './objects.js';
import {center,height} from './path.js';

// Hide and seek: Lică counts and searches with his lantern, Bubu slips from
// one giant toadstool to the next while the light looks elsewhere.
const caps=[323,332,341,350,359,368].map((s,i)=>({s,d:i%2?-2.75:2.75}));
const from={s:316,d:0},glade=1.35,cover=1.5;
const hut=n=>{const c=caps[n];return c?{s:c.s,x:center(c.s)+Math.sign(c.d)*1.55}:{s:from.s,x:center(from.s)};};
const ease=t=>t*t*(3-2*t);
// Where the light falls while she goes towards toadstool n: d across the trail.
const ways=[
  t=>[0,2.5*Math.sin(t*1.05)],
  t=>[2.6*Math.sin(t*.95),.7*Math.sin(t*.4)],
  t=>[2.3*Math.sin(t*1.15),1.9*Math.cos(t*1.15)],
  // He looks in four places in turn and stops a little at each.
  t=>{const p=[[-2.3,-1.9],[2.1,1.9],[-2.2,1.9],[2.2,-1.9]],k=Math.floor(t/1.5)%4,u=ease(clamp((t/1.5%1)*1.7,0,1)),a=p[(k+3)%4],b=p[k];return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];},
  t=>[2.5*Math.sin(t*2),2.3*Math.sin(t)],
  t=>[1.7*Math.sin(t*.6),2.5*Math.sin(t*1.45)]
];
export function lightAt(n,t){
  const c=caps[n],mid=(c.s+(caps[n-1]?.s??from.s))/2+.2,[ds,d]=ways[n](t),s=mid+ds;
  return {s,x:center(s)+d};
}

function toadstool(p,side,i){
  const stem=new T.LatheGeometry([[.62,-.3],[.5,.1],[.36,.6],[.31,1.5],[.34,2.3],[.2,2.55]].map(v=>new T.Vector2(...v)),detail?22:12);
  const o=group(p),red=[0xd3352a,0xc92f35,0xdb4a2a][i%3];
  mesh(o,cream,stem);
  // The ring under the cap, then the gills and the cap itself.
  mesh(o,0xfaf3dc,new T.LatheGeometry([[.33,1.75],[.62,1.6],[.6,1.56],[.33,1.7]].map(v=>new T.Vector2(...v)),detail?22:12));
  const cap=[];
  for(let k=0;k<=12;k++){const a=k/12*Math.PI/2;cap.push(new T.Vector2(1.75*Math.cos(a)+.0001,2.35+1.05*Math.sin(a)));}
  mesh(o,mat(red,null,.25),new T.LatheGeometry(cap,detail?40:20));
  const gills=mesh(o,0xf1e3bd,new T.LatheGeometry([[.25,2.5],[1.1,2.42],[1.75,2.35]].map(v=>new T.Vector2(...v)),detail?40:20));
  gills.material=mat(0xf1e3bd);gills.material.side=T.DoubleSide;
  for(let k=0;k<17;k++){
    const a=k*2.4+i,q=.18+.75*Math.sqrt(k/17),y=Math.sqrt(1-q*q),w=.11+.09*Math.abs(Math.sin(k*3.7));
    const dot=ball(o,0xfffbef,1.75*q*Math.cos(a),2.35+1.05*y,1.75*q*Math.sin(a),w,.055,w,lump(k,detail?2:0,.2));
    dot.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(q*Math.cos(a)/1.75,y/1.05,q*Math.sin(a)/1.75).normalize());
  }
  for(let k=0;k<3;k++){
    const x=side*(.5+.3*k),z=.7-.55*k,h=.35+.12*k;
    ball(o,cream,x,h/2,z,.06,h/2+.1,.06);
    ball(o,red,x,h+.05,z,.2,.13,.2);
    ball(o,0xfffbef,x+.05,h+.17,z+.04,.035,.02,.035);
  }
  batch(o);
  return o;
}
function hedgehog(p){
  const o=group(p),spine=0x5b4433;
  ball(o,0x4a382b,0,.2,0,.25,.21,.31);
  ball(o,0xc9a67e,0,.16,.26,.13,.12,.15);
  ball(o,0x1c1512,0,.17,.42,.032);
  for(const d of [-1,1]){
    ball(o,0x14100e,d*.06,.21,.36,.02);
    ball(o,0xb58f69,d*.09,.26,.25,.04,.05,.025);
    for(const z of [-.14,.14])ball(o,0xb58f69,d*.12,.03,z,.045,.04,.06);
  }
  const thorn=new T.ConeGeometry(.022,.15,4);
  for(let k=0;k<(detail?90:44);k++){
    const n=detail?90:44,y=1-.95*(k+.5)/n,r=Math.sqrt(1-y*y),a=k*2.4,z=r*Math.sin(a);
    if(z>.75)continue;
    const m=mesh(o,k%3?spine:0xc7ab85,thorn,.26*r*Math.cos(a),.2+.22*y,-.03+.31*z);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(r*Math.cos(a),y+.15,z-.35).normalize());
  }
  batch(o);
  return o;
}

// A flat ring of light that lies on the ground, however it bends.
function spill(parent,material,r0,r1,rows){
  const n=detail?36:24,geo=new T.RingGeometry(r0,r1,n,rows),at=geo.attributes.position,flat=[];
  for(let i=0;i<at.count;i++)flat.push([at.getX(i),at.getY(i)]);
  geo.boundingSphere=new T.Sphere(new T.Vector3(),r1+1.5);
  const o=mesh(parent,material,geo);
  return {o,lay(s,x,up){
    const y=height(s,x);
    o.position.set(x,y,-s);
    // Counter-clockwise from above.
    flat.forEach(([u,v],i)=>at.setXYZ(i,u,height(s+v,x+u)-y+up,-v));
    at.needsUpdate=true;
  }};
}

export function hide(f){
  const spots=caps.map((c,i)=>{
    const x=center(c.s)+c.d,root=group(f.root,x,height(c.s,x)-.05,-c.s);
    toadstool(root,Math.sign(c.d),i);
    const home=hut(i),ring=hoop(f.root,cover-.2,0x52d66b,.055);
    ring.position.set(home.x,height(home.s,home.x)+.09,-home.s);
    return {...c,x,root,ring,home};
  });
  const pal=group(f.root),nook=caps[2];
  hedgehog(pal);
  const px=center(nook.s)+3.05,ps=nook.s+1.15;
  pal.position.set(px,height(ps,px),-ps);
  pal.rotation.y=-.9;
  const glow=spill(f.root,detail?new T.MeshBasicMaterial({color:0xfff08a,transparent:true,opacity:.6,depthWrite:false}):light(0xf2e489),0,glade,4);
  const edge=spill(f.root,light(0xffd21f),glade-.04,glade+.09,1);
  // The beam from his lantern: a pale cone, and rays that any screen can draw.
  const beam=detail?mesh(f.root,new T.MeshBasicMaterial({color:0xfff2a0,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide}),new T.CylinderGeometry(.12,glade,1,28,1,true)):null;
  const ray=light(0xffec8c),rays=Array.from({length:6},()=>mesh(f.root,ray,new T.BoxGeometry(.022,.022,1)));
  const stars=puffs(f.root,0xffe27a,14,.07);
  const at={s:330,x:center(330)};
  let time=0,exposed=0,back=null,caught=0,pause=0,met=false;
  f.begin=313;
  f.hide={at,caps,home:hut,clock:()=>time,get caught(){return caught;},radius:glade};
  f.solid=spots.map(o=>({s:o.s,x:o.x,r:.42}));
  f.refresh=()=>{
    const n=f.state.step,to=hut(n);
    f.set(!n?'Lică numără și te caută cu luminița. Așteaptă să treacă raza, apoi fugi sub prima ciupercă!':
      ['','Raza merge înainte și înapoi. Strecoară-te pe margine!','Acum raza se învârte în cerc. Alege bine clipa!','Lică se uită în patru locuri, pe rând.','Raza șerpuiește. Mai ai puțin!','Ultima ciupercă! Raza se grăbește.'][n],
      [],caps[n].s+1.6,n+'/6');
    f.goal=to;
    spots.forEach((o,i)=>{o.ring.visible=i===n;});
  };
  f.interact=()=>{};
  f.tick=(x,s,dt)=>{
    const n=f.state.step;
    stars.tick(dt);
    // After a few finds he looks around more slowly.
    pause=Math.max(0,pause-dt);
    if(!pause)time+=dt*Math.max(.62,1-.13*caught);
    f.back=1.9;f.up=1.5;
    f.pace=1;
    const goal=lightAt(n,time);
    at.s=chase(at.s,goal.s,pause?0:9,dt);at.x=chase(at.x,goal.x,pause?0:9,dt);
    if(back){
      // Back under the last toadstool, on tiptoe.
      f.pace=0;
      back.left-=dt;
      const k=ease(clamp(1-back.left/.9,0,1)),to=hut(n-1);
      f.carry={s:back.s+(to.s-back.s)*k,x:back.x+(to.x-back.x)*k,turn:Math.PI};
      if(back.left<=0){back=null;f.carry=null;}
    }else{
      const near=i=>{const h=hut(i);return Math.hypot(h.s-s,h.x-x)<cover;};
      const safe=near(n)||(n?near(n-1):s<from.s+1.6);
      const lit=Math.hypot(at.s-s,at.x-x)<glade+.12;
      exposed=lit&&!safe?exposed+dt:0;
      if(exposed>.1){
        exposed=0;caught++;pause=1.1;
        back={s,x,left:.9};
        f.say(['„Te-am văzut, Bubu!” Încearcă din nou, când raza se depărtează.','„Te-am prins cu raza!” Așteaptă sub ciupercă până pleacă lumina.','„Ha, te văd!” Privește întâi cum se mișcă raza, apoi fugi.'][(caught-1)%3],2.8);
        f.sound('whoosh');f.sound('oops');
      }else if(near(n)){
        stars.burst(x,height(s,x)+2.1,-s,.8,10);
        f.say(['Ascunsă! Aici nu te vede.','Bravo! Ce silențios ai mers.','Un arici se ascunde și el aici. Psst!','Lică a trecut pe lângă tine!','Aproape! Mai e o singură ciupercă.','„Unde ești, Bubu? Mă dau bătut! Ai câștigat!”'][n],2.4);
        if(n===2)met=true;
        f.next(6);
      }
    }
    show();
  };
  const a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,1,0);
  function show(){
    const t=f.time,y=height(at.s,at.x)+.14,lamp=a.set(at.x+.5*Math.sin(t*.7),y+4.4+.2*Math.sin(t*2),-at.s-1.9);
    glow.lay(at.s,at.x,.1);edge.lay(at.s,at.x,.13);
    if(!pause)f.mate=[lamp.x,lamp.y+.35,lamp.z];
    else f.mate=[f.mate[0],lamp.y+.35+.35*Math.abs(Math.sin(t*9)),f.mate[2]];
    const low=b.set(at.x,y,-at.s);
    if(beam){
      beam.position.copy(lamp).add(low).multiplyScalar(.5);
      beam.scale.y=lamp.distanceTo(low);
      beam.quaternion.setFromUnitVectors(up,lamp.clone().sub(low).normalize());
    }
    rays.forEach((o,i)=>{
      const q=i*Math.PI/3+t*.5,end=new T.Vector3(at.x+glade*Math.cos(q),y,-at.s+glade*Math.sin(q));
      o.position.copy(lamp).add(end).multiplyScalar(.5);
      o.scale.z=lamp.distanceTo(end);
      o.lookAt(end);
    });
    spots[f.state.step]?.ring.scale.setScalar(1+.05*Math.sin(t*5));
    pal.scale.y=met?1+.05*Math.sin(t*6):.85;
  }
  f.settle=()=>{
    for(const o of [glow.o,edge.o,beam,...rays])o?.removeFromParent();
    spots.forEach(o=>o.ring.removeFromParent());
    f.solid=[];f.carry=null;
    met=true;
  };
}
