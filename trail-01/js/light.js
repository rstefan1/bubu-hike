import {daylight,looks,headlamp} from '../../mountain/three/sky.js';

// One summer day: the sun goes down while Bubu plays hide and seek, and the
// first stars are out when the fireflies light their lamps.
headlamp.ahead=.9;
const {day,golden,sunset,night}=looks;
const noon={...day,fog:.02},late={...golden,power:2.6,fill:1.5};
const dusk={...night,dome:0x3a4d8c,air:0x35477c,fog:.015,sun:0xb8c8ff,power:.85,above:0x97aeea,below:0x4d5a86,fill:1.3,cpu:0x7f8fc6,stars:.8,lamp:.3};
for(const look of [noon,late,dusk])for(const key of ['dome','air','sun','above','below','cpu'])look[key]=look[key].isColor?look[key]:new day.sun.constructor(look[key]);
export const summerEvening=daylight([[0,noon],[300,noon],[345,late],[378,late],[392,sunset],[404,dusk],[460,dusk]]);
