import * as T from '../../mountain/three/vendor/three.module.min.js';
import {snowfall} from '../../mountain/three/winter.js';
import {clamp,mix} from './path.js';

export const noon=12,sunset=17;
// The missions may bring fog and gusts, or push the sun across the sky.
export const weather={fog:0,gust:0,way:[1,0],hour:null,now:noon};

// Shadows turn from the west through north to the east. North is -z, so at
// noon the sun stands behind the hiker. In January it never climbs high.
const turn=17*Math.PI/180;
export const shade=hour=>(hour-12)*turn;
export function sunAt(hour,out){
  const a=shade(hour),up=(3+23*Math.max(0,1-((hour-noon)/5)**2))*Math.PI/180;
  return out.set(-Math.sin(a)*Math.cos(up),Math.sin(up),Math.cos(a)*Math.cos(up)).multiplyScalar(27);
}

const morning={dome:0xcfdcff,air:0xc3d5ef,fog:.0088,sun:0xffdcb4,power:2.7,above:0xd9e6ff,below:0xb4c6e6,fill:1.62,cpu:0xeaf0ff};
const bright={dome:0xffffff,air:0xd5e4f6,fog:.0098,sun:0xfff3df,power:3,above:0xe4eeff,below:0xc4d4ee,fill:1.6,cpu:0xffffff};
const golden={dome:0xffdcb4,air:0xf0d8c4,fog:.0105,sun:0xffbd74,power:3.1,above:0xdcdcff,below:0xcdb9c6,fill:1.5,cpu:0xfff0de};
const dusk={dome:0xff9f78,air:0xe5ab9a,fog:.011,sun:0xff8a4a,power:2.2,above:0xb9b8ea,below:0x9a86a8,fill:1.15,cpu:0xe9c3b4};
const colors=['dome','air','sun','above','below','cpu'];
for(const look of [morning,bright,golden,dusk])for(const key of colors)look[key]=new T.Color(look[key]);
// Along the trail: the look of the light and the hour of the sun.
const day=[[0,morning,9.4],[30,morning,9.6],[92,bright,9.9],[247,bright,10.5],[290,bright,11.6],[366,golden,15.6],[400,golden,15.6]];

export function january({scene,sun,skyLight,dome,renderer,walker}){
  const now={dir:new T.Vector3()},srgb=new T.Color(),flakes=snowfall(scene,dome?130:46);
  for(const key of colors)now[key]=new T.Color();
  dome?.children.forEach(({material},i)=>material.color.setHex([0xc4d3ea,0xd3dff1,0xe4ecf8][i]));
  let hour=null,last=0;
  const simple=(target,color,scale)=>{
    srgb.copy(color).convertLinearToSRGB();
    target[0]=srgb.r*scale;target[1]=srgb.g*scale;target[2]=srgb.b*scale;
  };
  return (s,time)=>{
    let i=1;
    while(i<day.length-1&&day[i][0]<s)i++;
    const [from,a,early]=day[i-1],[to,b,late]=day[i],t=clamp((s-from)/(to-from),0,1);
    for(const key of colors)now[key].lerpColors(a[key],b[key],t);
    for(const key of ['fog','power','fill'])now[key]=mix(a[key],b[key],t);
    // A mission may let the day pass faster. The sky turns red at sunset.
    const goal=weather.hour??mix(early,late,t);
    hour=hour===null||Math.abs(goal-hour)<.01?goal:hour+(goal-hour)*(1-Math.exp(-4*clamp(time-last,0,.2)));
    last=time;
    if(weather.hour!==null){
      const gold=clamp((hour-14)/1.6,0,1),red=clamp((hour-15.2)/1.8,0,1);
      for(const key of colors)now[key].lerp(golden[key],gold).lerp(dusk[key],red);
      now.power=mix(mix(now.power,golden.power,gold),dusk.power,red);
      now.fill=mix(mix(now.fill,golden.fill,gold),dusk.fill,red);
    }
    weather.now=hour;
    sunAt(hour,now.dir);
    const mist=weather.fog;
    now.air.lerp(srgb.setHex(0xe3eaf3),mist*.7);
    scene.background.copy(now.air);
    scene.fog.color.copy(now.air);
    scene.fog.density=now.fog+.062*mist;
    if(dome){
      dome.material.color.copy(now.dome).multiplyScalar(1.3).lerp(now.air,mist);
      // From the plateau the other mountains lie lower.
      const high=clamp((s-40)/50,0,1);
      dome.children.forEach((ridge,k)=>{
        ridge.position.y=-high*(8+k*4);
        ridge.material.emissive.copy(now.air).multiplyScalar(.1+.6*mist);
      });
    }
    sun.color.copy(now.sun);
    sun.intensity=now.power*(1-.55*mist);
    sun.position.copy(sun.target.position).add(now.dir);
    skyLight.color.copy(now.above);
    skyLight.groundColor.copy(now.below);
    skyLight.intensity=now.fill*(1+.12*mist);
    const {x,y,z}=walker.position;
    flakes(x,y,z,time,.35+.5*mist+weather.gust,weather.gust,weather.way);
    if(renderer.tint){
      simple(renderer.tint,now.cpu,1.02);
      simple(renderer.air,now.air,255);
    }
  };
}
