import * as T from '../../mountain/three/vendor/three.module.min.js';
import {paint,random} from '../../mountain/three/shared/art.js?v=20261219-6';
import {ease} from './path.js';
import {daylight,looks,headlamp} from '../../mountain/three/sky.js';

// Two days in May: the climb from the morning to the evening at the hut, then
// the night and the sunrise over the plain of Moldova, right of the trail.
headlamp.ahead=1.05;
const {night,late,dawn}=looks;
const day={...looks.day,power:2.9,fill:1.95,fog:.0145,haze:.12};
const golden={...looks.golden,power:2.8,fill:1.6,haze:.5};
// In May the sun comes up in the north-east.
const glow={...looks.glow,dir:[19,10,-12]},sunrise={...looks.sunrise,dir:[20,11,-12],power:3};
const sunrisePoint=[179,-65];
const hours=[[0,day],[140,day],[186,golden],[209,golden],[220,night],[236,late],[262,late],
  [280,dawn],[318,glow],[350,sunrise]];
const sky=daylight(hours,sunrisePoint);

// Seen from above: woods, meadows and villages under strips of morning mist.
function valleys(scene){
  const map=paint(1024,1024,c=>{
    c.fillStyle='#8fa06c';
    c.fillRect(0,0,1024,1024);
    const spot=(color,r,x=random()*1024,y=random()*1024)=>{
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(.6,color+'c0');g.addColorStop(1,color+'00');
      c.fillStyle=g;
      c.fillRect(x-r,y-r,2*r,2*r);
    };
    for(let i=0;i<260;i++)spot(['#5f7a52','#4f6c4c','#a7b178','#c2bd84','#6d8558'][i%5],14+random()*46);
    c.strokeStyle='#c9dde4';
    c.lineWidth=5;
    for(const [x,y] of [[250,1024],[760,0]]){
      c.beginPath();
      c.moveTo(x,y);
      c.bezierCurveTo(x+130,700,x-190,330,x+40,1024-y);
      c.stroke();
    }
    for(let i=0;i<150;i++){
      c.fillStyle=i%2?'#e9dcc6':'#b5674c';
      c.fillRect([250,520,790][i%3]+(random()-.5)*150,[640,230,720][i%3]+(random()-.5)*110,3,3);
    }
    for(let i=0;i<150;i++){
      const a=random()*7,r=150+random()**.7*380;
      spot('#f7f1ea',26+random()*50,512+r*Math.cos(a),512+r*Math.sin(a)*.94);
    }
  });
  const floor=new T.Mesh(new T.CircleGeometry(185,48),new T.MeshBasicMaterial({map,fog:false}));
  floor.rotation.x=-Math.PI/2;
  scene.add(floor);
  return floor;
}
// The shadow of the mountain over the valleys. From the summit it looks like a
// pyramid with its tip on the horizon, exactly opposite the sun.
function pyramid(scene){
  const [x,z]=sunrisePoint,l=-Math.hypot(x,z)/70,away=[x/l,z/l],shape=new T.BufferGeometry();
  const at=(wide,y)=>[away[0]-away[1]*wide,y,away[1]+away[0]*wide];
  shape.setAttribute('position',new T.Float32BufferAttribute([...at(-.95,-42),...at(.95,-42),...at(0,2.5)],3));
  const shadow=new T.Mesh(shape,new T.MeshBasicMaterial({color:0x35406e,transparent:true,opacity:.42,fog:false,depthWrite:false,side:T.DoubleSide}));
  scene.add(shadow);
  return shadow;
}
export function ceahlauSky(world){
  const {dome,scene}=world,relight=sky(world),ridges=dome?.children,floor=dome&&valleys(scene),shadow=dome&&pyramid(scene);
  return (s,time,camera)=>{
    relight(s,time,camera);
    if(!dome)return;
    // Ceahlău stands alone: from its top the other mountains lie far below.
    const up=ease(120,205,s),top=ease(270,335,s);
    // Only the last range still rises to the skyline.
    ridges.forEach((ridge,k)=>{
      ridge.position.y=-(6+3*k)*up-[30,24,12][k]*top;
      ridge.material.emissive.multiplyScalar(1-[.5,.3,.1][k]*top);
    });
    shadow.visible=s>338;
    shadow.position.copy(camera.position);
    floor.visible=top>0;
    floor.position.copy(camera.position);
    floor.position.y-=64-24*top;
    floor.material.color.copy(scene.background).multiplyScalar(1.06);
  };
}
