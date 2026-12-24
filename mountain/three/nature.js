import * as T from './vendor/three.module.min.js';
import {batch,paint,random as rnd} from './shared/art.js';

export function surface(name,color=0xffffff) {
  const map=new T.TextureLoader().load(new URL('./assets/'+name+'.webp',import.meta.url).href);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return new T.MeshLambertMaterial({map,color});
}

// Irregular needle sprays on intersecting vertical planes. The trunk is solid.
export function spruce() {
  const map=paint(512,1024,c=>{
    function twig(x,y,length,angle,depth,shade) {
      const dx=Math.cos(angle)*length, dy=Math.sin(angle)*length;
      c.strokeStyle=depth ? '#364125' : 'hsl('+(92+rnd()*40)+',37%,'+shade+'%)';
      c.lineWidth=depth*1.4+1.5;
      c.beginPath();
      c.moveTo(x,y);
      c.quadraticCurveTo(x+dx*.5,y+dy*.82+length*.11,x+dx,y+dy);
      c.stroke();
      if(!depth)return;
      const n=depth===2?28:12;
      for(let j=0;j<n;j++){
        const f=j/n;
        twig(x+dx*f,y+dy*f+length*.28*f*(1-f),length*(.12+rnd()*.29)*(1-f*.63),
          angle+(j%2?1:-1)*(.35+rnd())+.16,depth-1,shade+rnd()*12);
      }
    }
    for(let i=0;i<195;i++){
      const y=882-i*4.45, length=(.5+rnd()*.49)*(18+218*(y/880)**.75);
      c.save();
      c.translate(256,y);
      c.scale(i%2?-1:1,1);
      twig(0,0,length,.57*y/882-.32+rnd()*.5,2,6+rnd()*13);
      c.restore();
    }
  });
  return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.47});
}

export function instances(parent,geometry,material,list,cast=true) {
  if(!list.length)return;
  const obj=new T.InstancedMesh(geometry,material,list.length);
  const dummy=new T.Object3D();
  list.forEach(([x,y,z,w,h,d,angle=0,color],i)=>{
    dummy.position.set(x,y,z);
    dummy.rotation.y=angle;
    dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    obj.setMatrixAt(i,dummy.matrix);
    if(color)obj.setColorAt(i,new T.Color(color));
  });
  obj.castShadow=cast;
  obj.receiveShadow=true;
  parent.add(obj);
}

export function meadow() {
  const map=paint(256,128,c=>{
    for(let j=0;j<190;j++){
      const x=rnd()*256,y=6+rnd()*92+Math.abs(x-128)*.42,dx=(rnd()-.55)*59;
      c.fillStyle=['#a7b649','#859738','#d9cd66','#658129','#557428'][j%5];
      c.beginPath();
      c.moveTo(x-3,128);
      c.quadraticCurveTo(x,y+24,x+dx,y);
      c.quadraticCurveTo(x+3,y+22,x+2,128);
      c.fill();
    }
    const g=c.createLinearGradient(0,56,0,128);
    g.addColorStop(0,'#1a280800');
    g.addColorStop(1,'#24320ade');
    c.globalCompositeOperation='source-atop';
    c.fillStyle=g;
    c.fillRect(0,0,256,128);
  });
  return new T.MeshLambertMaterial({map,alphaTest:.5,side:T.DoubleSide});
}

// Blend the track into the grass using distance from the centre and soil detail.
function ground() {
  const dirt=surface('grass_path_2'), grass=surface('aerial_grass_rock');
  const forest=surface('forest_ground_04');
  dirt.onBeforeCompile=shader=>{
    shader.uniforms.forest={value:forest.map};
    shader.uniforms.meadow={value:grass.map};
    shader.vertexShader='attribute float verge; varying float edge;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n edge = verge;');
    shader.fragmentShader='uniform sampler2D forest; uniform sampler2D meadow; varying float edge;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 soil=texture2D(map,vMapUv).rgb;
        vec3 lawn=texture2D(meadow,vMapUv*.54).rgb;
        vec3 litter=texture2D(forest,vMapUv*1.35).rgb;
        soil=mix(soil,litter,.28);
        float f=smoothstep(1.13,1.98,edge+soil.r*1.2-lawn.g);
        diffuseColor.rgb=mix(soil*vec3(1.15,.98,.85),lawn*vec3(.62,1.26,.62),f);
      `);
  };
  return dirt;
}
export function landscape(scene,{center,height:road,terrainHeight:height=road,biome,stops,alpine=false,open=()=>false,swept=()=>false},small) {
  const dirt=ground(), fir=spruce(), grass=meadow(), rock=surface('rock_face_03',0xe8edfa);
  const bark=surface('bark_willow'), plane=new T.PlaneGeometry(), trunk=new T.CylinderGeometry(.026,.16,1,7);
  const stone=new T.DodecahedronGeometry(1,0);
  const petals=new T.MeshLambertMaterial(), bloom=new T.IcosahedronGeometry(1,0);
  const chunks=[];
  for(let start=-24;start<stops.at(-1)+46;start+=24){
    const chunk=new T.Group();
    scene.add(chunk);
    chunks.push([start,chunk]);
    const geo=new T.PlaneGeometry(1,1,100,60);
    const {position,uv}=geo.attributes, edge=[];
    for(let i=0;i<position.count;i++){
      const s=start+(position.getY(i)+.5)*24, t=position.getX(i)*2;
      const d=t*12+t**5*23,x=center(s)+d;
      position.setXYZ(i,x,height(s,x),-s);
      uv.setXY(i,x*.24,s*.24);
      edge.push(Math.abs(d)+.15*Math.sin(4*s)+.12*Math.cos(x*7));
    }
    geo.setAttribute('verge',new T.Float32BufferAttribute(edge,1));
    geo.computeVertexNormals();
    const soil=new T.Mesh(geo,dirt);
    soil.receiveShadow=true;
    chunk.add(soil);
    const trees=[], trunks=[], rocks=[], blades=[], flowers=[];
    for(let j=0;j<82;j++){
      const s=start+24*rnd(), type=biome(s), side=j%2?1:-1;
      const d=side*(6.25+rnd()*22), x=center(s)+d,y=height(s,x);
      if(alpine){
        if(type==='cirque'||open(s,x))continue;
        if(type==='ridge'){
          if(j%3===0){
            const r=.5+rnd()*2.2;
            rocks.push([x,y,-s,r,r*(.5+rnd()),r,rnd()*6]);
          }
          continue;
        }
      }else{
        if(open(s,x))continue;
        if((s>375&&s<399&&Math.abs(d)<12)||(s>142&&s<192&&Math.abs(d)<9))continue;
        if((s>283&&s<311&&d<0)||(s<32&&Math.abs(d)<12)||(s<15 && d<0) || (s>198&&s<216&&d>0) || (s>450&&Math.abs(d)<9))continue;
      }
      if(type==='karst' && rnd()<.52){
        const r=1+rnd()*3;
        rocks.push([x,y,-s,r,r*(1+rnd()*1.8),r,rnd()*6]);
      }else if(type==='spruce'||Math.abs(d)>14||rnd()<.17){
        const h=type==='jneapan'?1+rnd()*2:5+rnd()*10, a=rnd()*6;
        trunks.push([x,y+.42*h,-s,h*.145,h*1.16,h*.145]);
        for(let k=0;k<2;k++)trees.push([x,y+h*.48,-s,h*.49,h,1,a+k*Math.PI/2]);
      }
    }
    for(let j=0;j<230;j++){
      const s=start+24*rnd(), d=(j%2?1:-1)*rnd()**.65*5.5,x=center(s)+d;
      if(swept(s,x))continue;
      if(!alpine&&s>150&&s<190&&Math.abs(d)>2)continue;
      const r=.025+rnd()**3*(Math.abs(d)>3.4?.62:.074);
      rocks.push([x,height(s,x),-s,r,r*.75,r*.85,rnd()*6]);
    }
    for(let j=0;j<(small?490:960);j++){
      const s=start+24*rnd(), d=(j%2?1:-1)*(1.46+rnd()**1.45*9);
      const x=center(s)+d, y=height(s,x), h=(.19+rnd()*.53)*Math.min(1,Math.abs(d)-1);
      if(swept(s,x))continue;
      if(!alpine&&s>150&&s<190&&Math.abs(d)>2&&Math.abs(d)<6)continue;
      blades.push([x,y+h*.29,-s,h*1.35,h,1,rnd()*Math.PI]);
      if(j%14===0){
        const color=[0xffd132,0xfffcdd,0x9664ff,0xffaf12][j%6/2];
        for(let k=0;k<6;k++)flowers.push([x+rnd()*.24,y+h*(.48+rnd()*.4),-s+rnd()*.26,.044,.032,.044,0,color]);
      }
    }
    instances(chunk,trunk,bark,trunks);
    instances(chunk,plane,fir,trees);
    instances(chunk,stone,rock,rocks);
    instances(chunk,plane,grass,blades,false);
    instances(chunk,bloom,petals,flowers,false);
  }
  return (s,rich)=>{
    for(const [start,chunk] of chunks){
      chunk.visible=start<s+(rich?74:49)&&start>s-36;
      const close=start<s+(rich?32:15);
      for(const obj of chunk.children){
        if(obj.material===grass||obj.material===petals)obj.visible=close;
      }
    }
  };
}

// Distant ridges, kept at the horizon as the player travels.
export function horizon(scene) {
  const sky=new T.TextureLoader().load(new URL('./assets/sky.webp',import.meta.url).href);
  sky.colorSpace=T.SRGBColorSpace;
  const dome=new T.Mesh(new T.SphereGeometry(240,64,32),new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false}));
  scene.add(dome);
  for(let k=0;k<3;k++){
    const geo=new T.PlaneGeometry(1,1,360,22), p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const a=p.getX(i)*Math.PI*2, t=p.getY(i)+.5;
      const r=78+44*k+t*30, b=a+k*7;
      const h=12+k*13+7*Math.sin(6*b)+4*Math.cos(13*b)+2*Math.sin(29*b)+rnd()*2;
      p.setXYZ(i,r*Math.sin(a),t*(h+32)-32,-r*Math.cos(a));
    }
    geo.computeVertexNormals();
    dome.add(new T.Mesh(geo,new T.MeshLambertMaterial({color:[0x73989b,0x87a9b5,0xaac0d3][k],side:T.DoubleSide,fog:false})));
  }
  return dome;
}

// A sparse mesh for the CPU mode. No landscape textures or instancing needed.
export function simpleLandscape(scene,{center,height:road,terrainHeight:height=road,biome,stops,alpine=false,open=()=>false,swept=()=>false}){
  const chunks=[];
  const trunk=new T.CylinderGeometry(.13,.21,4,5);
  const crown=new T.ConeGeometry(1,1,7);
  const stone=new T.IcosahedronGeometry(1,0);
  const materials=new Map();
  const fine=start=>!alpine&&(start>=144&&start<192||start>=84&&start<132);
  for(let start=-12;start<stops.at(-1)+22;start+=12){
    const chunk=new T.Group();
    scene.add(chunk);
    chunks.push([start,chunk]);
    function add(geo,color){
      if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color}));
      const o=new T.Mesh(geo,materials.get(color));
      chunk.add(o);
      return o;
    }
    for(const side of [-1,0,1]){
      const karst=fine(start);
      const geo=new T.PlaneGeometry(1,1,side?(karst?26:9):3,karst?30:12);
      const p=geo.attributes.position;
      for(let i=0;i<p.count;i++){
        const s=start+(p.getY(i)+.5)*12;
        const u=side*p.getX(i)+.5;
        const w=karst?u*u:u,x=center(s)+(side?side*(1.75+26*w):p.getX(i)*3.5);
        let y=height(s,x);
        // Where a finer piece meets a plain one, it follows the plain edge.
        const edge=p.getY(i)<-.499?-12:p.getY(i)>.499?12:0;
        if(side&&karst&&edge&&!fine(start+edge)){
          const k=Math.min(8,Math.floor(w*9)),at=j=>height(s,center(s)+side*(1.75+26*j/9));
          y=at(k)+(at(k+1)-at(k))*(w*9-k);
        }
        p.setXYZ(i,x,y,-s);
      }
      geo.computeVertexNormals();
      add(geo,side?0x84b344:0xd9ac71);
    }
    for(let i=0;i<30;i++){
      const s=start+rnd()*12,x=center(s)+(i%2?1:-1)*(2.1+rnd()*3.2);
      if(swept(s,x))continue;
      if(!alpine&&s>150&&s<190)continue;
      const r=.08+rnd()*.29;
      const o=add(stone,i%4?0x558836:0xa59c88);
      o.scale.set(r,r*.8,r);
      o.position.set(x,height(s,x),-s);
      if(i%5===1){
        const bloom=add(stone,i%2?0xffbe24:0xfff6d8);
        bloom.scale.setScalar(.078);
        bloom.position.set(x,o.position.y+r*.86,-s);
      }
    }
    for(let i=0;i<29;i++){
      const s=start+rnd()*12,x=center(s)+(i%2?1:-1)*(5+rnd()*17),y=height(s,x);
      if(alpine){
        if(biome(s)==='cirque'||open(s,x))continue;
        if(biome(s)==='ridge'){
          const o=add(stone,0x939497);
          o.scale.set(1.6,.6+rnd()*2,1.3);
          o.position.set(x,y,-s);
          continue;
        }
        if(biome(s)==='jneapan'){
          const o=add(stone,0x386443);
          o.scale.set(1.6,1+rnd(),1.4);
          o.position.set(x,y,-s);
          continue;
        }
      }else{
        if(open(s,x))continue;
        if((s>375&&s<399&&Math.abs(x-center(s))<12)||(s>142&&s<192&&Math.abs(x-center(s))<9))continue;
        if((s>283&&s<311&&x<center(s))||(s<24&&s>0&&Math.abs(x-center(s))<12)||(s>450&&Math.abs(x-center(s))<10))continue;
      }
      if(biome(s)==='karst'){
        const o=add(stone,0xb7b4ab);
        o.scale.set(2,2+rnd()*6,2);
        o.position.set(x,y,-s);
      }else if(biome(s)==='spruce'||i%3===0){
        add(trunk,0x765030).position.set(x,y-.1,-s);
        const h=4+rnd()*7;
        for(let j=0;j<2;j++){
          const o=add(crown,j?0x33864c:0x296543);
          o.position.set(x,y+1+h*(.37+j*.28),-s);
          o.scale.set(2-j*.55,h*.75,2-j*.55);
        }
      }
    }
    batch(chunk);
  }
  return s=>{for(const [d,chunk] of chunks)chunk.visible=d>s-22&&d<s+56;};
}
