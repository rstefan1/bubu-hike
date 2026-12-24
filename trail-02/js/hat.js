import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,mat,cloth,paint,ball,line,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {hatLook} from '../../mountain/js/gear/gear.js';

// The hat chosen on the gear page. Bubu wears it all along the crest, but
// the wind may run away with it.
export const wardrobe={worn:null};

const round=detail=>detail?44:20;
function lathe(p,material,points,squash=1){
  const m=material.clone();
  m.side=T.DoubleSide;
  const o=mesh(p,m,new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),round(detail)));
  o.scale.z=squash;
  return o;
}
// The brim bends: up at the sides, down in front.
function bend(o,side,front){
  const pos=o.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),r=Math.hypot(x,z),out=Math.max(0,r-.4);
    pos.setY(i,pos.getY(i)+out*(side*(x/r)**2-front*Math.max(0,z/r)**2));
  }
  o.geometry.computeVertexNormals();
}
function woven(color,shade){
  const map=paint(256,256,c=>{
    c.fillStyle=color;c.fillRect(0,0,256,256);
    for(let y=0;y<16;y++)for(let x=0;x<32;x++){
      c.fillStyle=(x+y)%2?shade:'#ffffff55';
      c.fillRect(x*8+1,y*16+((x+y)%2?2:9),6,5);
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(4,2);
  return mat(0xffffff,map);
}
const crown=[[.43,0],[.425,.12],[.39,.25],[.31,.33],[.17,.34],[.001,.3]];
export function build(parent,{kind,main,shade}){
  const p=group(parent),fabric=mat(main,cloth),dark=mat(shade,cloth);
  if(kind==='cap'||kind==='bandana'){
    lathe(p,fabric,[[.47,-.06],[.47,.06],[.43,.2],[.33,.32],[.18,.385],[.001,.4]]);
    if(kind==='cap'){
      const peak=new T.CylinderGeometry(.47,.47,.03,24,1,false,-1.05,2.1);
      const o=mesh(p,dark,peak,0,-.02,.17);
      o.scale.set(1,1,1.15);o.rotation.x=.14;
      for(let i=0;i<6;i++){const a=i*Math.PI/3;line(p,dark,[[.47*Math.cos(a),.04,.47*Math.sin(a)],[.4*Math.cos(a),.25,.4*Math.sin(a)],[0,.405,0]],.007,8);}
      ball(p,dark,0,.4,0,.035,.02,.035);
    }else{
      for(let i=0;i<14;i++){const a=i*2.4,y=.06+.26*((i*5%14)/14),r=.475-.9*Math.max(0,y-.12)**1.35;ball(p,0xfff6e4,r*Math.cos(a),y,r*Math.sin(a),.03);}
      ball(p,dark,0,-.02,-.48,.08,.06,.06);
      for(const d of [-1,1]){const o=ball(p,fabric,d*.09,-.12,-.52,.05,.15,.018);o.rotation.z=d*.4;}
    }
  }else{
    const straw=kind==='straw',stuff=straw?woven(main,shade):fabric;
    lathe(p,stuff,kind==='bucket'?[[.46,0],[.42,.16],[.38,.29],[.3,.335],[.001,.35]]:crown);
    const wide=straw?.78:kind==='bucket'?.63:.68;
    const brim=lathe(p,stuff,kind==='bucket'?[[.45,.02],[.55,-.05],[wide,-.15],[wide-.01,-.17],[.45,-.01]]:[[.42,.01],[.55,0],[wide,.015],[wide+.005,-.005],[wide,-.02],[.55,-.03],[.42,-.02]]);
    if(kind!=='bucket')bend(brim,straw?.12:.42,.14);
    lathe(p,straw?mat(0xc8372f,cloth):dark,[[.435,.01],[.442,.02],[.44,.1],[.43,.11]]);
    if(kind==='felt'){
      // A feather in the band.
      const f=group(p,.42,.08,.1);
      f.rotation.set(-.35,0,-.35);
      line(f,0x4a3424,[[0,0,0],[.01,.2,-.03],[.03,.42,-.1]],.007,8);
      for(let i=0;i<9;i++)for(const d of [-1,1]){const o=ball(f,i>5?0x2b4a6b:0xe8e2cf,.012+d*.022,.12+i*.034,-.015-i*.01,.03,.01,.008);o.rotation.z=d*.75;}
    }
  }
  batch(p);
  p.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  return p;
}
export function dress(bubu){
  const head=bubu.antennae.parent,p=group(head,0,1.0,.2);
  p.rotation.x=-.2;
  p.scale.set(.93,.93,1.2);
  build(p,hatLook());
  // The cord under her chin.
  for(const d of [-1,1])line(p,0x6b4a33,[[d*.42,.0,.08],[d*.5,-.3,.2],[d*.3,-.62,.33],[0,-.72,.38]],.012,12);
  wardrobe.worn=p;
}
