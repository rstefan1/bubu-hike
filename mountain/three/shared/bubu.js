import * as T from '../vendor/three.module.min.js';
import {detail, ball, cloth, group, line, mat, paint, random, batch} from './art.js?v=20261219-6';

const dark = mat(0x231b25,cloth);
const peach = mat(0xffd5cd,cloth);
const cream = mat(0xfff9df,cloth);
const eye = mat(0x140d15,null,.17);

const spheres = [[20,14],[28,18],[48,32]].map(([w,h])=>new T.SphereGeometry(1,w,h));
function plush(parent,material,x,y,z,w,h,d) {
  return ball(parent,material,x,y,z,w,h,d,spheres[detail]);
}

export function createBubu(scene){
  const root=group(scene), body=group(root);
  const wings=paint(1024,512,c=>{
    c.fillStyle='#f33128';
    c.fillRect(0,0,1024,512);
    c.fillStyle='#411622';
    for(const u of [.25,.75]) {
      c.fillRect(u*1024-3,0,6,512);
      for(const s of [-1,1]){
        for(const [offset,v,r] of [[.11,.23,28],[.046,.39,25],[.205,.39,27],[.155,.56,22]]){
          c.beginPath();
          c.ellipse((u+s*offset)*1024,v*512,r/Math.sin(v*Math.PI),r,0,0,Math.PI*2);
          c.fill();
        }
      }
      c.beginPath();
      c.ellipse(u*1024,67,48,19,0,0,Math.PI*2);
      c.fill();
    }
    const pixels=c.getImageData(0,0,c.canvas.width,c.canvas.height);
    for(let i=0;i<pixels.data.length;i+=4){
      const f=(random()-.56)*28;
      for(let j=0;j<3;j++) pixels.data[i+j]+=f;
    }
    c.putImageData(pixels,0,0);
  });
  plush(body,mat(0xffffff,wings),0,.57,-.28,.61,.535,.854);
  plush(body,cream,0,.62,.365,.492,.459,.19);
  const antennae=new T.Group();
  const head=group(body,0,0,.365);
  head.scale.z=.75;
  plush(head,dark,0,.67,.315,.487,.475,.46);
  const face=group(head,0,.625,.537);
  face.rotation.x=-.28;
  // A single oval, pinched at the forehead and along the centre seam.
  const cheeks=spheres[Math.max(1,detail)].clone();
  const pos=cheeks.attributes.position;
  function surface(x,y,z){
    const seam=Math.exp(-Math.abs(x)*8);
    return [x*.442, y*.371-.127*seam*Math.max(0,y)**2,
      z*.344-.026*seam+.03];
  }
  for(let i=0;i<pos.count;i++){
    pos.setXYZ(i,...surface(pos.getX(i),pos.getY(i),pos.getZ(i)));
  }
  cheeks.computeVertexNormals();
  ball(face,peach,0,0,0,1,1,1,cheeks);
  function stitch(x){
    const y=-.923+.54*(x/.737)**2;
    const [u,v,w]=surface(x,y,Math.sqrt(Math.max(0,1-x*x-y*y)));
    return [u,v,w+.004];
  }
  line(face,dark,Array.from({length:41},(_,i)=>stitch((i-20)*.03685)),.007,44);
  for(const s of [-1,1]){
    ball(face,eye,.082*s,.086,.351,.056,.056,.047);
    line(antennae,dark,[[s*.155,1,.385],[s*.191,1.15,.418],[s*.235,1.226,.437]],.035);
    plush(antennae,dark,s*.235,1.226,.437,.109,.123,.145);
    ball(face,dark,...stitch(s*.737),.03,.014,.017);
  }
  plush(face,peach,0,-.091,.378,.132,.131,.126);
  const legs=[];
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const leg=plush(root,dark,s*(i===1?.545:.45),.111,.362-i*.50,.169,.104,.206);
      leg.rotation.y=s*(1-i)*.54;
      legs.push(leg);
    }
  }
  batch(body);
  batch(antennae);
  head.add(antennae);
  function animate(time,speed,airborne){
    body.position.y=Math.sin(time*3)*.008+speed*Math.abs(Math.sin(time*13))*.045;
    body.rotation.z=Math.sin(time*13)*speed*.052;
    body.rotation.x=airborne?-.13:0;
    legs.forEach((leg,i)=>{
      const phase=time*13+i*Math.PI;
      leg.position.y=.111+(airborne?.07:speed*Math.max(0,Math.sin(phase))*.095);
      leg.position.z=.362-(i%3)*.5+speed*Math.cos(phase)*.086;
    });
  }
  return {root,body,antennae,animate};
}
