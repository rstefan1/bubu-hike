import * as T from './vendor/three.module.min.js';
import {mesh,random,paint} from './shared/art.js?v=20261219-6';

// Moving water, painted once. The caller slides the map along.
export function ripples(){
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
export function river({from,to,off,y,half},material,list,scene,center){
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

// Falling water, long bright threads.
export function streaks(){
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
// A sheet of nu by nv cells. at(a,b) gives the point, its place in the picture
// and, with paintAt, its colour.
export function strip(p,material,nu,nv,at,paintAt){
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
