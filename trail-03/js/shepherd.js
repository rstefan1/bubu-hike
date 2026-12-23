import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,mat,line,mesh} from '../../mountain/three/shared/art.js?v=20261219-6';

// A Carpathian shepherd, modelled as one continuous skin. Volumes placed
// along the anatomy melt into each other, the surface between them becomes
// the mesh, and the same volumes tell which bones move every point of it.
// Rest pose: standing, nose towards +z, paws at y=0, withers near 1.43.

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;

const bones=['torso','rump','neck','head','jaw','tail1','tail2','tail3','earL','earR',
  ...['fl','fr','hl','hr'].flatMap(leg=>[leg+1,leg+2,leg+3])];
const B=Object.fromEntries(bones.map((name,i)=>[name,i]));

/* ------------------------------------------------------------- volumes */

const volumes=[];
function blob(bone,x,y,z,w,h,l,k=.09,pitch=0){
  const c=Math.cos(pitch),s=Math.sin(pitch),small=Math.min(w,h,l);
  volumes.push({bone:B[bone],k,d(px,py,pz){
    const u=(px-x)/w,a=py-y,b=pz-z,v=(a*c+b*s)/h,t=(b*c-a*s)/l;
    const r=Math.hypot(u,v,t);
    // Exact near the surface, conservative further away.
    const g=Math.hypot(u/w,v/h,t/l);
    return g>1e-6?r*(r-1)/g:-small;
  }});
}
function limb(bone,a,b,r1,r2,k=.06,flat=1){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l2=dx*dx+dy*dy+dz*dz;
  volumes.push({bone:B[bone],k,d(x,y,z){
    const u=x-a[0],v=y-a[1],w=z-a[2];
    const t=clamp((u*dx+v*dy+w*dz)/l2,0,1);
    return Math.hypot((u-t*dx)*flat,v-t*dy,w-t*dz)-(r1+(r2-r1)*t);
  }});
}

// Trunk: deep chest down to the elbows, level back, belly drawn up.
blob('torso',0,1.075,.2,.245,.315,.5,.1,.06);
blob('torso',0,1.02,.5,.2,.245,.2,.1);
blob('torso',0,1.33,.3,.125,.085,.26,.1);
limb('torso',[0,1.17,.02],[0,1.165,-.42],.235,.2,.1);
blob('rump',0,1.13,-.7,.215,.225,.27,.1,.2);
blob('neck',0,1.245,.57,.2,.235,.2,.1,-.3);
limb('neck',[0,1.3,.52],[0,1.63,.86],.215,.15,.09);

// Head: broad skull, gentle stop, strong tapering muzzle.
blob('head',0,1.775,.95,.172,.15,.185,.06);
blob('head',0,1.79,1.02,.13,.115,.13,.05);
for(const s of [-1,1]){
  blob('head',s*.096,1.7,.985,.078,.088,.12,.06);
  blob('head',s*.066,1.845,1.075,.05,.03,.05,.035,.4);
}
limb('head',[0,1.725,1.08],[0,1.7,1.3],.106,.073,.055);
blob('head',0,1.762,1.2,.04,.036,.16,.04,.13);
for(const s of [-1,1])blob('head',s*.038,1.672,1.265,.05,.05,.08,.025);
limb('jaw',[0,1.63,1.04],[0,1.588,1.225],.064,.047,.024);

// Tail: thick with fur, hanging like a sabre with a lifted tip.
limb('tail1',[0,1.24,-.9],[0,1.1,-1.1],.075,.08,.07);
limb('tail2',[0,1.1,-1.1],[0,.78,-1.26],.08,.095,.06);
limb('tail3',[0,.78,-1.26],[0,.52,-1.33],.095,.075,.06);
limb('tail3',[0,.52,-1.33],[0,.41,-1.43],.075,.03,.05);

// Joints, seen from the side as [y,z]. The pivots stay inside the body.
const front={top:[1.1,.36],mid:[.735,.31],low:[.33,.405],end:[.075,.43],x:.165};
const hind={top:[1.07,-.7],mid:[.72,-.57],low:[.4,-.965],end:[.075,-.9],x:.165};
for(const s of [-1,1]){
  const side=s<0?'l':'r',at=([y,z],x)=>[s*x,y,z];
  const f='f'+side,h='h'+side;
  blob('torso',s*.155,1.08,.4,.105,.25,.17,.07,-.35);
  limb(f+1,at([.98,.4],.175),at(front.mid,.17),.12,.09,.07);
  limb(f+2,at(front.mid,.17),at([.5,.375],.165),.086,.062,.05);
  limb(f+2,at([.5,.375],.165),at(front.low,.16),.062,.053,.04);
  blob(f+3,s*.16,.32,.41,.05,.055,.05,.05);
  limb(f+3,at(front.low,.16),at([.1,.445],.16),.05,.048,.04);
  limb(h+1,at([1,-.74],.15),at([.76,-.62],.17),.17,.125,.08);
  blob('rump',s*.13,1.02,-.82,.11,.2,.15,.08,.15);
  limb(h+2,at(hind.mid,.172),at([.55,-.79],.165),.112,.076,.06);
  limb(h+2,at([.55,-.79],.165),at(hind.low,.16),.066,.048,.04);
  blob(h+3,s*.16,.41,-.985,.042,.055,.05,.035);
  limb(h+3,at(hind.low,.16),at([.1,-.9],.16),.046,.047,.04);
  // Paws with four arched toes.
  for(const [leg,z] of [[f+3,.475],[h+3,-.86]]){
    blob(leg,s*.16,.066,z,.07,.056,.095,.04);
    for(let i=0;i<4;i++){
      const u=i-1.5,mid=Math.abs(u)<1;
      blob(leg,s*.16+u*.036,.046,z+(mid?.1:.074),.024,.036,.042,.016);
    }
  }
  // Triangular ear, set above the eye and folded flat beside the head.
  const ear='ear'+(s<0?'L':'R');
  const [ax,ay,az]=[s*.128,1.875,.93],[bx,by,bz]=[s*.24,1.655,1.02];
  const l=Math.hypot(bx-ax,by-ay,bz-az),e=[(bx-ax)/l,(by-ay)/l,(bz-az)/l];
  // Across the ear runs mostly along the head, its thickness sideways.
  let w=[-.1*s,.32,.94];
  const along=w[0]*e[0]+w[1]*e[1]+w[2]*e[2];
  w=w.map((v,i)=>v-along*e[i]);
  const wl=Math.hypot(...w);
  w=w.map(v=>v/wl);
  const n=[e[1]*w[2]-e[2]*w[1],e[2]*w[0]-e[0]*w[2],e[0]*w[1]-e[1]*w[0]];
  volumes.push({bone:B[ear],k:.022,d(x,y,z){
    const p=x-ax,q=y-ay,r=z-az;
    const u=p*e[0]+q*e[1]+r*e[2],v=p*w[0]+q*w[1]+r*w[2],t=p*n[0]+q*n[1]+r*n[2];
    const half=.104*(1-smooth(.0,1.12,u/l))+.012;
    const across=Math.max(Math.abs(v)-half,0),out=Math.max(-u-.02,u-l,0);
    return Math.hypot(across,out,Math.max(Math.abs(t)-.008,0))-.021;
  }});
}

// Sockets keep the eyes under the brow instead of on top of the fur.
const eyeAt=[.088,1.79,1.108];
function field(x,y,z,near=volumes){
  let d=9;
  for(const v of near){
    const e=v.d(x,y,z);
    if(e>d+v.k)continue;
    const h=Math.max(v.k-Math.abs(d-e),0)/v.k;
    d=Math.min(d,e)-h*h*v.k*.25;
  }
  const socket=.042-Math.hypot(Math.abs(x)-eyeAt[0],y-eyeAt[1],z-eyeAt[2]-.012);
  const h=Math.max(.02-Math.abs(d-socket),0)/.02;
  return Math.max(d,socket)+h*h*.005;
}

/* ------------------------------------------------- surface of the volumes */

function sculpt(cell){
  const lo=[-.42,-.14,-1.62],n=[.84,2.16,3.16].map(v=>Math.ceil(v/cell)+1);
  const [nx,ny,nz]=n,at=(i,j,k)=>i+nx*(j+ny*k);
  const grid=new Float32Array(nx*ny*nz).fill(1);
  // Skip empty space: a coarse sample tells how far the skin is.
  const skip=3;
  for(let k=0;k<nz;k+=skip)for(let j=0;j<ny;j+=skip)for(let i=0;i<nx;i+=skip){
    const c=skip/2*cell,x=lo[0]+i*cell+c,y=lo[1]+j*cell+c,z=lo[2]+k*cell+c;
    const d=field(x,y,z),far=Math.abs(d)>cell*skip*1.5+.07;
    const near=far?null:volumes.filter(v=>v.d(x,y,z)<cell*skip*1.8+.12);
    for(let c=k;c<Math.min(nz,k+skip);c++)for(let b=j;b<Math.min(ny,j+skip);b++)for(let a=i;a<Math.min(nx,i+skip);a++)
      grid[at(a,b,c)]=far?d:field(lo[0]+a*cell,lo[1]+b*cell,lo[2]+c*cell,near);
  }
  const index=new Int32Array(nx*ny*nz).fill(-1),points=[],faces=[];
  const corners=[];
  for(let c=0;c<8;c++)corners.push([c&1,c>>1&1,c>>2]);
  const edges=[];
  for(let a=0;a<8;a++)for(const bit of [1,2,4])if(!(a&bit))edges.push([a,a|bit]);
  const v=new Float32Array(8);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let inside=0;
    for(let c=0;c<8;c++){
      const [a,b,e]=corners[c];
      v[c]=grid[at(i+a,j+b,k+e)];
      if(v[c]<0)inside++;
    }
    if(!inside||inside===8)continue;
    let x=0,y=0,z=0,m=0;
    for(const [a,b] of edges){
      if(v[a]<0===v[b]<0)continue;
      const t=v[a]/(v[a]-v[b]),p=corners[a],q=corners[b];
      x+=p[0]+t*(q[0]-p[0]);y+=p[1]+t*(q[1]-p[1]);z+=p[2]+t*(q[2]-p[2]);
      m++;
    }
    index[at(i,j,k)]=points.length/3;
    points.push(lo[0]+(i+x/m)*cell,lo[1]+(j+y/m)*cell,lo[2]+(k+z/m)*cell);
  }
  const step=[1,nx,nx*ny];
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const o=at(i,j,k),solid=grid[o]<0;
    for(let axis=0;axis<3;axis++){
      if(solid===grid[o+step[axis]]<0)continue;
      const u=step[(axis+1)%3],w=step[(axis+2)%3];
      const a=index[o],b=index[o-u],c=index[o-u-w],d=index[o-w];
      if(solid)faces.push(a,b,c,a,c,d);
      else faces.push(a,c,b,a,d,c);
    }
  }
  return {points:new Float32Array(points),faces};
}

/* ----------------------------------------------------------- coat colours */

const tones={grey:0x948875,sand:0xcdbd9f,cream:0xe9dec6,dark:0x453e37,black:0x211c19,rust:0x9a7650};
for(const key in tones)tones[key]=new T.Color(tones[key]);

// Wolf grey: dark saddle, pale chest, belly and legs, black mask.
function coat(x,y,z,ny,noise,c){
  const side=Math.abs(x);
  c.copy(tones.grey);
  if(z<.62&&y<1.6){
    const saddle=smooth(1.02,1.3,y+.05*noise+.12*ny)*smooth(-1.15,-.8,z);
    c.lerp(tones.dark,.86*saddle);
    c.lerp(tones.rust,.35*smooth(.12,.0,Math.abs(y-1.03+.05*noise))*smooth(.42,.2,z));
    c.lerp(tones.sand,.85*smooth(1.0,.8,y+.05*noise));
    c.lerp(tones.cream,.38*smooth(.62,.2,y));
    c.lerp(tones.cream,.55*smooth(.13,.04,side)*smooth(1.0,.85,y)*smooth(-.9,-.7,z));
  }
  if(z<-.86&&side<.13&&y>.36){
    c.copy(tones.grey).lerp(tones.dark,.7*smooth(-.5,.6,ny)+.25*smooth(.72,.45,y));
    c.lerp(tones.sand,.55*smooth(-1.18,-1.05,z+.12*(1.1-y))*smooth(1.05,.8,y));
  }
  if(z>=.3&&y>.76){
    const throat=smooth(.55,1.02,z+.95*(1.38-y))*smooth(.76,.9,y);
    c.lerp(tones.cream,.82*throat*smooth(1.75,1.5,y)*smooth(.3,.5,z));
    c.lerp(tones.dark,.7*smooth(1.32,1.52,y)*smooth(.92,.72,z+.2*noise*.2)*(1-throat));
  }
  if(z>.8&&y>1.52){
    c.copy(tones.grey);
    c.lerp(tones.dark,.62*smooth(.075,.02,side)*smooth(1.8,1.87,y));
    c.lerp(tones.cream,.78*smooth(1.76,1.67,y)*smooth(1.13,1.02,z)*smooth(.82,.9,z));
    c.lerp(tones.cream,.6*smooth(.04,.015,Math.hypot((side-.072)*1.0,(y-1.862)*1.15,(z-1.1)*.8)));
    c.lerp(tones.dark,.72*smooth(.085,.04,Math.hypot(side-eyeAt[0],y-eyeAt[1],z-eyeAt[2])));
    c.lerp(tones.black,.95*smooth(1.12,1.225,z+.35*(1.72-y)+.02*noise));
  }
}

// Length of the fur, from the bare nose to the ruff and the tail.
function fluff(x,y,z){
  const side=Math.abs(x);
  let l=.062;
  if(y<.75)l=lerp(.017,.05,smooth(.3,.75,y));
  if(z<-.45&&y>.5&&y<1.05)l=Math.max(l,.085*smooth(-.7,-.98,z));
  if(z<-.92&&side<.14&&y>.36)l=.115;
  if(z>.35&&y>.85)l=Math.max(l,.105*smooth(.35,.6,z));
  if(z>.75&&y>1.5)l=lerp(l,.028,smooth(.82,1.0,z+.25*(y-1.7)));
  if(z>.8&&y>1.5)l=lerp(l,.006,smooth(1.07,1.2,z));
  if(z>.45&&y>1.2)l*=lerp(.12,1,smooth(.02,.1,Math.abs((y-1.5)*.68+(z-.735)*.73)));
  // Cheek whiskers frame the face.
  if(z>.82&&z<1.05&&y>1.55&&y<1.74&&side>.08)l=Math.max(l,.06);
  return l*smooth(.02,.055,Math.hypot(side-eyeAt[0],y-eyeAt[1],z-eyeAt[2]));
}
function comb(x,y,z,out){
  if(z>.95&&y>1.5)out.set(Math.sign(x)*.35,-.15,-1);
  else if(z>.5&&y>.95)out.set(0,-1,-.45);
  else if(y<.8)out.set(0,-1,-.3);
  else if(z<-.9&&Math.abs(x)<.14)out.set(0,-1,-.35);
  else out.set(Math.sign(x)*.1,-.62,-1);
}
const wave=(x,y,z)=>Math.sin(x*21+z*13)*Math.cos(y*19-z*9)*.6+Math.sin(z*31+y*27-x*17)*.4;

// Hair stands in layers over the skin. Every layer keeps fewer, thinner
// strands than the one below, so the outline ends in locks, not in a line.
function pelt(layers){
  const material=new T.MeshLambertMaterial({vertexColors:true});
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>',`#include <common>
        attribute vec3 rest;
        attribute vec3 lay;
        attribute float hair;
        varying vec3 root;
        varying float tip;
        varying float fur;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        tip=(float(gl_InstanceID)+1.)/${layers.toFixed(1)};
        root=rest;
        fur=smoothstep(.015,.09,hair);
        transformed+=normal*hair*tip*(1.-.3*tip)+lay*hair*tip*tip*.95;`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec3 root;
        varying float tip;
        varying float fur;
        vec3 scatter(vec3 p){
          p=fract(p*vec3(.1031,.1030,.0973));
          p+=dot(p,p.yxz+33.33);
          return fract((p.xxy+p.yxx)*p.zyx);
        }`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 q=root*mix(120.,74.,fur),cell=floor(q),pick=scatter(cell+7.);
        float lock=.5+.5*sin(root.x*47.+sin(root.y*39.)*2.)*sin(root.z*43.+root.y*31.);
        float grown=(.35+.65*pick.x)*(.55+.45*lock);
        if(tip>grown)discard;
        float gap=length(q-cell-.5-(pick-.5)*.4);
        if(gap>mix(1.,.3,tip/grown))discard;
        diffuseColor.rgb*=mix(1.,mix(.55,1.22,tip)*(.86+.28*pick.y)*(.88+.24*lock),.35+.65*fur);
        diffuseColor.rgb*=1.-.5*step(.84,pick.z)*tip*fur;`);
  };
  return material;
}

/* -------------------------------------------------------------- the dog */

const turn=(m,y,z,angle,ty=y,tz=z)=>{
  // Rotate about a side-to-side axis through (y,z), then carry it to (ty,tz).
  const c=Math.cos(angle),s=Math.sin(angle);
  return m.set(1,0,0,0, 0,c,-s,ty-c*y+s*z, 0,s,c,tz-s*y-c*z, 0,0,0,1);
};

export function shepherd(parent,simple,fine){
  const root=group(parent);
  root.name='bujor';
  const {points,faces}=sculpt(simple?.044:fine?.029:.038);
  const count=points.length/3;
  const normals=new Float32Array(count*3),colors=new Float32Array(count*3),lay=new Float32Array(count*3);
  const hair=new Float32Array(count),who=new Uint8Array(count*4),how=new Float32Array(count*4);
  const tint=new T.Color(),flow=new T.Vector3(),normal=new T.Vector3();
  for(let i=0;i<count;i++){
    let [x,y,z]=points.subarray(i*3,i*3+3);
    const e=.004,near=volumes.filter(v=>v.d(x,y,z)<.15);
    for(let pass=0;pass<2;pass++){
      normal.set(field(x+e,y,z,near)-field(x-e,y,z,near),field(x,y+e,z,near)-field(x,y-e,z,near),field(x,y,z+e,near)-field(x,y,z-e,near)).normalize();
      // Pull the point onto the true surface.
      const d=clamp(field(x,y,z,near),-.012,.012);
      x-=normal.x*d;y-=normal.y*d;z-=normal.z*d;
    }
    const noise=wave(x,y,z);
    coat(x,y,z,normal.y,noise,tint);
    // Near volumes share the point between their bones.
    const pull=new Map();
    let sum=0;
    for(const v of near){
      const w=Math.exp(-Math.max(0,v.d(x,y,z)+.02)/.02);
      pull.set(v.bone,Math.max(pull.get(v.bone)||0,w));
    }
    const flap=(pull.get(B.earL)||0)+(pull.get(B.earR)||0);
    const ear=smooth(.3,.75,flap/(flap+(pull.get(B.head)||0)+1e-9));
    tint.lerp(tones.dark,.8*ear);
    const l=lerp(fluff(x,y,z),.02,ear);
    comb(x,y,z,flow);
    if(ear>.4)flow.set(Math.sign(x)*.4,-1,.3);
    flow.addScaledVector(normal,-flow.dot(normal)).multiplyScalar(1/Math.max(.4,flow.length()));
    const best=[...pull].sort((a,b)=>b[1]-a[1]).slice(0,4);
    for(const [,w] of best)sum+=w;
    best.forEach(([bone,w],k)=>{who[i*4+k]=bone;how[i*4+k]=w/sum;});
    if(simple){
      // Without layers the skin itself carries the locks.
      const grow=Math.min(l,.075)*(.42+.34*noise);
      x+=normal.x*grow+flow.x*l*.3;y+=normal.y*grow+flow.y*l*.3;z+=normal.z*grow+flow.z*l*.3;
      tint.multiplyScalar(1+.16*noise);
    }
    points.set([x,y,z],i*3);
    normal.toArray(normals,i*3);
    flow.toArray(lay,i*3);
    tint.toArray(colors,i*3);
    hair[i]=l;
  }
  const geo=new T.BufferGeometry();
  const moving=[[points,'position'],[normals,'normal'],[lay,'lay']].map(([from,name])=>{
    const to=new T.BufferAttribute(from.slice(),3);
    to.setUsage(T.DynamicDrawUsage);
    geo.setAttribute(name,to);
    return [from,to];
  });
  geo.setAttribute('rest',new T.BufferAttribute(points,3));
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  geo.setAttribute('hair',new T.BufferAttribute(hair,1));
  geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2),2));
  geo.setIndex(faces);
  const skin=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));
  skin.castShadow=skin.receiveShadow=true;
  skin.frustumCulled=false;
  root.add(skin);
  if(!simple){
    const layers=fine?14:9,fur=new T.InstancedMesh(geo,pelt(layers),layers);
    const still=new T.Matrix4();
    for(let i=0;i<layers;i++)fur.setMatrixAt(i,still);
    fur.frustumCulled=false;
    fur.receiveShadow=true;
    root.add(fur);
  }

  // Rigid details ride on the head and neck bones.
  const pose=bones.map(()=>new T.Matrix4());
  const rider=bone=>{
    const o=group(root);
    o.matrixAutoUpdate=false;
    o.matrix=pose[B[bone]];
    return o;
  };
  const face=rider('head'),chin=rider('jaw'),throat=rider('neck');
  const wet=mat(0x17120f,null,.55);
  wet.shininess=90;
  const amber=mat(0x6b3c1a,null,.3),gleam=new T.MeshBasicMaterial({color:0xfffdf4});
  const lids=[];
  const pupils=[-1,1].map(s=>{
    const eye=group(face,s*eyeAt[0],eyeAt[1],eyeAt[2]-.008);
    eye.rotation.y=s*.34;
    ball(eye,wet,0,0,-.004,.037,.036,.034);
    const iris=group(eye);
    ball(iris,amber,0,0,.012,.0285,.0285,.022);
    ball(iris,wet,0,0,.0215,.0155,.0165,.0145);
    ball(eye,gleam,.0105,.012,.034,.0065);
    ball(eye,gleam,-.009,-.009,.0345,.003);
    const lid=ball(face,tones.dark.getHex(),s*eyeAt[0],eyeAt[1],eyeAt[2]-.004,.041,.04,.038);
    lids.push(lid);
    ball(face,tones.dark.getHex(),s*eyeAt[0],eyeAt[1]+.019,eyeAt[2]-.012,.041,.03,.04).rotation.set(.35,s*.34,s*-.22);
    // Dark rims shape the friendly almond of the eye.
    for(const [r,a,b] of [[.0375,.25,2.9],[.0375,3.5,5.9]]){
      const arc=Array.from({length:7},(_,i)=>{const t=a+(b-a)*i/6;return [r*1.06*Math.cos(t),r*.86*Math.sin(t)+(t<3?.002:0),.016-.012*Math.abs(Math.cos(t))];});
      line(eye,0x17120f,arc,.0055,8);
    }
    return iris;
  });
  const nose=group(face,0,1.722,1.345);
  ball(nose,wet,0,.004,0,.05,.034,.034);
  ball(nose,wet,0,-.016,-.002,.03,.026,.03);
  for(const s of [-1,1]){
    ball(nose,wet,s*.029,-.002,.004,.026,.025,.028);
    ball(nose,0x050303,s*.026,-.004,.026,.0095,.0085,.008);
  }
  line(face,0x0d0908,[[0,1.693,1.363],[0,1.673,1.361],[0,1.655,1.345]],.005,6);
  ball(chin,0x2a1412,0,1.622,1.15,.045,.018,.14);
  const tongue=group(chin,0,1.634,1.085);
  const lick=[[0,0,0],[0,.004,.07],[0,-.004,.13],[0,-.024,.172],[0,-.062,.186]];
  lick.slice(1).forEach(([,y,z],i)=>{
    const [,v,w]=lick[i],o=ball(tongue,0xd8717b,0,(y+v)/2,(z+w)/2,.036-.002*i,.012,Math.hypot(y-v,z-w)*.5+.016);
    o.rotation.x=Math.atan2(v-y,z-w);
  });
  for(const s of [-1,1])ball(chin,0xf6eedb,s*.028,1.632,1.235,.0065,.016,.0065);

  // A red collar with a brass tag, sunk a little into the ruff.
  const collar=group(throat,0,1.488,.745);
  collar.rotation.x=.82;
  const band=mesh(collar,0xc42a20,new T.TorusGeometry(.2,.021,10,48));
  band.rotation.x=Math.PI/2;
  band.scale.set(1,1,1.7);
  const tag=group(collar,0,-.03,.232);
  tag.rotation.x=-.82;
  const brass=mat(0xe2a733,null,.8);
  ball(tag,brass,0,.012,0,.014,.02,.014);
  ball(tag,brass,0,-.045,.012,.046,.046,.012);
  ball(tag,0xa8761c,0,-.045,.02,.02,.02,.0085);
  root.traverse(o=>{if(o.isMesh)o.castShadow=!o.isInstancedMesh;});

  /* ----------------------------------------------------------- movement */

  const local=new T.Matrix4(),spin=new T.Matrix4();
  const swivel=(m,x,y,z,yaw,roll=0)=>{
    // Turn about an upright axis through a joint.
    spin.makeRotationFromEuler(new T.Euler(0,yaw,roll));
    return m.makeTranslation(x,y,z).multiply(spin).multiply(local.makeTranslation(-x,-y,-z));
  };
  const big=new T.Matrix4().makeTranslation(0,1.66,.87).scale(new T.Vector3(1.13,1.13,1.13)).multiply(new T.Matrix4().makeTranslation(0,-1.66,-.87));
  const joint=new T.Matrix4(),yaw=new T.Matrix4();
  const point=new T.Vector3();
  const seg=([y,z],[u,v])=>({l:Math.hypot(u-y,v-z),a:Math.atan2(v-z,u-y)});
  const legs=[['fl',-1,front,0],['fr',1,front,Math.PI],['hl',-1,hind,Math.PI],['hr',1,hind,0]].map(([name,s,j,phase])=>({
    b:B[name+1],s,j,phase,hind:j===hind,up:seg(j.top,j.mid),down:seg(j.mid,j.low),foot:seg(j.low,j.end)
  }));

  /**
   * walk, sit and sniff blend the stances from 0 to 1. stride is half a
   * step, floor(x,z) the ground under a paw, relative to the root.
   */
  function move({time,phase,walk,stride,sit,sniff,slope,look,lift,wag,pant,blink,floor}){
    const S=front.top;
    const bob=.022*walk*Math.cos(phase*2)+.006*Math.sin(time*2.2)*(1-walk);
    const pitch=-slope*(1-sit)-.56*sit+.2*sniff*(1-sit)+.018*walk*Math.sin(phase*2+.6);
    const sink=-.03-.1*sniff*(1-sit)-.02*walk;
    const sway=.035*walk*Math.sin(phase);
    turn(pose[B.torso],...S,pitch,S[0]+sink+bob,S[1]);
    const trunk=pose[B.torso];
    pose[B.rump].copy(trunk).multiply(swivel(yaw,0,1.13,-.3,sway,-sway*.8));

    // Keep the head level while the body tips, unless he follows a scent.
    const nod=lerp(-pitch*.8+.05*Math.sin(phase*2)*walk+.16*sit-lift*.18,1.4,sniff);
    pose[B.neck].copy(trunk).multiply(swivel(yaw,0,1.3,.52,look*.35)).multiply(turn(joint,1.3,.52,nod));
    const level=lerp(-nod*.45-pitch*.2-.05*sit,-.3+.07*Math.sin(time*11),sniff);
    pose[B.head].copy(pose[B.neck]).multiply(swivel(yaw,0,1.66,.87,look*.65,look*.12)).multiply(turn(joint,1.66,.87,level)).multiply(big);
    pose[B.jaw].copy(pose[B.head]).multiply(turn(joint,1.66,1.0,.02+pant*(.13+.03*Math.sin(time*13))-.06*(1-pant)));
    tongue.visible=pant>.35;

    const flop=.1*walk*Math.sin(phase*2+1)+.05*Math.sin(time*1.3);
    for(const [name,s] of [['earL',-1],['earR',1]]){
      const flick=.35*Math.max(0,Math.sin(time*.83+s))**40;
      pose[B[name]].copy(pose[B.head]).multiply(swivel(yaw,s*.13,1.87,.93,s*(.12*lift),s*(flop+flick+.42*lift+.12*sniff)));
    }
    const raise=.18*walk+.55*smooth(.25,.6,wag)*(1-sit);
    pose[B.tail1].copy(pose[B.rump]).multiply(swivel(yaw,0,1.22,-.9,wag*.55*Math.sin(time*(8+wag*9)))).multiply(turn(joint,1.22,-.9,raise+sit*.42));
    pose[B.tail2].copy(pose[B.tail1]).multiply(swivel(yaw,0,1.1,-1.1,wag*.45*Math.sin(time*(8+wag*9)-.7))).multiply(turn(joint,1.1,-1.1,raise*.45+sit*.4));
    pose[B.tail3].copy(pose[B.tail2]).multiply(swivel(yaw,0,.78,-1.26,wag*.5*Math.sin(time*(8+wag*9)-1.4))).multiply(turn(joint,.78,-1.26,raise*.35+sit*.35+.06*Math.sin(phase*2)*walk));

    for(const {b,s,j,phase:offset,hind:back,up,down,foot} of legs){
      point.set(0,...j.top).applyMatrix4(pose[back?B.rump:B.torso]);
      const hy=point.y,hz=point.z;
      // The paw rests on the ground two fifths of the step, then swings.
      const t=(((phase+offset)/(2*Math.PI))%1+1)%1,down1=.44;
      const swing=t<down1?0:(t-down1)/(1-down1);
      const along=t<down1?1-2*t/down1:-Math.cos(Math.PI*swing);
      const raised=Math.sin(Math.PI*swing)*walk;
      const base=j.end[1]+(back?sit*.5:sit*-.02);
      const pz=base+along*stride*walk*(back?.92:1);
      const py=j.end[0]+floor(s*j.x,pz)+raised*(back?.15:.19);
      // The pastern folds as the paw leaves the ground and lies flat when he sits.
      const fold=(back?.75:-1.15)*raised+(back?-.32:.3)*Math.min(0,along)*walk*(swing?.3:1)*(back?-1:1);
      const lean=foot.a+fold+(back?-1.32*sit:0);
      const ay=py-foot.l*Math.cos(lean),az=pz-foot.l*Math.sin(lean);
      const dy=ay-hy,dz=az-hz,far=clamp(Math.hypot(dy,dz),Math.abs(up.l-down.l)+.01,up.l+down.l-.002);
      const aim=Math.atan2(dz,dy);
      const bend=Math.acos(clamp((up.l**2+far**2-down.l**2)/(2*up.l*far),-1,1));
      // Elbows point back, knees point forward.
      const a=aim+(back?-bend:bend);
      const ky=hy+up.l*Math.cos(a),kz=hz+up.l*Math.sin(a);
      const c=Math.atan2(az-kz,ay-ky);
      turn(pose[b],...j.top,a-up.a,hy,hz);
      turn(pose[b+1],...j.mid,c-down.a,ky,kz);
      turn(pose[b+2],...j.low,lean-foot.a,ky+down.l*Math.cos(c),kz+down.l*Math.sin(c));
    }
    lids.forEach(o=>{o.visible=blink;});
    pupils.forEach(o=>{o.position.x=.006*Math.sin(time*.7);});

    // Bend the skin on the processor: both renderers draw the same dog.
    const m=pose.map(o=>o.elements);
    for(const [from,to] of moving){
      const out=to.array,place=from===points?1:0;
      for(let i=0,p=0,q=0;i<count;i++,p+=3,q+=4){
        const x=from[p],y=from[p+1],z=from[p+2];
        let a=0,b=0,c=0;
        for(let k=0;k<4;k++){
          const w=how[q+k];
          if(!w)break;
          const e=m[who[q+k]];
          a+=w*(e[0]*x+e[4]*y+e[8]*z+place*e[12]);
          b+=w*(e[1]*x+e[5]*y+e[9]*z+place*e[13]);
          c+=w*(e[2]*x+e[6]*y+e[10]*z+place*e[14]);
        }
        out[p]=a;out[p+1]=b;out[p+2]=c;
      }
      to.needsUpdate=true;
    }
  }
  return {root,move};
}
