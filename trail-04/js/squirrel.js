import * as T from '../../mountain/three/vendor/three.module.min.js';
import {sculpt,pelt} from '../../mountain/three/fur.js';
import {group,ball,mat,line} from '../../mountain/three/shared/art.js?v=20261219-6';

// Tomiță, a red squirrel, modelled like Bujor: one furry skin for the body
// and one for the tail, which swings on its own. Rest pose: sitting up,
// nose towards +z, feet at y=0, about as tall as Bubu.

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};

function blob(x,y,z,w,h,l,k=.06,pitch=0){
  const c=Math.cos(pitch),s=Math.sin(pitch),small=Math.min(w,h,l);
  return {k,d(px,py,pz){
    const u=(px-x)/w,a=py-y,b=pz-z,v=(a*c+b*s)/h,t=(b*c-a*s)/l,r=Math.hypot(u,v,t),g=Math.hypot(u/w,v/h,t/l);
    return g>1e-6?r*(r-1)/g:-small;
  }};
}
function limb(a,b,r1,r2,k=.04){
  const d=b.map((v,i)=>v-a[i]),l2=d[0]**2+d[1]**2+d[2]**2;
  return {k,d(x,y,z){
    const u=x-a[0],v=y-a[1],w=z-a[2],t=clamp((u*d[0]+v*d[1]+w*d[2])/l2,0,1);
    return Math.hypot(u-t*d[0],v-t*d[1],w-t*d[2])-(r1+(r2-r1)*t);
  }};
}
const body=[
  blob(0,.31,-.05,.2,.27,.2,.08,-.15),blob(0,.55,.035,.145,.2,.135,.08,-.2),
  limb([0,.66,.05],[0,.8,.09],.105,.1,.07),
  blob(0,.865,.11,.128,.118,.14,.05),blob(0,.83,.225,.075,.066,.09,.05),limb([0,.825,.25],[0,.812,.315],.05,.034,.03)
];
for(const d of [-1,1]){
  body.push(
    blob(d*.17,.2,-.02,.1,.19,.2,.06,.3),limb([d*.17,.055,-.02],[d*.18,.035,.23],.05,.036),
    limb([d*.12,.59,.09],[d*.155,.46,.17],.052,.038),limb([d*.155,.46,.17],[d*.055,.5,.3],.036,.027,.025),
    blob(d*.065,.815,.2,.06,.058,.07,.04),
    limb([d*.078,.94,.085],[d*.1,1.045,.065],.046,.02,.025),limb([d*.1,1.045,.065],[d*.112,1.13,.045],.017,.006,.015)
  );
  for(let i=-1;i<2;i++)body.push(limb([d*.18+i*.026,.03,.22],[d*.18+i*.034,.022,.275],.016,.012,.012));
}
// The brush rises behind the back and curls over at the top.
const curl=[[0,.1,-.2,.06],[0,.13,-.36,.11],[0,.33,-.47,.15],[0,.58,-.48,.165],[0,.82,-.45,.15],[0,.99,-.5,.11],[0,1.06,-.61,.075],[0,1.0,-.73,.035]];
const tail=curl.slice(1).map((b,i)=>limb(curl[i].slice(0,3),b.slice(0,3),curl[i][3],b[3],.07));

const eyeAt=[.098,.885,.2];
function blend(volumes,socket){
  return (x,y,z,near=volumes)=>{
    let d=9;
    for(const v of near){
      const e=v.d(x,y,z);
      if(e>d+v.k)continue;
      const h=Math.max(v.k-Math.abs(d-e),0)/v.k;
      d=Math.min(d,e)-h*h*v.k*.25;
    }
    return socket?Math.max(d,.03-Math.hypot(Math.abs(x)-eyeAt[0]-.012,y-eyeAt[1],z-eyeAt[2]-.012)):d;
  };
}
const tones=Object.fromEntries(Object.entries({rust:0xa8481f,light:0xd0733a,dark:0x6d2a12,cream:0xf4e9d4}).map(([k,v])=>[k,new T.Color(v)]));
const wave=(x,y,z)=>Math.sin(x*27+z*17)*Math.cos(y*23-z*11)*.6+Math.sin(z*37+y*31-x*19)*.4;

function coat(x,y,z,nz,noise,c){
  c.copy(tones.rust).lerp(tones.light,.4+.25*noise);
  c.lerp(tones.dark,.45*smooth(.06,0,Math.abs(x))*smooth(.02,-.12,z));
  c.lerp(tones.dark,.8*smooth(1.0,1.08,y));
  // Cream shirt from the chin to the belly.
  const front=smooth(.15,.6,nz)*smooth(.125,.075,Math.abs(x)+.02*noise);
  c.lerp(tones.cream,.95*front*smooth(.1,.18,y)*smooth(.8,.76,y-.2*(z-.25)));
  c.lerp(tones.cream,.8*smooth(.8,.775,y)*smooth(.2,.27,z)*smooth(.62,.7,y));
  const eye=Math.hypot(Math.abs(x)-eyeAt[0],y-eyeAt[1],z-eyeAt[2]);
  c.lerp(tones.cream,.85*smooth(.062,.05,eye)*smooth(.03,.04,eye));
}

function skin(parent,volumes,box,cell,simple,layers,paint,length,flow){
  const field=blend(volumes,paint===coat),{points,faces}=sculpt({field,volumes,...box,cell}),count=points.length/3;
  const normals=[],colors=[],hair=[],lay=[],n=new T.Vector3(),way=new T.Vector3(),tint=new T.Color();
  for(let i=0;i<count;i++){
    let [x,y,z]=points.subarray(3*i,3*i+3);
    const e=.004;
    n.set(field(x+e,y,z)-field(x-e,y,z),field(x,y+e,z)-field(x,y-e,z),field(x,y,z+e)-field(x,y,z-e)).normalize();
    const d=clamp(field(x,y,z),-.01,.01),noise=wave(x,y,z);
    x-=n.x*d;y-=n.y*d;z-=n.z*d;
    paint(x,y,z,n.z,noise,tint);
    const l=length(x,y,z);
    flow(x,y,z,way);
    way.addScaledVector(n,-way.dot(n)).multiplyScalar(1/Math.max(.4,way.length()));
    if(simple){
      const grow=l*(.5+.3*noise);
      x+=n.x*grow+way.x*l*.3;y+=n.y*grow+way.y*l*.3;z+=n.z*grow+way.z*l*.3;
      tint.multiplyScalar(1+.15*noise);
    }
    points.set([x,y,z],3*i);
    normals.push(n.x,n.y,n.z);
    colors.push(tint.r,tint.g,tint.b);
    lay.push(way.x,way.y,way.z);
    hair.push(l);
  }
  const geo=new T.BufferGeometry(),set=(name,data,size)=>geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
  set('position',points,3);set('rest',points,3);set('normal',normals,3);set('color',colors,3);
  set('lay',lay,3);set('hair',hair,1);set('uv',new Float32Array(count*2),2);
  geo.setIndex(faces);
  const under=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));
  under.castShadow=under.receiveShadow=true;
  parent.add(under);
  if(simple)return;
  const fur=new T.InstancedMesh(geo,pelt(layers),layers),still=new T.Matrix4();
  for(let i=0;i<layers;i++)fur.setMatrixAt(i,still);
  fur.receiveShadow=true;
  parent.add(fur);
}

export function squirrel(parent,simple,fine){
  const root=group(parent),pose=group(root),brush=group(pose,0,.12,-.2),cell=simple?.034:.021,layers=fine?12:8;
  skin(pose,body,{lo:[-.34,-.06,-.36],size:[.68,1.26,.76]},cell,simple,layers,coat,
    (x,y,z)=>{
      let l=.036;
      if(y<.09||z>.24&&y>.4&&y<.6)l=.008;
      if(y>.74)l=.02*smooth(.34,.2,z)+.004;
      if(y>1.05)l=.045;
      return l*smooth(.034,.06,Math.hypot(Math.abs(x)-eyeAt[0],y-eyeAt[1],z-eyeAt[2]));
    },
    (x,y,z,out)=>y>1.02?out.set(0,1,-.1):out.set(Math.sign(x)*.15,-1,-.35));
  const swing=group(brush,0,-.12,.2);
  skin(swing,tail,{lo:[-.3,-.08,-.84],size:[.6,1.3,.8]},cell*1.15,simple,layers+2,
    (x,y,z,nz,noise,c)=>{
      c.copy(tones.rust).lerp(tones.light,.5+.4*noise);
      c.lerp(tones.dark,.55*smooth(.08,0,Math.abs(x))*smooth(-.2,.3,nz));
      c.lerp(tones.light,.6*smooth(.9,1.05,y));
    },
    (x,y)=>.075+.055*smooth(.2,.6,y),
    (x,y,z,out)=>y<.25?out.set(Math.sign(x)*.4,.1,-1):y<.85?out.set(Math.sign(x)*.55,1,-.25):out.set(Math.sign(x)*.3,.5,-1));

  const wet=mat(0x120c0a,null,.6);
  const lids=[];
  for(const d of [-1,1]){
    const eye=group(pose,d*eyeAt[0],eyeAt[1],eyeAt[2]);
    ball(eye,wet,0,0,0,.031,.034,.031);
    ball(eye,new T.MeshBasicMaterial({color:0xffffff}),d*.013,.013,.026,.0075);
    lids.push(ball(pose,0xa8481f,d*eyeAt[0],eyeAt[1],eyeAt[2],.034,.037,.034));
    for(let i=-1;i<2;i++)line(pose,0x3a2218,[[d*.04,.815+i*.01,.315],[d*.13,.82+i*.03,.33],[d*.2,.815+i*.055,.3]],.0022,6);
  }
  ball(pose,wet,0,.832,.345,.018,.013,.012);
  line(pose,0x3a2218,[[-.022,.792,.325],[0,.8,.342],[.022,.792,.325]],.003,6);
  const nut=group(pose,0,.52,.345);
  ball(nut,0x9a6530,0,0,0,.062,.068,.06);
  ball(nut,0xc99a62,0,.035,0,.045,.04,.043);
  nut.children.concat(lids).forEach(o=>{o.castShadow=true;});
  // leap from 0, sitting, to 1, stretched out in a jump.
  return {root,nut,animate(time,leap=0){
    pose.rotation.x=1.05*leap+.02*Math.sin(time*2.1)*(1-leap);
    pose.position.set(0,.16*leap,-.2*leap);
    pose.scale.y=1+.012*Math.sin(time*3.2);
    brush.rotation.x=-.75*leap+.07*Math.sin(time*1.7);
    brush.rotation.z=.1*Math.sin(time*2.3);
    nut.position.y=.52+.012*Math.sin(time*9)*(1-leap);
    lids.forEach(o=>{o.visible=time%3.7<.12;});
  }};
}
