// Initial hints are optional. Measured frame times decide subsequent changes.
export const profiles = [
  {name:'Economic', pixels:380000, ratio:1},
  {name:'Normal', pixels:960000, ratio:1.25},
  {name:'Ridicat', pixels:2100000, ratio:1.75}
];

// Extra resolution steps preserve the same economical models and controls.
export const steps = [
  {profile:0, scale:.57}, {profile:0, scale:.76}, {profile:0, scale:1},
  {profile:1, scale:1}, {profile:2, scale:1}
];

export function baseStep(profile) {
  return steps.findIndex(s=>s.profile===profile && s.scale===1);
}

export function startingProfile(device) {
  if(device.deviceMemory<=2 || device.hardwareConcurrency<=4 || device.connection?.saveData)return 0;
  return 1;
}

// Use a wider margin and a longer sample for promotion. If a promotion
// proves too expensive, delay the next attempt to avoid repeated rebuilds.
export class FrameMonitor {
  constructor(maxStep=steps.length-1){
    this.maxStep=maxStep;
    this.retry=0;
    this.reset();
  }

  reset(warmup=1.5){
    this.warmup=warmup;
    this.seconds=this.frames=this.fast=this.slow=0;
  }

  sample(dt,index){
    if(dt<=0)return index;
    if(this.warmup>0){
      this.warmup-=dt;
      return index;
    }
    this.retry=Math.max(0,this.retry-dt);
    this.seconds+=dt;
    this.frames++;
    if(this.seconds<1 || this.frames<3)return index;
    const fps=this.frames/this.seconds;
    this.seconds=this.frames=0;
    this.fast=fps>49 ? this.fast+1 : 0;
    this.slow=fps<27 ? this.slow+1 : 0;
    if(this.slow>=2 || fps<16){
      this.retry=45;
      this.reset();
      return Math.max(0,index-1);
    }
    if(this.fast>=6 && !this.retry && index<this.maxStep){
      this.reset();
      return index+1;
    }
    return index;
  }
}
