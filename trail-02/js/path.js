import {profile} from '../../mountain/three/profile.js';
import {lakeBed} from '../../mountain/three/landmarks.js';
import {PARANG_ROUTE as route,PARANG_TRAIL as trail} from './route-data.js';
import {PARANG_MISSIONS as plan} from './missions-data.js';

export const stops=[8,80,156,214,278,333,390,458];
export const {stations,clamp,segment,biome,altitude}=profile(route,trail,stops);
export const tasks=stations.flatMap(({id},station)=>[
  {type:'station',station,config:plan.stations[id].config},
  ...plan.travel.filter(task=>task.segment===station)
]);
export const alpine=true;
// Keep trees off the chairlift and hut clearings, and grass off the lumber.
// The giant clock lies on a level meadow.
export const dial={s:414.6,r:4.35};
export const open=(s,x)=>s<24||s>445||s>216&&s<276&&Math.abs(x-center(s))<13||Math.hypot(s-dial.s,x-center(dial.s))<11;
// Three clumps of flowers for each picture that Bubu takes.
export const flowerbeds=[[93,2.3],[97.5,-2.4],[102,2.5],[108,-2.4],[112.5,2.3],[117,-2.3],[122.5,2.4],[127,-2.3],[131.5,2.4],[137.5,-2.4],[142,2.4],[146.5,-2.3]].map(([s,d])=>({s,d}));
// Railings keep her on the narrow footbridge.
export const bridge={s:437};
export const reach=s=>3.12-1.82*clamp((4.9-Math.abs(s-bridge.s))/.9,0,1);
export const swept=(s,x)=>Math.abs(s-428.8)<4&&Math.abs(x-center(s)+2.75)<2||Math.hypot(s-dial.s,x-center(dial.s))<dial.r+.4||flowerbeds.some(o=>Math.hypot(s-o.s,x-center(o.s)-o.d)<.95);
export const center=s=>3.6*Math.sin(.072*s-.6)+1.55*Math.sin(.132*s);
export const lakes=[333,390].map(s=>({s,x:center(s)-15,y:road(s)-1.4}));

function road(s){
  // Compress the vertical scale for the walking camera, keeping the real
  // altitude for the HUD. The bridge and its approaches have a level deck.
  let h=altitude(s);
  // Stretch the approach and descent around one level work area.
  if(s>426&&s<458){
    const deck=altitude(426);
    if(s>441)h=deck+(altitude(458)-deck)*(s-441)/17;
    else h=deck;
  }
  return (h-1685)*.041;
}
const smooth=t=>t*t*(3-2*t);
export function height(s,x=center(s)){
  const d=x-center(s),edge=Math.max(0,Math.abs(d)-3);
  const ridge=clamp((altitude(s)-1920)/140,0,1)*clamp((288-s)/16,0,1);
  let y=road(s)+Math.min(11,edge**1.5*.16)*(.52+.46*Math.cos(x*.29+s*.19)-ridge*1.35);
  for(const lake of lakes)y=lakeBed(y,lake,x,s,d);
  if(s<23&&d<-3)y+=(road(13)-.6-y)*clamp(-d-3,0,1)*clamp((23-s)/3,0,1);
  const round=Math.hypot(s-dial.s,x-center(dial.s));
  if(round<8.4)y+=(road(dial.s)-y)*smooth(clamp((8.4-round)/3,0,1));
  // The lumber lies across a small level shelf on the sloping approach.
  if(s>424&&s<434){
    const along=clamp((5-Math.abs(s-429))/2,0,1);
    const across=clamp((8-Math.abs(x-center(429)+2.55))/3,0,1);
    y+=(road(429)-y)*along*across;
  }
  if(s>460&&Math.abs(d)<12)y+=(road(458)-y)*clamp((s-460)/3,0,1);
  return y;
}

// Bubu walks on the planks while the ground dips under the stream.
export function terrainHeight(s,x){
  return height(s,x)-.85*clamp(3.6-Math.abs(s-437),0,1);
}
