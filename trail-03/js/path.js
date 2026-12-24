import {profile} from '../../mountain/three/profile.js';
import {lakeBed} from '../../mountain/three/landmarks.js';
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
// The little mountain that Bubu plants beside the trail.
export const garden={s:58,d:7.6,r:5.4,h:3};
const nearGarden=(s,x)=>Math.hypot(s-garden.s,x-center(garden.s)-garden.d);
// Where loose stones cross the last climb.
export const gullies=[[398.4,406.2],[418.3,427.8],[440.1,450.6]];
export const swept=(s,x)=>gullies.some(([a,b])=>s>a-2.6&&s<b+2.6&&Math.abs(x-center(s))<9)||nearGarden(s,x)<garden.r+.2;
// Room for the park entrance, the little mountain and the lake shores.
export const open=(s,x)=>s<22||nearGarden(s,x)<garden.r+3.2||(s>36&&s<garden.s&&Math.abs(x-center(garden.s)-garden.d)<7.5)||(Math.abs(x-center(s))<7.2&&s<82)||(s>66&&x<center(s));
export const center=s=>3.3*Math.sin(.069*s-.9)+1.7*Math.sin(.127*s+.6);
const road=s=>(altitude(s)-1630)*.041;

// Lacul Bucura lies beside two stops: the trail comes back to it at dusk.
export const lakes=[[84,15,9,14],[160,19,14,23],[228,15,9,15],[298,19,14,20]]
  .map(([s,side,w,l])=>({s,w,l,x:center(s)-side,y:road(s)-1.4}));

export function height(s,x=center(s)){
  const d=x-center(s),edge=Math.max(0,Math.abs(d)-3);
  // The valley closes in as a cirque, then falls away on both sides of the crest.
  const crest=clamp((s-392)/26,0,1);
  let y=road(s)+Math.min(11,edge**1.5*.16)*(.55+.42*Math.cos(x*.27+s*.17)-crest*1.62);
  const near=nearGarden(s,x);
  if(near<garden.r+3){
    y+=(road(s)-y)*clamp((garden.r+3-near)/2.4,0,1);
    // A cone with a rounded top.
    y+=garden.h*Math.max(0,1-Math.sqrt((near/garden.r)**2+.012)+.006);
  }
  for(const lake of lakes)y=lakeBed(y,lake,x,s,d);
  // The tents need level ground.
  if(d>4&&s>296&&s<318){
    const flat=clamp((d-4)/2,0,1)*clamp((s-296)/3,0,1)*clamp((318-s)/3,0,1)*clamp((17-d)/4,0,1);
    y+=(road(303)+.1-y)*flat;
  }
  // Beyond the summit the mountain drops away.
  if(s>467)y-=(s-467)**1.4*.34;
  return y;
}

// The mountain has a skin of its own, so the ground stays just below it.
export const terrainHeight=(s,x=center(s))=>height(s,x)-.45*clamp((garden.r+.35-nearGarden(s,x))/.7,0,1);
