// The GTA-VI grade: a soft posterise (channel quantisation with a Bayer dither so it
// never bands), a little extra saturation and contrast, warm highlights, teal shadows
// and a gentle vignette. gradePixel() is the CPU twin used by tests.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const GRADE_DEFAULTS = Object.freeze({
  levels: 11.0,       // bands per channel — "slight" posterisation
  posterMix: 0.72,
  saturation: 1.1,
  contrast: 1.03,
  vignette: 0.26,
  shadowTint: [0.0, 0.05, 0.08],
  highlightTint: [0.05, 0.02, -0.01],
});

function clamp01(v) { return Math.max(0, Math.min(1, v)); }

// CPU version of the shader's colour work (no dither). Input/output sRGB 0..1.
export function gradePixel(r, g, b, p = GRADE_DEFAULTS) {
  let R = r, G = g, B = b;
  // contrast around mid grey
  R = (R - 0.5) * p.contrast + 0.5; G = (G - 0.5) * p.contrast + 0.5; B = (B - 0.5) * p.contrast + 0.5;
  // saturation around luminance
  const lum = 0.2126 * R + 0.7152 * G + 0.0722 * B;
  R = lum + (R - lum) * p.saturation; G = lum + (G - lum) * p.saturation; B = lum + (B - lum) * p.saturation;
  // split tone
  const l = clamp01(lum);
  const sh = Math.pow(1 - l, 2), hi = Math.pow(l, 2);
  R += p.shadowTint[0] * sh * 0.25 + p.highlightTint[0] * hi * 0.5;
  G += p.shadowTint[1] * sh * 0.25 + p.highlightTint[1] * hi * 0.5;
  B += p.shadowTint[2] * sh * 0.25 + p.highlightTint[2] * hi * 0.5;
  // posterise
  R = clamp01(R); G = clamp01(G); B = clamp01(B);
  const q = (v) => clamp01(Math.floor(v * p.levels + 0.5) / p.levels);
  return {
    r: clamp01(R + (q(R) - R) * p.posterMix),
    g: clamp01(G + (q(G) - G) * p.posterMix),
    b: clamp01(B + (q(B) - B) * p.posterMix),
  };
}

const VERT = /* glsl */`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAG = /* glsl */`
uniform sampler2D tDiffuse;
uniform float levels;
uniform float posterMix;
uniform float saturation;
uniform float contrast;
uniform float vignette;
uniform vec3 shadowTint;
uniform vec3 highlightTint;
varying vec2 vUv;

float bayer4(vec2 p) {
  // 4x4 ordered dither matrix, normalised to 0..1
  const float m[16] = float[16](
     0.0,  8.0,  2.0, 10.0,
    12.0,  4.0, 14.0,  6.0,
     3.0, 11.0,  1.0,  9.0,
    15.0,  7.0, 13.0,  5.0
  );
  ivec2 c = ivec2(mod(p, 4.0));
  return m[c.y * 4 + c.x] / 16.0;
}

void main() {
  vec4 src = texture2D(tDiffuse, vUv);
  vec3 col = src.rgb;
  // contrast & saturation (in linear-ish space; the OutputPass converts to sRGB)
  col = (col - 0.5) * contrast + 0.5;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(lum), col, saturation);
  // split tone: cool shadows, warm highlights (display-space strengths)
  float l = clamp(lum, 0.0, 1.0);
  col += shadowTint * pow(1.0 - l, 2.0) * 0.9 + highlightTint * pow(l, 2.0) * 1.4;
  col = clamp(col, 0.0, 1.0);
  // soft posterise with ordered dither
  float d = (bayer4(gl_FragCoord.xy) - 0.5) / levels;
  vec3 q = floor(col * levels + 0.5 + d) / levels;
  col = mix(col, q, posterMix);
  // vignette
  vec2 dxy = vUv - 0.5;
  float vig = 1.0 - vignette * smoothstep(0.35, 0.95, length(dxy) * 1.35);
  col *= vig;
  gl_FragColor = vec4(col, src.a);
}
`;

export const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    levels: { value: GRADE_DEFAULTS.levels },
    posterMix: { value: GRADE_DEFAULTS.posterMix },
    saturation: { value: GRADE_DEFAULTS.saturation },
    contrast: { value: GRADE_DEFAULTS.contrast },
    vignette: { value: GRADE_DEFAULTS.vignette },
    shadowTint: { value: new THREE.Vector3(...GRADE_DEFAULTS.shadowTint) },
    highlightTint: { value: new THREE.Vector3(...GRADE_DEFAULTS.highlightTint) },
  },
  vertexShader: VERT,
  fragmentShader: FRAG,
};

export function createComposer(renderer, scene, camera) {
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.addPass(new RenderPass(scene, camera));
  // OutputPass does tone mapping + sRGB encoding; the grade pass runs AFTER it so its
  // contrast/posterise maths happens in display (perceptual) space, not linear space —
  // doing contrast around 0.5 on linear values crushes every shadow to black.
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader);
  composer.addPass(grade);
  return { composer, gradePass: grade };
}
