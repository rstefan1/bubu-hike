import * as T from './vendor/three.module.min.js';
import {mesh,paint,random as rnd} from './shared/art.js?v=20261219-6';

const ease=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
// A bare rock as a single closed skin: at(a,v) gives the point at the angle a
// round the rock and at the height v, from 0 to 1. The stone is a material,
// some with frost (see winter.js), or nothing in the CPU mode.
const white=new T.Color(0xf4f8ff),grey=new T.Color(0xe6e2dc),warm=new T.Color(0xbdb3a8);
export function stoneSkin(p,at,{stone,nu=52,nv=44,frost=()=>0}){
  const points=[],uv=[],colors=[],ice=[],faces=[],tint=new T.Color();
  for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){
    const xyz=at(j%nu/nu*Math.PI*2,i/nv);
    points.push(...xyz);
    uv.push(j/nu*3,xyz[1]*.24);
    if(!i||!j)continue;
    const b=i*(nu+1)+j,a=b-1,d=b-nu-1,c=d-1;
    faces.push(c,b,d,c,a,b);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  const n=geo.attributes.normal;
  // One normal along the seam where the skin closes.
  for(let i=0;i<=nv;i++){
    const a=i*(nu+1),b=a+nu,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();
    n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);
  }
  for(let i=0;i<points.length/3;i++){
    const x=points[3*i],y=points[3*i+1],z=points[3*i+2];
    tint.copy(grey).lerp(warm,.5+.5*Math.sin(y*5.2+.6*Math.sin(x*2+z)));
    const snow=Math.min(1,Math.max(0,ease(.48,.8,n.getY(i))+frost(x,y,z,n.getX(i),n.getY(i),n.getZ(i))));
    ice.push(snow);
    if(!stone)tint.multiplyScalar(.36).lerp(white,snow);
    tint.toArray(colors,colors.length);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('frost',new T.Float32BufferAttribute(ice,1));
  return mesh(p,stone||new T.MeshLambertMaterial({vertexColors:true}),geo);
}

// Conglomerate: rounded pebbles of many colours held in grey sand.
export function conglomerate(){
  const map=paint(1024,1024,c=>{
    c.fillStyle='#a39a8b';
    c.fillRect(0,0,1024,1024);
    const wrapped=(x,y,r,draw)=>{
      for(const u of [x-1024,x,x+1024])for(const v of [y-1024,y,y+1024])
        if(u>-r&&u<1024+r&&v>-r&&v<1024+r)draw(u,v);
    };
    for(let i=0;i<9000;i++){
      c.fillStyle=i%2?'#6f675b55':'#cfc6b555';
      c.fillRect(rnd()*1024,rnd()*1024,2+rnd()*3,2+rnd()*3);
    }
    const tones=['#b9b1a4','#8f8a84','#d6cdbd','#7c766f','#b08e74','#a7a69f','#c7b79c','#6e7274'];
    for(let i=0;i<620;i++){
      const r=6+rnd()**2.4*34,l=r*(1.1+rnd()*.6),turn=rnd()*3,tone=tones[Math.floor(rnd()*8)];
      wrapped(rnd()*1024,rnd()*1024,l+6,(x,y)=>{
        c.save();
        c.translate(x,y);
        c.rotate(turn);
        c.fillStyle='#3f3930a0';
        c.beginPath();c.ellipse(1.5,3.5,l+2,r+2,0,0,7);c.fill();
        c.fillStyle=tone;
        c.beginPath();c.ellipse(0,0,l,r,0,0,7);c.fill();
        c.fillStyle='#ffffff30';
        c.beginPath();c.ellipse(-l*.2,-r*.3,l*.6,r*.42,0,0,7);c.fill();
        c.restore();
      });
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  return new T.MeshLambertMaterial({map,vertexColors:true});
}
