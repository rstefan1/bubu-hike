import * as T from './vendor/three.module.min.js';
import {batch,paint,random as rnd} from './shared/art.js?v=20261219-6';
import {surface,instances} from './nature.js';

// A beech and hornbeam forest in October. Same interface as landscape and
// simpleLandscape (nature.js). The path may also give shade(s): how dark the
// ground is, from 0 in the open to 1 deep in a tunnel.
const leaves=[0xe08a2c,0xc9622a,0xf0b23c,0xa8502a,0xe9c65a,0xb9782f];
const crowns=[0xffffff,0xff9f74,0xffeaa0,0xe8875a,0xffc890,0xdfe08c];
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};

// Boughs under thousands of small leaves, the light coming from the top left.
// tone gives the colour of a leaf from its light and two random numbers.
const rusty=(lit,u,v)=>[27+lit*15+u*8,66+v*18,26+lit*37];
export function crown(tone=rusty){
  const map=paint(1024,1024,c=>{
    const tufts=[];
    function bough(x,y,length,angle,width){
      const u=x+Math.cos(angle)*length,v=y+Math.sin(angle)*length;
      c.strokeStyle='#5d5346';
      c.lineWidth=width;
      c.lineCap='round';
      c.beginPath();
      c.moveTo(x,y);
      c.quadraticCurveTo((x+u)/2+(rnd()-.5)*30,(y+v)/2,u,v);
      c.stroke();
      if(width<9)tufts.push([u,v,34+rnd()*46]);
      if(width<3)return;
      const n=width>20?3:2;
      for(let i=0;i<n;i++)bough(u,v,length*(.62+rnd()*.24),angle+(i-(n-1)/2)*.72+(rnd()-.5)*.4,width*.62);
      if(width<16)bough((x+u)/2,(y+v)/2,length*.7,angle+(rnd()<.5?-1:1)*(.7+rnd()*.4),width*.5);
    }
    bough(512,1024,215,-Math.PI/2,36);
    for(const d of [-1,1])bough(512,850,215,-Math.PI/2+d*.95,20);
    bough(512,760,205,-Math.PI/2+.04,16);
    for(const d of [-1,1])bough(512,640,170,-Math.PI/2+d*.42,11);
    tufts.sort((a,b)=>b[1]-a[1]);
    for(const [x,y,r] of tufts)for(let i=0;i<78;i++){
      const a=rnd()*Math.PI*2,q=Math.sqrt(rnd())*r*1.25;
      const px=x+Math.cos(a)*q,py=y+Math.sin(a)*q*.8;
      // A rounded, ragged outline instead of the edge of the picture.
      if(Math.hypot((px-512)/480,(py-455)/435)>.8+.17*Math.sin(px*.05)*Math.cos(py*.043)+rnd()*.06)continue;
      const lit=.5-.32*Math.sin(a)-.12*Math.cos(a)+rnd()*.34;
      const [h,sat,l]=tone(lit,rnd(),rnd());
      c.fillStyle='hsl('+h+','+sat+'%,'+l+'%)';
      c.beginPath();
      c.ellipse(px,py,5+rnd()*6,3+rnd()*3.4,rnd()*3,0,Math.PI*2);
      c.fill();
    }
  });
  return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.42});
}

// Leaf litter, thin grass and bare limestone where the ground is steep.
function ground(){
  const dirt=surface('grass_path_2'),grass=surface('aerial_grass_rock');
  const forest=surface('forest_ground_04'),rock=surface('rock_face_03');
  dirt.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{forest:{value:forest.map},meadow:{value:grass.map},cliff:{value:rock.map}});
    shader.vertexShader='attribute vec3 kind; varying vec3 lie; varying vec3 spot;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n lie=kind; spot=position;');
    shader.fragmentShader='uniform sampler2D forest,meadow,cliff; varying vec3 lie; varying vec3 spot;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 soil=texture2D(map,vMapUv).rgb;
        vec3 lawn=texture2D(meadow,vMapUv*.54).rgb;
        vec3 litter=texture2D(forest,vMapUv*1.35).rgb;
        vec3 stone=texture2D(cliff,vec2(spot.x*.6+spot.z,spot.y*1.15)*.21).rgb;
        float patchy=.5+.5*sin(spot.x*.9+sin(spot.z*.7)*2.)*sin(spot.z*.55);
        vec3 fallen=litter*mix(vec3(1.72,.98,.46),vec3(1.5,1.18,.5),patchy);
        vec3 floor_=mix(fallen,lawn*vec3(.95,1.05,.5),.42*smoothstep(.55,.95,patchy+lawn.g*.3));
        soil=mix(soil*vec3(1.1,.95,.8),litter*vec3(1.35,.92,.55),.34);
        float f=smoothstep(1.13,1.98,lie.x+soil.r*1.2-lawn.g);
        diffuseColor.rgb=mix(soil,floor_,f);
        float bare=smoothstep(.35,.65,lie.y+(stone.g-.45)*.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,stone*vec3(1.42,1.38,1.26),bare);
        diffuseColor.rgb*=1.-.5*lie.z;
      `);
  };
  return dirt;
}
function leaf(){
  const shape=new T.Shape();
  shape.moveTo(-.5,0);
  shape.quadraticCurveTo(-.1,.42,.5,0);
  shape.quadraticCurveTo(-.1,-.42,-.5,0);
  const geo=new T.ShapeGeometry(shape,3);
  geo.rotateX(-Math.PI/2+.22);
  return geo;
}

export function autumnLandscape(scene,{center,height,terrainHeight=height,stops,open,shade=()=>0},small){
  const soil=ground(),foliage=crown(),bark=surface('bark_willow'),stone=surface('rock_face_03',0xf6f2e6);
  // Beech bark is smooth and silvery.
  bark.color.setRGB(2.5,2.45,2.3);
  const plane=new T.PlaneGeometry(),trunk=new T.CylinderGeometry(.045,.13,1,8),block=new T.DodecahedronGeometry(1,0);
  const fallen=leaf(),litter=new T.MeshLambertMaterial({side:T.DoubleSide});
  const chunks=[];
  for(let start=-24;start<stops.at(-1)+40;start+=24){
    const chunk=new T.Group();
    scene.add(chunk);
    chunks.push([start,chunk]);
    const geo=new T.PlaneGeometry(1,1,104,60),{position,uv}=geo.attributes,kind=[];
    for(let i=0;i<position.count;i++){
      const s=start+(position.getY(i)+.5)*24,t=position.getX(i)*2;
      const d=t*13+t**5*22,x=center(s)+d;
      position.setXYZ(i,x,terrainHeight(s,x),-s);
      uv.setXY(i,x*.24,s*.24);
      kind.push(Math.abs(d)+.15*Math.sin(4*s)+.12*Math.cos(x*7),0,Math.abs(d)<6?shade(s):0);
    }
    geo.computeVertexNormals();
    for(let i=0;i<position.count;i++)kind[3*i+1]=smooth(.86,.52,geo.attributes.normal.getY(i));
    geo.setAttribute('kind',new T.Float32BufferAttribute(kind,3));
    const bed=new T.Mesh(geo,soil);
    bed.receiveShadow=true;
    chunk.add(bed);
    const trunks=[],boughs=[],rocks=[],carpet=[];
    for(let j=0;j<62;j++){
      const s=start+24*rnd(),side=j%2?1:-1,d=side*(5.6+rnd()**1.15*25),x=center(s)+d;
      const h=10+rnd()*8,a=rnd()*6,pick=Math.floor(rnd()*6);
      if(open(s,x))continue;
      const y=terrainHeight(s,x)-.15;
      if(Math.abs(d)<7.5&&j%3){
        // Red and gold bushes along the edge of the wood.
        const w=1.4+rnd()*1.5;
        for(let k=0;k<2;k++)boughs.push([x,y+w*.42,-s,w*1.15,w,1,a+k*Math.PI/2,crowns[pick]]);
        continue;
      }
      trunks.push([x,y+h*.36,-s,h*.26,h*.76,h*.26,a]);
      for(let k=0;k<3;k++)boughs.push([x,y+h*.67,-s,h*.72,h*.74,1,a+k*Math.PI/3,crowns[pick]]);
    }
    for(let j=0;j<170;j++){
      const s=start+24*rnd(),d=(j%2?1:-1)*(1.6+rnd()**.8*4.6),x=center(s)+d;
      const r=.03+rnd()**3*(Math.abs(d)>3.4?.5:.07);
      if(Math.abs(d)<3.2&&terrainHeight(s,x)<height(s,x)-.1)continue;
      rocks.push([x,terrainHeight(s,x),-s,r,r*.75,r*.85,rnd()*6]);
    }
    for(let j=0;j<(small?420:860);j++){
      const s=start+24*rnd(),d=(j%2?1:-1)*rnd()**.7*10.5,x=center(s)+d,y=terrainHeight(s,x);
      const size=.13+rnd()*.16;
      if(shade(s)>.3||Math.abs(d)<3.3&&y<height(s,x)-.1)continue;
      // Leaves do not hold on the steep rock.
      if(Math.abs(terrainHeight(s,x+.4)-y)>.3)continue;
      carpet.push([x,y+.035,-s,size,size,size*1.15,rnd()*6,leaves[j%6]]);
    }
    instances(chunk,trunk,bark,trunks);
    instances(chunk,plane,foliage,boughs);
    instances(chunk,block,stone,rocks);
    instances(chunk,fallen,litter,carpet,false);
  }
  return (s,rich)=>{
    for(const [start,chunk] of chunks){
      chunk.visible=start<s+(rich?74:49)&&start>s-36;
      const close=start<s+(rich?32:15);
      for(const obj of chunk.children)if(obj.material===litter)obj.visible=close;
    }
  };
}

// Columns of the sparse mesh for the CPU mode, denser beside the path.
const columns=[-30,-24,-19.5,-16,-13,-10.5,-8.5,-7,-5.6,-4.4,-3.5,-1.75,1.75,3.5,4.4,5.6,7,8.5,10.5,13,16,20,26,32];
export function simpleAutumn(scene,{center,height,terrainHeight=height,stops,open,shade=()=>0}){
  const chunks=[],materials=new Map();
  const painted=new T.MeshLambertMaterial({vertexColors:true});
  const trunk=new T.CylinderGeometry(.13,.26,1,5),blob=new T.IcosahedronGeometry(1,1);
  const track=new T.Color(0xb99a78),litter=new T.Color(0xb06f38),gold=new T.Color(0x9c9a48),rock=new T.Color(0xb9b4a6),tint=new T.Color();
  for(let start=-12;start<stops.at(-1)+24;start+=12){
    const chunk=new T.Group();
    scene.add(chunk);
    chunks.push([start,chunk]);
    function add(geo,color){
      if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color}));
      const o=new T.Mesh(geo,materials.get(color));
      chunk.add(o);
      return o;
    }
    const rows=12,points=[],colors=[],faces=[],n=columns.length;
    for(let i=0;i<=rows;i++)for(const [k,d] of columns.entries()){
      const s=start+i*12/rows,x=center(s)+d;
      points.push(x,terrainHeight(s,x),-s);
      if(!i||!k)continue;
      const a=(i-1)*n+k-1,b=a+1,c=a+n,e=c+1;
      faces.push(a,b,e,a,e,c);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(points.length/3*2),2));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    for(let i=0;i<points.length/3;i++){
      const d=columns[i%n],s=-points[3*i+2];
      tint.copy(litter).lerp(gold,.5+.5*Math.sin(points[3*i]*.9+s*.7));
      tint.lerp(rock,smooth(.86,.56,geo.attributes.normal.getY(i)));
      if(Math.abs(d)<2)tint.copy(track);
      tint.multiplyScalar(1-.6*(Math.abs(d)<6?shade(s):0));
      tint.toArray(colors,3*i);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    chunk.add(new T.Mesh(geo,painted));
    for(let i=0;i<34;i++){
      const s=start+rnd()*12,x=center(s)+(i%2?1:-1)*(2+rnd()*3.4),y=terrainHeight(s,x),r=.07+rnd()*.2;
      if(shade(s)>.3||y<height(s,x)-.1)continue;
      const o=add(blob,i%4?leaves[i%6]:0xb7b1a3);
      o.scale.set(r*1.3,i%4?r*.25:r*.8,r);
      o.position.set(x,y+.02,-s);
    }
    for(let i=0;i<20;i++){
      const s=start+rnd()*12,x=center(s)+(i%2?1:-1)*(6.2+rnd()*17),h=8+rnd()*6,pick=i%6;
      if(open(s,x))continue;
      const y=terrainHeight(s,x)-.1,stem=add(trunk,0x7d7364);
      stem.position.set(x,y+h*.32,-s);
      stem.scale.set(1.2,h*.66,1.2);
      for(let k=0;k<3;k++){
        const o=add(blob,leaves[(pick+k%2)%6]);
        o.position.set(x+(k-1)*h*.13,y+h*(.62+.13*(k%2)),-s+(k%2-.5)*h*.12);
        o.scale.set(h*.22,h*.2,h*.22);
      }
    }
    // The painted ground keeps its own colours. Everything else is merged.
    batch(chunk);
  }
  return s=>{for(const [d,chunk] of chunks)chunk.visible=d>s-22&&d<s+56;};
}

// Leaves drifting down around the hiker, one small mesh for both renderers.
export function leafFall(scene,count=26){
  const geo=new T.BufferGeometry(),points=new Float32Array(count*18),colors=[],tint=new T.Color();
  const corners=[[-1,0],[0,-.55],[1,0],[-1,0],[1,0],[0,.55]];
  for(let i=0;i<count;i++)for(let k=0;k<6;k++)tint.setHex(leaves[i%6]).toArray(colors,(i*6+k)*3);
  const place=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',place);
  geo.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:count*18},(_,i)=>i%3===1?1:0),3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(count*12),2));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  // Both sides, also where back faces are always skipped.
  geo.setIndex(Array.from({length:count},(_,i)=>[0,1,2,3,4,5,2,1,0,5,4,3].map(k=>i*6+k)).flat());
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true}));
  mesh.frustumCulled=false;
  scene.add(mesh);
  const wrap=(v,size)=>((v%size)+size)%size;
  return (x,y,z,time,visible=true)=>{
    mesh.visible=visible;
    if(!visible)return;
    for(let i=0;i<count;i++){
      const px=x-9+wrap(i*4.7-x+time*.35+Math.sin(time*.8+i)*.8,18),pz=z-15+wrap(i*7.3-z+Math.cos(time*.6+i)*.5,18);
      const py=y+wrap(i*1.93-time*(.7+.05*(i%7)),7.5);
      const a=time*(1.1+.13*(i%5))+i,b=Math.sin(time*1.7+i*2)*.9,r=.085;
      for(let k=0;k<6;k++){
        const [u,v]=corners[k],o=(i*6+k)*3;
        points[o]=px+r*(u*Math.cos(a)-v*Math.sin(a));
        points[o+1]=py+r*(u*Math.sin(b)+v*Math.cos(b)*.6);
        points[o+2]=pz+r*(u*Math.sin(a)+v*Math.cos(a));
      }
    }
    place.needsUpdate=true;
  };
}

// One great beech, h units from its roots to its top.
export function greatBeech(parent,h,economy){
  const bark=economy?new T.MeshLambertMaterial({color:0x9a9184}):surface('bark_willow');
  if(!economy)bark.color.setRGB(2.5,2.45,2.3);
  const add=(geo,material,x,y,z,sx=1,sy=1,sz=1)=>{
    const o=new T.Mesh(geo,material);
    o.position.set(x,y,z);
    o.scale.set(sx,sy,sz);
    o.castShadow=o.receiveShadow=true;
    parent.add(o);
    return o;
  };
  add(new T.CylinderGeometry(.34,.62,h*.62,economy?9:18,6),bark,0,h*.31,0);
  const root=new T.ConeGeometry(.42,2.1,7);
  for(let i=0;i<6;i++){
    const a=i*1.05+.3,o=add(root,bark,.5*Math.cos(a),.42,.5*Math.sin(a));
    o.rotation.set(.42*Math.sin(a),0,-.42*Math.cos(a));
  }
  if(economy){
    const blob=new T.IcosahedronGeometry(1,1),tones=[0xf0b23c,0xe08a2c,0xe9c65a].map(color=>new T.MeshLambertMaterial({color}));
    for(let i=0;i<11;i++){
      const a=i*2.4,r=i===10?0:h*.17,y=i===10?h*.86:h*(.44+.035*i);
      add(blob,tones[i%3],r*Math.cos(a),y,r*Math.sin(a),h*.17,h*.14,h*.17);
    }
    return;
  }
  const foliage=crown();
  foliage.color.setHex(0xffe08c);
  const plane=new T.PlaneGeometry();
  for(let k=0;k<4;k++)add(plane,foliage,0,h*.625,0,h*.72,h*.79).rotation.y=k*Math.PI/4+.2;
}
