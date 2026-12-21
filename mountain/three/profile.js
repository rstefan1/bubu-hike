// Interpolate the original hike profile over the playable 3D distances.
export function profile(route,trail,stops){
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  function segment(s) {
    let i=0;
    while(i<stops.length-2&&s>=stops[i+1])i++;
    return i;
  }
  const {altitudes,points}=trail.profile;
  const slopes=points.map((list,i)=>[...list,[1,altitudes[i+1]]]);
  const fraction = (s,i) => clamp((s-stops[i])/(stops[i+1]-stops[i]),0,1);

  function biome(s) {
    const i = segment(s);
    const zones=route.segments[i].biomes.filter(([t])=>t<=fraction(s,i));
    return zones[zones.length-1][1];
  }
  function altitude(s) {
    const i = segment(s), t = fraction(s,i);

    let a = 0, y = altitudes[i];
    for (const [b,h] of slopes[i]) {
      if(t<=b) return y+(h-y)*(t-a)/(b-a);
      a=b;
      y=h;
    }
  }
  return {stations:route.stations,clamp,segment,biome,altitude};
}
