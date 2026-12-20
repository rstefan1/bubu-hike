import * as T from '../vendor/three.module.min.js';

let seed = 552;
// The standalone model viewer uses full detail.
export let detail = 2;
export function beginScene(index) {
  detail = index;
  seed = 552;
}
export function random() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
}

export function paint(width, height, draw) {
  const canvas = document.createElement('canvas');
  const scale = detail === 0 ? Math.min(1,512/Math.max(width,height)) : 1;
  canvas.width = width*scale;
  canvas.height = height*scale;
  const context = canvas.getContext('2d');
  context.scale(scale,scale);
  draw(context, width, height);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

function texture(name, index, onLoad, onError) {
  const suffix = name==='fabric' ? '' : ['-512','-1024',''][index];
  const url = new URL('../assets/' + name + suffix + '.webp', import.meta.url);
  const map = new T.TextureLoader().load(url.href,onLoad,undefined,onError);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = [1,2,4][index];
  return map;
}

export function loadMaps(index,names=['oak','rug']) {
  return Promise.all(names.map(name=>
    new Promise((resolve,reject)=>texture(name,index,resolve,reject))
  ));
}

export const cloth = texture('fabric',0);
const colors = new Map();
export function mat(color, map = null, gloss = 0.02) {
  return new T.MeshPhongMaterial({color, map, specular:new T.Color(gloss,gloss,gloss), shininess:40});
}
export const gold = mat(0xe59429, null, .95);
export const light = color => new T.MeshBasicMaterial({color});

function place(parent, obj, x, y, z) {
  parent.add(obj);
  obj.position.set(x,y,z);
  return obj;
}
export function group(parent, x=0, y=0, z=0) {
  return place(parent,new T.Group(),x,y,z);
}
export function mesh(parent, material, geometry, x=0, y=0, z=0) {
  if (!material.isMaterial) {
    if (!colors.has(material)) colors.set(material,mat(material));
    material = colors.get(material);
  }
  return place(parent,new T.Mesh(geometry,material),x,y,z);
}

const cube = new T.BoxGeometry();
const spheres = [[7,5],[12,8],[20,14]].map(([w,h])=>new T.SphereGeometry(1,w,h));
export function ball(p,m,x,y,z,w,h=w,d=w,geo=spheres[detail]) {
  const obj=mesh(p,m,geo,x,y,z);
  obj.scale.set(w,h,d);
  return obj;
}
export function box(p,m,x,y,z,w,h,d,r=0) {
  if (!r) return ball(p,m,x,y,z,w,h,d,cube);
  if(detail===0 && r<.15) return ball(p,m,x,y,z,w,h,d,cube);
  const segments=[3,4,6][detail];
  const geo=new T.BoxGeometry(w,h,d,segments,segments,segments);
  const {position,normal}=geo.attributes;
  const bound=new T.Vector3(w/2-r,h/2-r,d/2-r);
  for(let i=0;i<position.count;i++){
    const point=new T.Vector3().fromBufferAttribute(position,i);
    const center=point.clone().clamp(bound.clone().negate(),bound);
    const n=point.sub(center).normalize();
    normal.setXYZ(i,n.x,n.y,n.z);
    center.addScaledVector(n,r);
    position.setXYZ(i,center.x,center.y,center.z);
  }
  return mesh(p,m,geo,x,y,z);
}
export function cylinder(p,m,x,y,z,top,bottom,h,n=[9,15,24][detail]) {
  return mesh(p,m,new T.CylinderGeometry(top,bottom,h,n),x,y,z);
}
export function line(p,m,points,r,n=16) {
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
  return mesh(p,m,new T.TubeGeometry(curve,Math.ceil(n*[.5,.75,1][detail]),r,[4,5,6][detail]));
}
export function star(p,m,x,y,z,r) {
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5, s=i%2?r*.48:r;
    shape[i?'lineTo':'moveTo'](Math.sin(a)*s,Math.cos(a)*s);
  }
  shape.closePath();
  return mesh(p,m,new T.ExtrudeGeometry(shape,{depth:.07,bevelEnabled:detail>0,bevelSize:.02,bevelThickness:.03,bevelSegments:1}),x,y,z);
}

export const fade = paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [t,a] of [[0,1],[.25,.78],[.5,.38],[.8,.07],[1,0]]) g.addColorStop(t,'rgba(255,255,255,'+a+')');
  c.fillStyle=g;
  c.fillRect(0,0,128,128);
});
export function shadow(p,x,y,z,w,d,a=.75) {
  const m=new T.MeshBasicMaterial({map:fade,transparent:true,color:0x160602,opacity:a,depthWrite:false});
  const s=mesh(p,m,new T.PlaneGeometry(w,d),x,y+.009,z);
  s.rotation.x=-Math.PI/2;
  return s;
}
export function glow(p,x,y,z,size,color=0xff9529,opacity=.55) {
  const sprite=place(p,new T.Sprite(new T.SpriteMaterial({
    map:fade,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  })),x,y,z);
  sprite.scale.setScalar(size);
  return sprite;
}

// Only generated scene resources are released. Persistent maps are shared
// with the gift markers and the next scene.
export function releaseModel(root) {
  const resources=new Set();
  root.traverse(obj=>{
    if(obj.shadow)resources.add(obj.shadow);
    if(!obj.isMesh && !obj.isPoints)return;
    const {geometry,material}=obj;
    resources.add(geometry);
    resources.add(material);
    const map=material.map;
    if(map && map!==cloth && map!==fade)resources.add(map);
  });
  for(const resource of resources)resource.dispose();
  root.clear();
}

// Combine fixed details into one indexed draw per material.
export function batch(root,cover) {
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert();
  const buckets=new Map();
  root.traverse(obj=>{
    if(!obj.isMesh || obj.material.transparent) return;
    if(!buckets.has(obj.material)) buckets.set(obj.material,[]);
    buckets.get(obj.material).push(obj);
  });
  for(const [material,objects] of buckets) {
    if(objects.length<2) continue;
    const size=objects.reduce((sum,o)=>sum+o.geometry.attributes.position.count,0);
    const geo=new T.BufferGeometry();
    for(const [key,n] of [['position',3],['normal',3],['uv',2]])
      geo.setAttribute(key,new T.BufferAttribute(new Float32Array(size*n),n));
    let offset=0;
    const indices=[];
    for(const obj of objects){
      const g=obj.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,obj.matrixWorld));
      for(const [key,attr] of Object.entries(geo.attributes))
        attr.array.set(g.attributes[key].array,offset*attr.itemSize);
      const count=g.attributes.position.count;
      cover?.bind(obj,geo,indices.length,g.index?.count??count);
      if(g.index) for(const i of g.index.array) indices.push(i+offset);
      else for(let i=0;i<count;i++) indices.push(i+offset);
      offset+=count;
      obj.removeFromParent();
    }
    geo.setIndex(indices);
    mesh(root,material,geo).castShadow=objects.some(o=>o.castShadow);
  }
}

// Render the room's fixed glow sprites together as camera-facing quads.
export function batchGlows(root,cover){
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert();
  const geo=new T.BufferGeometry();
  const centers=[],corners=[],colors=[],sprites=[];
  root.traverse(obj=>{
    if(obj.isSprite && obj.material.map===fade)sprites.push(obj);
  });
  const point=new T.Vector3(),scale=new T.Vector3();
  for(const sprite of sprites){
    cover?.bind(sprite,geo,colors.length,24);
    sprite.getWorldPosition(point).applyMatrix4(inverse);
    sprite.getWorldScale(scale);
    const {color,opacity}=sprite.material;
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
      centers.push(point.x,point.y,point.z);
      corners.push(x*scale.x*.5,y*scale.y*.5,x*.5+.5,y*.5+.5);
      colors.push(color.r,color.g,color.b,opacity);
    }
    sprite.removeFromParent();
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(centers,3));
  geo.setAttribute('corner',new T.Float32BufferAttribute(corners,4));
  geo.setAttribute('tint',new T.Float32BufferAttribute(colors,4));
  const shader=new T.ShaderMaterial({
    uniforms:{halo:{value:fade}},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute vec4 corner;
      attribute vec4 tint;
      varying vec2 coord;
      varying vec4 shade;
      void main(){
        coord=corner.zw;
        shade=tint;
        vec4 center=modelViewMatrix*vec4(position,1.);
        center.xy+=corner.xy;
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      uniform sampler2D halo;
      varying vec2 coord;
      varying vec4 shade;
      void main(){
        gl_FragColor=shade*texture2D(halo,coord);
        #include <colorspace_fragment>
      }`
  });
  mesh(root,shader,geo);
}
