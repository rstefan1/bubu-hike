import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,paint} from '../../mountain/three/shared/art.js?v=20261219-6';
import {label} from '../../mountain/three/landmarks.js';
import {beech,spruceSapling,dwarfPine,alpineMeadow} from './plants.js';

const wood=0x7a4524;
const plants=[
  {name:'Fag',make:beech,scale:.98},{name:'Molid',make:spruceSapling,scale:.95},
  {name:'Jneapăn',make:dwarfPine,scale:.98},{name:'Pajiște alpină',make:alpineMeadow,scale:1}
];
const heights=['până la 1300 m','1300 – 1800 m','1800 – 2200 m','peste 2200 m'];
const tones=['#6da43a','#2f6b43','#5f9455','#b7c46a'];

// The mountain in section, one glowing belt per board. The answer paints it.
function chart(band,solved){
  return paint(640,448,c=>{
    const sky=c.createLinearGradient(0,0,0,448);
    sky.addColorStop(0,'#a9d9f2');
    sky.addColorStop(1,'#f5f0d6');
    c.fillStyle=sky;
    c.fillRect(0,0,640,448);
    const edge=y=>250*(y-26)/422;
    for(let i=0;i<4;i++){
      const low=448-i*105,high=i===3?26:343-i*105;
      c.beginPath();
      c.moveTo(250-edge(low),low);
      c.lineTo(250-edge(high),high);
      c.lineTo(250+edge(high),high);
      c.lineTo(250+edge(low),low);
      c.closePath();
      const known=i<band||(i===band&&solved);
      c.fillStyle=known?tones[i]:i===band?'#ffd84d':'#9ba5a6';
      c.fill();
      c.lineWidth=5;
      c.strokeStyle='#fffdf0';
      c.stroke();
      const middle=(low+high)/2+(i===3?26:0);
      c.fillStyle=known?'#ffffff':'#26352c';
      c.textAlign='center';
      c.font='bold '+(known?44:76)+'px sans-serif';
      if(known)c.fillText(i===3?'Pajiște':plants[i].name,250,middle+12,i===3?120:300);
      else if(i===band)c.fillText('?',250,middle+27);
      c.fillStyle='#1b3a31';
      c.textAlign='right';
      c.font='bold '+(i===band?40:26)+'px sans-serif';
      if(i===band)c.fillText(heights[i],628,Math.min(low-34,middle+14),250);
    }
  });
}

export function vegetation(f,{boards}){
  const spots=boards.map(({s,band,ask,hint},i)=>{
    const side=i%2?-1:1;
    const stand=f.at(s+4.3,side*3.7,'');
    const p=stand.model;
    p.rotation.y=-side*.36;
    for(const d of [-1,1])cylinder(p,wood,d*1.28,1.2,-.06,.085,.1,2.6);
    box(p,wood,0,1.85,0,3,2.14,.13,.04);
    box(p,0x9b5c2f,0,3,0,3.25,.13,.42).rotation.x=.18;
    const faces=[false,true].map(done=>mesh(p,new T.MeshBasicMaterial({map:chart(band,done)}),new T.PlaneGeometry(2.8,1.96),0,1.85,.075));
    // The right plant and two others stand in small marked beds.
    const others=plants.map((_,k)=>k).filter(k=>k!==band);
    const list=[others[i%3],others[(i+1)%3]];
    list.splice([1,2,0,1][i],0,band);
    const places=[[s,-2.6],[s,2.6],[s+4.4,-side*2.6]];
    const beds=list.map((kind,j)=>{
      const {name,make,scale}=plants[kind];
      const o=f.at(places[j][0],places[j][1],name,kind===3?1.45:kind===2?1.85:3.1,1.6);
      o.correct=kind===band;
      make(group(o.model));
      o.model.children.at(-1).scale.setScalar(scale);
      for(let k=0;k<11;k++){
        const a=k*Math.PI*2/11;
        ball(o.model,k%2?0x9d9a92:0x84827b,1.12*Math.cos(a),.03,1*Math.sin(a),.2,.15,.17).rotation.y=a;
      }
      box(o.model,0xf6e7be,0,.33,1.14,1.12,.34,.05);
      const tag=group(o.model,0,.33,1.17);
      label(tag,name,1.24,.31,0,0);
      tag.children[0].material.color.set(0x44301c);
      return o;
    });
    f.tall.push(stand,...beds);
    return {beds,faces,ask,hint,s};
  });
  f.refresh=()=>{
    const n=f.state.step,spot=spots[n];
    spots.forEach(({faces},i)=>faces.forEach((o,j)=>{o.visible=(i<n)===!!j;}));
    f.set(spot.ask,spot.beds,spot.s+4.4,n+'/'+spots.length);
  };
  f.interact=o=>{
    if(!o.correct)return f.miss(spots[f.state.step].hint);
    f.next(spots.length);
  };
  f.settle=()=>spots.forEach(({faces})=>{faces[0].visible=false;faces[1].visible=true;});
}
