'use client';

import React, { useEffect, useRef } from 'react';
import { Renderer, Program, Mesh, Triangle, Texture, RenderTarget } from 'ogl';

import './DitherVeil.css';

import DEFAULT_SRC from '../assets/pratyaksh.png';

const ORDERED = { bayer: 0, noise: 1, lines: 2 };

const KERNELS = {
  atkinson: [
    [1, 0, 1 / 8],
    [2, 0, 1 / 8],
    [-1, 1, 1 / 8],
    [0, 1, 1 / 8],
    [1, 1, 1 / 8],
    [0, 2, 1 / 8]
  ],
  floyd: [
    [1, 0, 7 / 16],
    [-1, 1, 3 / 16],
    [0, 1, 5 / 16],
    [1, 1, 1 / 16]
  ]
};

const MASK_SCALE = 0.5;
const MAX_BURSTS = 4;
const BURST_SECONDS = 1.2;
const HOLD = 1.6;
const INTRO_MS = 1100;

const hexToRgb = hex => {
  let h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.replace(/./g, c => c + c);
  const n = parseInt(h.slice(0, 6), 16);
  return Number.isNaN(n) ? [0, 0, 0] : [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const fitScale = (w, h, iw, ih, contain) => {
  const ratio = w / h / (iw / ih);
  if (contain) return ratio > 1 ? [ratio, 1] : [1, 1 / ratio];
  return ratio > 1 ? [1, 1 / ratio] : [ratio, 1];
};

const wanderAt = (t, w, h) => [
  w * (0.5 + 0.33 * Math.sin(t * 0.53) + 0.08 * Math.sin(t * 1.31 + 0.6)),
  h * (0.5 + 0.28 * Math.sin(t * 0.71 + 1.1) + 0.07 * Math.cos(t * 1.57))
];

const measureEdge = (context, image) => {
  const size = 32;
  context.canvas.width = size;
  context.canvas.height = size;
  context.drawImage(image, 0, 0, size, size);
  const data = context.getImageData(0, 0, size, size).data;
  const sum = [0, 0, 0];
  const squares = [0, 0, 0];
  let count = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) continue;
      for (let c = 0; c < 3; c++) {
        const v = data[(y * size + x) * 4 + c] / 255;
        sum[c] += v;
        squares[c] += v * v;
      }
      count++;
    }
  }
  const matte = [sum[0] / count, sum[1] / count, sum[2] / count];
  const spread =
    matte.reduce((total, mean, c) => total + Math.sqrt(Math.max(0, squares[c] / count - mean * mean)), 0) / 3;
  return { matte, plain: spread < 0.06 };
};

let blueNoise = null;

const getBlueNoise = () => {
  if (blueNoise) return blueNoise;
  const size = 64;
  const n = size * size;
  const wrap = size - 1;
  const taps = [];
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) taps.push(dx, dy, Math.exp(-(dx * dx + dy * dy) / 4.5));
  }
  const energy = new Float32Array(n);
  const on = new Uint8Array(n);
  const splat = (i, sign) => {
    const x = i % size;
    const y = (i - x) / size;
    for (let k = 0; k < taps.length; k += 3) {
      energy[((y + taps[k + 1]) & wrap) * size + ((x + taps[k]) & wrap)] += sign * taps[k + 2];
    }
  };
  const find = (state, highest) => {
    let best = 0;
    let value = highest ? -Infinity : Infinity;
    for (let i = 0; i < n; i++) {
      if (on[i] !== state) continue;
      if (highest ? energy[i] > value : energy[i] < value) {
        value = energy[i];
        best = i;
      }
    }
    return best;
  };
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const initial = Math.round(n * 0.1);
  for (let placed = 0; placed < initial; ) {
    const i = Math.floor(random() * n);
    if (on[i]) continue;
    on[i] = 1;
    splat(i, 1);
    placed++;
  }
  for (let guard = 0; guard < n; guard++) {
    const cluster = find(1, true);
    on[cluster] = 0;
    splat(cluster, -1);
    const gap = find(0, false);
    on[gap] = 1;
    splat(gap, 1);
    if (gap === cluster) break;
  }
  const seedOn = on.slice();
  const seedEnergy = energy.slice();
  const rank = new Uint16Array(n);
  for (let r = initial - 1; r >= 0; r--) {
    const cluster = find(1, true);
    on[cluster] = 0;
    splat(cluster, -1);
    rank[cluster] = r;
  }
  on.set(seedOn);
  energy.set(seedEnergy);
  for (let r = initial; r < n; r++) {
    const gap = find(0, false);
    on[gap] = 1;
    splat(gap, 1);
    rank[gap] = r;
  }
  const data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const v = Math.floor((rank[i] / n) * 256);
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  blueNoise = data;
  return data;
};

const diffuse = (pixels, cols, rows, kernel, levels, rgb, grade) => {
  const channels = rgb ? 3 : 1;
  const values = new Float32Array(cols * rows * channels);
  for (let i = 0; i < cols * rows; i++) {
    const r = pixels[i * 4] / 255;
    const g = pixels[i * 4 + 1] / 255;
    const b = pixels[i * 4 + 2] / 255;
    if (rgb) {
      values[i * 3] = grade(r);
      values[i * 3 + 1] = grade(g);
      values[i * 3 + 2] = grade(b);
    } else {
      values[i] = grade(0.2126 * r + 0.7152 * g + 0.0722 * b);
    }
  }
  const steps = levels - 1;
  const out = new Uint8Array(cols * rows * 4);
  for (let y = 0; y < rows; y++) {
    const dir = y & 1 ? -1 : 1;
    for (let i = 0; i < cols; i++) {
      const x = dir > 0 ? i : cols - 1 - i;
      const p = y * cols + x;
      for (let c = 0; c < channels; c++) {
        const old = values[p * channels + c];
        const q = Math.min(steps, Math.max(0, Math.round(old * steps))) / steps;
        const err = old - q;
        const byte = Math.round(q * 255);
        if (rgb) out[p * 4 + c] = byte;
        else out[p * 4] = out[p * 4 + 1] = out[p * 4 + 2] = byte;
        for (let k = 0; k < kernel.length; k++) {
          const nx = x + kernel[k][0] * dir;
          const ny = y + kernel[k][1];
          if (nx < 0 || nx >= cols || ny >= rows) continue;
          values[(ny * cols + nx) * channels + c] += err * kernel[k][2];
        }
      }
      out[p * 4 + 3] = 255;
    }
  }
  return out;
};

const vertex = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const maskFragment = `#version 300 es
precision highp float;

uniform sampler2D tPrev;
uniform vec2 uSize;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform float uRadius;
uniform float uSoftness;
uniform float uStrength;
uniform float uFade;
uniform float uHold;

in vec2 vUv;
out vec4 fragColor;

float strokeDistance(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
  return length(p - a - ab * h);
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float trail = max(texture(tPrev, vUv).r - uFade, 0.0);
  float band = max(uRadius * uSoftness, 1.0) * uHold;
  float d = strokeDistance(p, uFrom, uTo);
  trail = max(trail, clamp((uRadius - d) / band, 0.0, 1.0) * uStrength);
  fragColor = vec4(trail, 0.0, 0.0, 1.0);
}
`;

const viewFragment = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D tImage;
uniform sampler2D tMask;
uniform sampler2D tNoise;
uniform sampler2D tDiffused;
uniform vec2 uResolution;
uniform vec2 uCover;
uniform float uLod;
uniform float uCell;
uniform int uPattern;
uniform int uPalette;
uniform float uLevels;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform vec3 uRimColor;
uniform float uRim;
uniform float uContrast;
uniform float uBrightness;
uniform float uReverse;
uniform float uIntro;
uniform float uHold;
uniform vec3 uMatte;
uniform float uKey;
uniform vec2 uSize;
uniform vec4 uBursts[4];
uniform float uBurstWidth;

in vec2 vUv;
out vec4 fragColor;

float bayer(vec2 cell) {
  ivec2 p = ivec2(mod(cell, 8.0));
  int v = p.x ^ p.y;
  int m = ((v & 1) << 5) | ((p.y & 1) << 4) | ((v & 2) << 2) | ((p.y & 2) << 1) | ((v & 4) >> 1) | ((p.y & 4) >> 2);
  return (float(m) + 0.5) / 64.0;
}

float blueNoise(vec2 cell) {
  return (texelFetch(tNoise, ivec2(mod(cell, 64.0)), 0).r * 255.0 + 0.5) / 256.0;
}

float engraving(vec2 cell) {
  float period = 6.0;
  float f = (mod(cell.x + cell.y, period) + 0.5) / period;
  return clamp(abs(f * 2.0 - 1.0) + (bayer(cell) - 0.5) * (2.0 / period), 0.0, 1.0);
}

vec2 imageUv(vec2 uv) {
  return (uv - 0.5) * uCover + 0.5;
}

float within(vec2 p) {
  vec2 s = step(vec2(0.0), p) * step(p, vec2(1.0));
  return s.x * s.y;
}

vec3 grade(vec3 c) {
  return pow(clamp((c - 0.5) * uContrast + 0.5 + uBrightness, 0.0, 1.0), vec3(1.6));
}

float shockwave(vec2 p) {
  float value = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 burst = uBursts[i];
    if (burst.w <= 0.0) continue;
    float offset = distance(p, burst.xy) - burst.z;
    float edge = offset > 0.0 ? offset / (uBurstWidth * 0.35) : -offset / uBurstWidth;
    value = max(value, clamp(1.0 - edge, 0.0, 1.0) * burst.w);
  }
  return value;
}

vec3 toned(vec3 c) {
  return uPalette == 1 ? grade(c) : grade(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))));
}

vec3 quantize(vec3 v, float t) {
  float steps = max(uLevels - 1.0, 1.0);
  vec3 s = v * steps;
  vec3 base = floor(s);
  return min(base + step(vec3(t), s - base), vec3(steps)) / steps;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 cellSize = uPattern == 4 ? vec2(uCell, uCell * 12.0 / 7.0) : vec2(uCell);
  vec2 cell = floor(px / cellSize);
  vec2 center = (cell + 0.5) * cellSize;
  vec2 cellUv = vec2(center.x / uResolution.x, 1.0 - center.y / uResolution.y);

  vec2 sampleUv = imageUv(cellUv);
  float framed = within(sampleUv);
  vec3 level;
  if (uPattern == 3) {
    level = texelFetch(tDiffused, ivec2(cell), 0).rgb;
  } else {
    vec3 c = mix(uMatte, textureLod(tImage, sampleUv, uLod).rgb, framed);
    float t = uPattern == 1 ? blueNoise(cell) : (uPattern == 2 ? engraving(cell) : bayer(cell));
    level = quantize(toned(c), t);
  }

  vec3 color = mix(uInk, mix(uInk, uPaper, level), max(framed, uKey));
  if (uPattern == 4) {
    const int glyphRows[120] = int[120](0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 0, 0, 0, 0, 0, 0, 0, 12, 0, 0, 0, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30, 0, 0, 0, 0, 0, 0, 0, 0, 0, 63, 0, 63, 0, 0, 0, 0, 0, 0, 0, 0, 12, 12, 63, 12, 12, 0, 0, 0, 0, 0, 0, 30, 12, 12, 30, 0, 0, 0, 0, 0, 0, 0, 0, 20, 20, 63, 30, 63, 10, 10, 0, 0, 0, 0, 0, 7, 5, 55, 12, 59, 40, 56, 0, 0, 0, 0, 0, 28, 54, 63, 53, 37, 53, 63, 6, 28);
    float light = dot(textureLod(tImage, sampleUv, uLod).rgb, vec3(.2126,.7152,.0722));
    int index = int(round(clamp((light - .5) * uContrast + .5 + uBrightness, 0., 1.) * 9.));
    ivec2 pos = ivec2(fract(px / cellSize) * vec2(7.,12.));
    float ink = float((glyphRows[index * 12 + pos.y] >> pos.x) & 1);
    color = mix(uPaper, uInk, ink * framed);
  }
  vec3 backdrop = mix(uInk, uPaper, toned(uMatte));
  vec2 photoUv = imageUv(vUv);
  vec3 raw = texture(tImage, photoUv).rgb;
  float plain = uKey * (1.0 - smoothstep(0.05, 0.22, distance(raw, uMatte)));
  vec3 photo = mix(mix(uInk, backdrop, uKey), mix(raw, backdrop, plain), within(photoUv));

  vec2 point = vec2(cellUv.x, 1.0 - cellUv.y) * uSize;
  float mask = max(clamp(texture(tMask, cellUv).r * uHold, 0.0, 1.0), shockwave(point));
  float shown = mix(mask, 1.0 - mask, uReverse);
  float order = bayer(cell.yx);
  float low = order * (1.0 - uRim);
  color = mix(color, uRimColor, step(low, shown) * step(0.001, uRim));
  color = mix(color, photo, step(low + uRim, shown));

  vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
  float spread = length((cellUv - 0.5) * aspect) / length(aspect * 0.5);
  float appear = step(spread * 0.72 + bayer(cell + vec2(3.0, 5.0)) * 0.28, uIntro * 1.001);
  fragColor = vec4(mix(uInk, color, appear), 1.0);
}
`;

const DitherVeil = ({
  src = DEFAULT_SRC,
  fit = 'cover',
  pattern = 'ascii',
  pixelSize = 7,
  levels = 2,
  palette = 'duotone',
  inkColor = '#BBD6FF',
  paperColor = '#101E35',
  contrast = 1.15,
  brightness = 0,
  revealRadius = 200,
  softness = 0.6,
  linger = 1,
  rimColor = '#a78bfa',
  rim = 0,
  reverse = false,
  wander = false,
  clickBurst = true,
  className = '',
  style
}) => {
  const containerRef = useRef(null);
  const settingsRef = useRef(null);
  const wakeRef = useRef(() => {});

  useEffect(() => {
    settingsRef.current = {
      fit,
      pattern,
      pixelSize,
      levels,
      palette,
      inkColor,
      paperColor,
      contrast,
      brightness,
      revealRadius,
      softness,
      linger,
      rimColor,
      rim,
      reverse,
      wander,
      clickBurst
    };
    wakeRef.current();
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2", { alpha: false, antialias: false });
    if (!context) return;
    const renderer = new Renderer({ canvas: probe, dpr: Math.min(window.devicePixelRatio || 1, 2), alpha: false, antialias: false });
    const gl = renderer.gl;
    const canvas = gl.canvas;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.opacity = "0";
    container.appendChild(canvas);

    const floatMask = renderer.isWebgl2 && !!renderer.getExtension('EXT_color_buffer_float');
    const geometry = new Triangle(gl);

    const dataTexture = () =>
      new Texture(gl, {
        image: new Uint8Array(4),
        width: 1,
        height: 1,
        generateMipmaps: false,
        flipY: false,
        minFilter: gl.NEAREST,
        magFilter: gl.NEAREST
      });
    const imageTexture = new Texture(gl, { minFilter: gl.LINEAR_MIPMAP_LINEAR, magFilter: gl.LINEAR });
    const noiseTexture = dataTexture();
    const diffusedTexture = dataTexture();

    const createMask = (w, h) =>
      new RenderTarget(gl, {
        width: w,
        height: h,
        depth: false,
        type: floatMask ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
        internalFormat: floatMask ? gl.RGBA16F : gl.RGBA,
        minFilter: gl.LINEAR,
        magFilter: gl.LINEAR
      });
    const destroyMask = target => {
      gl.deleteFramebuffer(target.buffer);
      gl.deleteTexture(target.texture.texture);
    };
    let masks = [createMask(2, 2), createMask(2, 2)];

    const maskUniforms = {
      tPrev: { value: masks[0].texture },
      uSize: { value: [1, 1] },
      uFrom: { value: [0, 0] },
      uTo: { value: [0, 0] },
      uRadius: { value: 1 },
      uSoftness: { value: 0.5 },
      uStrength: { value: 0 },
      uFade: { value: 1 },
      uHold: { value: HOLD }
    };
    const viewUniforms = {
      tImage: { value: imageTexture },
      tMask: { value: masks[0].texture },
      tNoise: { value: noiseTexture },
      tDiffused: { value: diffusedTexture },
      uResolution: { value: [1, 1] },
      uCover: { value: [1, 1] },
      uLod: { value: 0 },
      uCell: { value: 3 },
      uPattern: { value: 0 },
      uPalette: { value: 0 },
      uLevels: { value: 2 },
      uInk: { value: [0, 0, 0] },
      uPaper: { value: [1, 1, 1] },
      uRimColor: { value: [1, 1, 1] },
      uRim: { value: 0 },
      uContrast: { value: 1 },
      uBrightness: { value: 0 },
      uReverse: { value: 0 },
      uIntro: { value: 0 },
      uHold: { value: HOLD },
      uMatte: { value: [0, 0, 0] },
      uKey: { value: 0 },
      uSize: { value: [1, 1] },
      uBursts: { value: Array.from({ length: MAX_BURSTS * 4 }, () => 0) },
      uBurstWidth: { value: 60 }
    };
    const program = (fragment, uniforms) =>
      new Program(gl, { vertex, fragment, uniforms, depthTest: false, depthWrite: false });
    const maskMesh = new Mesh(gl, { geometry, program: program(maskFragment, maskUniforms) });
    const viewMesh = new Mesh(gl, { geometry, program: program(viewFragment, viewUniforms) });

    const sampler = document.createElement('canvas');
    const samplerContext = sampler.getContext('2d', { willReadFrequently: true });

    let image = null;
    let introStart = 0;
    let diffusedKey = '';
    let diffusionBlocked = false;
    let width = 1;
    let height = 1;
    let visible = true;
    let raf = 0;
    let last = performance.now();
    let trailUntil = 0;
    let presence = 0;
    let drift = 0;
    const pointer = { x: 0, y: 0, inside: false, fresh: true, placed: false };
    const brush = { x: 0, y: 0, px: 0, py: 0 };
    const bursts = [];

    let resizePending = false;
    const applyLayout = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      renderer.setSize(width, height);
      viewUniforms.uResolution.value = [canvas.width, canvas.height];
      maskUniforms.uSize.value = [width, height];
      viewUniforms.uSize.value = [width, height];
      const mw = Math.max(2, Math.round(width * MASK_SCALE));
      const mh = Math.max(2, Math.round(height * MASK_SCALE));
      if (mw !== masks[0].width || mh !== masks[0].height) {
        const previous = masks;
        masks = [createMask(mw, mh), createMask(mw, mh)];
        maskUniforms.tPrev.value = previous[0].texture;
        maskUniforms.uStrength.value = 0;
        maskUniforms.uFade.value = 0;
        renderer.render({ scene: maskMesh, target: masks[0] });
        previous.forEach(destroyMask);
      }
      if (!pointer.placed) {
        pointer.x = width / 2;
        pointer.y = height / 2;
      }
    };

    const layout = () => {
      resizePending = true;
      wake();
    };

    const updateDiffusion = (cell, s) => {
      if (!image || !samplerContext) return;
      const cols = Math.ceil(canvas.width / cell);
      const rows = Math.ceil(canvas.height / cell);
      const key = [
        s.pattern,
        s.levels,
        s.palette,
        s.contrast,
        s.brightness,
        s.fit,
        cols,
        rows,
        canvas.width,
        canvas.height
      ].join('|');
      if (key === diffusedKey) return;
      diffusedKey = key;
      const [cx, cy] = viewUniforms.uCover.value;
      const iw = image.naturalWidth;
      const ih = image.naturalHeight;
      sampler.width = cols;
      sampler.height = rows;
      samplerContext.imageSmoothingEnabled = true;
      samplerContext.imageSmoothingQuality = 'high';
      const [mr, mg, mb] = viewUniforms.uMatte.value;
      samplerContext.fillStyle = `rgb(${mr * 255}, ${mg * 255}, ${mb * 255})`;
      samplerContext.fillRect(0, 0, cols, rows);
      const sx = (0.5 - 0.5 * cx) * iw;
      const sy = (0.5 - 0.5 * cy) * ih;
      const sw = ((cols * cell) / canvas.width) * cx * iw;
      const sh = ((rows * cell) / canvas.height) * cy * ih;
      const x0 = Math.max(sx, 0);
      const y0 = Math.max(sy, 0);
      const x1 = Math.min(sx + sw, iw);
      const y1 = Math.min(sy + sh, ih);
      if (x1 > x0 && y1 > y0) {
        samplerContext.drawImage(
          image,
          x0,
          y0,
          x1 - x0,
          y1 - y0,
          ((x0 - sx) / sw) * cols,
          ((y0 - sy) / sh) * rows,
          ((x1 - x0) / sw) * cols,
          ((y1 - y0) / sh) * rows
        );
      }
      const grade = v => Math.pow(Math.min(1, Math.max(0, (v - 0.5) * s.contrast + 0.5 + s.brightness)), 1.6);
      const pixels = samplerContext.getImageData(0, 0, cols, rows).data;
      diffusedTexture.image = diffuse(pixels, cols, rows, KERNELS[s.pattern], s.levels, s.palette === 'rgb', grade);
      diffusedTexture.width = cols;
      diffusedTexture.height = rows;
      diffusedTexture.needsUpdate = true;
    };

    const frame = now => {
      raf = 0;
      if (resizePending) {
        resizePending = false;
        applyLayout();
      }
      const s = settingsRef.current;
      if (!s) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      const wanderOn = s.wander && !reducedMotion;
      let targetX = pointer.x;
      let targetY = pointer.y;
      if (!pointer.inside && wanderOn) {
        drift = Math.min(1, drift + dt / 1.2);
        const [wx, wy] = wanderAt(now / 1000, width, height);
        const k = drift * drift * (3 - 2 * drift);
        targetX += (wx - targetX) * k;
        targetY += (wy - targetY) * k;
      } else {
        drift = 0;
      }

      presence += ((pointer.inside || wanderOn ? 1 : 0) - presence) * (1 - Math.exp(-dt / 0.16));

      if (pointer.fresh) {
        brush.x = brush.px = targetX;
        brush.y = brush.py = targetY;
        pointer.fresh = false;
      } else {
        const follow = 1 - Math.exp(-dt / 0.035);
        brush.x += (targetX - brush.x) * follow;
        brush.y += (targetY - brush.y) * follow;
      }

      const burstData = viewUniforms.uBursts.value;
      burstData.fill(0);
      for (let i = bursts.length - 1; i >= 0; i--) {
        if ((now - bursts[i].start) / 1000 >= BURST_SECONDS) bursts.splice(i, 1);
      }
      bursts.forEach((b, i) => {
        const k = Math.max(0, (now - b.start) / 1000 / BURST_SECONDS);
        const reach =
          Math.hypot(Math.max(b.x, width - b.x), Math.max(b.y, height - b.y)) + viewUniforms.uBurstWidth.value;
        burstData[i * 4] = b.x;
        burstData[i * 4 + 1] = b.y;
        burstData[i * 4 + 2] = reach * Math.sin((k * Math.PI) / 2);
        burstData[i * 4 + 3] = 1 - k * k * k;
      });

      if (presence > 0.002) trailUntil = now + s.linger * 1000 + 150;

      const minFade = floatMask ? 0 : 1.5 / 255;
      const fade = s.linger > 0 ? dt / s.linger : 1;
      maskUniforms.tPrev.value = masks[0].texture;
      maskUniforms.uFrom.value = [brush.px, brush.py];
      maskUniforms.uTo.value = [brush.x, brush.y];
      maskUniforms.uRadius.value = s.revealRadius * (0.45 + 0.55 * presence);
      maskUniforms.uSoftness.value = s.softness;
      maskUniforms.uStrength.value = presence;
      maskUniforms.uFade.value = Math.max(fade, minFade);
      viewUniforms.uBurstWidth.value = Math.max(60, s.revealRadius * 0.9);
      renderer.render({ scene: maskMesh, target: masks[1] });
      masks.reverse();
      brush.px = brush.x;
      brush.py = brush.y;

      const cell = Math.max(1, Math.round(s.pixelSize * renderer.dpr));
      if (image) {
        viewUniforms.uCover.value = fitScale(
          canvas.width,
          canvas.height,
          image.naturalWidth,
          image.naturalHeight,
          s.fit === 'contain'
        );
      }
      let patternIndex = (s.pattern === 'ascii' ? 4 : ORDERED[s.pattern]) ?? 0;
      if (KERNELS[s.pattern]) {
        patternIndex = 0;
        if (image && !diffusionBlocked) {
          try {
            updateDiffusion(cell, s);
            patternIndex = 3;
          } catch {
            diffusionBlocked = true;
          }
        }
      }
      if (patternIndex === 1 && noiseTexture.width !== 64) {
        noiseTexture.image = getBlueNoise();
        noiseTexture.width = 64;
        noiseTexture.height = 64;
        noiseTexture.needsUpdate = true;
      }

      const texelsPerPixel = image ? (viewUniforms.uCover.value[0] * image.naturalWidth) / canvas.width : 1;
      viewUniforms.tMask.value = masks[0].texture;
      viewUniforms.uCell.value = cell;
      viewUniforms.uLod.value = Math.log2(Math.max(cell * texelsPerPixel, 1));
      viewUniforms.uPattern.value = patternIndex;
      viewUniforms.uPalette.value = s.palette === 'rgb' ? 1 : 0;
      viewUniforms.uLevels.value = Math.max(2, Math.round(s.levels));
      viewUniforms.uInk.value = hexToRgb(s.inkColor);
      viewUniforms.uPaper.value = hexToRgb(s.paperColor);
      viewUniforms.uRimColor.value = hexToRgb(s.rimColor);
      viewUniforms.uRim.value = Math.min(Math.max(s.rim, 0), 0.95);
      viewUniforms.uContrast.value = s.contrast;
      viewUniforms.uBrightness.value = s.brightness;
      viewUniforms.uReverse.value = s.reverse ? 1 : 0;
      const intro = reducedMotion ? 1 : image ? Math.min(1, (now - introStart) / INTRO_MS) : 0;
      viewUniforms.uIntro.value = 1 - Math.pow(1 - intro, 2);
      renderer.render({ scene: viewMesh });

      const busy =
        pointer.inside || wanderOn || presence > 0.002 || bursts.length > 0 || now < trailUntil || (image && intro < 1);
      if (busy && visible) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      canvas.style.opacity = "1";
      image = img;
      imageTexture.image = img;
      try {
        if (samplerContext) {
          const edge = measureEdge(samplerContext, img);
          viewUniforms.uMatte.value = edge.matte;
          viewUniforms.uKey.value = edge.plain ? 1 : 0;
        }
      } catch {}
      introStart = performance.now();
      wake();
    };
    img.src = src;

    const locate = e => {
      const rect = container.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.placed = true;
    };
    const onMove = e => {
      locate(e);
      if (!pointer.inside) {
        pointer.inside = true;
        pointer.fresh = true;
      }
      wake();
    };
    const onLeave = () => {
      pointer.inside = false;
      wake();
    };
    const onDown = e => {
      onMove(e);
      if (!settingsRef.current?.clickBurst || (e.pointerType === 'mouse' && e.button !== 0)) return;
      bursts.push({ x: pointer.x, y: pointer.y, start: performance.now() });
      if (bursts.length > MAX_BURSTS) bursts.shift();
    };
    container.addEventListener('pointermove', onMove, { passive: true });
    container.addEventListener('pointerenter', onMove, { passive: true });
    container.addEventListener('pointerdown', onDown, { passive: true });
    container.addEventListener('pointerleave', onLeave, { passive: true });
    container.addEventListener('pointercancel', onLeave, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      layout();
      wake();
    });
    resizeObserver.observe(container);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    intersectionObserver.observe(container);

    layout();
    wake();

    return () => {
      cancelAnimationFrame(raf);
      wakeRef.current = () => {};
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      img.onload = null;
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerenter', onMove);
      container.removeEventListener('pointerdown', onDown);
      container.removeEventListener('pointerleave', onLeave);
      container.removeEventListener('pointercancel', onLeave);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, [src]);

  return <div ref={containerRef} role="img" aria-label="ASCII portrait of Pratyaksh Srivastava" className={`dither-veil ${className}`.trim()} style={{width:"100%",height:"100%",overflow:"hidden",position:"relative",touchAction:"pan-y",background: "center / cover url(data:image/png;base64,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)", ...style}} />;
};

export default DitherVeil;
