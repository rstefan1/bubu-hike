import * as T from './vendor/three.module.min.js';
import {box,cylinder,mesh,paint} from './shared/art.js?v=20261219-6';

// Paint the lettering into the grain so it stays sharp even in CPU mode.
function board(name){
  const map=paint(1024,256,c=>{
    const oak=c.createLinearGradient(0,0,0,256);
    oak.addColorStop(0,'#bf7942');
    oak.addColorStop(.24,'#935029');
    oak.addColorStop(.77,'#733916');
    oak.addColorStop(1,'#a45726');
    c.fillStyle=oak;
    c.fillRect(0,0,1024,256);
    // Keep scenery generation independent of the number of signs.
    let seed=name.length*7+name.charCodeAt(0);
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<320;i++){
      const y=rand()*280-12,phase=rand()*6;
      c.beginPath();
      for(let x=0;x<=1024;x+=8){
        const wave=3*Math.sin(x*.019+phase)+6*Math.sin(x*.006+y*.02);
        const knot=16*Math.exp(-((x-730)**2/5100+(y-196)**2/1300));
        c.lineTo(x,y+wave+knot*Math.sign(y-196)+rand());
      }
      c.lineWidth=rand()*2.9;
      c.strokeStyle=i%3?'#3a170c22':'#ffd89c24';
      c.stroke();
    }
    for(let i=1;i<=5;i++){
      c.beginPath();
      c.ellipse(730,196,i*6,i*2,.09,0,2*Math.PI);
      c.strokeStyle='#46190655';
      c.stroke();
    }
    c.strokeStyle='#e2ab6a';
    c.lineWidth=5;
    c.strokeRect(16,16,992,224);
    c.font='bold 109px sans-serif';
    c.textAlign='center';
    c.textBaseline='middle';
    c.lineWidth=9;
    c.strokeStyle='#49210e';
    c.strokeText(name,512,134,835);
    c.fillStyle='#fff4cc';
    c.fillText(name,512,131,835);
  });
  return new T.MeshBasicMaterial({map});
}

export function signpost(p,name,dot,color=0xd22922){
  const post=0x724324,iron=0x454947;
  box(p,post,0,1.36,-.12,.235,2.96,.24,.02);
  box(p,iron,0,.22,-.12,.27,.54,.27);
  box(p,0xb7b2a1,0,.48,-.12,.28,.05,.28);
  box(p,0x522d1b,0,2.52,0,3.54,.97,.24,.065);
  box(p,0xc2834b,0,2.998,0,3.53,.042,.25,.016);
  mesh(p,board(name),new T.PlaneGeometry(3.42,.854),0,2.52,.123);
  for(const d of [-1,1]){
    cylinder(p,iron,1.515*d,2.52,.138,.073,.073,.023,16).rotation.x=Math.PI/2;
    cylinder(p,0xcdc6b3,1.515*d,2.52,.16,.047,.052,.04,6).rotation.x=Math.PI/2;
  }
  box(p,iron,0,1.59,.05,.71,.71,.075,.035);
  box(p,0xfffcf4,0,1.59,.1,.66,.66,.04);
  if(dot==='cross')for(const [w,h] of [[.18,.54],[.54,.18]])box(p,color,0,1.59,.135,w,h,.03);
  else if(dot)cylinder(p,color,0,1.59,.135,.21,.21,.03,24).rotation.x=Math.PI/2;
  else box(p,color,0,1.59,.135,.19,.63,.03);
}
