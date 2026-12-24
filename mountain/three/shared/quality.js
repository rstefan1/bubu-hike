// Levels of detail, from the cheapest up. Rich ones cast shadows and show a
// longer stretch of the trail. Measured frame times choose between them.
export const steps = [
  {pixels:380000, ratio:1, scale:.57},
  {pixels:380000, ratio:1, scale:.76},
  {pixels:380000, ratio:1},
  {pixels:640000, ratio:1},
  {pixels:960000, ratio:1.25, rich:true},
  {pixels:2100000, ratio:1.75, rich:true}
];

export function weak(device) {
  return device.deviceMemory<=2 || device.hardwareConcurrency<=4 || !!device.connection?.saveData;
}

// The levels a page may use and the one it starts from. A laptop shows large
// pixels, so it never goes as low as a phone. Only the CPU renderer may, and
// the detailed graphics chosen in the menu always stay rich.
export function range({gpu,economy,small,high}) {
  if(!gpu)return {min:0,start:2,max:2};
  if(economy)return {min:small?0:2,start:2,max:3};
  return {min:high?4:small?0:3,start:small?4:5,max:5};
}

export function pixelRatio({pixels,ratio,scale=1},width,height,device) {
  return Math.min(device,ratio,Math.sqrt(pixels/width/height))*scale;
}

const PAUSE=20, LONGEST=600;

// One slow second is a hiccup, a few in a row lower the level. A level that
// turns out too expensive soon after a promotion is tried again later and
// later, so the picture does not keep changing.
export class FrameMonitor {
  constructor({min,max}){
    this.min=min;
    this.max=max;
    this.retry=this.trial=0;
    this.wait=PAUSE;
    this.reset();
  }

  reset(warmup=1.5){
    this.warmup=warmup;
    this.seconds=this.frames=this.fast=this.slow=0;
  }

  sample(dt,index){
    if(dt<=0)return index;
    this.retry=Math.max(0,this.retry-dt);
    this.trial=Math.max(0,this.trial-dt);
    if(this.warmup>0){
      this.warmup-=dt;
      return index;
    }
    this.seconds+=dt;
    this.frames++;
    if(this.seconds<1 || this.frames<3)return index;
    const fps=this.frames/this.seconds;
    this.seconds=this.frames=0;
    // Two seconds under 16 fps or three under 27. Six above 49 or twelve above 37.
    this.slow=fps<27 ? this.slow+(fps<16?2:1) : 0;
    this.fast=fps>37 ? this.fast+(fps>49?2:1) : 0;
    if(this.slow>=3 && index>this.min){
      this.wait=this.trial ? Math.min(LONGEST,this.wait*2) : PAUSE;
      this.retry=this.wait;
      this.trial=0;
      this.reset();
      return index-1;
    }
    if(this.fast>=12 && !this.retry && index<this.max){
      this.trial=30;
      this.reset();
      return index+1;
    }
    return index;
  }
}
