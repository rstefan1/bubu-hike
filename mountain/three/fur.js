import * as T from './vendor/three.module.min.js';

// Animals sculpted as one skin: volumes melt into a distance field, the
// surface of the field becomes the mesh, and hair grows on it in layers.
// Every volume has d(x,y,z), its distance, and k, how softly it blends.

// The skin around a distance field, inside the box that starts at lo.
export function sculpt({field,volumes,lo,size,cell}){
  const n=size.map(v=>Math.ceil(v/cell)+1);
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

// Hair stands in layers over the skin. Every layer keeps fewer, thinner
// strands than the one below, so the outline ends in locks, not in a line.
export function pelt(layers){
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
