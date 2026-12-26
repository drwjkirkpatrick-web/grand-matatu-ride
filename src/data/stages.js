// Eight Nairobi stages, placed on the road grid. `pos` is the sign/queue anchor on
// the sidewalk; `bay` is where the matatu parks on the kerb lane. rotY turns the bus
// so its sliding side door (+X local) faces the stage.

import { CITY } from './city.js';

function buildStage(id, name, area, pos, bay, routes, color, blurb) {
  const dx = pos.x - bay.x;
  const dz = pos.z - bay.z;
  const rotY = Math.atan2(-dz, dx); // door (+X local) points at the sign
  return { id, name, area, pos, bay, rotY, routes, color, blurb };
}

export const STAGES = [
  buildStage('kencom', 'Kencom', 'City Hall Way', { x: -36, z: 8.8 }, { x: -36, z: 2.6 },
    ['46K', '46Y', '7C', '111'], '#FF4FA0',
    'The beating heart of the CBD — banks behind, matatus in front, and a makanga calling every suburb at once.'),
  buildStage('railways', 'Railways', 'South Ring Road', { x: -32, z: 69.2 }, { x: -32, z: 72.6 },
    ['111', '125', '8', '110'], '#00E5FF',
    'The long-distance stage by the old station: Ngong, Rongai, Kibera and Kitengela all leave from here.'),
  buildStage('odeon', 'Odeon / Latema', 'Tom Mboya Street', { x: 8.6, z: -42 }, { x: 2.6, z: -42 },
    ['23', '6'], '#FFA948',
    'The city’s nightlife corner in matatu form — Westlands and Eastleigh pull out side by side.'),
  buildStage('khoja', 'Khoja', 'City Hall Way', { x: 24, z: -8.6 }, { x: 24, z: -2.6 },
    ['106', '115'], '#19C3C0',
    'Named for the white mosque beside it, Khoja sends matatus north to Banana and Village Market.'),
  buildStage('tom-mboya', 'Tom Mboya', 'Opposite the Archives', { x: -8.6, z: 30 }, { x: -2.6, z: 30 },
    ['58'], '#FFD36E',
    'The 58 stage under the jacarandas — Buruburu matatus that treat every trip like a concert.'),
  buildStage('ngara', 'Ngara', 'North Ring Road', { x: 32, z: -69.2 }, { x: 32, z: -72.6 },
    ['34', '237'], '#813DBB',
    'The gateway to Thika Road and Kasarani — fast matatus, faster makangas.'),
  buildStage('country-bus', 'Country Bus', 'South Ring Road', { x: 40, z: 69.2 }, { x: 40, z: 72.6 },
    ['105', '33'], '#FF7A59',
    'The old terminus sheds — upcountry buses, wooden benches and a clock that has seen everything.'),
  buildStage('ambassadeur', 'Ambassadeur', 'East Ring Road', { x: 69.2, z: 26 }, { x: 72.6, z: 26 },
    ['17', '58', '11'], '#4C5FCA',
    'The Eastlands stage: South B, Buruburu and the loudest sound systems in the city.'),
];

export const STAGE_BY_ID = Object.fromEntries(STAGES.map((s) => [s.id, s]));

export const STAGE_RADIUS = 3.5;
export const STAGE_BLIPS = STAGES.map((s) => ({ id: s.id, x: s.pos.x, z: s.pos.z }));

// Where the second parked slot sits at a stage: 6.4 m further along the kerb lane
// on the door side of the first bus.
export function baySlot(stage, slot = 0) {
  if (slot === 0) return { x: stage.bay.x, z: stage.bay.z, rotY: stage.rotY };
  // Along the kerb direction: the unit vector along the road is the bus's local Z axis.
  const fx = Math.sin(stage.rotY), fz = Math.cos(stage.rotY);
  return { x: bay_x(stage, fx), z: bay_z(stage, fz), rotY: stage.rotY };
}
function bay_x(stage, fx) { return stage.bay.x + fx * 6.4; }
function bay_z(stage, fz) { return stage.bay.z + fz * 6.4; }

export { CITY };
