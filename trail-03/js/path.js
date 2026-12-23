import {profile} from '../../mountain/three/profile.js';
import {RETEZAT_ROUTE as route,RETEZAT_TRAIL as trail} from './route-data.js';
import {RETEZAT_MISSIONS as plan} from './missions-data.js';

export const stops=[8,84,160,228,300,382,462];
const hike=profile(route,trail,stops);
export const {stations,clamp,segment,altitude}=hike;
// The Pelegii valley is a dense spruce forest.
export const biome=s=>hike.biome(s)==='forest'?'spruce':hike.biome(s);
export const tasks=stations.flatMap(({id},station)=>[
  {type:'station',station,config:plan.stations[id].config},
  ...plan.travel.filter(task=>task.segment===station)
]);
export const alpine=true;
// Room for the park entrance, the vegetation boards and the lake shores.
export const open=(s,x)=>s<22||(Math.abs(x-center(s))<7.2&&s<82)||(s>66&&x<center(s));
export const center=s=>3.3*Math.sin(.069*s-.9)+1.7*Math.sin(.127*s+.6);
const road=s=>(altitude(s)-1630)*.041;

// Lacul Bucura lies beside two stops: the trail comes back to it at dusk.
export const lakes=[[84,15,9,14],[160,19,14,23],[228,15,9,15],[298,19,14,20]]
  .map(([s,side,w,l])=>({s,w,l,x:center(s)-side,y:road(s)-1.3}));

export function height(s,x=center(s)){
  const d=x-center(s),edge=Math.max(0,Math.abs(d)-3);
  // The valley closes in as a cirque, then falls away on both sides of the crest.
  const crest=clamp((s-392)/26,0,1);
  let y=road(s)+Math.min(11,edge**1.5*.16)*(.55+.42*Math.cos(x*.27+s*.17)-crest*1.62);
  for(const lake of lakes){
    const r=Math.hypot((x-lake.x)/lake.w,(s-lake.s)/lake.l);
    if(r<1.35&&d<-4){
      const blend=clamp((1.35-r)*3.5,0,1)*clamp((-d-4)/2,0,1);
      y+=(lake.y+(r-1)*6-y)*blend;
    }
  }
  // The tents need level ground.
  if(d>4&&s>296&&s<318){
    const flat=clamp((d-4)/2,0,1)*clamp((s-296)/3,0,1)*clamp((318-s)/3,0,1)*clamp((17-d)/4,0,1);
    y+=(road(303)+.1-y)*flat;
  }
  // Beyond the summit the mountain drops away.
  if(s>467)y-=(s-467)**1.4*.34;
  return y;
}
