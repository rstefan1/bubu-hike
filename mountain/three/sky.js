import * as T from './vendor/three.module.min.js';
import {group,mesh,ball,light} from './shared/art.js?v=20261219-6';

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
// The light of a hike that lasts through a night. It depends only on the
// place, so a resumed hike always finds the right hour.
// dome tints the painted sky, air is the haze, cpu dims the simple renderer.
const day={dome:0xffffff,air:0xc3dbec,fog:.017,sun:0xffedc4,power:2.38,dir:[-15,22,-9],
  above:0xe4f3ff,below:0xffddb4,fill:1.58,cpu:0xffffff,stars:0,lamp:0,rise:0,haze:0};
const golden={...day,dome:0xffdfb4,air:0xf0cda2,sun:0xffbe70,power:2.5,dir:[-20,13,-10],
  above:0xffe9d2,below:0xe8b488,fill:1.35,cpu:0xffe2bd,haze:.18};
const sunset={...golden,dome:0xd9826c,air:0xb97d79,fog:.018,sun:0xff8450,power:1.75,dir:[-22,9,-8],
  above:0xd8b6d2,below:0xb0787a,fill:1.12,cpu:0xd3a09c,haze:.5};
const night={dome:0x1d2c5c,air:0x18274a,fog:.017,sun:0x9dbcff,power:.62,dir:[12,20,-8],
  above:0x7f9ee6,below:0x34456e,fill:.95,cpu:0x5a6c9c,stars:1,lamp:.55,rise:0,haze:.3};
const late={...night,dome:0x141f45,air:0x101b38,power:.4,fill:.62,cpu:0x3f4d78,lamp:1};
const dawn={dome:0x6a79ad,air:0x7684ac,fog:.015,sun:0xffbfa6,power:.7,dir:[6,12,-22],
  above:0xb4c3f2,below:0x9a849c,fill:1.15,cpu:0x98a2c8,stars:.35,lamp:.2,rise:.12,haze:.55};
const glow={dome:0xe89a86,air:0xdda294,fog:.012,sun:0xff9a5e,power:1.8,dir:[6,11,-23],
  above:0xf0ccd6,below:0xc99482,fill:1.25,cpu:0xe0b0a4,stars:0,lamp:0,rise:.55,haze:.48};
const sunrise={dome:0xffd9ac,air:0xf6cfa4,fog:.010,sun:0xffc070,power:2.6,dir:[7,13,-22],
  above:0xffecd8,below:0xeab78c,fill:1.45,cpu:0xffe6c2,stars:0,lamp:0,rise:1,haze:.4};
// The headlamp shines where Bubu faces, or stays on the animal she has found.
// ahead: how far in front of her it starts, so that it clears a hat.
export const headlamp={direction:new T.Vector3(0,0,-1),target:null,ahead:.25};

export const looks={day,golden,sunset,night,late,dawn,glow,sunrise};
const colors=['dome','air','sun','above','below','cpu'];
for(const look of Object.values(looks))for(const key of colors)look[key]=new T.Color(look[key]);

function hour(hours,s,now){
  let i=1;
  while(i<hours.length-1&&hours[i][0]<s)i++;
  const [from,a]=hours[i-1],[to,b]=hours[i];
  const t=clamp((s-from)/(to-from),0,1);
  for(const key of colors)now[key].lerpColors(a[key],b[key],t);
  for(const key of ['fog','power','stars','lamp','rise','fill','haze'])now[key]=a[key]+(b[key]-a[key])*t;
  now.dir.fromArray(a.dir).lerp(new T.Vector3(...b.dir),t);
}

// One mesh holds the whole field, so the simple renderer can draw it too.
function starfield(parent){
  const bit=new T.OctahedronGeometry(1),p=bit.attributes.position;
  const points=[],normals=[],uv=[];
  let seed=77;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<620;i++){
    const angle=rand()*Math.PI*2,y=.05+rand()*.92;
    const r=Math.sqrt(1-y*y),size=.17+rand()**5*.62;
    for(let k=0;k<p.count;k++){
      points.push(210*r*Math.sin(angle)+p.getX(k)*size,210*y+p.getY(k)*size,210*r*Math.cos(angle)+p.getZ(k)*size);
      normals.push(0,1,0);
      uv.push(0,0);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  return mesh(parent,new T.MeshBasicMaterial({color:0xffffff,fog:false}),geo);
}

// hours lists places along the trail and their looks, in order. The sun
// rises over the point [x,z], seen from the hiker.
export const daylight=(hours,[east,north]=[-26,-190])=>({scene,sun,skyLight,dome,renderer,walker})=>{
  const now={dir:new T.Vector3()};
  for(const key of colors)now[key]=new T.Color();
  const heaven=group(scene);
  const stars=starfield(heaven);
  const flat=color=>{const m=light(color);m.fog=false;return m;};
  const disc=group(heaven);
  ball(disc,flat(0xffb56b),0,0,-1,13,13,.1);
  ball(disc,flat(0xfff0b8),0,0,0,9.5,9.5,.1);
  const torch=new T.SpotLight(0xffe9bd,0,27,.5,.6,1.15);
  scene.add(torch,torch.target);
  const lamp={position:new T.Vector3(),direction:headlamp.direction,range:23,power:0};
  const srgb=new T.Color();
  function simple(target,color,scale){
    srgb.copy(color).convertLinearToSRGB();
    target[0]=srgb.r*scale;target[1]=srgb.g*scale;target[2]=srgb.b*scale;
  }
  return (s,time,camera)=>{
    hour(hours,s,now);
    scene.background.copy(now.air);
    scene.fog.color.copy(now.air);
    scene.fog.density=now.fog;
    if(dome){
      dome.material.color.copy(now.dome);
      // Far ranges glow with the sky and sink as Bubu climbs above them.
      dome.children.forEach(({material,position})=>{
        material.emissive.copy(now.air).multiplyScalar(now.haze);
        position.y=-20*now.rise;
      });
    }
    sun.color.copy(now.sun);
    sun.intensity=now.power;
    sun.position.copy(sun.target.position).add(now.dir);
    skyLight.color.copy(now.above);
    skyLight.groundColor.copy(now.below);
    skyLight.intensity=now.fill;
    heaven.position.copy(camera.position);
    stars.visible=now.stars>.02;
    stars.material.color.copy(now.dome).lerp(new T.Color(0xf4f6ff),now.stars*(.93+.07*Math.sin(time*3)));
    disc.visible=now.rise>.01;
    disc.position.set(east,-15+now.rise*36,north);
    disc.rotation.y=Math.atan2(-east,-north);

    const angle=walker.rotation.y;
    torch.position.copy(walker.position).add(new T.Vector3(headlamp.ahead*Math.sin(angle),1.35,headlamp.ahead*Math.cos(angle)));
    const {direction,target}=headlamp;
    if(target)direction.copy(target).sub(torch.position).normalize();
    else direction.set(Math.sin(angle),-.045,Math.cos(angle)).normalize();
    torch.target.position.copy(torch.position).add(direction);
    torch.intensity=now.lamp*70;
    if(renderer.tint){
      simple(renderer.tint,now.cpu,1);
      simple(renderer.air,now.air,255);
      lamp.position.copy(torch.position);
      lamp.power=now.lamp*2.6;
      renderer.lamp=now.lamp>.02?lamp:null;
    }
  };
};
