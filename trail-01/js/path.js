import {profile} from '../../mountain/three/profile.js';
import { APUSENI_ROUTE as route, APUSENI_TRAIL as trail } from './route-data.js';
export {tasks} from './missions-data.js';

export const stops = [8, 92, 206, 294, 390, 458];
export const center = s => 3.7*Math.sin(s*.073-1) + 2.5*Math.sin(s*.128-2);
export const {stations,clamp,segment,biome,altitude}=profile(route,trail,stops);
const deck=(altitude(84)-1280)*.087;
// The rims stay outside the walking corridor. Both terrain meshes and the
// water animation use the same profile, including in software rendering.
export const sinks=[[153,-1],[169,1],[187,-1]].map(([s,side])=>({
  s,side,x:center(s)+side*4.05,r:1.88
}));
export function height(s,x=center(s)) {
  const d=x-center(s);
  let y=ground(s,x,d);
  if(s>150&&s<190){
    for(const hole of sinks){
      const r2=((s-hole.s)**2+(x-hole.x)**2)/hole.r**2;
      if(r2<1)y-=1.48*(1-r2)**2;
    }
  }
  return y;
}
// Room for the wide missions, where no tree may stand.
export const open=(s,x)=>s>49&&s<78&&Math.abs(x-center(s))<16;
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
