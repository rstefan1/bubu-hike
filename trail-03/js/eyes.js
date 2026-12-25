import {animal} from '../../mountain/three/animals.js';
import {group,ball} from '../../mountain/three/shared/art.js?v=20261219-6';
import {headlamp} from './sky.js';
import {center,height} from './path.js';

const visits=[
  {s:317,d:4.9,ahead:5.6,kind:'fox',name:'O vulpe!',note:'Ochii ei au în spate un strat ca o oglindă. Așa vede noaptea.'},
  {s:333,d:-5,ahead:5.4,kind:'owl',name:'O bufniță!',note:'Vânează noaptea și aude cel mai mic foșnet din iarbă.'},
  {s:349,d:5.4,ahead:6.4,kind:'chamois',name:'O capră neagră!',note:'Paște pe stânci, unde se simte în siguranță.'},
  {s:366,d:-5,ahead:7,kind:'stag',name:'Un cerb!',note:'Îl privim de departe și îl lăsăm în pace.'}
];

export function nightEyes(f){
  const spots=visits.map(({s,d,ahead,kind})=>{
    // Bubu stops on the trail. The animal stays well off it.
    const o=f.at(s,0,'Salută în șoaptă',0,4.2);
    o.arrow.scale.setScalar(0);
    const flat=group(o.model);
    for(let i=0;i<5;i++)ball(flat,0x8c8a86,(i-2)*.62,.02,.35*Math.sin(i*2),.3,.07,.25);
    const at=s+ahead,x=center(at)+d,r=kind==='stag'?.8:.35;
    // Stand on the lowest ground under the paws, so nothing floats on a slope.
    const y=Math.min(...[-r,r].flatMap(u=>[height(at+u,x),height(at,x+u)]));
    // A narrow screen turns towards the animal, not the stop.
    o.lookX=x;
    const beast=animal(f.root,kind);
    beast.root.position.set(x,y,-at);
    beast.root.rotation.y=Math.atan2(center(s)-x,at-s);
    beast.shine.visible=true;
    return {o,at,x,beast,lit:0,met:false};
  });
  // Bubu's lamp points where she faces.
  const off=(spot,x,s)=>{
    const want=Math.atan2(spot.x-x,-(spot.at-s)),turn=want-f.heading;
    return Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)));
  };
  f.ready=o=>{
    const spot=spots[f.state.step];
    return spot&&spot.o===o&&spot.met;
  };
  f.refresh=()=>{
    const n=f.state.step,{o}=spots[n];
    spots.forEach(({beast,met},i)=>{
      beast.root.visible=i<=n;
      beast.show(i<n||met);
    });
    o.arrow.visible=false;
    f.set('',[o],o.s+.8,n+'/4');
    o.arrow.visible=false;
  };
  f.tick=(x,s,dt)=>{
    const n=f.state.step,spot=spots[n];
    spots.forEach(({beast})=>beast.animate(f.time));
    const near=Math.hypot(spot.o.x-x,spot.o.s-s)<4.2;
    if(near&&!spot.met){
      spot.lit=off(spot,x,s)<.4?spot.lit+dt:0;
      if(spot.lit>.35){
        spot.met=true;
        spot.beast.show(true);
        headlamp.target=spot.beast.head();
        f.sound('twinkle');
        if(visits[n].kind==='owl')f.sound('owl',{delay:.7,gain:.6,pan:.5*Math.sign(visits[n].d)});
        f.say(visits[n].name+' '+visits[n].note,6);
      }
    }
    f.guide=near?'':'↑ '+Math.ceil(Math.max(1,spot.o.s-s))+' m';
    f.instruction=spot.met?'Salut‑o în șoaptă și mergem mai departe.':
      near?'Doi ochi strălucesc în '+(visits[n].d>0?'dreapta':'stânga')+'! Întoarce‑te spre ei, cu lumina frontalei.':
      'Frontala luminează încotro merge Bubu. Caută ochi care strălucesc.';
    if(spot.met&&(visits[n].kind==='stag'))f.instruction='Salută‑l în șoaptă și mergem mai departe.';
  };
  f.animateScenery=time=>spots.forEach(({beast})=>beast.animate(time));
  f.interact=()=>{
    headlamp.target=null;
    f.next(4);
  };
  f.settle=()=>spots.forEach(({beast})=>{
    beast.root.visible=true;
    beast.show(true);
  });
}
