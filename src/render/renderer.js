// Renderer, camera, resize and composer wiring.

import * as THREE from 'three';
import { createComposer } from './postfx.js';

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.info.autoReset = false; // main.js resets once per frame so stats() sees the whole composer

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#2B1055');

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 900);
  camera.position.set(0, 6, 14);

  const { composer, gradePass } = createComposer(renderer, scene, camera);

  function setSize(w, h) {
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }

  window.addEventListener('resize', () => setSize(window.innerWidth, window.innerHeight));

  return { renderer, scene, camera, composer, gradePass, setSize };
}
