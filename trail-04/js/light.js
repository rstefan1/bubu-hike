import * as T from '../../mountain/three/vendor/three.module.min.js';
import {leafFall} from '../../mountain/three/autumn.js';
import {clamp,ease,tunnels,gorge} from './path.js';

// One October day: morning mist over the Nera, golden noon in the beech wood.
const morning={dome:0xffdcb0,air:0xe6cfae,fog:.021,sun:0xffc98a,power:2.1,dir:[-19,13,-10],above:0xfff0dc,below:0xd59a5c,fill:1.55,cpu:0xffe9cc};
const bright={dome:0xffeccb,air:0xd9d8c6,fog:.0145,sun:0xffe2b0,power:2.75,dir:[-13,22,-10],above:0xf2f4ff,below:0xe0a86c,fill:1.6,cpu:0xfff6e2};
const golden={dome:0xffd59a,air:0xecc994,fog:.0155,sun:0xffcc80,power:2.7,dir:[-17,17,-8],above:0xfff0d6,below:0xdd9450,fill:1.55,cpu:0xffecc8};
const hours=[[0,morning],[60,morning],[128,bright],[262,bright],[352,golden],[452,golden]];
const colors=['dome','air','sun','above','below','cpu'];
for(const look of [morning,bright,golden])for(const key of colors)look[key]=new T.Color(look[key]);

// How deep in a tunnel the place lies, from 0 at the mouths to 1.
export const inside=s=>Math.max(...tunnels.map(([a,b])=>ease(a-.5,a+3.5,s)*(1-ease(b-3.5,b+.5,s))));

export function october({scene,sun,skyLight,dome,renderer,walker}){
  const now={dir:new T.Vector3()},srgb=new T.Color();
  for(const key of colors)now[key]=new T.Color();
  const leaves=leafFall(scene,dome?30:14);
  dome?.children.forEach(({material},i)=>material.color.setHex([0xa8693c,0xbd8a5c,0xcbab8a][i]));
  const torch=new T.SpotLight(0xffe9bd,0,22,.56,.6,1.1);
  scene.add(torch,torch.target);
  const lamp={position:new T.Vector3(),direction:new T.Vector3(),range:19,power:0};
  const simple=(target,color,scale)=>{
    srgb.copy(color).convertLinearToSRGB();
    target[0]=srgb.r*scale;target[1]=srgb.g*scale;target[2]=srgb.b*scale;
  };
  return (s,time,camera)=>{
    let i=1;
    while(i<hours.length-1&&hours[i][0]<s)i++;
    const [from,a]=hours[i-1],[to,b]=hours[i],t=clamp((s-from)/(to-from),0,1);
    for(const key of colors)now[key].lerpColors(a[key],b[key],t);
    for(const key of ['fog','power','fill'])now[key]=a[key]+(b[key]-a[key])*t;
    now.dir.fromArray(a.dir).lerp(new T.Vector3(...b.dir),t);
    const deep=inside(s);
    scene.background.copy(now.air);
    scene.fog.color.copy(now.air);
    scene.fog.density=now.fog;
    if(dome){
      dome.material.color.copy(now.dome).multiplyScalar(1.45);
      dome.children.forEach(({material})=>material.emissive.copy(now.air).multiplyScalar(.2));
    }
    sun.color.copy(now.sun);
    sun.intensity=now.power*(1-.35*deep);
    sun.position.copy(sun.target.position).add(now.dir);
    skyLight.color.copy(now.above);
    skyLight.groundColor.copy(now.below);
    skyLight.intensity=now.fill*(1-.45*deep);
    // Her headlamp shines low, on the ground ahead: the bats are asleep.
    const angle=walker.rotation.y,way=new T.Vector3(Math.sin(angle),-.3,Math.cos(angle)).normalize();
    torch.position.copy(walker.position).add(new T.Vector3(.25*Math.sin(angle),1.35,.25*Math.cos(angle)));
    torch.target.position.copy(torch.position).add(way);
    torch.intensity=deep*46;
    const {x,y,z}=walker.position;
    leaves(x,y,z,time,deep<.1&&gorge(s)<.98);
    if(renderer.tint){
      simple(renderer.tint,now.cpu,1-.25*deep);
      simple(renderer.air,now.air,255);
      lamp.position.copy(torch.position);
      lamp.direction.copy(way);
      lamp.power=deep*1.1;
      renderer.lamp=deep>.05?lamp:null;
    }
  };
}
