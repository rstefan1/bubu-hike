import {group,ball,cylinder,detail,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {squirrel} from './squirrel.js';
import {center,terrainHeight,ease} from './path.js';

// Tomiță goes the same way through the trees. He waits beside the trail in
// ten places. Whoever comes close finds him, then he leaps on ahead. The
// last stop reads how many times he was found (see travertine-mission.js).
export const album='hike/trail-04/tomita';
export const spots=[
  [28,-4.1,'stump','Veverițele ascund alune în multe locuri, ca să aibă iarna.'],
  [62,-4.1,'log','Coada stufoasă îl ajută să-și țină echilibrul.'],
  [87,-3.9,'stone','Toamna îi cresc smocuri de păr pe urechi.'],
  [129,3,'stone','Se cațără și cu capul în jos: își întoarce labele din spate.'],
  [195,-2.8,'stone','Nu doarme toată iarna: iese după mâncare în zilele blânde.'],
  [231,-3.9,'log','Uneori pune ciuperci la uscat pe crengi, pentru iarnă.'],
  [283,-4.1,'stump','Din semințele uitate de veverițe cresc copaci noi.'],
  [330,-4.1,'log','Cuibul lui e o minge de crenguțe și frunze, sus în copac.'],
  [374,-4.1,'stump','Veverița e ocrotită: o privim, nu o prindem și nu o hrănim.'],
  [441,-4,'log','Mănâncă alune, jir, ghinde și semințe din conuri.']
];
function seat(p,kind,side){
  if(kind==='stump'){
    cylinder(p,0x6f4b31,0,.2,0,.42,.55,.75);
    cylinder(p,0xc99b66,0,.585,0,.4,.4,.03);
    for(let i=0;i<4;i++)ball(p,0x5c8a30,.5*Math.cos(i*1.5),.05+.08*(i%2),.5*Math.sin(i*1.5),.2,.13,.18);
    return .6;
  }
  if(kind==='log'){
    const log=cylinder(p,0x6f4b31,0,.25,0,.27,.31,2.7);
    log.rotation.set(Math.PI/2,0,side*.12);
    for(let i=0;i<5;i++)ball(p,i%2?0x5c8a30:0x7da03f,.05*i-.1,.47,-1+i*.5,.17,.07,.24);
    return .53;
  }
  ball(p,0xaaa495,0,.12,0,.62,.42,.55);
  ball(p,0x938d80,.3,-.02,.3,.4,.3,.36);
  return .5;
}

export function createTomita(scene){
  const {root,nut,animate}=squirrel(scene,detail===0,detail===2);
  root.name='tomita';
  const preview=new URLSearchParams(location.search).has('preview');
  let found=[];
  try{
    const list=JSON.parse(localStorage.getItem(album)),hike=JSON.parse(localStorage.getItem('hike/trail-04/nera'));
    // A new hike starts a new count.
    if(hike?.index&&Array.isArray(list))found=list;
    else if(!preview)localStorage.removeItem(album);
  }catch{}
  const seats=spots.map(([s,d,kind])=>{
    const x=center(s)+d,y=Math.min(terrainHeight(s,x-.3),terrainHeight(s,x+.3)),p=group(scene,x,y,-s);
    const top=seat(p,kind,Math.sign(d));
    batch(p);
    p.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=detail>0;});
    return {s,d,x,y:y+top,p};
  });
  let at=-1,left=0,last=0,from=null;
  const next=s=>seats.findIndex((spot,i)=>!found.includes(i)&&spot.s>s-1.5);
  return ({s,x,time,viewing,sound,say})=>{
    const dt=Math.min(.14,Math.max(0,time-last));
    last=time;
    for(const spot of seats)spot.p.visible=spot.s>s-14&&spot.s<s+60;
    if(!from){
      const i=next(s);
      if(i!==at)at=i;
    }
    const spot=seats[at];
    root.visible=!!spot&&!viewing&&spot.s<s+48;
    if(!root.visible)return;
    if(from){
      // Off he goes: three leaps along the edge of the wood and up a trunk.
      left+=dt;
      const t=left/2.6,leaps=Math.min(1,t/.62),climb=ease(.62,1,t),side=Math.sign(spot.d);
      const run=spot.s+9.5*leaps,out=spot.x-center(spot.s)+side*(spot.d>0||spot.s>110&&spot.s<225?0:2.2)*leaps;
      const px=center(run)+out,floor=terrainHeight(run,px),base=from.y+(floor-from.y)*Math.min(1,leaps*3);
      root.position.set(px,base+Math.abs(Math.sin(leaps*Math.PI*3))*.95+climb*7,-run);
      root.rotation.set(climb?-1.35*Math.min(1,climb*5):0,Math.PI,0);
      nut.visible=false;
      animate(time,climb?.8:.35+.65*Math.abs(Math.sin(leaps*Math.PI*3)));
      if(t>=1)from=null;
      if(t>=1)at=next(s);
      return;
    }
    root.position.set(spot.x,spot.y,-spot.s);
    root.rotation.set(0,Math.atan2(x-spot.x,spot.s-s),0);
    nut.visible=at%2===0;
    animate(time,0);
    const near=Math.hypot(x-spot.x,s-spot.s);
    if(near<2.7){
      found.push(at);
      sound('squirrel');sound('sparkle');
      if(!preview)try{localStorage.setItem(album,JSON.stringify(found));}catch{}
      say('L-ai găsit pe Tomiță ('+found.length+' din '+spots.length+')! '+spots[at][3],5);
    }else if(s>spot.s+1.2||near<4.4&&s>spot.s-.2);
    else{
      if(near<8&&!found.length)say('Uite-l pe Tomiță, veverița! Apropie-te de el.',.3);
      return;
    }
    from=root.position.clone();
    left=0;
  };
}
