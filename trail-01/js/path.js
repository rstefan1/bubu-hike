import { APUSENI_ROUTE as route, APUSENI_TRAIL as trail } from './route-data.js';
import { APUSENI_MISSIONS as plan } from './missions-data.js';

export const stops = [8, 92, 206, 294, 390, 458];
export const stations = route.stations;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const center = s => 3.7*Math.sin(s*.073-1) + 2.5*Math.sin(s*.128-2);
export const segment = s => clamp(stops.filter(d=>s>=d).length-1, 0, stops.length-2);
const fraction = (s,i) => clamp((s-stops[i])/(stops[i+1]-stops[i]),0,1);

export function biome(s) {
  const i = segment(s);
  return route.segments[i].biomes.filter(([t])=>t<=fraction(s,i)).at(-1)[1];
}
export function altitude(s) {
  const i = segment(s), t = fraction(s,i);
  const {altitudes,points} = trail.profile;
  let a = 0, y = altitudes[i];
  for (const [b,h] of [...points[i],[1,altitudes[i+1]]]) {
    if(t<=b) return y+(h-y)*(t-a)/(b-a);
    a=b;
    y=h;
  }
}
export function height(s,x=center(s)) {
  const d=x-center(s), side=Math.max(0,Math.abs(d)-2);
  return (altitude(s)-1280)*.087 + Math.sin(s*.26)*.23
    + Math.min(side**1.65*.054,7)*(1.1*Math.sin(x*.17+s*.1)+.72)
    + .048*Math.sin(2*x+s)*Math.sin(s*1.6);
}

export const tasks = stations.flatMap(({id},i)=>{
  const visit = {...plan.stations[id], s:stops[i], i};
  const travel = plan.travel.filter(m=>m.segment===i).map(m=>({
    ...m, i, s:stops[i]+(stops[i+1]-stops[i])*(m.from+m.to)/2
  }));
  return [visit,...travel];
});
