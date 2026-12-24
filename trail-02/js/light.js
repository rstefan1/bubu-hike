import * as T from '../../mountain/three/vendor/three.module.min.js';

// A clear August day. A mission may let a cloud down on the crest.
export const weather={fog:0};

export function august({scene,dome,skyLight,renderer}){
  const air=new T.Color(),cloud=new T.Color(0xdfe8ee),haze=new T.Color(0xc3dbec),sky=new T.Color(0xade0ff),srgb=new T.Color();
  // The far ranges fade into the same haze as the near crags.
  dome?.children.forEach(({material})=>material.emissive.copy(haze).multiplyScalar(.42));
  // Inside the cloud neither the sky nor the far mountains can be seen.
  const veil=dome&&new T.Mesh(new T.SphereGeometry(74,32,16),new T.MeshBasicMaterial({color:cloud,side:T.BackSide,transparent:true,depthWrite:false,fog:false}));
  if(veil)scene.add(veil);
  return (s,time,camera)=>{
    const mist=weather.fog;
    air.copy(haze).lerp(cloud,mist);
    scene.background.copy(sky).lerp(cloud,mist*.95);
    scene.fog.color.copy(air);
    scene.fog.density=.021+.066*mist;
    skyLight.intensity=1.58*(1+.1*mist);
    if(dome){
      veil.visible=mist>.01;
      veil.material.opacity=Math.min(1,mist*1.7);
      veil.position.copy(camera.position);
    }
    if(renderer.tint){
      srgb.copy(air).convertLinearToSRGB();
      renderer.air[0]=srgb.r*255;renderer.air[1]=srgb.g*255;renderer.air[2]=srgb.b*255;
    }
  };
}
