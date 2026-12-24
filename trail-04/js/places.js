import * as T from '../../mountain/three/vendor/three.module.min.js';
import {signpost} from '../../mountain/three/sign.js';
import {group,mesh,box,cylinder,ball,line,batch,light,random,paint} from '../../mountain/three/shared/art.js?v=20261219-6';
import {marker,cabin,lake} from '../../mountain/three/landmarks.js';
import {surface} from '../../mountain/three/nature.js';
import {center,height,terrainHeight,road,stops,stations,lakes,nera,beu,hanging,stone,tunnels,vault,ease} from './path.js';

const blue=0x1f63bf,red=0xd22922,wood=0x7a4a2a,plank=0xb07a48,steel=0x59646b,cream=0xfff4d6;
export const stopSigns=stops.map((s,i)=>{
  const d=2.55,x=center(s)+d;
  return {s,d,x,y:height(s,x)+1.55,action:stations[i].short};
});

/* ---------------------------------------------------------------- water */

function ripples(){
  const map=paint(256,512,c=>{
    c.fillStyle='#fff';
    c.fillRect(0,0,256,512);
    for(let i=0;i<150;i++){
      const x=random()*256,y=random()*512,l=12+random()*46;
      c.strokeStyle=i%3?'#8fc6c266':'#ffffffee';
      c.lineWidth=1+random()*3;
      for(const v of [y,y-512,y+512]){
        c.beginPath();
        c.moveTo(x-l/3,v);
        c.quadraticCurveTo(x+l/4,v+l/2,x-l/5,v+l);
        c.stroke();
      }
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return map;
}
// A strip of water that follows a river, cut in pieces that can be hidden.
function river({from,to,off,y,half},material,list,scene){
  const wide=half*1.9;
  for(let start=from;start<to;start+=24){
    const points=[],uv=[],faces=[],n=Math.ceil((Math.min(to,start+24)-start)/1.5);
    for(let i=0;i<=n;i++){
      const s=Math.min(to,start+i*1.5),bend=(off(s+1)-off(s-1))/2+(center(s+1)-center(s-1))/2,l=Math.hypot(1,bend);
      for(const side of [-1,1]){
        points.push(center(s)+off(s)+side*wide/l,y(s),-(s-side*wide*bend/l));
        uv.push(side*wide*.12+.5,s*.09);
      }
      if(i)faces.push(2*i-2,2*i-1,2*i+1,2*i-2,2*i+1,2*i);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    const water=mesh(scene,material,geo);
    water.receiveShadow=true;
    list.push([start+12,water]);
  }
}

/* -------------------------------------------------------------- bridges */

function hangingBridge(p,gates){
  const {s:mid,half}=hanging,from=mid-half,to=mid+half;
  const at=(s,d,up)=>[center(s)+d,road(s)-.55*Math.max(0,Math.cos((s-mid)/half*Math.PI/2))**2+up,-s];
  const yaw=s=>-Math.atan((center(s+.5)-center(s-.5)));
  for(let s=from;s<to;s+=.42){
    const b=box(p,Math.round(s/.42)%3?plank:0x99683c,...at(s,0,-.07),3.3,.11,.37);
    b.rotation.y=yaw(s);
  }
  const steps=Array.from({length:19},(_,i)=>from+(to-from)*i/18);
  for(const side of [-1,1]){
    const d=side*1.72;
    // The deck hangs from two great ropes tied between the towers.
    const rope=s=>1.15+3.1*((s-mid)/half)**2;
    line(p,steel,steps.map(s=>at(s,d,rope(s))),.05,60);
    line(p,steel,steps.map(s=>at(s,d,-.12)),.045,40);
    line(p,0x8d989e,steps.map(s=>at(s,d,.62)),.022,40);
    for(const s of steps.slice(1,-1)){
      const [x,y,z]=at(s,d,-.12),h=rope(s)+.12;
      cylinder(p,steel,x,y+h/2,z,.017,.017,h,5);
    }
    for(const end of [from-.3,to+.3]){
      const [x,y,z]=at(end,side*1.98,0);
      box(p,wood,x,y+1.6,z,.34,6.2,.34);
      box(p,0x9c988c,x,y-1.6,z,1.1,3,1.1);
      const back=end<mid?-4.6:4.6;
      line(p,steel,[at(end,d,4.3),at(end+back/2,side*2.6,2.1),at(end+back,side*3.4,-.2)],.045,10);
    }
  }
  for(const end of [from-.3,to+.3]){
    const beam=group(p,...at(end,0,4.45));
    beam.rotation.y=yaw(end);
    box(beam,wood,0,0,0,4.5,.3,.36);
    gates.push([end,beam]);
    const sill=box(p,0x8f8b80,...at(end,0,-.32),4.2,.55,1.1);
    sill.rotation.y=yaw(end);
  }
  const board=group(p,...at(from-.6,-2.75,0));
  box(board,wood,0,.7,0,.12,1.5,.12);
  box(board,cream,0,1.5,.02,1.25,.8,.08);
  const text=paint(256,160,c=>{
    c.fillStyle='#fff4d6';c.fillRect(0,0,256,160);
    c.fillStyle='#b3261c';c.font='bold 60px sans-serif';c.textAlign='center';
    c.fillText('MAX. 3',128,68,230);
    c.font='bold 38px sans-serif';c.fillText('persoane',128,122,230);
  });
  mesh(board,new T.MeshBasicMaterial({map:text}),new T.PlaneGeometry(1.15,.7),0,1.5,.07);
}
function stoneBridge(p,rock){
  const {s:mid,half}=stone,y=road(mid),turn=-Math.atan((center(mid+3)-center(mid-3))/6);
  const b=group(p,center(mid),y,-mid);
  b.rotation.y=turn;
  box(b,rock,0,-.27,0,7.4,.5,half*2+1.4);
  for(const side of [-1,1]){
    box(b,rock,side*3.55,.32,0,.42,.85,half*2+1.2);
    box(b,0xd9d3c2,side*3.55,.79,0,.6,.13,half*2+1.4);
    // The arch, seen from the bank.
    const arch=new T.Shape();
    arch.moveTo(-half-.6,0);arch.lineTo(half+.6,0);arch.lineTo(half+.6,-3);arch.lineTo(2.9,-3);
    arch.absarc(0,-3,2.6,0,Math.PI,false);
    arch.lineTo(-half-.6,-3);arch.closePath();
    const wall=mesh(b,rock,new T.ExtrudeGeometry(arch,{depth:.4,bevelEnabled:false,curveSegments:14}),side*3.5,-.45,0);
    wall.rotation.y=Math.PI/2;
  }
}

/* -------------------------------------------------------------- tunnels */

// Hewn rock: an uneven vault inside, a rough crag outside, joined at both mouths.
function tunnel(p,from,to,rock,dark,fine){
  const n=fine?26:12,rows=fine?Math.ceil((to-from)/1.1):Math.ceil((to-from)/3);
  const rough=(s,a,k)=>Math.sin(s*1.7+a*5+k)*Math.cos(a*3.1-s*.9+k*2)*.5+Math.sin(s*3.3+a*11)*.22;
  const inner=(s,a)=>{
    const c=Math.cos(a),h=Math.max(0,Math.sin(a)),k=1+.045*rough(s,a,1);
    const d=vault.half*Math.sign(c)*Math.abs(c)**.55*k,x=center(s)+d;
    return [x,road(s)-.15+(vault.top+.15)*h**.75*k,-s];
  };
  const outer=(s,a)=>{
    const c=Math.cos(a),h=Math.max(0,Math.sin(a)),k=1+.16*rough(s,a,4);
    const d=c*(c>0?11:6.2)*k,x=center(s)+d;
    const foot=Math.min(road(s),terrainHeight(s,x))-1.6;
    return [x,foot+(road(s)+9.6-foot)*h**.8*k,-s];
  };
  function sheet(material,rowList,rowPoint,flip,scale=.21){
    const points=[],uv=[],faces=[];
    rowList.forEach((r,i)=>{
      for(let j=0;j<=n;j++){
        const [x,y,z]=rowPoint(r,Math.PI*j/n);
        points.push(x,y,z);
        uv.push((i*1.1+x*.4)*scale,(j*.52+y*.3)*scale);
        if(!i||!j)continue;
        const b=i*(n+1)+j,a=b-1,d=b-n-1,c=d-1;
        faces.push(...(flip?[a,b,d,a,d,c]:[a,d,b,a,c,d]));
      }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    return mesh(p,material,geo);
  }
  const list=Array.from({length:rows+1},(_,i)=>from+(to-from)*i/rows);
  sheet(dark,list,inner,true);
  sheet(rock,list,outer,false);
  for(const [s,flip] of [[from,true],[to,false]])
    sheet(rock,[0,.3,.65,1],(t,a)=>{
      const u=inner(s,a),v=outer(s,a),bulge=Math.sin(t*Math.PI)*(flip?.7:-.7)*(1+rough(s,a*2+t,2));
      return [u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t,-s+bulge];
    },flip);
  // Bats asleep under the roof.
  for(let i=0;i<5;i++){
    const s=from+(to-from)*(.28+i*.13),x=center(s)+(i%2?.9:-1.1)+.2*i,bat=group(p,x,road(s)+vault.top-.42,-s);
    ball(bat,0x33251f,0,-.13,0,.1,.19,.085);
    for(const d of [-1,1])ball(bat,0x1f1715,d*.07,-.15,.03,.05,.2,.075).rotation.z=d*.12;
    ball(bat,0x493329,0,-.35,.02,.07,.07,.065);
    for(const d of [-1,1])ball(bat,0x2a1d19,d*.045,-.4,.02,.025,.06,.016);
  }
}

/* ------------------------------------------------------------ waterfall */

// Travertine steps under moss. Water spreads over every lip in thin veils.
function streaks(){
  const map=paint(256,256,c=>{
    c.fillStyle='#b9dfe0';
    c.fillRect(0,0,256,256);
    for(let i=0;i<210;i++){
      const x=random()*256,y=random()*256,l=60+random()*150;
      c.strokeStyle=['#ffffffd9','#e9fbfbb0','#86c3c4a0','#5fa3a24d'][i%4];
      c.lineWidth=1+random()*5;
      for(const v of [y,y-256]){
        c.beginPath();
        c.moveTo(x,v);
        c.quadraticCurveTo(x+4*Math.sin(i),v+l/2,x+3*Math.cos(i),v+l);
        c.stroke();
      }
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return map;
}
// The fall is one uneven surface: u runs across it, v from the pool to the top.
const terraces=5,tall=10.4;
function tufa(u,v){
  const q=Math.min(.9999,Math.max(0,v+.045*Math.sin(u*4.1+1)+.03*Math.sin(u*9.7)+.012*Math.sin(u*23)))*terraces;
  const n=Math.floor(q),f=q-n,rise=ease(0,.74,f)*.6+Math.min(1,f/.74)*.4,shelf=ease(.66,1,f);
  const wide=9.6-5.4*v**.8+.5*Math.sin(v*17),lump=Math.sin(u*31+n*2)*Math.sin(v*47+u*9);
  return [
    u*wide+.7*Math.sin(v*5),(n+rise)/terraces*tall,
    -4.6-(n+shelf)/terraces*8.6-3.2*u*u-1.6*u**6+.42*Math.sin(Math.min(1,f/.74)*Math.PI)+.17*lump,
    f<.74?f/.74:1
  ];
}
function strip(p,material,nu,nv,at,paintAt){
  const points=[],uv=[],colors=[],faces=[],tint=new T.Color();
  for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){
    const {xyz,st,color}=at(j/nu,i/nv);
    points.push(...xyz);
    uv.push(...st);
    if(paintAt)tint.copy(color).toArray(colors,colors.length);
    if(!i||!j)continue;
    const b=i*(nu+1)+j,a=b-1,d=b-nu-1,c=d-1;
    faces.push(c,d,b,c,b,a);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if(paintAt)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  return mesh(p,material,geo);
}
function falls(p,rock,map){
  const fine=!!map,white=light(0xf4ffff);
  const water=fine?new T.MeshLambertMaterial({map,emissive:0x43605f}):light(0xdff5f5);
  const stoneMat=new T.MeshLambertMaterial({vertexColors:true,map:fine?rock.map:null});
  const boost=fine?1.9:1,moss=[0x5c8a30,0x7da03f,0x3f6a2b].map(c=>new T.Color(c).multiplyScalar(boost)),tan=new T.Color(0xb8a67e).multiplyScalar(boost);
  const c=new T.Color();
  strip(p,stoneMat,fine?90:26,fine?110:42,(a,v)=>{
    const u=a*2-1,[x,y,z,h]=tufa(u,v);
    // Moss covers the shelves and hangs in beards over the bare stone.
    const beard=h+.28*Math.sin(u*43)+.2*Math.sin(u*19+v*30);
    c.copy(moss[0]).lerp(moss[1],.5+.5*Math.sin(u*13+v*21)).lerp(moss[2],.5+.5*Math.sin(u*37-v*33));
    c.lerp(tan,1-ease(.3,.62,beard));
    return {xyz:[x,v?y:-1.6,z],st:[x*.22,y*.22+z*.1],color:c};
  },true);
  // Streams run from the top, or well up on a shelf, all the way to the pool.
  const streams=[[-.02,.075,1],[-.3,.06,1],[.27,.085,1],[.56,.05,.8],[-.6,.07,.8],[.1,.04,.8],[-.83,.045,.4],[.8,.06,.4],[-.45,.035,.6],[.42,.03,.6],[-.16,.03,.6],[.67,.03,.2],[-.71,.03,.2]];
  streams.forEach(([middle,half,top],k)=>{
    strip(p,water,fine?5:2,fine?84:30,(a,b)=>{
      const v=b*(top-.012),spread=1+.75*(1-v)+.22*Math.sin(v*26+k)+.16*Math.sin(v*61+k*2);
      const u=middle+.022*Math.sin(v*9+k)+(a-.5)*1.15*half*spread;
      const [x,y,z]=tufa(u,v);
      return {xyz:[x,v?y+.07:-.5,z+.16+.07*(1-4*(a-.5)**2)],st:[u*3.4+k*.3,(y-z*.6)*.22]};
    });
  });
  for(let i=0;i<26;i++){
    const u=random()*1.7-.85,n=i%5,[x,y,z]=tufa(u,(n+.86)/5-.045*Math.sin(u*4.1+1)-.03*Math.sin(u*9.7));
    ball(p,[0xe08a2c,0xc9622a,0xf0b23c][i%3],x,y+.06,z+.1,.14,.03,.09).rotation.y=i;
  }
  const lump=new T.DodecahedronGeometry(1,1);
  for(const d of [-1,1])for(let i=0;i<6;i++)
    ball(p,rock,d*(9.4-i*.55+random()),.1+i*1.5,-7.2-i*1.5,1.5+random(),1.4+random(),1.6,lump).rotation.y=i;
  const foam=[];
  for(let i=0;i<19;i++)foam.push(ball(p,white,(i-9)*.94,-.08,-4.3+.3*Math.sin(i*2)-.03*(i-9)**2,.55,.13,.45));
  return foam;
}

function village(place){
  const house=place(15,-9.5);
  cabin(house,'Sasca Montană',0xc9c2b2,0xe6d9bd,0xdccba8);
  house.scale.setScalar(.82);
  const barn=place(27,-14.5);
  cabin(barn,'Pensiune',0xb3ab9b,0x9d5a30,0x86451f);
  barn.scale.setScalar(.7);
  barn.rotation.y=.85;
  const stack=place(5,-8.2);
  cylinder(stack,wood,0,1.7,0,.05,.07,3.6);
  for(let i=0;i<6;i++)cylinder(stack,i%2?0xd2ab4e:0xc49a41,0,.25+i*.45,0,1.12-i*.17,1.25-i*.16,.5);
  for(let i=0;i<7;i++){
    const post=place(-1+i*2.6,-4.4);
    box(post,wood,0,.5,0,.13,1.25,.13);
  }
}

export function places(scene,economy){
  const models=[];
  const rock=economy?0xb9b3a4:surface('rock_face_03',0xf6f0e0);
  const cave=economy?0x5d574f:surface('rock_face_03',0xb0a698);
  if(!economy)cave.side=T.DoubleSide;
  function place(s,d,near=80){
    const x=center(s)+d,p=group(scene,x,height(s,x),-s);
    models.push([s,p,near]);
    return p;
  }
  const whole=(s,near=80)=>{const p=group(scene);models.push([s,p,near]);return p;};
  const signs=stopSigns.map(({s,d,action},i)=>{
    const p=place(s,d);
    signpost(p,action,false,i<4?red:blue);
    return p;
  });
  village(place);
  const gates=[],bridge=whole(hanging.s);
  hangingBridge(bridge,gates);
  // The beams come off, so they can be hidden once Bubu is past them.
  for(const [,beam] of gates)bridge.remove(beam);
  stoneBridge(whole(stone.s),rock);
  for(const [from,to] of tunnels)tunnel(whole((from+to)/2),from,to,rock,cave,!economy);

  // Marks on posts: a red band to the Beu, a blue one up its valley.
  for(const s of [34,52,70,84,126,146,166,194,222,238,256,284,300,322,340,366,384,404,432,444]){
    const p=place(s,s%4?3.7:-3.7,60);
    marker(p,false,s<262?red:blue);
    p.scale.setScalar(.8);
  }
  // A steel cable guards the edge above the Nera.
  for(let from=119;from<232;from+=14){
    const p=whole(from+7,70),spots=[];
    for(let s=from;s<=from+14;s+=2.8){
      if(tunnels.some(([a,b])=>s>a-1&&s<b+1))continue;
      const x=center(s)-3.42,y=height(s,x);
      cylinder(p,steel,x,y+.45,-s,.04,.05,1.15,6);
      spots.push([x,y+.94,-s]);
    }
    for(let i=1;i<spots.length;i++)if(spots[i-1][2]-spots[i][2]<3)
      line(p,0x8c979c,[spots[i-1],spots[i].map((v,k)=>(v+spots[i-1][k])/2-(k===1?.07:0)),spots[i]],.02,4);
  }

  /* The turquoise Nera, the Beu and the lake that never freezes. */
  const flow=economy?null:ripples();
  const water=color=>economy?new T.MeshLambertMaterial({color}):new T.MeshPhongMaterial({color,map:flow,shininess:70,specular:0x4c5f60});
  river(nera,water(0x2f9c9a),models,scene);
  river(beu,water(0x45aaa8),models,scene);
  for(const {s,x,y,w,l} of lakes){
    const p=place(s,x-center(s),104);
    p.position.y=y;
    lake(p,w,l,0x12a2b4,0x9ff0ea);
    // The spring that feeds it from below keeps the water moving.
    for(let i=1;i<4;i++)mesh(p,light(0x54cfd2),new T.TorusGeometry(i*.75,.03,4,30),-2.6,.125,-3.4).rotation.x=Math.PI/2;
    for(let i=0;i<15;i++){
      const a=i*.42,r=1.03+.04*Math.sin(i*5);
      const u=Math.cos(a)*w*r,v=Math.sin(a)*l*r;
      if(u<-w*.35)continue;
      ball(p,rock,u,.1,v,.75+random()*.6,.5+random()*.5,.7+random()*.5).rotation.y=i;
    }
  }
  const end=place(464,-2.4,96);
  end.position.y=road(452)-.35;
  const spray=economy?null:streaks(),foam=falls(end,rock,spray);
  ball(end,economy?0x3ab4ae:water(0x3fbdb4),0,-.42,-2.4,7.6,.34,3.5,new T.SphereGeometry(1,30,8));
  for(const o of foam)end.remove(o);

  for(const [,model] of models){
    if(model.isGroup)batch(model);
    if(!economy)model.traverse(o=>{if(o.isMesh&&!o.material.map?.isCanvasTexture)o.castShadow=o.receiveShadow=true;});
  }
  for(const [,beam] of gates)bridge.add(beam);
  // Moving water stays apart from the merged rock.
  const live=group(end);
  for(const o of foam)live.add(o);

  const pointer=mesh(scene,light(0xffd24b),new T.ConeGeometry(.255,.39,5));
  pointer.name='stop-pointer';
  pointer.rotation.z=Math.PI;
  return (s,time,sign)=>{
    pointer.visible=!!sign&&sign.s-s<70;
    if(pointer.visible){
      pointer.position.set(sign.x,height(sign.s,sign.x)+3.53+.09*Math.sin(time*4),-sign.s);
      pointer.rotation.y=time*2;
    }
    for(const [at,model,near] of models)model.visible=Math.abs(at-s)<(near??80);
    signs.forEach((post,i)=>{post.visible=stops[i]>=s-.65&&stops[i]<s+70;});
    for(const [at,beam] of gates)beam.visible=s<at+.4||s>at+10;
    if(flow)flow.offset.y=time*.16%1;
    if(!end.visible)return;
    if(spray)spray.offset.y=time*.75%1;
    foam.forEach((o,i)=>{o.scale.y=.13+.05*Math.sin(time*6+i*2);o.position.y=-.08+.04*Math.sin(time*5+i);});
  };
}
