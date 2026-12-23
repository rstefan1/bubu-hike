import * as T from '../../mountain/three/vendor/three.module.min.js';
import {signpost} from '../../mountain/three/sign.js';
import {group,mesh,box,cylinder,ball,line,batch,light,random,paint} from '../../mountain/three/shared/art.js?v=20261219-6';
import {label,marker,summit} from '../../mountain/three/landmarks.js';
import {surface,instances} from '../../mountain/three/nature.js';
import {dwarfPine} from './plants.js';
import {center,height,stops,stations,altitude,lakes,biome,clamp} from './path.js';

const blue=0x1f63bf,red=0xd22922,wood=0x7a4524,dark=0x4b2a18,cream=0xffefc4;
export const stopSigns=stops.map((s,i)=>{
  const d=2.55,x=center(s)+d;
  return {s,d,x,y:height(s,x)+1.55,action:stations[i].short};
});

// Timber gate and relief board at the edge of the national park.
function entrance(p){
  for(const d of [-1,1]){
    cylinder(p,wood,d*3.55,1.9,0,.17,.21,4.2);
    line(p,dark,[[d*3.55,2.75,0],[d*3.1,3.25,0],[d*2.55,3.55,0]],.09,8);
    ball(p,0x8b8980,d*3.55,.05,0,.5,.3,.48);
  }
  cylinder(p,wood,0,3.85,0,.16,.16,8.2).rotation.z=Math.PI/2;
  box(p,dark,0,3.24,0,4.9,.86,.14,.03);
  label(p,'PARCUL RETEZAT',4.55,.86,3.22,.09);
  for(const d of [-1,1])box(p,0x8d5630,0,4.32,d*.28,8,.07,.72).rotation.x=d*.55;
}

function table(p){
  for(const z of [-.42,-.14,.14,.42])box(p,0xa86c3b,0,.86,z,2.5,.08,.25);
  for(const d of [-1,1]){
    box(p,0x9b6034,0,.5,d*1.02,2.5,.09,.36);
    for(const x of [-.85,.85])box(p,dark,x,.42,d*.45,.12,.98,.12).rotation.x=d*.52;
  }
}

function refuge(p){
  p.rotation.y=.62;
  box(p,0x8f8d87,0,.1,0,4.6,.9,3.7);
  for(let i=0;i<9;i++)box(p,i%2?0xc83a2c:0xb93125,0,.68+i*.22,0,4.35,.215,3.4);
  for(const a of [-1,1]){
    box(p,0x59646d,1.22*a,3.3,0,3.05,.13,4.3).rotation.z=-a*.62;
    box(p,cream,1.24*a,3.27,2.16,3.05,.15,.08).rotation.z=-a*.62;
  }
  for(let i=0;i<8;i++)box(p,0xb93125,0,2.62+i*.2,0,4-i*.54,.21,3.4);
  box(p,0x3b2a22,-.75,1.42,1.72,.95,1.85,.08);
  box(p,0xfff4d0,1.05,1.65,1.72,1.02,.92,.08);
  box(p,0x4d6d7f,1.05,1.65,1.77,.86,.76,.04);
  box(p,cream,1.05,1.65,1.8,.05,.76,.03);
  box(p,cream,0,2.86,1.76,2.5,.52,.06);
  const text=paint(512,128,c=>{
    c.fillStyle='#fff4d0';
    c.fillRect(0,0,512,128);
    c.fillStyle='#b32219';
    c.font='bold 76px sans-serif';
    c.textAlign='center';
    c.fillText('SALVAMONT',256,91,480);
  });
  mesh(p,new T.MeshBasicMaterial({map:text}),new T.PlaneGeometry(2.42,.46),0,2.86,1.8);
}

// Ridge tents with a warm lamp inside, pitched in the marked place.
function tent(p,color,trim,lit){
  const roof=new T.BufferGeometry();
  const w=1.22,h=1.62,l=1.75;
  const corners=[[-w,0,l],[w,0,l],[0,h,l],[-w,0,-l],[w,0,-l],[0,h,-l]];
  const faces=[[0,2,5,3],[2,1,4,5]];
  const points=[],normals=[],uv=[];
  for(const quad of faces)for(const side of [0,1]){
    const [a,b,c,d]=quad.map(i=>new T.Vector3(...corners[i]));
    const n=b.clone().sub(a).cross(d.clone().sub(a)).normalize().multiplyScalar(side?1:-1);
    const order=side?[a,b,c,a,c,d]:[a,c,b,a,d,c];
    for(const v of order){points.push(...v);normals.push(...n);uv.push(0,0);}
  }
  roof.setAttribute('position',new T.Float32BufferAttribute(points,3));
  roof.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  roof.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh(p,color,roof,0,.04,0);
  box(p,trim,0,.03,0,2.5,.05,3.55);
  for(const z of [l,-l]){
    const door=new T.Shape();
    door.moveTo(-w*.97,0);door.lineTo(0,h*.98);door.lineTo(w*.97,0);
    const geo=new T.ShapeGeometry(door);
    mesh(p,z>0?lit:color,geo,0,.05,z>0?z-.06:z+.02).rotation.y=z>0?0:Math.PI;
    if(z<0)continue;
    for(const d of [-1,1]){
      const flap=new T.Shape();
      flap.moveTo(d*w,0);flap.lineTo(0,h);flap.lineTo(d*.42,0);
      mesh(p,trim,new T.ShapeGeometry(flap),0,.05,z+.015);
    }
  }
  for(const d of [-1,1])for(const z of [-1,1]){
    line(p,cream,[[d*.62,.85,z*l],[d*1.36,.4,z*(l+.26)],[d*2.02,.05,z*(l+.5)]],.014,5);
    cylinder(p,0xe2b13b,d*2.02,.08,z*(l+.5),.03,.02,.26);
  }
  line(p,cream,[[0,h,l],[0,h*.55,l+.75],[0,.05,l+1.5]],.014,5);
}

export function places(scene,economy){
  const models=[];
  function place(s,d,near=80){
    const x=center(s)+d,p=group(scene,x,height(s,x),-s);
    models.push([s,p,near]);
    return p;
  }
  const signs=stopSigns.map(({s,d,action},i)=>{
    const p=place(s,d);
    signpost(p,action,false,i<5?blue:red);
    return p;
  });
  const gate=place(15,0);
  entrance(gate);
  table(place(9,-6.4));
  // Trail marks lead the way between the activities.
  for(const s of [33,49,65,96,114,132,150,170,187,204,219,238,253,271,289,322,341,359,377,391,404,419,434,452]){
    const p=place(s,s%2?3.75:-3.75,60);
    marker(p,false,s<382?blue:red);
    p.scale.setScalar(.86);
  }
  refuge(place(171,9.4));
  const lantern=light(0xffd88a);
  for(const [s,d,color,trim,turn] of [[303,7.6,0xe2622c,0xffc84a,-.75],[309,11.6,0x2f7f9f,0xbfe3e6,-1.05],[312.5,6.7,0x4f9a51,0xe5efad,-.35]]){
    const p=place(s,d);
    tent(p,color,trim,lantern);
    p.rotation.y=turn;
  }
  const stool=place(300.5,5.1);
  for(const [x,z] of [[0,0],[.95,.35],[.3,1.15]]){
    cylinder(stool,wood,x,.17,z,.25,.28,.42);
    cylinder(stool,0xc99762,x,.385,z,.235,.235,.02);
  }

  // Water keeps a lighter shore and a few glints of the sky.
  for(const {s,x,y,w,l} of lakes){
    const p=place(s,x-center(s),104);
    p.position.y=y;
    const disc=new T.SphereGeometry(1,48,12);
    ball(p,0x4aa7ad,0,-.02,0,w*1.02,.12,l*1.02,disc);
    ball(p,0x1f7f99,0,.02,0,w*.9,.12,l*.92,disc);
    ball(p,0x17607f,-w*.12,.045,0,w*.62,.12,l*.68,disc);
    for(let i=0;i<34;i++){
      const a=i*.82,r=random()*.86;
      box(p,0xa6e2e4,Math.cos(a)*r*w*.9,.2,Math.sin(a)*r*l*.92,.35+random()*1.4,.012,.06);
    }
  }

  summit(place(465.5,-2.9),altitude(stops.at(-1)));

  // Granite: worn boulders in the cirque, broken blocks along the crest.
  const stone=new T.DodecahedronGeometry(1,1);
  const p=stone.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const k=.87+.13*Math.sin(5*x+2*z)*Math.cos(4*y-z);
    p.setXYZ(i,x*k,y*k,z*k);
  }
  stone.computeVertexNormals();
  const granite=economy?null:surface('rock_face_03',0xf1efe8);
  const chunks=[];
  for(let start=66;start<472;start+=24){
    const chunk=new T.Group(),rocks=[],bushes=[];
    scene.add(chunk);
    chunks.push([start,chunk]);
    for(let i=0;i<(economy?17:54);i++){
      const s=start+random()*24,side=i%2?1:-1,d=side*(4.7+random()**1.5*22);
      const x=center(s)+d,big=random()**2.6;
      const size=random(),turn=random()*6;
      if(lakes.some(o=>Math.hypot((x-o.x)/(o.w+.8),(s-o.s)/(o.l+.8))<1))continue;
      if(d>3.5&&d<16&&((s>296&&s<318)||(s>163&&s<179)))continue;
      if(Math.abs(d)<6&&stops.some(at=>Math.abs(at-s)<2.4))continue;
      const kind=biome(s);
      if(kind==='spruce'&&i%3)continue;
      if(kind==='jneapan'&&i%3){
        bushes.push([x,height(s,x)-.08,-s,1.05+size*.75,1+size*.6,1.05+size*.75,turn]);
        continue;
      }
      const r=.3+big*(Math.abs(d)>8?2.3:1.05);
      rocks.push([x,height(s,x)+r*.12,-s,r*(.9+size*.5),r*(.62+size*.35),r,turn]);
    }
    if(economy){
      for(const [x,y,z,a,b,c,turn] of rocks)ball(chunk,turn>3?0x9c9a94:0x87867f,x,y,z,a,b,c,stone).rotation.y=turn;
      for(const [x,y,z,a,b,c] of bushes)ball(chunk,0x2f6539,x,y+.3*b,z,a*.95,b*.62,c*.95);
      batch(chunk);
    }else{
      instances(chunk,stone,granite,rocks);
      chunk.userData.bushes=bushes;
    }
  }
  if(!economy){
    // One detailed bush, repeated.
    const bush=new T.Group();
    dwarfPine(bush,false);
    const parts=bush.children.filter(o=>o.isMesh);
    for(const [,chunk] of chunks)
      for(const {geometry,material} of parts)instances(chunk,geometry,material,chunk.userData.bushes);
  }

  // Jagged granite walls close the horizon and drop below the last climb.
  for(let s=60;s<462;s+=9){
    for(const side of [-1,1]){
      const wall=place(s,side*(34+random()*8));
      const crest=clamp((s-380)/40,0,1),h=(13+random()*19)*(1-.45*crest);
      wall.position.y=height(s)-12-9*crest;
      const rock=cylinder(wall,0x74808a,0,h/2,0,.3,12,h,6);
      rock.rotation.z=(random()-.5)*.5;
      if(h>25)cylinder(rock,0xe9eff2,0,h*.42,0,.31,2.4,h*.16,6);
    }
  }
  for(const [,model] of models){
    batch(model);
    if(!economy)model.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});
  }
  const pointer=mesh(scene,light(0xffd24b),new T.ConeGeometry(.255,.39,5));
  pointer.name='stop-pointer';
  pointer.rotation.z=Math.PI;
  return (s,time,sign)=>{
    pointer.visible=!!sign&&sign.s-s<70;
    if(pointer.visible){
      pointer.position.set(sign.x,height(sign.s,sign.x)+3.53+.09*Math.sin(time*4),-sign.s);
      pointer.rotation.y=time*2;
    }
    for(const [at,model,near] of models)model.visible=Math.abs(at-s)<near;
    // Once Bubu is through, the gate would stand in front of the camera.
    gate.visible=s<14.6;
    for(const [start,chunk] of chunks)chunk.visible=start<s+62&&start>s-38;
    signs.forEach((post,i)=>{post.visible=stops[i]>=s-.65&&stops[i]<s+70;});
  };
}
