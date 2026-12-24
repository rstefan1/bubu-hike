import {profile} from '../../mountain/three/profile.js';
import {CEAHLAU_ROUTE as route,CEAHLAU_TRAIL as trail} from './route-data.js';
import {CEAHLAU_MISSIONS as plan} from './missions-data.js';

export const stops=[8,92,208,276,356];
export const {stations,clamp,segment,biome,altitude}=profile(route,trail,stops);
export const tasks=stations.flatMap(({id},station)=>[
  {type:'station',station,config:plan.stations[id].config},
  ...plan.travel.filter(task=>task.segment===station)
]);
export const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export const mix=(a,b,t)=>a+(b-a)*t;
function along(list,s){
  let i=1;
  while(i<list.length-1&&list[i][0]<s)i++;
  const [a,p]=list[i-1],[b,q]=list[i];
  return mix(p,q,clamp((s-a)/(b-a),0,1));
}

// World -z is north. Below the waterfall the trail turns right, round the
// cliff. The stairs to the summit run straight.
const bends=s=>2.6*Math.sin(.06*s-.4)+1.2*Math.sin(.117*s+1.1);
export const center=s=>{
  const straight=ease(272,288,s)*(1-ease(348,362,s));
  return mix(bends(s),bends(280)+.05*(s-280),straight)+13*ease(88,116,s);
};

// The stairs: steep flights with three landings, where hikers can pass.
export const stairs={from:286,to:346},landings=[296,314,332];
const climb=[[-40,0],[14,0],[84,13],[101,13.4],[118,19.5],[134,20],[140,22.6],[153,23.2],[160,25],[198,32.4],[222,33],
  [268,34.6],[286,35.4],[293,38],[299,38],[311,42.3],[317,42.3],[329,46.6],[335,46.6],[346,50.4],[420,50.4]];
// Softened once, then only read.
const table=Array.from({length:920},(_,i)=>{
  const s=i/2-40;
  let sum=0;
  for(let k=-3;k<4;k++)sum+=along(climb,s+k*.6);
  return sum/7;
});
export const road=s=>{
  const i=clamp((s+40)*2,0,table.length-1.001),k=Math.floor(i);
  return mix(table[k],table[k+1],i-k);
};

// The Duruitoarea falls over the cliff left of the trail, the brook runs
// down beside it. x and s of the pool under the fall.
export const fall={x:center(92)-5.2,s:111,top:17};
export const brook={half:1.7,bank:4.4,from:-24,to:108,
  x:s=>mix(center(s)-along([[-24,10],[20,8.6],[60,8],[84,8.4]],s),fall.x,ease(78,100,s)),
  y:s=>road(s)-along([[0,.75],[84,.85],[100,1]],s)};
// Two brooks swollen by melting snow cross the trail, where there is no bridge.
export const fords=[{s:126,half:2.7},{s:146,half:2.7}].map(o=>({...o,y:road(o.s)-.5}));
export const surface=({s,y},d)=>y+Math.max(0,-d-5)*.42-Math.max(0,d-5)*.12;

// How much winter is left, from 0 in the valley to 1 near the top.
export const thaw=s=>.25*ease(112,150,s)+.75*ease(165,235,s);
export const reach=s=>{
  const on=ease(stairs.from-2,stairs.from+2,s)*(1-ease(stairs.to-2,stairs.to+2,s));
  const wide=Math.max(...landings.map(at=>1-ease(2.2,3.4,Math.abs(s-at))));
  return 3.12-1.75*on*(1-wide);
};
// Where the bears look for food, up the slope from the trail.
export const bears={s:184.5,d:-7.6};

const waves=(x,s)=>.5*Math.sin(x*.31+s*.13)+.34*Math.sin(x*.17-s*.29+1.3)+.2*Math.sin(x*.63+s*.41);
export function terrainHeight(s,x){
  const d=x-center(s),side=Math.abs(d),edge=Math.max(0,side-3.3),y=road(s);
  const high=ease(196,232,s);
  // Valley sides in the forest, an open crest that falls away higher up.
  const low=d<0?1-.75*(1-ease(100,112,s)):1;
  const cut=Math.max(...fords.map(o=>1-ease(5,13,Math.abs(s-o.s))));
  const hills=low*(d>0?1-.8*cut:1)*Math.min(9,edge**1.5*.1)*(.62+.4*Math.cos(x*.23+s*.15));
  const crest=ease(0,5,edge)*1.1*waves(x,s)+.5*ease(1,8,edge)-Math.max(0,side-9-2.5*waves(s,x))**1.25*mix(.24,.62,ease(270,330,s));
  let h=y+mix(hills,Math.max(-34,crest),high);
  // The cliff of the waterfall, left of the trail.
  const lift=ease(fall.s-1,fall.s+2.2,s)*(1-ease(152,182,s))*ease(5,9.5,-d);
  h=mix(h,Math.max(h,road(92)+fall.top+1.3*waves(x*1.7,s*1.6)*ease(0,6,Math.abs(x-fall.x)-3)),lift);
  if(s>brook.from&&s<brook.to){
    const off=Math.abs(x-brook.x(s));
    h=mix(Math.min(h,brook.y(s)-.5),h,ease(brook.half,brook.bank,off));
  }
  // The pool under the fall.
  h=mix(Math.min(h,brook.y(100)-.7),h,ease(.85,1.75,Math.hypot((x-fall.x)/5.2,(s-106)/5)));
  for(const ford of fords){
    if(Math.abs(s-ford.s)>8)continue;
    h=mix(Math.min(h,surface(ford,d)-.55),h,ease(ford.half-.4,ford.half+2.2+.3*waves(x,s),Math.abs(s-ford.s)));
  }
  // The hut and the visitor centre stand on level ground.
  const flat=ease(5,8,d)*(1-ease(19,24,d));
  h=mix(h,road(216)+.1,flat*ease(207,211,s)*(1-ease(224,230,s)));
  h=mix(h,road(8)+.05,flat*(1-ease(16,22,s)));
  // Beyond the summit the mountain drops away.
  if(s>370)h-=(s-370)**1.35*.4;
  return h;
}
// Bubu never walks under water. On the way back she wades across a brook.
export function height(s,x=center(s)){
  const h=terrainHeight(s,x);
  for(const ford of fords)if(Math.abs(s-ford.s)<6)return Math.max(h,surface(ford,x-center(s))-.14);
  return h;
}

// Nothing grows through the planks of the stairs.
export const swept=(s,x)=>s>stairs.from-1&&s<stairs.to+1&&Math.abs(x-center(s))<reach(s)+.6;
// Room for the stops, the water, the bears and everything Bubu looks at.
export function open(s,x){
  const d=x-center(s);
  if(Math.abs(d)<4.9||s>360||s<-3&&Math.abs(d)<9)return true;
  if(s<24&&d>0&&d<22)return true;
  if(s>brook.from&&s<brook.to&&Math.abs(x-brook.x(s))<brook.half+1.2)return true;
  if(s>74&&s<116&&d<0&&d>-24||s>82&&s<116&&d>0&&d<10)return true;
  if(fords.some(o=>Math.abs(s-o.s)<5.4))return true;
  if(s>164&&s<204&&d<0&&d>-27)return true;
  if(s>197&&s<232&&d>0&&d<22||s>204&&s<220&&d<0&&d>-19)return true;
  return s>284&&s<300&&d<-7&&d>-22;
}
