// Assembles all of Nairobi: ground, sky, lots, landmarks, street kits, stages, traffic,
// people, spawn slots — plus the lights and the day/night switch.

import * as THREE from 'three';
import { CITY } from '../../data/city.js';
import { STAGES, baySlot } from '../../data/stages.js';
import { computeLots, collisionSolids } from '../../game/layout.js';
import { buildGround } from './ground.js';
import { buildShophouse } from './buildings.js';
import { buildAllLandmarks } from './landmarks.js';
import { buildStreetFurniture, setStreetLights } from './streetKit.js';
import { buildStages3D } from './stages3d.js';
import { buildCommerce } from './commerce.js';
import { buildExtras } from './extras.js';
import { buildMurals } from './murals.js';
import { buildSignage } from './signage.js';
import { buildTraffic } from './traffic.js';
import { buildPeople } from './people.js';
import { buildSkyline } from './skyline.js';
import { buildSky, applySkyPhase, updateSky } from './sky.js';
import { buildRoundaboutGarden, buildTree, treeSpots } from './greenery.js';
import { makeRng } from '../../core/rng.js';
import { skyForHour } from '../../core/clock.js';
import { bakeStatic } from '../utils.js';

const SUN_POS = {
  morning: [130, 85, -50],
  midday: [50, 170, -30],
  golden: [-130, 95, 60],
  night: [70, 130, -90],
};

// Fill light per phase so shadowed surfaces never crush to black before the grade.
const FILL = {
  morning: { hemi: 1.05, ambient: 0.34 },
  midday: { hemi: 1.15, ambient: 0.38 },
  golden: { hemi: 1.0, ambient: 0.36 },
  night: { hemi: 0.78, ambient: 0.38 },
};

export function buildWorld(scene) {
  const group = new THREE.Group();
  group.name = 'nairobi';
  const solids = [];
  const addSolid = (s) => solids.push(s);

  // --- lights ----------------------------------------------------------------
  const hemi = new THREE.HemisphereLight('#F3A0C8', '#4A2B6E', 0.6);
  const sun = new THREE.DirectionalLight('#FFD36E', 1.35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -110; sc.right = 110; sc.top = 110; sc.bottom = -110; sc.near = 1; sc.far = 520;
  sc.updateProjectionMatrix();
  sun.shadow.bias = -0.0007;
  sun.shadow.normalBias = 0.03;
  const ambient = new THREE.AmbientLight('#813DBB', 0.22);
  scene.add(hemi, sun, sun.target, ambient);

  // --- sky + skyline ---------------------------------------------------------
  const sky = buildSky();
  scene.add(sky);
  group.add(bakeStatic(buildSkyline()));

  // --- ground + buildings ------------------------------------------------------
  group.add(bakeStatic(buildGround()));
  const lots = computeLots('nairobi');
  const buildings = new THREE.Group();
  buildings.name = 'buildings';
  for (const lot of lots) buildings.add(buildShophouse(lot));
  group.add(bakeStatic(buildings));
  solids.push(...collisionSolids(lots));

  // --- landmarks ---------------------------------------------------------------
  group.add(bakeStatic(buildAllLandmarks({ addSolid })));

  // --- roundabout garden + trees -------------------------------------------------
  const garden = buildRoundaboutGarden();
  garden.position.y = 0.16;
  group.add(bakeStatic(garden));
  const trees = new THREE.Group();
  trees.name = 'trees';
  for (const spot of treeSpots()) {
    const tree = buildTree(spot.kind, makeRng(`tree|${spot.x.toFixed(1)}|${spot.z.toFixed(1)}`));
    tree.position.set(spot.x, CITY.slabHeight, spot.z);
    trees.add(tree);
  }
  group.add(bakeStatic(trees));

  // --- street kits ---------------------------------------------------------------
  const furniture = bakeStatic(buildStreetFurniture());
  group.add(furniture);
  group.add(bakeStatic(buildStages3D({ addSolid })));
  const commerce = bakeStatic(buildCommerce(addSolid), { skip: (o) => o.name === 'smoke' });
  group.add(commerce);
  // v0.2 extras: market corner, service bay, footbridge, roundabout monument + clock + flags, food court
  const extras = buildExtras();
  for (const s of extras.userData.solids || []) addSolid(s);
  bakeStatic(extras, { skip: (o) => o.name === 'smoke' || o.name === 'flag' || o.name === 'clock-hand' });
  group.add(extras);
  group.add(bakeStatic(buildMurals(addSolid)));
  group.add(bakeStatic(buildSignage()));
  const traffic = buildTraffic();
  group.add(traffic);
  const people = buildPeople();
  group.add(people);

  // --- collectible spawn slots ---------------------------------------------------
  const spawnSlots = [];
  for (const stage of STAGES) {
    for (let slot = 0; slot < 2; slot++) {
      const b = baySlot(stage, slot);
      spawnSlots.push({ index: spawnSlots.length, stageId: stage.id, slot, x: b.x, z: b.z, rotY: b.rotY, bus: null, def: null });
    }
  }

  scene.add(group);
  scene.fog = new THREE.Fog('#E88C9A', 60, 300);

  const world = {
    group, sky, hemi, sun, ambient, solids, lots, spawnSlots, buildings, furniture, commerce, extras, traffic, people,
    skyline: group.getObjectByName('skyline'),
    hour: 17.25,
  };

  world.applyHour = (hour) => {
    world.hour = hour;
    const phase = skyForHour(hour);
    const name = phase.label === 'Golden Hour' ? 'golden' : phase.label === 'Night' ? 'night' : phase.label === 'Midday' ? 'midday' : 'morning';
    hemi.color.set(phase.hemiSky);
    hemi.groundColor.set(phase.hemiGround);
    hemi.intensity = FILL[name].hemi;
    sun.color.set(phase.sun);
    sun.intensity = phase.sunIntensity;
    ambient.intensity = FILL[name].ambient;
    scene.fog.color.set(phase.fog);
    scene.fog.near = phase.fogNear;
    scene.fog.far = phase.fogFar;
    scene.background = new THREE.Color(phase.skyTop);
    const sp = SUN_POS[name];
    sun.position.set(sp[0], sp[1], sp[2]);
    sun.target.position.set(0, 0, 0);
    applySkyPhase(sky, phase, hour);
    setStreetLights(furniture, phase.lightsOn);
    if (extras.userData.setPhase) extras.userData.setPhase(phase.lightsOn);
  };

  world.update = (dt, t) => {
    updateSky(sky, dt);
    traffic.userData.update(dt);
    people.userData.update(t);
    commerce.userData.update(t);
    extras.userData.update(t);
  };

  return world;
}
