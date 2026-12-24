import {profile} from '../../mountain/three/profile.js';
import {lakeBed} from '../../mountain/three/landmarks.js';
import {NERA_ROUTE as route,NERA_TRAIL as trail} from './route-data.js';
import {NERA_MISSIONS as plan} from './missions-data.js';

export const stops=[8,90,172,262,352,452];
export const {stations,clamp,segment,biome,altitude}=profile(route,trail,stops);
export const tasks=stations.flatMap(({id},station)=>[
  {type:'station',station,config:plan.stations[id].config},
  ...plan.travel.filter(task=>task.segment===station)
]);
export const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;

// The hanging bridge over the Nera, the road bridge over the Beu, the tunnels.
export const hanging={s:107,half:11.5},stone={s:272,half:4.6};
export const tunnels=[[179,191],[200,217]];
export const gorge=s=>ease(116,126,s)*(1-ease(219,234,s));

const bends=s=>3.1*Math.sin(.07*s-.55)+1.5*Math.sin(.128*s+.9);
// The path runs straight across the hanging bridge.
const [from,to]=[93,121];
export const center=s=>{
  const straight=ease(from-9,from,s)*(1-ease(to,to+9,s));
  if(!straight)return bends(s);
  return mix(bends(s),mix(bends(from),bends(to),(s-from)/(to-from)),straight);
};

const slope=s=>(altitude(s)-230)*.11+1.5*gorge(s);
const level=(y,s,{s:at,half})=>mix(slope(at),y,ease(half,half+5,Math.abs(s-at)));
export const road=s=>level(level(slope(s),s,hanging),s,stone);

function along(list,s){
  let i=1;
  while(i<list.length-1&&list[i][0]<s)i++;
  const [a,p]=list[i-1],[b,q]=list[i];
  return mix(p,q,clamp((s-a)/(b-a),0,1));
}
// Rivers follow the path. off(s) is the distance of their middle from it, to
// the right when positive, y(s) their surface.
const lakeY=road(352)-1.2;
export const nera={half:4.3,bank:8.3,from:-24,to:282,
  off:s=>along([[95,13],[119,-12],[236,-12],[262,-17],[284,-38]],s),
  y:s=>along([[0,-5.8],[107,-5.2],[172,-3],[225,-1.4],[262,.1]],s)};
export const beu={half:1.45,bank:3.3,from:262,to:464,
  off:s=>along([[262,-14],[282,10],[452,10],[463,-1]],s),
  y:s=>s<284?along([[262,.1],[272,road(272)-2.1],[284,road(284)-1.5]],s):
    s>330&&s<352?Math.min(road(s)-1.5,lakeY-.1):road(s)-1.5};
const across=(river,s,d)=>{
  const bend=(river.off(s+1)-river.off(s-1))/2;
  return Math.abs(d-river.off(s))/Math.hypot(1,bend);
};

export const lakes=[{s:352,w:9,l:12,x:center(352)+14.6,y:lakeY}];

const deck=({s:at,half},s)=>Math.abs(s-at)<half;
const near=(x,s)=>Math.abs(x-center(s))<3.6;
function land(s,x){
  const d=x-center(s),edge=Math.max(0,Math.abs(d)-3.3),g=gorge(s);
  const hills=Math.min(9,edge**1.5*.13)*(.62+.42*Math.cos(x*.23+s*.15));
  // In the gorge a limestone wall stands on the right, another beyond the river.
  const crag=.8+.2*Math.sin(s*.55)*Math.cos(s*.21+d*.3);
  const wall=d>0?Math.min(19,Math.max(0,d-3.7)*2.5)*crag:Math.min(17,Math.max(0,-d-17)*1.9)*crag;
  let y=road(s)+mix(hills,wall,g);
  if(s>nera.from&&s<nera.to)y=mix(nera.y(s)-1.1,y,ease(nera.half,nera.bank,across(nera,s,d)));
  if(s>beu.from&&s<beu.to+4)y=mix(Math.min(y,beu.y(s)-.55),y,ease(beu.half,beu.bank,across(beu,s,d)));
  for(const lake of lakes)y=lakeBed(y,lake,x,s,-d);
  // The pool under the waterfall.
  y=mix(Math.min(y,road(452)-1),y,ease(.8,1.2,Math.hypot((d+2.4)/9.2,(s-466.3)/5.4)));
  // Behind the last stop the valley closes round the waterfall.
  const back=s-(473-9*ease(9,14,Math.abs(d+2.4)));
  if(back>0)y+=Math.min(14,back*2.1)*(1+.1*Math.sin(x*.6));
  if(near(x,s)&&deck(stone,s))y-=.35;
  return y;
}
export function height(s,x=center(s)){
  if(near(x,s)&&deck(hanging,s))return road(s)-.55*Math.cos((s-hanging.s)/hanging.half*Math.PI/2)**2;
  if(near(x,s)&&deck(stone,s))return road(s);
  return land(s,x);
}
// Under a bridge the ground drops to the river bed.
export const terrainHeight=land;

// Half the width Bubu can walk on. It narrows gently, so she slides along.
export function reach(s){
  const bridge=1-ease(hanging.half,hanging.half+4,Math.abs(s-hanging.s));
  const vault=Math.max(...tunnels.map(([a,b])=>ease(a-3,a,s)*(1-ease(b,b+3,s))));
  return 3.12-1.55*bridge-.45*vault;
}
export const vault={half:3.5,top:5.1};
// Keeps the camera under the rock while it follows her through a tunnel.
export function confine(camera){
  const s=-camera.z;
  for(const [a,b] of tunnels){
    const k=ease(a-1.5,a+.3,s)*(1-ease(b-.3,b+1.5,s));
    if(!k)continue;
    camera.x=mix(camera.x,clamp(camera.x,center(s)-2.3,center(s)+2.3),k);
    camera.y=mix(camera.y,Math.min(camera.y,road(s)+vault.top-1),k);
  }
}

// Room around the stops, the big beech and everything Bubu looks at.
export function open(s,x){
  const d=x-center(s);
  if(Math.abs(d)<4.6||s>461||s<-2&&Math.abs(d)<9)return true;
  if(s<26&&d<0&&d>-15)return true;
  if(s>376&&s<446&&d<1&&d>-19)return true;
  if(s>338&&s<366&&d>0)return true;
  if(gorge(s)>.2&&d>-19&&d<9)return true;
  if(s>nera.from&&s<nera.to&&across(nera,s,d)<nera.bank)return true;
  return s>beu.from&&across(beu,s,d)<beu.bank;
}
