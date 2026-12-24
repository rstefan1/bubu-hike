import {daylight,looks,headlamp} from '../../mountain/three/sky.js';

// From one afternoon to the next sunrise.
const {day,golden,sunset,night,late,dawn,glow,sunrise}=looks;
const hours=[[0,day],[118,day],[166,golden],[208,golden],[228,sunset],[243,night],[302,night],
  [312,late],[362,late],[384,dawn],[422,glow],[456,sunrise]];
export {headlamp};
export const retezatSky=daylight(hours);
