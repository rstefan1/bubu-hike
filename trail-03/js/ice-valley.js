import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,mat,light,paint,batch,random,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {label} from '../../mountain/three/landmarks.js';
import {clamp,lerp,smooth} from '../../mountain/three/play.js';

// The valley as it was in the ice age: a sharp V that a glacier carves into a
// wide trough. t runs down the valley and x across it, both in metres.
export const basins=[
  {t:15,x:-1.9,r:3.3,name:'Bucura'},
  {t:31,x:1.9,r:2.7,name:'Ana'},
  {t:46,x:-1.5,r:2.35,name:'Lia'}
];
export const knobs=[[7.5,1.7],[21,-2],[24.5,2.7],[37.5,.3],[41,2.6]];
const half=13,from=-9,to=63;
export const bend=t=>1.5*Math.sin(t*.16)+.6*Math.sin(t*.31+1);
export const floor=t=>-.17*t;
const rough=(x,t)=>.5*Math.sin(x*1.1+t*.4)*Math.sin(t*.73-x*.3)+.22*Math.sin(x*2.7-t*1.9)+.12*Math.sin(x*5.1+t*4.3);
const wild=(x,t)=>{
  const d=Math.abs(x-bend(t));
  return floor(t)+Math.min(d*.92,7+d*.35)+rough(x,t)*clamp(d*.4,.25,1)+7.5*smooth(3,from,t);
};
export const level=b=>floor(b.t+b.r*.45)-.12;
const knob=new T.IcosahedronGeometry(1,1),rock=new T.DodecahedronGeometry(1,0);
const snow=new T.Color(0xf4f8fd),cliff=new T.Color(0x8d8f96),scraped=new T.Color(0xb9b4ab),grass=new T.Color(0x82ab48),soft=new T.Color(0x3f6fa6),dark=new T.Color(0x6d7075);

function iceSkin(){
  const map=paint(512,512,c=>{
    const g=c.createLinearGradient(0,0,512,0);
    for(const [at,color] of [[0,'#9ec9e6'],[.2,'#dcecf7'],[.5,'#f7fbff'],[.8,'#dcecf7'],[1,'#9ec9e6']])g.addColorStop(at,color);
    c.fillStyle=g;c.fillRect(0,0,512,512);
    // Cracks bow down the valley, where the middle flows faster.
    for(let i=0;i<26;i++){
      const y=i*19.7+random()*9,a=random()*190,b=a+110+random()*210;
      c.strokeStyle=['#4b93c8','#6fb0db','#2f77b0'][i%3];c.lineWidth=2.5+random()*4.5;c.lineCap='round';
      c.beginPath();
      for(let x=a;x<=b;x+=12)c.lineTo(x,y-26*(1-((x-256)/256)**2)+3*Math.sin(x*.12+i));
      c.stroke();
    }
    c.fillStyle='#5f5c5a';
    for(let i=0;i<150;i++){c.beginPath();c.ellipse(i%2?196+random()*16:18+random()*20,random()*512,1.5+random()*4,1+random()*3,random()*3,0,7);c.fill();}
  });
  map.wrapT=T.RepeatWrapping;
  return mat(0xffffff,map,.18);
}

export function iceValley(parent,X,Y,S){
  const root=group(parent,X,Y,-S),nx=detail?52:30,nz=detail?144:72;
  const count=(nx+1)*(nz+1),place=new Float32Array(count*3),tint=new Float32Array(count*3),uv=new Float32Array(count*2),index=[];
  const xs=[],ts=[];
  for(let j=0,i=0;j<=nz;j++)for(let k=0;k<=nx;k++,i++){
    // Finer in the middle, where the ice works.
    const q=k/nx*2-1,x=half*(.55*q+.45*q**3),t=lerp(from,to,j/nz);
    xs.push(x);ts.push(t);
    place.set([x,wild(x,t),-t],i*3);
    uv.set([x/4,t/4],i*2);
    if(k<nx&&j<nz)index.push(i,i+1,i+nx+1,i+1,i+nx+2,i+nx+1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(place,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  geo.setAttribute('color',new T.BufferAttribute(tint,3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  // Cracks and grains, faint enough to leave the colours alone.
  const grain=detail?paint(512,512,c=>{
    c.fillStyle='#f4f4f4';c.fillRect(0,0,512,512);
    for(let i=0;i<2600;i++){c.fillStyle=['#ffffff','#d9dade','#c4c6cc','#e8e6e2'][i%4];c.fillRect(random()*512,random()*512,1+random()*7,1+random()*3);}
    c.lineWidth=1.5;
    for(let i=0;i<46;i++){
      let x=random()*512,y=random()*512;
      c.strokeStyle=i%2?'#a4a7b0':'#b9bbc2';c.beginPath();c.moveTo(x,y);
      for(let k=0;k<6;k++)c.lineTo(x+=random()*34-12,y+=random()*26-6);
      c.stroke();
    }
  }):null;
  if(grain)grain.wrapS=grain.wrapT=T.RepeatWrapping;
  const stone=new T.MeshPhongMaterial({color:0xffffff,map:grain,vertexColors:true,specular:0x050505});
  const land=mesh(root,stone,geo);
  land.receiveShadow=true;
  land.frustumCulled=!detail;
  // Snowy peaks close the view down the valley.
  const range=group(root);
  for(let i=0;i<14;i++){
    const x=(i-6.5)*9+3*Math.sin(i*4),h=17+7*Math.sin(i*2.3),t=i%2?92:104;
    cylinder(range,i%2?0x9fb0c2:0x8b9db1,x,floor(63)-3+h/2,-t,.3,h*.62,h,6).rotation.y=i;
    cylinder(range,0xf4f8fc,x,floor(63)-3+h*.77,-t,.32,h*.3,h*.47,6).rotation.y=i;
  }
  batch(range);
  const raw=new Uint8Array(count),dug=basins.map(()=>0),c=new T.Color();
  let warm=0;
  function repaint(){
    const n=geo.attributes.normal;
    for(let i=0;i<count;i++){
      const x=xs[i],t=ts[i],flat=smooth(.62,.86,n.getY(i)),grain=.5+.5*Math.sin(x*7.3+t*5.1)*Math.sin(t*6.7-x*3.9);
      if(raw[i])c.copy(scraped).lerp(cliff,grain*.6);
      else c.copy(cliff).lerp(dark,grain*.7).lerp(snow,flat*(1-.12*grain));
      if(warm){
        const shore=Math.min(...basins.map(b=>Math.hypot(x-b.x,t-b.t)/b.r));
        const green=smooth(.5,.8,n.getY(i))*(1-.25*grain)*smooth(1,1.18,shore);
        const now=dark.clone().lerp(cliff,.4+.6*grain).lerp(grass,green);
        c.lerp(now,clamp(warm*1.5-t/90,0,1));
      }
      basins.forEach((b,k)=>{
        const d=Math.hypot(x-b.x,t-b.t)/b.r;
        if(d<1)c.lerp(soft,(1-dug[k])*(1-warm)*.85*smooth(1,.72,d)*(.75+.25*grain));
      });
      c.toArray(tint,i*3);
    }
    // The simple renderer converts the colours of an attribute only once.
    if(detail)geo.attributes.color.needsUpdate=true;
    else geo.setAttribute('color',new T.BufferAttribute(tint,3));
  }
  // The ice at (x,t) wears the walls away: a trough with a flat floor.
  function carve(x,t,size){
    let changed=false;
    for(let i=0;i<count;i++){
      const dt=ts[i]-t;
      if(dt>.4||dt<-2.2)continue;
      const d=Math.abs(xs[i]-x),y=floor(ts[i])-.32+Math.max(0,d-2.1*size)**2*1.15;
      if(y<place[i*3+1]){place[i*3+1]=y;raw[i]=1;changed=true;}
    }
    return changed;
  }
  function dig(k,p){
    const b=basins[k],top=level(b);
    dug[k]=p;
    for(let i=0;i<count;i++){
      const d=Math.hypot(xs[i]-b.x,ts[i]-b.t)/b.r;
      if(d>1.45)continue;
      const y=place[i*3+1];
      if(d<1){place[i*3+1]=Math.min(y,lerp(floor(ts[i])-.32,top-1.7*(1-d*d),p));raw[i]=1;}
      // The rubble it pushes aside stays as a bank round the basin.
      else place[i*3+1]=Math.max(y,top+.2-(d-1)*1.3);
    }
  }
  function refresh(){geo.computeVertexNormals();for(const o of ['position','normal'])geo.attributes[o].needsUpdate=true;repaint();}

  // The tongue of ice: a dome drawn over the way it has come.
  const m=detail?14:8,n=detail?64:30,skinAt=new Float32Array((m+1)*(n+1)*3),skinUv=new Float32Array((m+1)*(n+1)*2),skin=[];
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){const q=j*(m+1)+i;skin.push(q,q+m+1,q+1,q+1,q+m+1,q+m+2);}
  const body=new T.BufferGeometry();
  body.setAttribute('position',new T.BufferAttribute(skinAt,3));
  body.setAttribute('uv',new T.BufferAttribute(skinUv,2));
  body.setIndex(skin);
  const ice=mesh(root,iceSkin(),body);
  ice.castShadow=ice.receiveShadow=!!detail;
  ice.frustumCulled=false;
  body.boundingSphere=new T.Sphere(new T.Vector3(0,0,-27),90);
  const way=[];
  const wayAt=t=>way[clamp(Math.round((t-from)*4),0,way.length-1)]??bend(t);
  function flow(head,x,size,press=0){
    way.length=Math.max(1,Math.round((head-from)*4)+1);
    for(let i=0;i<way.length;i++)way[i]??=bend(from+i/4);
    way[way.length-1]=x;
    const long=head-from;
    for(let j=0,i=0;j<=n;j++){
      // Points lie closer together near the round snout.
      const q=long*(1-(j/n)**1.6),t=from+q,back=head-t,a=Math.sqrt(1-(1-Math.min(1,back/2.6))**2);
      const w=2.75*size*(.3+.7*a),h=(1.75*size-press*.55*Math.exp(-(((back-2.4)/2)**2)))*a+.02,c=wayAt(t);
      const thaw=Math.min(1,long/6);
      for(let k=0;k<=m;k++,i++){
        const u=k/m*2-1,bump=.1*Math.sin(back*2.3+u*4)+.08*Math.sin(back*4.1-u*7);
        skinAt[i*3]=c+u*w;
        skinAt[i*3+1]=floor(t)-.62+(.6+h+bump*a)*Math.sqrt(Math.max(0,1-u*u*.98))*thaw;
        skinAt[i*3+2]=-t;
        skinUv[i*2]=k/m;skinUv[i*2+1]=back*.085;
      }
    }
    body.computeVertexNormals();
    for(const o of ['position','normal','uv'])body.attributes[o].needsUpdate=true;
    ice.visible=long>.6;
  }
  // Rocks that do not give way, and the rubble the ice carries at its snout.
  const hard=knobs.map(([t,x],i)=>{
    const o=group(root,x+bend(t),0,-t);
    for(const [a,b,r] of [[0,0,.95],[.7,.3,.6],[-.6,.35,.55]])ball(o,i%2?0x565a62:0x64686f,a,r*.35,b,r,r*1.15,r*.9,rock).rotation.y=i+a*4;
    batch(o);
    o.position.y=wild(o.position.x,t)-.25;
    return {o,t,x:o.position.x,hit:false};
  });
  const load=Array.from({length:14},(_,i)=>{
    const o=ball(root,[0x7d7a76,0x95908a,0x696a6e][i%3],0,0,0,.2+.13*((i*5)%7)/6,.17+.1*((i*3)%5)/4,.2,rock);
    o.rotation.set(i,i*2,0);
    return {o,a:(i/13-.5)*2.5,r:.92+.12*((i*4)%3)};
  });
  // The ice grinds over them.
  const cover=head=>{for(const {o,t} of hard)if(head>t-.2)o.position.y=Math.min(o.position.y,floor(t)-.2-1.6*smooth(-.2,2,head-t));};
  function rubble(head,x,size,amount){
    load.forEach(({o,a,r},i)=>{
      o.visible=i<amount*load.length&&head>from+1;
      const px=x+Math.sin(a)*2.1*size*r,t=head-1.5+Math.cos(a)*1.75*r;
      o.position.set(px,floor(t)+.02,-t);
      o.rotation.x=-head*1.3+i;
    });
  }
  // Water, a name for each lake, and the green valley of today.
  const lakes=basins.map((b,k)=>{
    const o=mesh(root,mat(0x1f8fb5,null,.5),new T.CircleGeometry(b.r*.97,detail?40:22),b.x,level(b)-1.6,-b.t);
    o.rotation.x=-Math.PI/2;
    o.visible=false;
    const glint=Array.from({length:5},(_,i)=>box(o,light(0xc9f2f7),(i%3-1)*b.r*.42,(i-2)*b.r*.27,.02,.5+.2*(i%2),.045,.01));
    const sign=group(root,b.x-Math.sign(b.x)*b.r*.95,level(b)+.1,-b.t-b.r*.35);
    cylinder(sign,0x7a4524,0,.6,0,.06,.07,1.3);
    box(sign,0x9b5c2f,0,1.35,0,2.5,.68,.1,.03);
    label(sign,'Lacul '+b.name,2.35,.6,1.34,.07);
    sign.rotation.y=Math.PI;
    sign.scale.setScalar(.01);
    return {o,glint,sign,k};
  });
  const plants=group(root),greens=[];
  for(let i=0;i<(detail?46:20);i++){
    const t=2+i*(56/(detail?46:20)),d=(i%2?1:-1)*(4.6+((i*7)%5)*.95),x=bend(t)+d;
    if(basins.some(b=>Math.hypot(x-b.x,t-b.t)<b.r*1.25))continue;
    const o=group(plants,x,0,-t),r=.36+.1*(i%4);
    if(i%3)for(let k=0;k<4;k++)ball(o,[0x2d6238,0x3b7a44,0x24573a][(i+k)%3],r*Math.cos(k*2.4),r*.45,r*Math.sin(k*2.4),r,r*.8,r,knob);
    else ball(o,0x8e8b85,0,r*.3,0,r*1.3,r,r*1.1,rock);
    batch(o);
    o.visible=false;
    greens.push({o,t,x});
  }
  const ground=(x,t)=>{
    let best=0,far=Infinity;
    for(let i=0;i<count;i++){const d=(xs[i]-x)**2+(ts[i]-t)**2;if(d<far){far=d;best=i;}}
    return place[best*3+1];
  };
  function thaw(w,head,time){
    const step=Math.round(w*24)/24;
    if(step!==warm){warm=step;repaint();}
    lakes.forEach(({o,glint,sign,k})=>{
      const b=basins[k],p=smooth(b.t+b.r+.5,b.t-b.r-2,head);
      o.visible=p>.02;
      o.position.y=level(b)-.06-1.5*(1-p);
      glint.forEach((g,i)=>{g.scale.x=.55*(.5+.5*Math.abs(Math.sin(time*1.2+i*1.7)));});
      sign.visible=p>.75;
      sign.scale.setScalar(Math.max(.01,1.5*smooth(.75,1,p)));
    });
    for(const g of greens){
      const p=smooth(.35+g.t/160,.75+g.t/200,w);
      if(p>.02&&!g.o.visible)g.o.position.y=ground(g.x,g.t)-.04;
      g.o.visible=p>.02;
      g.o.scale.setScalar(Math.max(.01,p));
    }
  }
  repaint();
  return {root,cover,at:wayAt,carve,dig,refresh,flow,rubble,thaw,ground,hard,load,ice,
    surface:(t,head,size)=>floor(t)+1.75*size*Math.sqrt(1-(1-Math.min(1,(head-t)/2.6))**2),
    dispose(){
      root.traverse(o=>{if(o.isMesh)o.geometry.userData.shared||o.geometry.dispose();});
      root.removeFromParent();
    }};
}
