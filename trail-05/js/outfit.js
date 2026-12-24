import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,mat,line,cloth,paint,ball,box,cylinder,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {hatLook} from '../../mountain/js/gear/gear.js';

// Bubu's winter clothes: the knitted hat in the colour chosen on the gear
// page, a scarf, and the snowshoes she puts on after the Sphinx.
export const wardrobe={warm:null,shoes:null};

function knit(main,shade){
  const map=paint(256,128,c=>{
    c.fillStyle=main;
    c.fillRect(0,0,256,128);
    for(let x=0;x<256;x+=16)for(let y=0;y<128;y+=9){
      c.strokeStyle=shade;
      c.lineWidth=2.4;
      c.beginPath();
      c.moveTo(x,y);c.lineTo(x+8,y+7);c.lineTo(x+16,y);
      c.stroke();
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return mat(0xffffff,map);
}
function hat(head,{main,shade}){
  const p=group(head,0,.86,.26);
  p.rotation.x=-.34;
  p.scale.z=1/.75;
  const points=[[.478,-.1],[.485,0],[.47,.12],[.43,.25],[.35,.37],[.22,.455],[.08,.49],[.001,.492]].map(v=>new T.Vector2(...v));
  const dome=mesh(p,knit(main,shade),new T.LatheGeometry(points,40));
  dome.scale.z=.8;
  const cuff=[[.47,-.12],[.52,-.115],[.54,-.06],[.54,.04],[.515,.095],[.47,.1]].map(v=>new T.Vector2(...v));
  const ribs=new T.LatheGeometry(cuff,96),pos=ribs.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),k=1+.022*Math.cos(Math.atan2(z,x)*32);
    pos.setXYZ(i,x*k,pos.getY(i),z*k);
  }
  ribs.computeVertexNormals();
  mesh(p,mat(shade,cloth),ribs).scale.z=.8;
  const tuft=mat(0xf8f5ee,cloth);
  for(let i=0;i<22;i++){
    const y=1-2*(i+.5)/22,r=Math.sqrt(1-y*y),a=i*2.4;
    ball(p,tuft,.075*r*Math.cos(a),.565+.075*y,.075*r*Math.sin(a),.075);
  }
}
function scarf(body){
  const p=group(body),wool=mat(0xe9b13a,cloth),stripe=mat(0xfff3d2,cloth);
  const ring=mesh(p,wool,new T.TorusGeometry(.535,.092,12,40),0,.6,.24);
  ring.scale.set(1.02,.94,1.25);
  const tails=group(p,.36,1.02,.12);
  for(const [turn,long] of [[.12,.86],[.42,.7]]){
    const tail=group(tails);
    tail.rotation.y=turn;
    for(let i=0;i<9;i++){
      const t=i/9,part=box(tail,i%3===2?stripe:wool,.05*t,.11*Math.sin(t*2.6),-long*t-.04,.2,.05,long/9+.012,.02);
      part.rotation.x=.24-.5*t;
    }
    for(let i=-2;i<3;i++)cylinder(tail,stripe,.05+i*.038,.05,-long-.07,.011,.008,.11,5).rotation.x=1.7;
  }
  return tails;
}
// A snowshoe seen from above is an oval: frame, webbing, binding.
export function snowshoe(p,color=0xd7372d){
  const frame=[];
  for(let i=0;i<=28;i++){
    const a=i/28*Math.PI*2,z=-Math.cos(a)*.78;
    frame.push([.24*Math.sin(a)*(1+.18*Math.cos(a)),.05+.1*Math.max(0,-z-.45),z]);
  }
  line(p,color,frame,.026,56);
  const deck=mesh(p,0x2a2f3a,new T.SphereGeometry(1,24,8),0,.05,0);
  deck.scale.set(.2,.012,.66);
  for(let i=-3;i<4;i++)box(p,0x9aa6b5,0,.062,i*.16,.36-.02*Math.abs(i),.014,.03);
}

export function dress(bubu,{started}){
  const warm=wardrobe.warm=group(bubu.root),head=bubu.antennae.parent;
  // The hat follows her head, the scarf her body.
  const cap=group(head),neck=group(bubu.body);
  hat(cap,hatLook());
  const tails=scarf(neck);
  wardrobe.tails=tails;
  for(const p of [cap,neck,warm])p.visible=started;
  wardrobe.wear=()=>{cap.visible=neck.visible=true;};
  neck.remove(tails);
  batch(neck);
  neck.add(tails);
  batch(tails);
  batch(cap);
  const shoes=wardrobe.shoes=[-1,1].map(d=>{
    const p=group(bubu.root,d*.42,0,.02);
    p.rotation.y=d*.05;
    snowshoe(p);
    batch(p);
    p.visible=false;
    return p;
  });
  wardrobe.walk=(time,moving,wind=0)=>{
    tails.rotation.set(.08*Math.sin(time*2.4)+(moving?.12*Math.sin(time*9):0)-.25*wind,.5*wind,.1*Math.sin(time*1.7));
    shoes.forEach((p,i)=>{
      const step=moving?Math.sin(time*13+i*Math.PI):0;
      p.position.set((i*2-1)*.42,.03+.13*Math.max(0,step),.02+(moving?.22*Math.cos(time*13+i*Math.PI):0));
      p.rotation.x=-.12*Math.max(0,step);
    });
  };
}
export const buckle=on=>wardrobe.shoes?.forEach(p=>{p.visible=on;});
