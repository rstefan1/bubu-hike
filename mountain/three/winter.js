import * as T from './vendor/three.module.min.js';
import {batch,paint,random as rnd} from './shared/art.js?v=20261219-6';
import {surface,instances} from './nature.js';

// A mountain under deep snow. Same interface as landscape and
// simpleLandscape (nature.js). The path may also give fresh(s): where nobody
// has trodden the snow yet, from 0 on the beaten track to 1 in the drifts.
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const wooded=type=>type==='prahova'||type==='edge';

// Soft hollows, long ripples cut by the wind and a little grain.
function snowfield(){
  const map=paint(1024,1024,c=>{
    c.fillStyle='#f1f6fd';
    c.fillRect(0,0,1024,1024);
    const wrapped=(x,y,r,draw)=>{
      for(const u of [x-1024,x,x+1024])for(const v of [y-1024,y,y+1024])
        if(u>-r&&u<1024+r&&v>-r&&v<1024+r)draw(u,v);
    };
    for(let i=0;i<120;i++){
      const r=50+rnd()*150,tone=i%2?'205,221,243':'255,255,255';
      wrapped(rnd()*1024,rnd()*1024,r,(x,y)=>{
        const g=c.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,'rgba('+tone+',.34)');
        g.addColorStop(1,'rgba('+tone+',0)');
        c.fillStyle=g;
        c.fillRect(x-r,y-r,2*r,2*r);
      });
    }
    for(let i=0;i<230;i++){
      const l=40+rnd()*170,bend=(rnd()-.5)*34,w=1+rnd()*4;
      wrapped(rnd()*1024,rnd()*1024,l,(x,y)=>{
        for(const [tone,shift] of [['#b9cdeb55',0],['#ffffffaa',-w]]){
          c.strokeStyle=tone;
          c.lineWidth=w;
          c.lineCap='round';
          c.beginPath();
          c.moveTo(x-bend/3,y-l/2+shift);
          c.quadraticCurveTo(x+bend,y+shift,x-bend/3,y+l/2+shift);
          c.stroke();
        }
      });
    }
    for(let i=0;i<2600;i++){
      c.fillStyle=i%2?'#ffffffcc':'#c3d5ee66';
      c.fillRect(rnd()*1024,rnd()*1024,1.6,1.6);
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

function ground(){
  const snow=new T.MeshLambertMaterial({map:snowfield()}),track=surface('grass_path_2'),rock=surface('rock_face_03');
  snow.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{trod:{value:track.map},cliff:{value:rock.map}});
    shader.vertexShader='attribute vec3 kind; varying vec3 lie; varying vec3 spot;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n lie=kind; spot=position;');
    shader.fragmentShader=`uniform sampler2D trod,cliff; varying vec3 lie; varying vec3 spot;
      float dust(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      `+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 white=texture2D(map,vMapUv*.42).rgb;
        float grit=texture2D(trod,vMapUv*.9).g;
        vec3 stone=texture2D(cliff,vec2(spot.x*.6+spot.z,spot.y*1.15)*.17).rgb;
        stone=mix(vec3(dot(stone,vec3(.35,.5,.15))),stone,.3)*1.85;
        // The beaten track is packed hard, bluish in the hollows of the steps.
        float f=max(smoothstep(1.05,1.9,lie.x+(grit-.35)*.7),lie.z);
        vec3 packed=mix(vec3(.6,.7,.86),vec3(.9,.94,1.),smoothstep(.16,.5,grit));
        diffuseColor.rgb=mix(packed,white,f);
        float bare=smoothstep(.34,.62,lie.y+(stone.g-.4)*.75);
        diffuseColor.rgb=mix(diffuseColor.rgb,stone*vec3(1.12,1.16,1.28),bare);
      `)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float glint=dust(floor(spot.xz*22.));
        float turn=.5+.5*sin(dot(cameraPosition,vec3(2.3,1.7,1.9))+glint*900.);
        totalEmissiveRadiance+=vec3(.85,.93,1.)*step(.992,glint)*turn*turn*(1.-bare)*smoothstep(15.,4.,length(vViewPosition));
      `);
  };
  return snow;
}

// Boughs bent under the snow, drawn from the lowest to the top.
function spruce(){
  const map=paint(512,1024,c=>{
    function bough(x,y,length,side,droop){
      const at=t=>[x+side*length*t,y+droop*length*t*t-length*.07*Math.sin(t*3)];
      for(let i=0;i<length*1.7;i++){
        const t=rnd(),[u,v]=at(t),l=(16+rnd()*30)*(1-t*.5);
        c.strokeStyle='hsl('+(142+rnd()*26)+','+(24+rnd()*18)+'%,'+(9+rnd()*17)+'%)';
        c.lineWidth=2+rnd()*2.6;
        c.beginPath();
        c.moveTo(u,v);
        c.lineTo(u+side*l*(rnd()*.9-.1),v+l*(.35+rnd()*.7));
        c.stroke();
      }
      const n=Math.max(3,Math.round(length/19));
      for(const [tone,shift,grow] of [['#9db6d8',4,1],['#dce8f8',0,.95],['#ffffff',-4,.68]])for(let i=0;i<=n;i++){
        const t=i/n*.93,[u,v]=at(t);
        c.fillStyle=tone;
        c.beginPath();
        c.ellipse(u,v+shift,(11+length*.05)*grow*(1-t*.4),(8+length*.034)*grow*(1-t*.55),side*droop*t*.9,0,Math.PI*2);
        c.fill();
      }
    }
    c.fillStyle='#4d3a2c';
    c.fillRect(246,820,20,204);
    for(let i=0;i<40;i++){
      const y=905-i*21.8,length=(14+212*(y/905)**.82)*(.78+rnd()*.3);
      for(const side of i%2?[-1,1]:[1,-1])bough(256,y+rnd()*10,length*(.86+rnd()*.2),side,.34+rnd()*.12);
      bough(256-length*.2,y+8,length*.42,i%2?1:-1,.5);
    }
    c.fillStyle='#fff';
    c.beginPath();
    c.ellipse(256,34,8,24,0,0,Math.PI*2);
    c.fill();
  });
  return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.45});
}
// Dwarf pine twigs, under snow or bare, or dry stalks.
export function sprig(green,snow=true){
  const map=paint(256,128,c=>{
    for(let i=0;i<(green?70:26);i++){
      const x=128+(rnd()-.5)*150,lean=(x-128)*.55+(rnd()-.5)*30,h=(green?52:80)+rnd()*42;
      c.strokeStyle=green?'hsl('+(120+rnd()*35)+',34%,'+(15+rnd()*15)+'%)':'hsl(36,'+(35+rnd()*20)+'%,'+(48+rnd()*20)+'%)';
      c.lineWidth=green?3.4:1.8;
      c.beginPath();
      c.moveTo(x,128);
      c.quadraticCurveTo(x,128-h*.6,x+lean,128-h);
      c.stroke();
      if(green)for(let k=0;k<9;k++){
        const t=.35+k*.075,u=x+lean*t*t,v=128-h*t;
        c.lineWidth=1.6;
        c.beginPath();
        c.moveTo(u-9,v-9);c.lineTo(u,v);c.lineTo(u+9,v-9);
        c.stroke();
      }
    }
    if(green&&snow)for(let i=0;i<9;i++){
      c.fillStyle=i%2?'#ffffff':'#dbe7f7';
      c.beginPath();
      c.ellipse(70+i*14,52+rnd()*42,15+rnd()*9,7+rnd()*4,(rnd()-.5)*.6,0,Math.PI*2);
      c.fill();
    }
  });
  return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.45});
}
// The grey conglomerate of the high mountains. With frost, the skin carries
// an attribute of that name: how much snow and rime lies on it.
export function greyStone(frost=false){
  const stone=surface('rock_face_03');
  stone.vertexColors=frost;
  stone.onBeforeCompile=shader=>{
    if(frost)shader.vertexShader='attribute float frost; varying float ice;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n ice=frost;');
    shader.fragmentShader=(frost?'varying float ice;\n':'')+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 grain=texture2D(map,vMapUv).rgb;
        float tone=dot(grain,vec3(.35,.5,.15));
        diffuseColor.rgb*=mix(vec3(tone),grain,.3)*vec3(2.05,2.1,2.3);`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        ${frost?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.94,1.),smoothstep(.3,.62,ice+(tone-.2)*.9));':''}`);
  };
  stone.customProgramCacheKey=()=>'grey stone '+frost;
  return stone;
}
// A stone or a drift with an uneven outline.
export function lump(seed,detail=2,amount=.16){
  // Facets for a stone, one smooth skin for snow.
  const geo=detail>1?new T.SphereGeometry(1,20,14):new T.IcosahedronGeometry(1,detail),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const k=1+amount*(Math.sin(x*3.1+seed)*Math.cos(z*2.7-seed)+.6*Math.sin(y*5.3+x*3.9+seed*2)+.4*Math.sin(z*8.3-y*3+seed));
    p.setXYZ(i,x*k,y*k,z*k);
  }
  geo.computeVertexNormals();
  return geo;
}
export const snowy=()=>new T.MeshLambertMaterial({color:0xf3f8ff});

export function winterLandscape(scene,{center,height,biome,stops,open,fresh=()=>0},small){
  const bed=ground(),fir=spruce(),pine=sprig(true),straw=sprig(false),stone=greyStone(),white=snowy();
  const plane=new T.PlaneGeometry(),boulder=lump(1,1,.2),drift=lump(4,2,.1);
  const chunks=[];
  for(let start=-24;start<stops.at(-1)+46;start+=24){
    const chunk=new T.Group();
    scene.add(chunk);
    chunks.push([start,chunk]);
    const geo=new T.PlaneGeometry(1,1,104,60),{position,uv}=geo.attributes,kind=[];
    for(let i=0;i<position.count;i++){
      const s=start+(position.getY(i)+.5)*24,t=position.getX(i)*2;
      const d=t*13+t**5*25,x=center(s)+d;
      position.setXYZ(i,x,height(s,x),-s);
      uv.setXY(i,x*.24,s*.24);
      kind.push(Math.abs(d)+.13*Math.sin(3.4*s)+.1*Math.cos(x*6),0,fresh(s));
    }
    geo.computeVertexNormals();
    for(let i=0;i<position.count;i++)kind[3*i+1]=smooth(.82,.5,geo.attributes.normal.getY(i));
    geo.setAttribute('kind',new T.Float32BufferAttribute(kind,3));
    const soil=new T.Mesh(geo,bed);
    soil.receiveShadow=true;
    chunk.add(soil);
    const trees=[],rocks=[],caps=[],mounds=[],twigs=[],stalks=[];
    const steep=(s,x)=>Math.abs(height(s,x+.6)-height(s,x-.6))/1.2;
    const rock=(s,x,r)=>{
      const y=height(s,x),h=r*(.55+rnd()*.5),a=rnd()*6;
      rocks.push([x,y+h*.2,-s,r,h,r*.85,a]);
      caps.push([x,y+h*.72,-s,r*.86,h*.5,r*.74,a]);
    };
    for(let j=0;j<70;j++){
      const s=start+24*rnd(),d=(j%2?1:-1)*(5.4+rnd()**1.1*31),x=center(s)+d,type=biome(s),size=rnd(),a=rnd()*3;
      if(open(s,x))continue;
      const y=height(s,x),tilt=steep(s,x);
      if(wooded(type)){
        if(tilt>1.5)continue;
        const h=(type==='edge'?3.4:6)+size*(type==='edge'?6:11);
        for(let k=0;k<3;k++)trees.push([x,y+h*.47,-s,h*.5,h,1,a+k*Math.PI/3]);
        mounds.push([x,y,-s,h*.17,h*.05,h*.17,a]);
      }else if(j%4===0&&tilt<1.2)rock(s,x,.4+size**2*1.9);
      else if(j%4===1&&tilt<.8){
        // Dwarf pines buried up to their tips.
        const r=.8+size*1.2;
        mounds.push([x,y,-s,r,r*.42,r*.9,a]);
        for(let k=0;k<3;k++)twigs.push([x+(k-1)*r*.5,y+r*.42,-s+(k%2-.4)*r*.5,1.5,.72,1,a+k]);
      }
    }
    for(let j=0;j<46;j++){
      const s=start+24*rnd(),d=(j%2?1:-1)*(2.5+rnd()*5),x=center(s)+d;
      if(steep(s,x)>.9||fresh(s)>.2||Math.abs(d)<3)continue;
      if(j%5===0)rock(s,x,.1+rnd()**2*.34);
      else stalks.push([x,height(s,x)+.17,-s,.62+rnd()*.3,.3+rnd()*.26,1,rnd()*3]);
    }
    instances(chunk,plane,fir,trees);
    instances(chunk,boulder,stone,rocks);
    instances(chunk,drift,white,[...caps,...mounds]);
    instances(chunk,plane,pine,twigs,false);
    instances(chunk,plane,straw,stalks,false);
  }
  return (s,rich)=>{
    for(const [start,chunk] of chunks){
      chunk.visible=start<s+(rich?84:58)&&start>s-36;
      const close=start<s+(rich?34:16);
      for(const obj of chunk.children)if(obj.material===straw)obj.visible=close;
    }
  };
}

// Columns of the sparse mesh for the CPU mode, denser beside the path.
const columns=[-33,-26,-20,-16,-13,-10.5,-8.5,-6.8,-5.2,-3.9,-1.75,1.75,3.9,5.2,6.8,8.5,10.5,13,16,20,26,33];
export function simpleWinter(scene,{center,height,biome,stops,open,fresh=()=>0}){
  const chunks=[],materials=new Map(),painted=new T.MeshLambertMaterial({vertexColors:true});
  const cone=new T.ConeGeometry(1,1,7),blob=new T.IcosahedronGeometry(1,1);
  const track=new T.Color(0xb7c8e2),hollow=new T.Color(0xdfe9f7),crest=new T.Color(0xf6faff),rock=new T.Color(0x8d94a3),tint=new T.Color();
  for(let start=-12;start<stops.at(-1)+24;start+=12){
    const chunk=new T.Group();
    scene.add(chunk);
    chunks.push([start,chunk]);
    const add=(geo,color,x,y,z,w,h,d=w)=>{
      if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color}));
      const o=new T.Mesh(geo,materials.get(color));
      o.position.set(x,y,z);
      o.scale.set(w,h,d);
      chunk.add(o);
    };
    const rows=12,points=[],colors=[],faces=[],n=columns.length;
    for(let i=0;i<=rows;i++)for(const [k,d] of columns.entries()){
      const s=start+i*12/rows,x=center(s)+d;
      points.push(x,height(s,x),-s);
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
      const s=-points[3*i+2];
      tint.copy(hollow).lerp(crest,.5+.5*Math.sin(points[3*i]*.7+s*.45));
      tint.lerp(rock,.85*smooth(.8,.5,geo.attributes.normal.getY(i)));
      if(Math.abs(columns[i%n])<2)tint.lerp(track,1-fresh(s));
      tint.toArray(colors,3*i);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    chunk.add(new T.Mesh(geo,painted));
    for(let i=0;i<20;i++){
      const s=start+rnd()*12,x=center(s)+(i%2?1:-1)*(5.4+rnd()*19),h=4+rnd()*7;
      if(open(s,x))continue;
      const y=height(s,x);
      if(wooded(biome(s))){
        for(let k=0;k<3;k++){
          const r=h*(.23-.055*k),at=y+h*(.3+.25*k);
          add(cone,k%2?0x2f6350:0x285645,x,at,-s,r,h*.38);
          add(cone,0xf4f9ff,x,at+h*.075,-s,r*.8,h*.27);
        }
      }else if(i%3===0){
        const r=h*.14;
        add(blob,0x7f8796,x,y+r*.3,-s,r,r*.8);
        add(blob,0xf4f9ff,x,y+r*.8,-s,r*.86,r*.4);
      }
    }
    // The painted ground keeps its own colours. Everything else is merged.
    batch(chunk);
  }
  return s=>{for(const [d,chunk] of chunks)chunk.visible=d>s-22&&d<s+58;};
}

// Snowflakes around the hiker, one small mesh for both renderers. The wind
// carries them along way, in x and z: 0 in calm air, 1 in a gust.
export function snowfall(scene,count=110){
  const geo=new T.BufferGeometry(),points=new Float32Array(count*18),corners=[[-1,-.6],[1,-.6],[0,1.1]];
  const place=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',place);
  geo.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:count*18},(_,i)=>i%3===1?1:0),3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(count*12),2));
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffffff}));
  mesh.frustumCulled=false;
  scene.add(mesh);
  const wrap=(v,size)=>((v%size)+size)%size;
  let across=0,along=0,last=0;
  return (x,y,z,time,amount=1,wind=0,way=[1,0])=>{
    const n=Math.round(count*Math.min(1,amount));
    mesh.visible=n>0;
    const blown=Math.min(.14,Math.max(0,time-last))*(.5+13*wind);
    across+=blown*way[0];
    along+=blown*way[1];
    last=time;
    geo.setDrawRange(0,n*6);
    for(let i=0;i<n;i++){
      const px=x-9+wrap(i*4.7-x+across*(1+.03*(i%9))+.4*Math.sin(time*.9+i),18),pz=z-13+wrap(i*7.3-z+along*(1+.03*(i%7))+.4*Math.cos(time*.7+i),18);
      const py=y-.3+wrap(i*1.93-time*(.75+.06*(i%7)),7),r=.017+.006*(i%4),long=r*(1+7*wind);
      for(let k=0;k<6;k++){
        // Both sides, also where back faces are always skipped.
        const [u,v]=corners[k<3?k:5-k],o=(i*6+k)*3;
        points[o]=px+(way[0]?long:r)*u;
        points[o+1]=py+r*v;
        points[o+2]=pz+(way[1]?long*u*way[1]:0);
      }
    }
    place.needsUpdate=true;
  };
}
