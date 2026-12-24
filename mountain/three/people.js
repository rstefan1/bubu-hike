import * as T from './vendor/three.module.min.js';
import {sculpt} from './fur.js';
import {group,ball,line,mesh,mat,cloth,batch,detail} from './shared/art.js?v=20261219-6';

// Hikers in winter clothes. Body, head, arms and legs are each one smooth
// skin, painted by the nearest garment. Instead of the knitted hat they may
// wear a cap (with a peak) or a helmet, and carry a backpack, by colour. A figure stands on y=0, faces +z and
// is 1.7 tall before scaling.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const blob=(color,[x,y,z],[w,h,l],k=.05)=>({color,k,d(px,py,pz){
  const u=(px-x)/w,v=(py-y)/h,t=(pz-z)/l,r=Math.hypot(u,v,t),g=Math.hypot(u/w,v/h,t/l);
  return g>1e-6?r*(r-1)/g:-Math.min(w,h,l);
}});
export const limb=(color,a,b,r1,r2,k=.04)=>{
  const d=b.map((v,i)=>v-a[i]),l2=d[0]**2+d[1]**2+d[2]**2;
  return {color,k,d(x,y,z){
    const u=x-a[0],v=y-a[1],w=z-a[2],t=clamp((u*d[0]+v*d[1]+w*d[2])/l2,0,1);
    return Math.hypot(u-t*d[0],v-t*d[1],w-t*d[2])-(r1+(r2-r1)*t);
  }};
};
// The volumes in a box from lo, as one mesh. Paint may colour it further:
// paint(x,y,z,normal,color).
export function skin(parent,volumes,lo,size,fine=1,paint=null){
  const cell=(detail?.021:.034)*fine;
  const field=(x,y,z,near=volumes)=>{
    let d=9;
    for(const v of near){
      const e=v.d(x,y,z),h=Math.max(v.k-Math.abs(d-e),0)/v.k;
      d=Math.min(d,e)-h*h*v.k*.25;
    }
    return d;
  };
  const {points,faces}=sculpt({field,volumes,lo,size,cell}),normals=[],colors=[],n=new T.Vector3(),tint=new T.Color(),other=new T.Color(),e=.004;
  for(let i=0;i<points.length;i+=3){
    const [x,y,z]=points.subarray(i,i+3);
    n.set(field(x+e,y,z)-field(x-e,y,z),field(x,y+e,z)-field(x,y-e,z),field(x,y,z+e)-field(x,y,z-e)).normalize();
    normals.push(n.x,n.y,n.z);
    // The nearest garment gives the colour, with a soft edge to the next.
    let best=9;
    for(const v of volumes)best=Math.min(best,v.d(x,y,z));
    tint.setRGB(0,0,0);
    let sum=0;
    for(const v of volumes){
      const w=Math.max(0,1-(v.d(x,y,z)-best)/.011);
      sum+=w;
      other.setHex(v.color);
      tint.r+=other.r*w;tint.g+=other.g*w;tint.b+=other.b*w;
    }
    tint.multiplyScalar(1/sum);
    paint?.(x,y,z,n,tint);
    colors.push(tint.r,tint.g,tint.b);
  }
  const geo=new T.BufferGeometry(),set=(name,data,width)=>geo.setAttribute(name,new T.Float32BufferAttribute(data,width));
  set('position',points,3);set('normal',normals,3);set('color',colors,3);set('uv',new Float32Array(points.length/3*2),2);
  geo.setIndex(faces);
  const o=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));
  o.castShadow=o.receiveShadow=true;
  parent.add(o);
  return o;
}

export function person(parent,{size=1,jacket,trim,trousers=0x2f3b52,boots=0x5a3a26,hat,skin:tone=0xf2c6a2,hair=0x6b4226,braids=false,mitts=0xf4f1ea,beard=false,cap=null,pack=null,helmet=null}){
  const root=group(parent),p=group(root);
  p.scale.setScalar(size);
  const torso=[
    blob(jacket,[0,1.06,0],[.225,.3,.165],.08),blob(jacket,[0,.84,0],[.225,.15,.18],.08),
    limb(jacket,[-.14,1.28,0],[.14,1.28,0],.1,.1,.08),blob(trim,[0,1.385,-.05],[.135,.07,.115],.03),
    limb(tone,[0,1.36,.01],[0,1.46,.01],.07,.065,.03)
  ];
  for(const y of [.95,1.13])torso.push({color:trim,k:.012,d:(x,v,z)=>Math.max(Math.abs(v-y)-.017,Math.hypot(x/.232,z/.172)*.2-.2)});
  skin(p,torso,[-.34,.62,-.28],[.68,.94,.56]);
  const head=group(p,0,1.46,.01),skull=[
    blob(tone,[0,.13,.005],[.122,.142,.128],.03),blob(tone,[0,.055,.045],[.088,.07,.08],.05),
    blob(tone,[0,.108,.133],[.02,.024,.024],.02),
    blob(hair,[0,.15,-.035],[.132,.142,.122],.012)
  ];
  for(const d of [-1,1]){
    skull.push(blob(tone,[d*.06,.085,.082],[.043,.04,.04],.04));
    if(braids)skull.push(limb(hair,[d*.115,.1,-.01],[d*.145,-.07,.045],.036,.034,.02),limb(hair,[d*.145,-.07,.045],[d*.14,-.25,.085],.034,.02,.02));
  }
  if(beard)skull.push(blob(hair,[0,.022,.075],[.082,.06,.06],.02));
  skin(head,skull,[-.24,-.32,-.22],[.48,.66,.42],.62);
  // The knitted hat, the cap or the helmet.
  const wool=mat(helmet??cap??hat,cloth),light=mat(trim,cloth),top=group(head,0,.185,-.012);
  top.rotation.x=-.13;
  const dome=[[.146,-.01],[.145,.04],[.13,.095],[.095,.14],[.045,.163],[.001,.167]].map(v=>new T.Vector2(...v));
  mesh(top,wool,new T.LatheGeometry(dome,28));
  if(cap!==null)mesh(top,wool,new T.CylinderGeometry(.14,.14,.014,24,1,false,-.95,1.9),0,.006,.075).rotation.x=.1;
  else mesh(top,light,new T.TorusGeometry(.143,helmet===null?.026:.014,10,32)).rotation.x=Math.PI/2;
  if(helmet!==null)ball(top,0xfff2b8,0,.07,.135,.03,.024,.02);
  if(helmet===null&&cap===null)for(let i=0;i<14;i++){
    const y=1-2*(i+.5)/14,r=Math.sqrt(1-y*y),a=i*2.4;
    ball(top,light,.03*r*Math.cos(a),.19+.03*y,.03*r*Math.sin(a),.03);
  }
  const eyes=[];
  for(const d of [-1,1]){
    const eye=group(head,d*.046,.135,.121);
    ball(eye,0xfdfdfd,0,0,-.004,.021,.018,.012);
    ball(eye,0x3b2a20,0,0,.006,.0125,.0135,.007);
    ball(eye,0xffffff,d*.004,.005,.0125,.0035);
    batch(eye);
    eyes.push(eye);
    line(head,hair,[[d*.026,.166,.13],[d*.047,.173,.127],[d*.068,.164,.115]],.0045,6);
  }
  const mouth=line(head,0xa8483f,[[-.034,.057,.13],[-.017,.046,.138],[0,.042,.141],[.017,.046,.138],[.034,.057,.13]],.0055,10);
  batch(top);
  if(pack!==null){
    const sack=group(p);
    skin(sack,[blob(pack,[0,1.1,-.235],[.17,.25,.115],.05),blob(pack,[0,1.32,-.21],[.15,.07,.1],.03),blob(trim,[0,1.0,-.33],[.11,.1,.05],.02),
      ...[-1,1].map(d=>limb(trim,[d*.11,1.33,-.1],[d*.13,1.3,.06],.024,.024,.01)),...[-1,1].map(d=>limb(trim,[d*.13,1.3,.06],[d*.17,1.0,.1],.024,.02,.01))],[-.26,.8,-.46],[.52,.66,.68]);
  }
  const arms=[-1,1].map(d=>{
    const arm=group(p,d*.215,1.27,0);
    skin(arm,[limb(jacket,[0,0,0],[d*.045,-.27,.0],.083,.07,.05),limb(jacket,[d*.045,-.27,0],[d*.035,-.46,.07],.07,.062,.05),
      limb(trim,[d*.035,-.455,.068],[d*.034,-.485,.079],.066,.064,.01),blob(mitts,[d*.032,-.55,.1],[.05,.075,.055],.03),blob(mitts,[d*-.012,-.53,.125],[.02,.04,.022],.02)],
      [-.2,-.68,-.13],[.4,.82,.36]);
    return arm;
  });
  const legs=[-1,1].map(d=>{
    const leg=group(p,d*.1,.82,0);
    skin(leg,[limb(trousers,[0,0,0],[0,-.38,.012],.105,.085,.05),limb(trousers,[0,-.38,.012],[0,-.62,-.005],.085,.082,.05),
      limb(boots,[0,-.6,-.01],[0,-.73,-.01],.084,.078,.02),blob(boots,[0,-.755,.06],[.076,.062,.15],.05)],
      [-.16,-.88,-.16],[.32,1.02,.42]);
    return leg;
  });
  return {root,head,arms,legs,mouth,animate(time,walk=0,wave=0){
    const swing=Math.sin(time*8.5)*walk;
    legs.forEach((leg,i)=>{leg.rotation.x=(i?-1:1)*swing*.55;});
    arms.forEach((arm,i)=>{arm.rotation.set((i?1:-1)*swing*.45,0,0);});
    if(wave)arms[1].rotation.set(0,0,2.55+.3*Math.sin(time*7));
    p.position.y=.03*Math.abs(Math.cos(time*8.5))*walk;
    p.rotation.z=.02*Math.sin(time*1.6);
    head.rotation.y=.12*Math.sin(time*.8);
    eyes.forEach(eye=>{eye.scale.y=time%3.9<.12?.1:1;});
  }};
}
