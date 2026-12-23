import * as T from './vendor/three.module.min.js';

// Minimal depth-buffered triangle renderer for browsers without WebGL 2.
// It uses the same scene graph, view/projection matrices and picking rays.
// The scenery omits distant detail and only the model and labels use textures.
const maps=new WeakMap();
function pixels(map){
  if(!map || !map.isCanvasTexture)return null;
  if(!maps.has(map)){
    const c=map.image;
    maps.set(map,c.getContext('2d').getImageData(0,0,c.width,c.height));
  }
  return maps.get(map);
}
// Colours painted on the points of a mesh, converted for the screen once.
const paints=new WeakMap();
function painted(attribute){
  if(!paints.has(attribute)){
    const c=new T.Color(),out=new Float32Array(attribute.count*3);
    for(let i=0;i<attribute.count;i++)c.fromBufferAttribute(attribute,i).convertLinearToSRGB().toArray(out,i*3);
    paints.set(attribute,out);
  }
  return paints.get(attribute);
}
export function softwareRenderer(canvas){
  const ctx=canvas.getContext('2d',{alpha:false});
  const mvp=new T.Matrix4(),vp=new T.Matrix4(),v=new T.Vector4();
  const color=new T.Color(),light=new T.Vector3(-.44,.78,.45).normalize();
  const normal=new T.Vector3(),normalMatrix=new T.Matrix3(),frustum=new T.Frustum();
  let w,h,ratio,depth,image,left,top,width,height;
  let cameraFog=false;
  const world=new T.Vector3();
  const air=[144,205,247],tint=[1,1,1];
  let points=new Float32Array(0);
  function setViewport(x,y,w0,h0){
    width=w0*ratio;
    height=h0*ratio;
    left=x*ratio;
    top=h-height-y*ratio;
  }
  function draw(o){
    if(!o.isMesh || !frustum.intersectsObject(o))return;
    const g=o.geometry,mat=o.material;
    const {position,uv,normal:n}=g.attributes;
    const indices=g.index?.array;
    const size=position.count*7;
    if(points.length<size)points=new Float32Array(size);
    mvp.multiplyMatrices(vp,o.matrixWorld);
    normalMatrix.getNormalMatrix(o.matrixWorld);
    const texture=pixels(mat.map);
    const paint=mat.vertexColors&&g.attributes.color?painted(g.attributes.color):null;
    color.copy(mat.color).convertLinearToSRGB();
    if(mat.map&&!texture && !mat.isMeshPhongMaterial){
      color.setRGB(.52,.46,.39);
    }
    const lit=!mat.isMeshBasicMaterial,hazy=cameraFog&&mat.fog!==false;
    const red=color.r*(lit?tint[0]:1),green=color.g*(lit?tint[1]:1),blue=color.b*(lit?tint[2]:1);
    const lamp=lit&&self.lamp;
    const p=points;
    for(let i=0,k=0;i<position.count;i++,k+=7){
      v.set(position.getX(i),position.getY(i),position.getZ(i),1).applyMatrix4(mvp);
      const q=1/v.w;
      p[k]=left+width*(.5+.5*v.x*q);
      p[k+1]=top+height*(.5-.5*v.y*q);
      p[k+2]=v.z*q;
      p[k+3]=q;
      p[k+4]=uv.getX(i);
      p[k+5]=uv.getY(i);
      normal.fromBufferAttribute(n,i).applyNormalMatrix(normalMatrix);
      p[k+6]=lit?.76+.34*normal.dot(light):1;
      if(lamp){
        world.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld).sub(lamp.position);
        const reach=world.length()||1,aim=world.dot(lamp.direction)/reach;
        if(aim>.8)p[k+6]+=lamp.power*Math.min(1,(aim-.8)*7)*Math.max(0,1-reach/lamp.range);
      }
    }
    const buf=image.data;
    const count=indices?indices.length:position.count;
    for(let i=0;i<count;i+=3){
      const a=7*(indices?indices[i]:i),b=7*(indices?indices[i+1]:i+1),c=7*(indices?indices[i+2]:i+2);
      if(p[a+3]<=0||p[b+3]<=0||p[c+3]<=0)continue;
      const ax=p[a],ay=p[a+1],bx=p[b],by=p[b+1],cx=p[c],cy=p[c+1];
      const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
      if(area>=-.001)continue;
      const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
      const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
      const ka=a/7*3,kb=b/7*3,kc=c/7*3;
      const du=(cy-ay)/area,dv=(ay-by)/area;
      for(let y=y0;y<=y1;y++){
        let u=(x0-ax)*du-(y-ay)*(cx-ax)/area;
        let t=(x0-ax)*dv+(y-ay)*(bx-ax)/area;
        for(let x=x0;x<=x1;x++,u+=du,t+=dv){
          const f=1-u-t;
          if(f<0||u<0||t<0)continue;
          const z=p[a+2]*f+p[b+2]*u+p[c+2]*t;
          const j=y*w+x;
          if(z>depth[j]||z< -1)continue;
          const l=p[a+6]*f+p[b+6]*u+p[c+6]*t;
          let r=255,g=255,bv=255;
          if(texture){
            const tx=Math.min(texture.width-1,Math.floor((p[a+4]*f+p[b+4]*u+p[c+4]*t)*texture.width));
            const ty=Math.min(texture.height-1,Math.floor((1-p[a+5]*f-p[b+5]*u-p[c+5]*t)*texture.height));
            const k=(ty*texture.width+tx)*4;
            if(texture.data[k+3]<120)continue;
            r=texture.data[k];g=texture.data[k+1];bv=texture.data[k+2];
          }else if(paint){
            r=255*(paint[ka]*f+paint[kb]*u+paint[kc]*t);
            g=255*(paint[ka+1]*f+paint[kb+1]*u+paint[kc+1]*t);
            bv=255*(paint[ka+2]*f+paint[kb+2]*u+paint[kc+2]*t);
          }
          depth[j]=z;
          const fog=hazy?Math.min(.76,Math.max(0,(z-.991)*108)):0;
          buf[4*j]=r*red*l*(1-fog)+air[0]*fog;
          buf[4*j+1]=g*green*l*(1-fog)+air[1]*fog;
          buf[4*j+2]=bv*blue*l*(1-fog)+air[2]*fog;
        }
      }
    }
  }
  const self={
    autoClear:true,
    // A hike may colour the air, dim the daylight and carry a lamp.
    air,tint,lamp:null,
    setPixelRatio(value){ratio=value;},
    setSize(a,b){
      w=canvas.width=Math.floor(a*ratio);
      h=canvas.height=Math.floor(b*ratio);
      depth=new Float32Array(w*h);
      image=ctx.createImageData(w,h);
      setViewport(0,0,a,b);
    },
    setViewport,
    clearDepth(){depth.fill(1);},
    render(scene,camera){
      if(this.autoClear){
        this.clearDepth();
        const buf=image.data;
        for(let i=0;i<buf.length;i+=4){
          buf[i]=air[0];buf[i+1]=air[1];buf[i+2]=air[2];buf[i+3]=255;
        }
      }
      cameraFog=camera.isPerspectiveCamera;
      camera.updateMatrixWorld();
      scene.updateMatrixWorld();
      vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(vp);
      scene.traverseVisible(draw);
      ctx.putImageData(image,0,0);
    }
  };
  return self;
}
