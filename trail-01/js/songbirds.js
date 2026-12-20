import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,line,paint,mat,light,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';

// Blue tit, robin and bullfinch. Facing local +Z, the breast sits at
// the centre of the texture and the seam runs down the back.
const coats=[
  {back:'#848d47',breast:'#f7d345',cap:'#2764a5',wing:0x376ca4,tips:0x253550},
  {back:'#796149',breast:'#ede2c9',cap:'#7d6346',wing:0x765437,tips:0x402e24},
  {back:'#858895',breast:'#e65645',cap:'#1e202b',wing:0x272b38,tips:0x171d24}
];

function plumage(i,head){
  const coat=coats[i];
  const map=paint(512,256,c=>{
    function oval(color,x,y,w,h){
      c.fillStyle=color;
      c.beginPath();
      c.ellipse(x,y,w,h,0,0,Math.PI*2);
      c.fill();
    }
    c.fillStyle=head?coat.cap:coat.back;
    c.fillRect(0,0,512,256);
    if(!head){
      oval(coat.breast,256,166,141,148);
      if(i===0){
        oval('#252c45',256,62,122,40);
        oval('#383a41',256,164,9,38);
      }
      if(i===1)oval('#e77826',256,73,93,76);
      if(i===2)oval('#22232b',256,48,88,45);
    }else if(i===0){
      oval('#fff9dc',256,152,176,87);
      oval('#1d2b45',256,116,169,15);
      oval('#1d2b45',256,220,133,19);
      oval('#1d2b45',256,185,24,46);
    }else if(i===1){
      oval('#b69f81',256,165,102,109);
      oval('#ec7d25',256,173,89,109);
    }else{
      oval(coat.breast,256,239,178,98);
      oval('#1e202b',256,144,61,44);
    }
    // Short, overlapping barbs break up the edges of the colour patches.
    for(let n=0;n<5500;n++){
      const x=(n*137.51)%512,y=(n*53.77+n*n*.0123)%256;
      c.strokeStyle=n%2?'#ffffff1a':'#190e081a';
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(x+(x-256)*.023,y+4+n%7);
      c.stroke();
    }
  });
  return mat(0xffffff,map);
}

export function songbird(perch,i){
  const coat=coats[i],root=group(perch);
  root.rotation.y=[.93,-.83,-1.02][i];
  const skin=new T.SphereGeometry(1,detail?36:24,detail?24:16).rotateY(-Math.PI/2);
  const feathers=group(root);
  const body=ball(feathers,plumage(i,false),0,.42,-.036,.271,.292,.438,skin);
  body.rotation.x=-.48;
  const head=group(root,0,.701,.172);
  ball(head,plumage(i,true),0,0,0,.234,.231,.254,skin);
  const bill=i===2?.086:.058,length=i===2?.161:.207;
  cylinder(head,0x29272b,0,-.013,.222+length*.44,.004,bill,length,12).rotation.x=1.68;
  cylinder(head,0x574535,0,-.042,.221+length*.4,.003,bill*.66,length*.85,10).rotation.x=1.45;
  const eye=mat(0x0d0a09,null,.6),glint=light(0xffffff);
  const feet=group(root),claw=0x775044;
  for(const d of [-1,1]){
    ball(head,0x645039,d*.178,.035,.133,.043);
    ball(head,eye,d*.188,.036,.139,.038);
    ball(head,glint,d*.211,.05,.164,.009);
    const x=d*.105;
    line(feet,claw,[[x,.249,-.096],[x,.15,-.067],[x,.019,.016]],.016,6);
    for(const dx of [-.053,0,.053]){
      line(feet,claw,[[x,.019,.016],[x+dx*.6,.022,.103],[x+dx,.004,.152]],.009,5);
    }
    line(feet,claw,[[x,.019,.016],[x,.016,-.05],[x+.03*d,.005,-.1]],.009,5);

    // Folded flight feathers overlap towards the tip of each wing.
    const wing=group(feathers,d*.221,.457,-.105);
    wing.rotation.set(-.36,d*.19,0);
    for(let k=0;k<5;k++){
      const feather=ball(wing,k%2?coat.tips:coat.wing,0,.081-.043*k,-.19+.031*k,.054,.056,.34);
      feather.rotation.x=-.34+.084*k;
    }
    ball(wing,coat.wing,0,0,.02,.078,.177,.307);
    if(i!==1){
      ball(wing,0xfff4d8,d*.064,0,-.079,.014,.137,.025).rotation.x=.32;
    }
  }
  const tail=group(root,0,.313,-.333);
  for(let k=-2;k<=2;k++){
    const quill=ball(tail,k%2?coat.tips:coat.wing,k*.036,0,-.318,.049,.024,.365);
    quill.rotation.y=-k*.064;
  }
  for(const part of [feet,head,tail,feathers])batch(part);
  return t=>{
    const phase=t+i*2.7;
    head.rotation.y=(i===0?-1:1)*(.28+.25*Math.tanh(5*Math.sin(phase*1.93)));
    head.rotation.z=.115*Math.sin(phase*2.35);
    head.rotation.x=.18*Math.max(0,Math.sin(phase*1.31))**8;
    feathers.scale.y=1+.016*Math.sin(phase*4.2);
    tail.rotation.x=-.26+.19*Math.max(0,Math.sin(phase*3.1))**6;
  };
}
