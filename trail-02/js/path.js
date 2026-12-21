import {profile} from '../../mountain/three/profile.js';
import {PARANG_ROUTE as route,PARANG_TRAIL as trail} from './route-data.js';
import {PARANG_MISSIONS as plan} from './missions-data.js';

export const stops=[8,80,156,214,278,333,390,458];
export const {stations,clamp,segment,biome,altitude}=profile(route,trail,stops);
export const tasks=stations.flatMap(({id},station)=>[
  {type:'station',station,config:plan.stations[id].config},
  ...plan.travel.filter(task=>task.segment===station)
]);
export const alpine=true;
export const center=s=>3.6*Math.sin(.072*s-.6)+1.55*Math.sin(.132*s);
export const lakes=[333,390].map(s=>({s,x:center(s)-15,y:road(s)-1.4}));

function road(s){
  // Compress the vertical scale for the walking camera, keeping the real
  // altitude for the HUD. The bridge and its approaches have a level deck.
  const blend=clamp((Math.abs(s-437)-4)/6,0,1);
  return ((altitude(s)-1685)*blend+(altitude(437)-1685)*(1-blend))*.041;
}
export function height(s,x=center(s)){
  const d=x-center(s),edge=Math.max(0,Math.abs(d)-3);
  const ridge=clamp((altitude(s)-1920)/140,0,1)*clamp((288-s)/16,0,1);
  let y=road(s)+Math.min(11,edge**1.5*.16)*(.52+.46*Math.cos(x*.29+s*.19)-ridge*1.35);
  for(const lake of lakes){
    const r=Math.hypot((x-lake.x)/10,(s-lake.s)/16);
    if(r<1.3&&d<-4){
      const blend=clamp((1.3-r)*4,0,1)*clamp((-d-4)/2,0,1);
      y+=(lake.y+(r-1)*7-y)*blend;
    }
  }
  if(s<23&&d<-3)y+=(road(13)-.6-y)*clamp(-d-3,0,1)*clamp((23-s)/3,0,1);
  if(s>460&&Math.abs(d)<12)y+=(road(458)-y)*clamp((s-460)/3,0,1);
  return y;
}

// Bubu walks on the planks while the ground dips under the stream.
export function terrainHeight(s,x){
  return height(s,x)-.85*clamp(3.6-Math.abs(s-437),0,1);
}
