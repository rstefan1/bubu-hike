import * as T from './vendor/three.module.min.js';
import {batch,random as rnd} from './shared/art.js?v=20261219-6';
import {surface,instances,spruce,meadow} from './nature.js';
import {crown} from './autumn.js';
import {sprig,lump,greyStone} from './winter.js';

// A mountain in the middle of May: beeches in new leaf at the foot, spruces
// above, then dwarf pines, rocks and the last patches of snow. Same interface
// as landscape and simpleLandscape (nature.js). The path gives biome(s):
// 'beech', 'upper' or 'towers', thaw(s): how much snow is left, 0 to 1, and
// swept(s,x): where nothing grows and no stones lie.
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const petals=[0xffd132,0xfffdf0,0x9a6cf0,0xf7e27a,0xb7a2ff];
// Where the snow lingers: in rounded patches, never on the trodden path.
export const patch=(x,s,d)=>smooth(.12,.5,Math.sin(x*.33+s*.21)*Math.cos(s*.27-x*.16)+.35*Math.sin(x*.8-s*.6)-.12)*smooth(2,3.6,Math.abs(d));

function ground(){
  const dirt=surface('grass_path_2'),grass=surface('aerial_grass_rock');
  const forest=surface('forest_ground_04'),rock=surface('rock_face_03');
  dirt.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{forest:{value:forest.map},meadow:{value:grass.map},cliff:{value:rock.map}});
    shader.vertexShader='attribute vec4 kind; varying vec4 lie; varying vec3 spot;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n lie=kind; spot=position;');
    shader.fragmentShader='uniform sampler2D forest,meadow,cliff; varying vec4 lie; varying vec3 spot;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 soil=texture2D(map,vMapUv).rgb;
        vec3 lawn=texture2D(meadow,vMapUv*.54).rgb;
        vec3 litter=texture2D(forest,vMapUv*1.35).rgb;
        vec3 stone=texture2D(cliff,vec2(spot.x*.6+spot.z,spot.y*1.15)*.19).rgb;
        stone=mix(vec3(dot(stone,vec3(.35,.5,.15))),stone,.42)*1.75;
        float patchy=.5+.5*sin(spot.x*.9+sin(spot.z*.7)*2.)*sin(spot.z*.55);
        // Last year's leaves between the first grass, a meadow higher up.
        vec3 fallen=mix(litter*vec3(1.35,1.02,.66),lawn*vec3(.7,1.34,.5),smoothstep(.3,.7,patchy+lawn.g*.35));
        vec3 floor_=mix(fallen,lawn*vec3(.74,1.24,.55),lie.w);
        soil=mix(soil,litter,.3);
        float f=smoothstep(1.13,1.98,lie.x+soil.r*1.2-lawn.g);
        diffuseColor.rgb=mix(soil*vec3(1.12,.97,.84),floor_,f);
        float bare=smoothstep(.35,.65,lie.y+(stone.g-.45)*.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,stone*vec3(1.08,1.04,.98),bare);
        float snow=smoothstep(.42,.56,lie.z+(lawn.g-.4)*.45)*(1.-.75*bare);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.97)+.1*(litter-.4),snow);
      `);
  };
  return dirt;
}

export function springLandscape(scene,{center,height:road,terrainHeight:height=road,biome,stops,open,thaw=()=>0,swept=()=>false},small){
  const soil=ground(),fir=spruce(),grass=meadow(),bark=surface('bark_willow'),stem=surface('bark_willow');
  const leaf=crown((lit,vary)=>[70+lit*12+vary*14,48+vary*22,23+lit*33]);
  const pine=sprig(true,false),stone=greyStone(),needle=new T.MeshLambertMaterial({color:0x22402a});
  // Beech bark is smooth and silvery.
  stem.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 rind=texture2D(map,vMapUv).rgb;
      diffuseColor.rgb*=mix(vec3(dot(rind,vec3(.35,.5,.15))),rind,.18)*vec3(1.5,1.55,1.4)+.13;`);
  };
  grass.color.setRGB(.86,1.12,.7);
  const plane=new T.PlaneGeometry(),trunk=new T.CylinderGeometry(.045,.13,1,8),log=new T.CylinderGeometry(.026,.16,1,7);
  const boulder=lump(1,1,.2),hump=lump(4,2,.16),bloom=new T.IcosahedronGeometry(1,0),petal=new T.MeshLambertMaterial();
  const greens=[0xffffff,0xf1ffd0,0xdcf5b0,0xfff6c8,0xe9ffe0];
  const chunks=[];
  for(let start=-24;start<stops.at(-1)+46;start+=24){
    const chunk=new T.Group();
    scene.add(chunk);
    chunks.push([start,chunk]);
    const geo=new T.PlaneGeometry(1,1,104,60),{position,uv}=geo.attributes,kind=[];
    for(let i=0;i<position.count;i++){
      const s=start+(position.getY(i)+.5)*24,t=position.getX(i)*2;
      const d=t*13+t**5*27,x=center(s)+d;
      position.setXYZ(i,x,height(s,x),-s);
      uv.setXY(i,x*.24,s*.24);
      kind.push(Math.abs(d)+.15*Math.sin(4*s)+.12*Math.cos(x*7),0,thaw(s)*patch(x,s,d),biome(s)==='beech'?0:1);
    }
    geo.computeVertexNormals();
    for(let i=0;i<position.count;i++)kind[4*i+1]=smooth(.78,.5,geo.attributes.normal.getY(i));
    geo.setAttribute('kind',new T.Float32BufferAttribute(kind,4));
    const bed=new T.Mesh(geo,soil);
    bed.receiveShadow=true;
    chunk.add(bed);
    const trunks=[],boughs=[],logs=[],firs=[],rocks=[],humps=[],twigs=[],blades=[],flowers=[];
    const steep=(s,x)=>Math.abs(height(s,x+.6)-height(s,x-.6))/1.2;
    for(let j=0;j<74;j++){
      const s=start+24*rnd(),d=(j%2?1:-1)*(5.6+rnd()**1.1*28),x=center(s)+d,type=biome(s),size=rnd(),a=rnd()*6,pick=Math.floor(rnd()*5);
      if(open(s,x))continue;
      const y=height(s,x)-.15,tilt=steep(s,x);
      if(type==='towers'||type==='upper'&&j%3===0){
        if(tilt>1.6)continue;
        if(j%4===0){
          const r=.4+size**2*1.7;
          rocks.push([x,y+r*.25,-s,r,r*(.6+.5*size),r*.85,a]);
        }else if(j%4<3){
          // Dwarf pine: a low dark hump under bristling twigs.
          const r=.9+size*1.1;
          humps.push([x,y,-s,r*.9,r*.42,r*.8,a]);
          for(let k=0;k<11;k++){
            const ring=k<7?.82:.36,b=k*(k<7?.9:1.57)+a;
            twigs.push([x+r*ring*Math.cos(b),y+r*(k<7?.3:.56)+.12,-s+r*ring*Math.sin(b),1.5,.8+.25*(k%2),1,Math.PI/2-b+.5*(k%3-1)]);
          }
        }
      }else if(tilt>1.7)continue;
      else if(type==='upper'||j%9===0){
        const h=(type==='upper'?5:8)+size*9;
        // Its boughs must not reach over the path.
        if(Math.abs(d)<4.4+h*.26)continue;
        logs.push([x,y+.42*h,-s,h*.145,h*1.16,h*.145]);
        for(let k=0;k<2;k++)firs.push([x,y+h*.48,-s,h*.49,h,1,a+k*Math.PI/2]);
      }else if(Math.abs(d)<7.6&&j%3){
        const w=1.3+size*1.4;
        for(let k=0;k<2;k++)boughs.push([x,y+w*.42,-s,w*1.15,w,1,a+k*Math.PI/2,greens[pick]]);
      }else{
        const h=7+size*8;
        trunks.push([x,y+h*.36,-s,h*.26,h*.76,h*.26,a]);
        for(let k=0;k<3;k++)boughs.push([x,y+h*.61,-s,h*.8,h*.84,1,a+k*Math.PI/3,greens[pick]]);
      }
    }
    for(let j=0;j<130;j++){
      const s=start+24*rnd(),d=(j%2?1:-1)*(1.6+rnd()**.8*5),x=center(s)+d,r=.03+rnd()**3*(Math.abs(d)>3.4?.5:.06);
      if(swept(s,x)||height(s,x)<road(s,x)-.1)continue;
      rocks.push([x,height(s,x),-s,r,r*.75,r*.85,rnd()*6]);
    }
    for(let j=0;j<(small?430:860);j++){
      const s=start+24*rnd(),d=(j%2?1:-1)*(1.5+rnd()**1.35*9.5),x=center(s)+d,y=height(s,x),type=biome(s);
      if(swept(s,x)||thaw(s)*patch(x,s,d)>.35||y<road(s,x)-.1||steep(s,x)>.9)continue;
      if(type==='beech'&&j%5<2)continue;
      const h=(.16+rnd()*(type==='towers'?.24:.42))*Math.min(1,Math.abs(d)-1);
      blades.push([x,y+h*.29,-s,h*1.35,h,1,rnd()*Math.PI]);
      if(j%9===0){
        const color=petals[Math.floor(j/9)%5];
        for(let k=0;k<6;k++)flowers.push([x+rnd()*.3,y+h*(.5+rnd()*.4),-s+rnd()*.3,.046,.034,.046,0,color]);
      }
    }
    instances(chunk,trunk,stem,trunks);
    instances(chunk,plane,leaf,boughs);
    instances(chunk,log,bark,logs);
    instances(chunk,plane,fir,firs);
    instances(chunk,boulder,stone,rocks);
    instances(chunk,hump,needle,humps);
    instances(chunk,plane,pine,twigs,false);
    instances(chunk,plane,grass,blades,false);
    instances(chunk,bloom,petal,flowers,false);
  }
  return (s,rich)=>{
    for(const [start,chunk] of chunks){
      chunk.visible=start<s+(rich?78:50)&&start>s-36;
      const close=start<s+(rich?32:15);
      for(const obj of chunk.children)if(obj.material===grass||obj.material===petal)obj.visible=close;
    }
  };
}

// Columns of the sparse mesh for the CPU mode, denser beside the path.
const columns=[-33,-26,-20.5,-17,-14.5,-12.5,-10.5,-8.7,-7.2,-5.8,-4.5,-3.5,-1.75,1.75,3.5,4.5,5.8,7.2,8.7,10.5,13,16,20,26,33];
export function simpleSpring(scene,{center,height:road,terrainHeight:height=road,biome,stops,open,thaw=()=>0,swept=()=>false}){
  const chunks=[],materials=new Map(),painted=new T.MeshLambertMaterial({vertexColors:true});
  const cone=new T.ConeGeometry(1,1,7),blob=new T.IcosahedronGeometry(1,1),trunk=new T.CylinderGeometry(.13,.26,1,5);
  const [track,litter,lawn,meadowy,rock,snow]=[0xc7a077,0x9c9a55,0x86b24a,0x9dbb52,0xa9a59c,0xf2f7ff].map(c=>new T.Color(c)),tint=new T.Color();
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
    const rows=15,points=[],colors=[],faces=[],n=columns.length;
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
      const d=columns[i%n],s=-points[3*i+2],x=points[3*i],wave=.5+.5*Math.sin(x*.9+s*.7);
      if(biome(s)==='beech')tint.copy(litter).lerp(lawn,.35+.6*wave);
      else tint.copy(lawn).lerp(meadowy,wave);
      tint.lerp(rock,smooth(.76,.5,geo.attributes.normal.getY(i)));
      tint.lerp(snow,smooth(.3,.6,thaw(s)*patch(x,s,d)));
      if(Math.abs(d)<2)tint.copy(track);
      tint.toArray(colors,3*i);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    chunk.add(new T.Mesh(geo,painted));
    for(let i=0;i<26;i++){
      const s=start+rnd()*12,x=center(s)+(i%2?1:-1)*(2.2+rnd()*3),y=height(s,x),r=.06+rnd()*.17;
      if(swept(s,x)||y<road(s,x)-.1)continue;
      add(blob,i%3?0x6f9a3c:petals[i%5],x,y+.03,-s,i%3?r*1.2:.07,i%3?r:.07);
    }
    for(let i=0;i<21;i++){
      const s=start+rnd()*12,x=center(s)+(i%2?1:-1)*(5.8+rnd()*18),size=rnd(),type=biome(s);
      if(open(s,x))continue;
      const y=height(s,x)-.1;
      if(type==='towers'){
        if(i%3)add(blob,i%2?0x3c6b41:0x2f5a3a,x,y+.3,-s,1.2+size,.7+.4*size);
        else add(blob,0xa09b90,x,y+.2,-s,.5+size,.5+size*.6);
      }else if(type==='upper'||i%5===0){
        const h=4+size*7;
        add(trunk,0x765030,x,y+h*.2,-s,1,h*.4);
        for(let k=0;k<2;k++)add(cone,k?0x3f8a52:0x2f6b48,x,y+h*(.42+.3*k),-s,h*(.2-.06*k),h*.55);
      }else{
        const h=8+size*6;
        add(trunk,0x9b9588,x,y+h*.25,-s,1,h*.5);
        for(let k=0;k<4;k++)add(blob,[0x8fc04a,0xa6cf5c,0x7bb043][(i+k)%3],x+(k%3-1)*h*.15,y+h*(.48+.12*k),-s+(k%2-.5)*h*.15,h*(.26-.03*k),h*.19);
      }
    }
    // The painted ground keeps its own colours. Everything else is merged.
    batch(chunk);
  }
  return s=>{for(const [d,chunk] of chunks)chunk.visible=d>s-22&&d<s+56;};
}
