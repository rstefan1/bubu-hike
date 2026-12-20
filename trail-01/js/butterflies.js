import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,ball,line,paint,batch} from '../../mountain/three/shared/art.js?v=20261219-6';

const patterns=[
  ['#134376','#2fcaf4','#dcf9ff'],
  ['#9d240d','#ff952b','#fff5bd'],
  ['#72251a','#db4433','#78c1ff']
];

// Opposing wings share the same markings, down to each marginal spot.
function wingPattern(i){
  const [base,field,spots]=patterns[i],dark='#241e26';
  const map=paint(320,384,c=>{
    function dot(x,y,r,color){
      c.fillStyle=color;
      c.beginPath();
      c.arc(x,y,r,0,Math.PI*2);
      c.fill();
    }
    function lobe(outline,veins,marks){
      c.save();
      const shape=new Path2D(outline);
      c.clip(shape);
      const gradient=c.createRadialGradient(12,191,12,12,191,277);
      gradient.addColorStop(0,base);
      gradient.addColorStop(.52,field);
      gradient.addColorStop(1,base);
      c.fillStyle=gradient;
      c.fillRect(0,0,320,384);
      c.strokeStyle=dark;
      c.lineWidth=i===0?3:6;
      for(const [x,y] of veins){
        c.beginPath();
        c.moveTo(12,190);
        c.quadraticCurveTo(x*.54,185+(y-185)*.29,x,y);
        c.stroke();
      }
      c.lineWidth=i===0?27:49;
      c.stroke(shape);
      for(const [x,y] of marks){
        dot(x,y,i===0?11:14,dark);
        dot(x,y,i===1?6:8,spots);
      }
      c.restore();
    }
    lobe('M 9 178 Q 113 145 241 212 C 272 268 225 332 163 339 Q 140 377 99 354 Q 63 372 41 329 Q 12 278 9 178',
      [[54,359],[126,383],[206,350],[255,283],[274,235]],
      [[68,326],[113,344],[157,324],[201,305],[223,270],[233,230]]);
    lobe('M 9 187 C 76 81 206 13 282 9 Q 324 9 301 75 Q 318 99 285 132 Q 291 170 249 186 Q 251 207 204 222 Q 129 235 9 187',
      [[196,18],[318,19],[318,87],[317,139],[287,187],[219,245]],
      [[256,28],[282,55],[283,93],[268,129],[243,163],[212,195]]);
    if(i===2){
      for(const [x,y,r] of [[225,93,46],[139,266,41]]){
        dot(x,y,r,'#ffd267');
        dot(x,y,r*.79,dark);
        dot(x,y,r*.53,spots);
        dot(x-4,y-5,r*.31,'#151931');
        dot(x-9,y-10,5,'#fffdf2');
      }
    }else{
      for(const [x,y] of [[123,147],[194,79],[168,255],[99,279]]){
        dot(x,y,11,i===0?'#b9efff':dark);
        dot(x,y,8,dark);
      }
    }
  });
  return new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.5});
}

export function butterfly(parent,i){
  const insect=group(parent),body=group(insect),brown=0x302223;
  ball(body,brown,0,-.073,0,.033,.125,.032);
  ball(body,0x513328,0,.035,0,.047,.081,.051);
  ball(body,brown,0,.123,0,.044);
  const film=wingPattern(i);
  const wings=[-1,1].map(d=>{
    ball(body,0x15151c,d*.03,.135,.021,.022);
    line(body,brown,[[d*.018,.14,0],[d*.046,.225,.02],[d*.125,.288,.035]],.006,7);
    ball(body,brown,d*.125,.288,.035,.013);
    for(let k=0;k<3;k++){
      const y=.08-k*.05;
      line(body,brown,[[0,y,0],[d*.081,y+.021,-.039],[d*.098,y-.048,-.116]],.006,5);
    }
    const hinge=group(insect,d*.02,.028,0);
    const geo=new T.PlaneGeometry(.492,.59,12,8);
    const {uv,position}=geo.attributes;
    for(let j=0;j<position.count;j++){
      const u=d<0?1-uv.getX(j):uv.getX(j);
      uv.setX(j,u);
      position.setZ(j,.054*Math.sin(Math.PI*u)+.09*u*position.getY(j));
    }
    mesh(hinge,film,geo,d*.246,0,0);
    return hinge;
  });
  batch(body);
  return (t,air)=>{
    const phase=t+i*1.8;
    const spread=.32+.23*Math.sin(phase*3.1);
    const beat=.73+.6*Math.sin(phase*23);
    wings.forEach((wing,j)=>wing.rotation.y=(j?-1:1)*(spread+(beat-spread)*air));
    insect.position.set(air*.27*Math.sin(phase*2.7),
      1.24+air*(.73+.116*Math.cos(phase*4.3)),.19+air*.14*Math.sin(phase*2));
    insect.rotation.set(-.42+.18*air,air*.32*Math.sin(phase*2.6),
      -.25+.4*air*Math.cos(phase*2.7));
  };
}
