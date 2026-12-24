import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,line,mesh,mat,light,paint,batch,random,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {label} from '../../mountain/three/landmarks.js';
import {hoop,puffs,clamp,smooth,chase} from '../../mountain/three/play.js';
import {beech,spruceSapling,dwarfPine,alpineMeadow} from './plants.js';
import {bujor} from './bujor.js';
import {center,height,garden} from './path.js';

// A little mountain of bare earth in four belts. Bujor pulls the plants there
// in his cart and digs, Bubu plants. The higher, the colder: a plant that
// likes the place grows and dresses the whole belt, any other shivers.
const {s:s0,d:d0,r:R}=garden,gx=center(s0)+d0,wide=R/4;
const kinds=[
  {name:'fag',the:'Fagul',make:beech,size:.4},
  {name:'molid',the:'Molidul',make:spruceSapling,size:.4},
  {name:'jneapăn',the:'Jneapănul',make:dwarfPine,size:.52},
  {name:'iarbă cu flori',the:'Iarba cu flori',make:alpineMeadow,size:.62}
];
const clues=[
  'Fagul are frunze late și îi place căldura.',
  'Molidul e un copac înalt, cu ace. Rabdă frigul mai bine decât fagul.',
  'Jneapănul e un pin pitic, lipit de pământ. Crește mai sus decât copacii înalți.',
  'Iarba și florile mici rabdă cel mai mult frig, acolo unde nu mai crește nici jneapănul.'
];
// In which order the pots stand along the trail, and wait in the cart.
const order=[1,0,3,2],stands=[[20,1.9],[28.5,.7],[37,2.1],[45,1.1]];
const total=8,park={s:51.2,x:center(51.2)+2.7};
const far=(x,s)=>Math.hypot(x-gx,s-s0);
const belt=(x,s)=>clamp(3-Math.floor(far(x,s)/wide),-1,3);
const ground=(x,s)=>height(s,x)+.05;

// One ring of the mountain, seen from above. The path goes up its front.
function soil(k,green){
  const tones=[['#a8804e','#8d6a3f'],['#9c7850','#7f6040'],['#a08a68','#84725a'],['#a9a08c','#8d877a']][k];
  const lush=[['#7fae3e','#5f9434'],['#4f8a45','#3c7340'],['#6f9a4d','#527f45'],['#a5bb55','#83a045']][k];
  const map=paint(512,512,c=>{
    const [base,dark]=green?lush:tones;
    c.fillStyle=base;c.fillRect(0,0,512,512);
    for(let i=0;i<2600;i++){
      c.fillStyle=[dark,'#ffffff40','#00000026',base][i%4];
      const x=random()*512,y=random()*512,l=2+random()*6;
      if(green)c.fillRect(x,y,1.4,l);
      else{c.beginPath();c.ellipse(x,y,l*.7,l*.45,random()*3,0,7);c.fill();}
    }
    c.fillStyle='#d5b27c';
    for(let y=256;y<512;y+=5){c.beginPath();c.ellipse(256+3*Math.sin(y*.1),y,36+3*Math.sin(y*.31),7,0,0,7);c.fill();}
  });
  return mat(0xffffff,map);
}
function ring(parent,k,material){
  const inner=(3-k)*wide,outer=k?inner+wide:R+.45,n=detail?72:40,m=5;
  const points=[],uv=[],index=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const r=inner+(outer-inner)*j/m,a=i/n*Math.PI*2,x=gx+r*Math.sin(a),s=s0-r*Math.cos(a);
    points.push(x,ground(x,s)-(j===m&&!k?.42:0),-s);
    uv.push(.5+.5*r/R*Math.sin(a),.5-.5*r/R*Math.cos(a));
    if(i<n&&j<m){const q=j*(n+1)+i;index.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2);}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const o=mesh(parent,material,geo);
  o.receiveShadow=true;
  return o;
}

// Small copies of a plant, light enough to cover a belt.
const knob=new T.IcosahedronGeometry(1,1),cone=new T.ConeGeometry(1,1,8);
function mini(p,k,i){
  if(k===0){
    cylinder(p,0x9b968e,0,.24,0,.025,.04,.5);
    for(const [x,y,z,r] of [[0,.62,0,.24],[.13,.5,.05,.17],[-.12,.52,-.06,.18]])ball(p,[0x6fae35,0x86c244,0x5a982d][(i+(x>0))%3],x,y,z,r,r*.9,r,knob);
  }else if(k===1){
    cylinder(p,0x6a4830,0,.1,0,.03,.04,.24);
    for(let j=0;j<4;j++)ball(p,[0x24573a,0x2f6b43][(i+j)%2],0,.26+j*.16,0,.25-j*.052,.27,.25-j*.052,cone);
  }else if(k===2){
    for(let j=0;j<6;j++)ball(p,[0x2d6238,0x3b7a44,0x245030][(i+j)%3],.2*Math.cos(j*2.4),.1+.03*(j%3),.2*Math.sin(j*2.4),.14,.13,.14,knob);
  }else{
    for(let j=0;j<7;j++)ball(p,[0x7da541,0x95b84d][j%2],.12*Math.cos(j*2.4),.09,.12*Math.sin(j*2.4),.022,.2,.022,cone);
    for(let j=0;j<3;j++)ball(p,[0xffd23d,0x3f62e8,0xf46ea6,0xffffff][(i+j)%4],.1*Math.cos(j*2.1+i),.2,.1*Math.sin(j*2.1+i),.05,.03,.05,knob);
  }
}
function cover(parent,k){
  const list=[],n=[30,32,20,16][k];
  for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n+.12*Math.sin(i*5),r=(3-k)*wide+wide*(k===3?.45+.4*(i%2):.28+.5*((i*3)%5)/4);
    const x=gx+r*Math.sin(a),s=s0-r*Math.cos(a);
    // The path up the front stays free.
    if(s<s0+.3&&Math.abs(x-gx)<.85)continue;
    const p=group(parent,x,ground(x,s)-.02,-s);
    mini(p,k,i);
    batch(p);
    p.rotation.y=i;
    list.push({p,wait:.25+.75*Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))/Math.PI,size:.85+.3*((i*7)%5)/4});
  }
  return list;
}

function pot(parent,k){
  const root=group(parent),clay=group(root);
  cylinder(clay,0xb8623a,0,.13,0,.19,.135,.26,14);
  cylinder(clay,0xc9754a,0,.25,0,.21,.21,.06,14);
  cylinder(clay,0x4d3524,0,.265,0,.18,.18,.045,14);
  batch(clay);
  const plant=group(root,0,.27,0),{make,size}=kinds[k];
  make(plant);
  plant.scale.setScalar(size);
  return {root,clay,plant,k};
}

function wagon(parent){
  const root=group(parent),body=group(root),wheels=[];
  const wood=0xb07a45,dark=0x7a4b28;
  box(body,wood,0,.36,0,1.02,.07,1.16);
  for(const d of [-1,1]){
    box(body,dark,d*.52,.5,0,.06,.26,1.2);
    box(body,dark,0,.5,d*.58,1.04,.26,.06);
    line(body,dark,[[d*.34,.4,-.6],[d*.33,.42,-1.1],[d*.2,.5,-1.62]],.03,8);
  }
  cylinder(body,0x4b4f57,0,.27,.05,.035,.035,1.24).rotation.z=Math.PI/2;
  batch(body);
  for(const d of [-1,1]){
    const w=group(root,d*.64,.27,.05),rim=mesh(w,mat(0xc23b2a),new T.TorusGeometry(.23,.04,7,detail?26:16));
    rim.rotation.y=Math.PI/2;
    for(let i=0;i<4;i++)box(w,0xe8c04a,0,0,0,.035,.44,.045).rotation.x=i*Math.PI/4;
    ball(w,0x4b4f57,0,0,0,.05,.07,.07);
    wheels.push(w);
  }
  return {root,wheels,slot:i=>new T.Vector3((i%2?.25:-.25),.4,(i<2?-.27:.27))};
}

// It shows how cold it is where Bubu stands.
function thermometer(parent){
  const root=group(parent);
  box(root,light(0x17332c),0,.5,-.02,.34,1.22,.04,.02);
  box(root,light(0xfffaf0),0,.5,0,.28,1.16,.04,.02);
  const red=light(0xe03a2c),bar=box(root,red,0,.5,.03,.09,1,.03);
  ball(root,red,0,.04,.03,.1,.1,.03);
  for(let i=0;i<5;i++)box(root,light(0x44545a),.1,.2+i*.18,.03,.05,.018,.02);
  return {root,set(v){
    bar.scale.y=.1+.85*v;
    bar.position.y=.06+bar.scale.y/2;
    red.color.setHSL(v>.5?.02:.58,.8,.46+.08*Math.abs(v-.5));
  }};
}

export function mountainGarden(f){
  const bare=[],lush=[],covers=[];
  const hill=group(f.root);
  for(let k=0;k<4;k++){
    bare.push(ring(hill,k,soil(k,false)));
    lush.push(ring(hill,k,soil(k,true)));
    covers.push(cover(hill,k));
  }
  // Rows of stones between the belts, and how high each line lies on a real mountain.
  const rows=group(hill);
  for(let k=1;k<4;k++){
    const r=(4-k)*wide,n=Math.round(r*7);
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n,x=gx+r*Math.sin(a),s=s0-r*Math.cos(a);
      if(s<s0&&Math.abs(x-gx)<.62)continue;
      ball(rows,i%3?0xa5a198:0x85827a,x,ground(x,s)+.03,-s,.12+.03*Math.sin(i*5),.09,.1,knob).rotation.y=i;
    }
    const x=gx-Math.min(1.9,r*.8),s=s0-Math.sqrt(r*r-(x-gx)**2),p=group(hill,x,ground(x,s),-s);
    p.rotation.y=.12;
    cylinder(p,0x7a4524,0,.3,0,.04,.05,.7);
    box(p,0x9b5c2f,0,.68,0,1.14,.44,.05);
    box(p,0xf6e7be,0,.68,.03,1.06,.36,.03);
    label(p,['1300 m','1800 m','2200 m'][k-1],1.02,.35,.68,.075);
    p.children.at(-1).material.color.set(0x44301c);
  }
  // Boulders and grass hide the foot of the mountain.
  for(let i=0;i<64;i++){
    const a=i*Math.PI/32,r=R+.12+.14*Math.sin(i*2.6),x=gx+r*Math.sin(a),s=s0-r*Math.cos(a),q=.14+.1*((i*5)%7)/6;
    if(s<s0&&Math.abs(x-gx)<.7)continue;
    ball(rows,i%4===1?0x6f9a45:i%3?0xa5a198:0x85827a,x,height(s,x)+.03,-s,q*1.3,q*.8,q,knob).rotation.y=i;
  }
  batch(rows);
  const cart=wagon(f.root),dial=thermometer(f.root),mark=hoop(f.root,.4,0xffd24b,.035);
  const pots=order.map((k,i)=>{
    const [s,d]=stands[i],o=f.at(s,d,'Pune în cărucior',1.75,1.3),q=pot(f.root,k);
    return {...q,at:o,fly:1,i};
  });
  const hole=group(f.root);
  ball(hole,0x5a3d27,0,0,0,.36,.05,.36,knob);
  for(let i=0;i<9;i++)ball(hole,0x7a5534,.36*Math.cos(i*.7),.04,.36*Math.sin(i*.7),.1,.08,.1,knob);
  const dust=puffs(f.root,0x8a6238,16,.07),frost=puffs(f.root,0xd8f1ff,12,.05),joy=puffs(f.root,0xffe27a,16,.06);
  const pick=f.at(park.s,park.x-center(park.s),'Ia un puiet',1.75,1.7),dig=f.hold('Sapă aici, Bujor!');
  const trail={s:12,x:center(12)-2};
  let carried=false,phase='',time=0,spot=null,right=false,warm=1,grow=9,fresh=-1,roll=0;
  const planting=()=>f.state.step>=4,now=()=>pots[f.state.step-(planting()?4:0)];
  f.begin=14;
  f.solid=[{s:s0,x:center(s0)-43.5,r:40}];
  f.reach=s=>3.12+7.7*smooth(49.4,51.4,s)*(1-smooth(60.5,64,s));
  f.garden={pots,belt,get phase(){return phase;},get carried(){return carried;},get now(){return now();},
    place:k=>({s:s0-(3-k+.5)*wide,x:gx})};
  // Where the hole goes: beside her, at her own height.
  function beside(x,s){
    const r=Math.max(.6,far(x,s)),side=x<gx-.3?-1:1,a=Math.atan2(x-gx,s0-s)+side*1.2/r;
    return {x:gx+r*Math.sin(a),s:s0-r*Math.cos(a)};
  }
  function dress(k,u){
    bare[k].visible=u<=0;lush[k].visible=u>0;
    for(const {p,wait,size} of covers[k]){
      const t=clamp((u-wait)/.45,0,1);
      p.visible=t>0;
      p.scale.setScalar(Math.max(.01,size*(t<1?t*(1.55-.55*t):1)));
    }
  }
  // Without a memory of where she planted, a plant stands beside the path.
  const home=k=>{const r=(3-k+.5)*wide,a=1.15/Math.max(.6,r);return {x:gx+r*Math.sin(a),s:s0-r*Math.cos(a)};};
  function stand(q,p,size=1.35){
    q.root.position.set(p.x,ground(p.x,p.s)-.27,-p.s);
    q.root.rotation.set(0,0,0);
    q.clay.visible=false;
    q.plant.scale.setScalar(kinds[q.k].size*size);
    q.set=p;
  }
  f.refresh=()=>{
    const n=f.state.step,q=now();
    pots.forEach((p,i)=>{
      if(i<n-4&&!p.set)stand(p,home(p.k));
      if(i>=n)p.root.position.set(p.at.x,height(p.at.s,p.at.x)+.02,-p.at.s);
    });
    for(let k=0;k<4;k++)if(k!==fresh)dress(k,pots.findIndex(p=>p.k===k)<n-4?9:0);
    if(!planting()){
      return f.set(n?'Încă un puiet! Pune-l în căruciorul lui Bujor. Ține minte ce îi place.':'Puieții sunt copaci mici. Bujor îi duce cu căruciorul. Adună-i de pe potecă!',[q.at],q.at.s+1.6,n+'/4');
    }
    if(carried)f.set(clues[q.k]+' Urcă și alege locul lui!',[dig],s0+3.5,n-4+'/4');
    else f.set(n===4?'Un munte în miniatură! Cu cât urci, cu atât e mai frig. Ia un puiet din cărucior.':'Ia puietul următor din cărucior.',[pick],s0+3.5,n-4+'/4');
  };
  const parked=()=>Math.hypot(trail.s-park.s,trail.x-park.x)<.7;
  f.ready=o=>o===pick?parked():o!==dig||!phase&&far(f.x,f.s)<R-.1;
  f.interact=o=>{
    const q=now();
    if(o===q.at){
      q.fly=0;
      q.from=q.root.position.clone();
      f.say(clues[q.k],5.5);
      return f.next(total,[523,587,659,784][f.state.step]);
    }
    if(o===pick){carried=true;return f.changed(520);}
    if(phase)return;
    phase='run';time=0;
    spot=beside(f.x,f.s);
    right=belt(f.x,f.s)===q.k;
    f.pace=0;
    const a=Math.atan2(spot.x-f.x,-(spot.s-f.s)),l=.78;
    // He digs from the far side, facing Bubu.
    bujor.errand={s:spot.s-Math.cos(a)*-l,x:spot.x+Math.sin(a)*l,face:a+Math.PI,run:true};
    f.say('Bujor sapă groapa…',1.6);
  };
  function haul(){
    // The cart follows at the length of its shafts.
    if(planting()&&parked())return;
    let ds=bujor.s-trail.s,dx=bujor.x-trail.x,l=Math.hypot(ds,dx)||1;
    if(l>30){trail.s=bujor.s-1.9;trail.x=bujor.x;ds=1.9;dx=0;l=1.9;}
    const go=l-1.95;
    if(go>0){trail.s+=ds/l*go;trail.x+=dx/l*go;roll+=go/.23;}
    place(Math.atan2(dx,-ds));
  }
  function place(a){
    const {s,x}=trail,p=cart.root;
    const at=(u,v)=>height(s-(v*Math.cos(a)-u*Math.sin(a)),x+u*Math.cos(a)+v*Math.sin(a));
    p.position.set(x,(at(-.6,0)+at(.6,0))/2+.03,-s);
    // The shafts point to -z of the cart.
    p.rotation.set(0,a+Math.PI,0);
    p.rotateX(Math.atan2(height(s-Math.cos(a)*.7,x+Math.sin(a)*.7)-height(s+Math.cos(a)*.7,x-Math.sin(a)*.7),1.4));
    for(const w of cart.wheels)w.rotation.x=-roll;
  }
  f.tick=(x,s,dt)=>{
    dust.tick(dt);frost.tick(dt);joy.tick(dt);
    const n=f.state.step,q=now();
    haul();
    if(!phase)bujor.errand=!planting()?{s:Math.min(s+.8,park.s+2),x:center(s)-1.95,run:true}:
      !parked()?{s:park.s+2,x:park.x+.2,run:true}:
      carried?null:{s:park.s+1.9,x:park.x+.6,run:true,face:Math.PI*1.6};
    // The pots ride in the cart.
    cart.root.updateMatrixWorld();
    pots.forEach((p,i)=>{
      if(i>=n&&!planting()||i<n-4||p===q&&carried)return;
      const seat=cart.root.localToWorld(cart.slot(i));
      p.fly=Math.min(1,p.fly+dt/.55);
      if(p.fly<1){
        p.root.position.lerpVectors(p.from,seat,p.fly);
        p.root.position.y+=1.5*Math.sin(p.fly*Math.PI);
      }else p.root.position.copy(seat);
      p.root.rotation.set(0,cart.root.rotation.y,0);
    });
    const on=far(x,s)<R,cold=1-clamp(far(x,s)/R,0,1);
    warm=chase(warm,on?.95-.9*cold:1,6,dt);
    dial.root.visible=planting()&&carried;
    dial.root.position.set(x-1.15,height(s,x)+1.75,-s+.1);
    dial.set(warm);
    mark.visible=carried&&on&&!phase;
    if(mark.visible){
      const p=beside(x,s),e=.3;
      mark.position.set(p.x,ground(p.x,p.s)+.06,-p.s);
      const n=new T.Vector3(height(p.s,p.x-e)-height(p.s,p.x+e),2*e,height(p.s+e,p.x)-height(p.s-e,p.x)).normalize();
      mark.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);
      mark.scale.setScalar(1+.07*Math.sin(f.time*5));
    }
    f.goal=carried&&!on?{s:s0-R+.7,x:gx}:null;
    f.back=planting()?2.2:.6;f.up=planting()?1:.3;
    hole.visible=phase==='dig'||phase==='grow'||phase==='shiver';
    if(fresh>=0){
      grow+=dt;
      dress(fresh,grow);
      if(grow>1.8)fresh=-1;
    }
    if(carried&&(!phase||phase==='run'||phase==='dig')){
      const a=f.heading;
      q.root.position.set(x+.98*Math.sin(a),height(s,x)+.5+f.jump+(f.moving?.03*Math.sin(f.time*13):0),-s+.98*Math.cos(a));
      q.root.rotation.set(0,a,0);
    }
    if(!phase)return;
    time+=dt;
    if(phase==='run'){
      if(Math.hypot(bujor.s-bujor.errand.s,bujor.x-bujor.errand.x)<.3||time>3){phase='dig';time=0;bujor.dig=true;}
      return;
    }
    if(phase==='dig'){
      hole.position.set(spot.x,ground(spot.x,spot.s),-spot.s);
      hole.scale.setScalar(clamp(time/.9,.05,1));
      if(Math.floor(time*5)!==Math.floor((time-dt)*5)){dust.burst(spot.x,ground(spot.x,spot.s),-spot.s,.55,4);f.tone(150+30*(Math.floor(time*5)%2),.06);}
      if(time>1.05){
        bujor.dig=false;time=0;
        phase=right?'grow':'shiver';
        stand(q,spot,1);
        if(right){
          bujor.happy=4;grow=0;fresh=q.k;
          joy.burst(spot.x,ground(spot.x,spot.s)+.5,-spot.s,.8);
          f.tone([523,587,698,880][f.state.step-4],.4,[784,880,1047,1175][f.state.step-4]);
          f.say(kinds[q.k].the+(q.k===3?' e la locul ei! Uite cum înverzește vârful.':' e la locul lui! Uite cum crește pădurea.').replace('pădurea',q.k===2?'jnepenișul':'pădurea'),3.2);
        }else{
          const high=belt(f.x,f.s)>q.k;
          f.miss(kinds[q.k].the+(high?' tremură: aici e prea frig. '+(q.k===3?'':'Coboară!'):
            ' nu crește aici: copacii mari i-ar lua lumina. Urcă!').replace(q.k===1&&!high?'copacii mari i-ar lua lumina':'\0','e prea cald'));
        }
      }
      return;
    }
    if(phase==='grow'){
      const u=Math.min(1,time/.9);
      q.plant.scale.setScalar(kinds[q.k].size*(1+.35*u+.18*Math.sin(u*Math.PI)));
      if(time>1.5){phase='';carried=false;f.pace=1;f.next(total,0);}
      return;
    }
    // Too cold or too dark: it trembles, then goes back into its pot.
    q.plant.rotation.z=.09*Math.sin(time*42);
    q.plant.scale.y=kinds[q.k].size*(1-.14*smooth(0,.6,time));
    if(Math.floor(time*3)!==Math.floor((time-dt)*3)&&belt(f.x,f.s)>q.k)frost.burst(spot.x,ground(spot.x,spot.s)+.5,-spot.s,.5,4);
    if(time>1.7){
      phase='';f.pace=1;
      q.set=null;q.clay.visible=true;
      q.plant.rotation.z=0;q.plant.scale.setScalar(kinds[q.k].size);
      f.refresh();
    }
  };
  f.settle=()=>{
    Object.assign(bujor,{errand:null,dig:false});
    dial.root.visible=mark.visible=hole.visible=false;
    Object.assign(trail,park);
    place(Math.PI);
    pots.forEach(p=>{if(!p.set)stand(p,home(p.k));});
    for(let k=0;k<4;k++)dress(k,9);
  };
}
