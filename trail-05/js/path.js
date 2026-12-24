import {profile} from '../../mountain/three/profile.js';
import {BUCEGI_ROUTE as route,BUCEGI_TRAIL as trail} from './route-data.js';
import {BUCEGI_MISSIONS as plan} from './missions-data.js';

export const stops=[8,108,180,284,456];
export const {stations,clamp,segment,biome,altitude}=profile(route,trail,stops);
export const tasks=stations.flatMap(({id},station)=>[
  {type:'station',station,config:plan.stations[id].config},
  ...plan.travel.filter(task=>task.segment===station)
]);
export const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export const mix=(a,b,t)=>a+(b-a)*t;

// World -z is north. The wind blows from the west, the left of the trail.
export const center=s=>{
  const calm=1-ease(12,24,s)*(1-ease(92,108,s));
  return calm*(2.6*Math.sin(.06*s-.4)+1.3*Math.sin(.117*s+1.1));
};

// The cable car climbs from one dock to the other. Nobody walks between them.
export const cliff={from:28.5,to:87.5};
export const docks=[{s:26,d:-4.4},{s:91,d:-4.4}];
// The drifts of deep snow after the Sphinx, then the flat field where the
// rescuers train.
export const drift={from:194,to:219};
export const exercise={s:247,half:14};
const hold=(s,at,half,run=5)=>1-ease(half,half+run,Math.abs(s-at));

const scale=.041,base=altitude(0);
const climb=s=>{
  const t=clamp((s-cliff.from)/(cliff.to-cliff.from),0,1);
  return mix(0,(altitude(cliff.to+3)-base)*scale,t**1.75);
};
const slope=s=>s<cliff.to?climb(s):Math.max(0,altitude(s)-base)*scale;
// Three waves of snow, for the sledge to leap over.
export const swells=[333,376.5,408];
const swell=s=>swells.reduce((y,at)=>y+1.05*Math.max(0,Math.cos(clamp((s-at)/5,-1,1)*Math.PI/2))**2,0);
export const road=s=>mix(slope(s),slope(exercise.s),hold(s,exercise.s,6))+swell(s);

// Rocks furred with rime. The feathers point at the wind: (d, s) towards it.
export const crags=[
  {s:119,d:1.4,wind:[-1,0]},
  {s:129,d:-1.2,wind:[-1,0]},
  {s:139,d:1,wind:[0,1]},
  {s:148.5,d:-1.3,wind:[0,1]},
  {s:158.5,d:1.3,wind:[1,0]},
  {s:168,d:-.6,wind:[1,0]}
];
export const sinks=crags.map(({s,d})=>({s,x:center(s)+d,r:1.05}));

// Half the width Bubu can walk on.
export function reach(s){
  if(s>cliff.from&&s<cliff.to)return 0;
  let wide=3.12;
  for(const o of crags)wide+=2*hold(s,o.s,2.6,4);
  // The sledge needs room to turn.
  wide+=2.7*ease(300,310,s)*(1-ease(436,446,s));
  return wide+2.9*hold(s,exercise.s,exercise.half-3,5);
}

// Keeps the camera out of the lower station while Bubu loads the cabin.
export function confine(camera){
  const s=-camera.z;
  if(s>10&&s<21)camera.x=Math.max(camera.x,center(s)-3.3);
}

const waves=(x,s)=>.5*Math.sin(x*.31+s*.13)+.34*Math.sin(x*.17-s*.29+1.3)+.2*Math.sin(x*.63+s*.41);
export function height(s,x=center(s)){
  const d=x-center(s),side=Math.abs(d),edge=Math.max(0,side-Math.max(3.3,reach(s)));
  const y=road(s);
  const valley=1-ease(26,40,s),plateau=ease(cliff.to-3,cliff.to+3,s);
  const hills=Math.min(8,edge**1.5*.12)*(.62+.4*Math.cos(x*.23+s*.15));
  // The walls of Caraiman and Jepii stand on both sides of the cable car.
  const crag=.82+.18*Math.sin(s*.47)*Math.cos(s*.19+d*.27)+.1*Math.sin(d*.9+s*.8);
  const wall=Math.min(30,Math.max(0,d<0?side-14:side-9)*2.1)*crag;
  const gorge=Math.min(y+hills*.5+wall+.9*waves(x*2,s*2)*ease(1,6,side),Math.max(y,road(94)+4+3*waves(x,s)));
  // On the plateau the snow lies in long, soft waves.
  let open=y+ease(0,9,edge)*(1.1*waves(x,s)+.4)+ease(8,30,edge)*2.6*(.5+.5*Math.sin(x*.09+s*.05));
  // Steep slopes with a cornice, left of the avalanche stop.
  const lee=ease(281,291,s)*(1-ease(306,322,s))*ease(11,22,-d);
  open+=9*lee;
  if(s>stops[4]+9)open+=Math.min(7,(s-stops[4]-9)*.35);
  return mix(mix(gorge,y+hills,valley),open,plateau);
}
// Where the snow is untouched: in the drifts and under the cable car.
export const fresh=s=>ease(drift.from-3,drift.from+1,s)*(1-ease(drift.to-1,drift.to+3,s))+
  ease(cliff.from-1,cliff.from+2,s)*(1-ease(cliff.to-3,cliff.to+1,s));

// Room for the stations, the rocks and everything Bubu looks at.
export function open(s,x){
  const d=x-center(s);
  if(Math.abs(d)<4.8)return true;
  if(s<32&&d<0&&d>-18)return true;
  if(s<14&&d>0&&d<15)return true;
  if(s>22&&s<98&&Math.abs(d)<10)return true;
  if(s>96&&s<118&&d<0||s>168&&s<196&&d<0)return true;
  if(Math.abs(s-exercise.s)<exercise.half+3&&Math.abs(d)<9)return true;
  return s>stops[4]-13&&d<17||Math.abs(d)<reach(s)+1.5;
}
