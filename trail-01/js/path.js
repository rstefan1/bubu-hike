import {profile} from '../../mountain/three/profile.js';
import { APUSENI_ROUTE as route, APUSENI_TRAIL as trail } from './route-data.js';
export {tasks} from './missions-data.js';

export const stops = [8, 92, 206, 294, 390, 458];
export const center = s => 3.7*Math.sin(s*.073-1) + 2.5*Math.sin(s*.128-2);
const ease=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
export const {stations,clamp,segment,biome,altitude}=profile(route,trail,stops);
const deck=(altitude(84)-1280)*.087;
// The rims stay outside the walking corridor. Both terrain meshes and the
// water animation use the same profile, including in software rendering.
export const sinks=[[153,-1],[169,1],[187,-1]].map(([s,side])=>({
  s,side,x:center(s)+side*4.05,r:1.88
}));
// The brook of the Ponor meadow: out of the ground at the izbuc, back into it
// at the ponor.
export const brook={from:93.5,to:127,half:1.3,
  x:s=>center(s)-5+.3*Math.sin(s*.4),
  y:s=>(1130-1280)*.087-.62-.018*(s-93)};
// The sinkhole under the balconies opens on the left, wider farther away.
export const rim=4.1;
function drop(s,d){
  const off=-d-rim;
  if(off<=0||s<160||s>254)return 0;
  const half=12+.95*off;
  return (1-ease(half-4,half+3,Math.abs(s-207)))*(ease(0,3.2,off)*24+off*.3);
}
// No grass or stones where the water flows, or on the cliff.
export const swept=(s,x)=>drop(s,x-center(s))>.4||s>brook.from-1.5&&s<brook.to+2.5&&Math.abs(x-brook.x(s))<brook.half+.35;
export function height(s,x=center(s)) {
  const d=x-center(s);
  let y=ground(s,x,d)-drop(s,d);
  if(s>brook.from-4&&s<brook.to+5){
    const along=ease(brook.from-2,brook.from,s)*(1-ease(brook.to,brook.to+1,s)),off=Math.abs(x-brook.x(s));
    y+=(Math.min(y,brook.y(s)-.4)-y)*along*(1-ease(brook.half-.25,brook.half+1,off));
    // The ponor, a funnel among the rocks.
    const r=Math.hypot(s-brook.to,x-brook.x(brook.to));
    y+=(Math.min(y,brook.y(brook.to)-2.6)-y)*(1-ease(.5,2,r));
  }
  if(s>150&&s<190){
    for(const hole of sinks){
      const r2=((s-hole.s)**2+(x-hole.x)**2)/hole.r**2;
      if(r2<1)y-=1.48*(1-r2)**2;
    }
  }
  return y;
}
// Room for the wide missions, where no tree may stand.
export const open=(s,x)=>{
  const d=x-center(s);
  return s>49&&s<78&&Math.abs(d)<16||s>88&&s<132&&d<0&&d>-15||s>126&&s<143&&Math.abs(d)<7||s>309&&s<374&&Math.abs(d)<9||drop(s,d)>0;
};
function ground(s,x,d) {
  const side=Math.max(0,Math.abs(d)-2);
  // A level timber deck crosses the stream at 84 m.
  const blend=clamp((Math.abs(s-84)-2.5)/4,0,1);
  // Spread the steep drop across the approach to the Glăvoi clearing.
  const trailAltitude=s>359&&s<390?altitude(359)+(1010-altitude(359))*(s-359)/31:altitude(s);
  const road=(trailAltitude-1280)*.087 + Math.sin(s*.26)*.23;
  return road*blend+deck*(1-blend)
    + Math.min(side**1.65*.054,7)*(1.1*Math.sin(x*.17+s*.1)+.72)
    + blend*.048*Math.sin(2*x+s)*Math.sin(s*1.6);
}
