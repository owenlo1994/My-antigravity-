import { useEffect, useRef, useState } from 'react';
import type { RecipeLanguage, StepAnim } from '../types';

interface Cooking3DStageProps {
  anim: StepAnim;
  heat?: string;
  duration?: string;
  cue?: string;
  lang?: RecipeLanguage;
  compact?: boolean;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Dot3D extends Vec3 {
  r: number;
  color: string;
  glow?: boolean;
}

interface Edge3D {
  a: Vec3;
  b: Vec3;
  color: string;
  width?: number;
  dashed?: boolean;
}

const ANIM_LABELS: Record<StepAnim, Record<RecipeLanguage, string>> = {
  cut: { 'zh-HK': '切備模型', en: 'Prep & Cut', id: 'Potong', tl: 'Hiwa' },
  mix: { 'zh-HK': '醃拌模型', en: 'Marinate & Mix', id: 'Aduk', tl: 'Haluin' },
  sear: { 'zh-HK': '香煎模型', en: 'Pan-Sear', id: 'Panggang', tl: 'Prito' },
  stirfry: { 'zh-HK': '猛火快炒', en: 'Wok Stir-Fry', id: 'Tumis Wajan', tl: 'Gisa' },
  fry: { 'zh-HK': '脆炸模型', en: 'Crisp Fry', id: 'Goreng', tl: 'Prito' },
  simmer: { 'zh-HK': '慢燜煲滾', en: 'Simmer & Braise', id: 'Ungkep', tl: 'Pakulo' },
  boil: { 'zh-HK': '滾水白灼', en: 'Blanch & Boil', id: 'Rebus', tl: 'Pakulo' },
  steam: { 'zh-HK': '清蒸模型', en: 'Steam', id: 'Kukus', tl: 'Steam' },
  bake: { 'zh-HK': '焗烤模型', en: 'Oven Bake', id: 'Panggang Oven', tl: 'Oven' },
  glaze: { 'zh-HK': '收汁淋醬', en: 'Glaze & Reduce', id: 'Saus Kental', tl: 'Sarsa' },
  plate: { 'zh-HK': '上碟點綴', en: 'Plate & Serve', id: 'Sajikan', tl: 'Ihain' },
};

const INK = '#141413';
const CORAL = '#cc785c';
const TEAL = '#3e9988';
const AMBER = '#d99038';
const MUTED = '#8c887f';

function addRing(
  dots: Dot3D[],
  edges: Edge3D[],
  y: number,
  radius: number,
  segments: number,
  color: string,
  dotRadius = 2.1,
  width = 1.15
) {
  const pts: Vec3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const p = { x: Math.cos(a) * radius, y, z: Math.sin(a) * radius };
    pts.push(p);
    dots.push({ ...p, r: dotRadius, color });
  }
  for (let i = 0; i < segments; i++) {
    edges.push({ a: pts[i], b: pts[(i + 1) % segments], color, width });
  }
  return pts;
}

function addBox(
  dots: Dot3D[],
  edges: Edge3D[],
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  color: string,
  dotRadius = 2.2,
  width = 1.2
) {
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;
  const v: Vec3[] = [
    { x: cx - hw, y: cy - hh, z: cz - hd },
    { x: cx + hw, y: cy - hh, z: cz - hd },
    { x: cx + hw, y: cy + hh, z: cz - hd },
    { x: cx - hw, y: cy + hh, z: cz - hd },
    { x: cx - hw, y: cy - hh, z: cz + hd },
    { x: cx + hw, y: cy - hh, z: cz + hd },
    { x: cx + hw, y: cy + hh, z: cz + hd },
    { x: cx - hw, y: cy + hh, z: cz + hd },
  ];
  for (const p of v) dots.push({ ...p, r: dotRadius, color });
  const pairs = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  for (const [i, j] of pairs) {
    edges.push({ a: v[i], b: v[j], color, width });
  }
  return v;
}

function addHeatLattice(dots: Dot3D[], edges: Edge3D[], y: number, t: number, strong = false) {
  const pulse = 0.85 + Math.sin(t * (strong ? 7 : 4.2)) * 0.15;
  const r1 = (strong ? 0.65 : 0.48) * pulse;
  const r2 = (strong ? 0.95 : 0.72) * (1.06 - (pulse - 0.85));
  addRing(dots, edges, y, r1, 10, CORAL, strong ? 2.6 : 2.1, 1.1);
  addRing(dots, edges, y - 0.08, r2, 12, AMBER, 1.8, 0.85);
  // Flame spikes rising toward pan
  const count = strong ? 8 : 5;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + t * 0.6;
    const h = (0.18 + Math.abs(Math.sin(t * 5 + i * 1.4)) * (strong ? 0.24 : 0.12));
    const base = { x: Math.cos(a) * r1, y, z: Math.sin(a) * r1 };
    const tip = { x: Math.cos(a) * (r1 * 0.85), y: y + h, z: Math.sin(a) * (r1 * 0.85) };
    edges.push({ a: base, b: tip, color: CORAL, width: 1.1 });
    dots.push({ ...tip, r: 2.3, color: CORAL, glow: true });
  }
}

function buildScene(anim: StepAnim, t: number): { dots: Dot3D[]; edges: Edge3D[] } {
  const dots: Dot3D[] = [];
  const edges: Edge3D[] = [];

  if (anim === 'cut') {
    // 3D cutting board
    addBox(dots, edges, 0, -0.42, 0, 2.2, 0.14, 1.45, INK, 2.1, 1.15);
    // Segmented ingredient block being sliced
    for (let i = -2; i <= 1; i++) {
      const shift = i >= 1 ? Math.sin(t * 3.2) * 0.05 + 0.08 : 0;
      addBox(dots, edges, i * 0.32 + shift, -0.18, 0, 0.26, 0.3, 0.56, i === 1 ? CORAL : MUTED, 2.0, 1.0);
    }
    // Animated chef knife wireframe chopping smoothly
    const chopY = 0.28 + Math.abs(Math.sin(t * 3.2)) * 0.44;
    const knifeX = 0.18;
    const k0 = { x: knifeX, y: chopY, z: -0.58 };
    const k1 = { x: knifeX, y: chopY, z: 0.48 };
    const k2 = { x: knifeX, y: chopY + 0.36, z: 0.42 };
    const k3 = { x: knifeX, y: chopY + 0.28, z: -0.54 };
    const kh = { x: knifeX, y: chopY + 0.33, z: 0.92 };
    for (const p of [k0, k1, k2, k3, kh]) dots.push({ ...p, r: 2.6, color: CORAL, glow: true });
    edges.push(
      { a: k0, b: k1, color: CORAL, width: 1.8 },
      { a: k1, b: k2, color: INK, width: 1.3 },
      { a: k2, b: k3, color: INK, width: 1.3 },
      { a: k3, b: k0, color: INK, width: 1.3 },
      { a: k2, b: kh, color: INK, width: 2.0 }
    );
    // Dashed vertical cut-guide dots
    for (let j = 0; j < 4; j++) {
      dots.push({ x: knifeX, y: -0.32 + j * 0.16, z: 0, r: 1.9, color: TEAL });
    }
    return { dots, edges };
  }

  if (anim === 'mix') {
    // Mixing bowl wireframe
    const top = addRing(dots, edges, 0.32, 1.05, 14, INK, 2.2, 1.25);
    const mid = addRing(dots, edges, -0.08, 0.88, 14, INK, 1.9, 1.0);
    const bot = addRing(dots, edges, -0.45, 0.48, 14, MUTED, 1.8, 0.9);
    for (let i = 0; i < 14; i += 2) {
      edges.push({ a: top[i], b: mid[i], color: INK, width: 0.95 });
      edges.push({ a: mid[i], b: bot[i], color: MUTED, width: 0.9 });
    }
    // Orbiting seasoning / marinade constellation
    for (let i = 0; i < 12; i++) {
      const a = t * 2.4 + (i / 12) * Math.PI * 2;
      const rad = 0.32 + (i % 3) * 0.2;
      const y = -0.05 + Math.sin(t * 3 + i) * 0.24 + (i % 4) * 0.1;
      const p = { x: Math.cos(a) * rad, y, z: Math.sin(a) * rad };
      const pPrev = { x: Math.cos(a - 0.38) * rad, y: y - 0.04, z: Math.sin(a - 0.38) * rad };
      dots.push({ ...p, r: i % 2 === 0 ? 2.7 : 2.1, color: i % 3 === 0 ? TEAL : CORAL, glow: i % 2 === 0 });
      edges.push({ a: pPrev, b: p, color: i % 3 === 0 ? TEAL : CORAL, width: 1.05 });
    }
    return { dots, edges };
  }

  if (anim === 'sear' || anim === 'fry') {
    const isDeep = anim === 'fry';
    const rim = addRing(dots, edges, isDeep ? 0.16 : 0.02, 1.05, 16, INK, 2.2, 1.3);
    const base = addRing(dots, edges, -0.26, 0.86, 16, INK, 1.9, 1.05);
    for (let i = 0; i < 16; i += 2) {
      edges.push({ a: rim[i], b: base[i], color: INK, width: 0.9 });
    }
    // Skillet handle
    const h0 = { x: 1.05, y: 0.02, z: 0 };
    const h1 = { x: 1.85, y: 0.22, z: 0 };
    dots.push({ ...h1, r: 2.8, color: INK });
    edges.push({ a: h0, b: h1, color: INK, width: 2.1 });

    // Searing/frying pieces hovering/flipping subtly
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + 0.4;
      const bob = Math.sin(t * 4.5 + i * 2) * (isDeep ? 0.09 : 0.04);
      addBox(dots, edges, Math.cos(ang) * 0.38, -0.06 + bob, Math.sin(ang) * 0.38, 0.34, 0.18, 0.28, CORAL, 2.1, 1.15);
    }
    // Sizzle/bubble particles
    for (let i = 0; i < 8; i++) {
      const phase = (t * 1.4 + i * 0.37) % 1;
      const ang = i * 2.1;
      const rad = 0.22 + (i % 3) * 0.22;
      dots.push({
        x: Math.cos(ang) * rad,
        y: 0.05 + phase * 0.65,
        z: Math.sin(ang) * rad,
        r: (1 - phase) * 2.5 + 0.9,
        color: isDeep ? AMBER : TEAL,
      });
    }
    addHeatLattice(dots, edges, -0.58, t, true);
    return { dots, edges };
  }

  if (anim === 'stirfry') {
    // Round-bottom wok with slight toss tilt
    const tilt = Math.sin(t * 3.8) * 0.12;
    const rim = addRing(dots, edges, 0.24 + tilt, 1.18, 16, INK, 2.2, 1.3);
    const mid = addRing(dots, edges, -0.06 + tilt * 0.5, 0.88, 16, INK, 1.8, 1.0);
    const bot = addRing(dots, edges, -0.34, 0.4, 12, MUTED, 1.7, 0.9);
    for (let i = 0; i < 16; i += 2) edges.push({ a: rim[i], b: mid[i], color: INK, width: 0.95 });
    for (let i = 0; i < 12; i += 3) edges.push({ a: mid[i], b: bot[i], color: MUTED, width: 0.85 });
    // Handle
    edges.push({ a: { x: 1.18, y: 0.24 + tilt, z: 0 }, b: { x: 1.9, y: 0.44 + tilt * 1.4, z: 0 }, color: INK, width: 2.1 });
    dots.push({ x: 1.9, y: 0.44 + tilt * 1.4, z: 0, r: 2.6, color: INK });

    // Tossing ingredient dots + motion trails
    for (let i = 0; i < 10; i++) {
      const p = (t * 1.6 + i * 0.21) % 1;
      const arcY = 0.05 + Math.sin(p * Math.PI) * 0.82;
      const ang = i * 1.7 + t * 0.9;
      const rad = 0.25 + (i % 4) * 0.16;
      const cur = { x: Math.cos(ang) * rad, y: arcY, z: Math.sin(ang) * rad };
      const prev = { x: Math.cos(ang - 0.2) * rad, y: Math.max(-0.1, arcY - 0.14), z: Math.sin(ang - 0.2) * rad };
      const col = i % 3 === 0 ? TEAL : CORAL;
      dots.push({ ...cur, r: 2.7, color: col, glow: true });
      edges.push({ a: prev, b: cur, color: col, width: 1.1 });
    }
    addHeatLattice(dots, edges, -0.64, t, true);
    return { dots, edges };
  }

  if (anim === 'steam') {
    // Tiered bamboo steamer cylinder
    const r0 = addRing(dots, edges, -0.4, 0.95, 16, INK, 2.0, 1.1);
    const r1 = addRing(dots, edges, 0.02, 0.95, 16, INK, 2.1, 1.2);
    const r2 = addRing(dots, edges, 0.42, 0.95, 16, INK, 2.2, 1.25);
    const lid = addRing(dots, edges, 0.62, 0.52, 12, MUTED, 1.9, 1.0);
    for (let i = 0; i < 16; i += 2) {
      edges.push({ a: r0[i], b: r1[i], color: INK, width: 0.95 });
      edges.push({ a: r1[i], b: r2[i], color: INK, width: 0.95 });
    }
    for (let i = 0; i < 12; i += 2) {
      edges.push({ a: r2[Math.floor((i * 16) / 12)], b: lid[i], color: MUTED, width: 0.9 });
    }
    // Gentle ascending steam sine-dot columns
    for (let s = 0; s < 5; s++) {
      const sx = (s - 2) * 0.26;
      const sz = Math.sin(s * 2.1) * 0.24;
      let prev: Vec3 | null = null;
      for (let k = 0; k < 5; k++) {
        const phase = (t * 0.8 + k * 0.22 + s * 0.17) % 1;
        const pt = {
          x: sx + Math.sin(t * 2.5 + k + s) * 0.08,
          y: 0.48 + phase * 0.72,
          z: sz + Math.cos(t * 2.2 + k) * 0.06,
        };
        dots.push({ ...pt, r: 2.3 * (1 - phase * 0.45), color: TEAL, glow: k === 2 });
        if (prev && Math.abs(pt.y - prev.y) < 0.3) {
          edges.push({ a: prev, b: pt, color: TEAL, width: 0.95 });
        }
        prev = pt;
      }
    }
    addHeatLattice(dots, edges, -0.7, t, false);
    return { dots, edges };
  }

  if (anim === 'bake') {
    // Wireframe oven box
    addBox(dots, edges, 0, 0.05, 0, 1.75, 1.2, 1.35, INK, 2.2, 1.15);
    // Glowing heating coils top & bottom
    const coilPulse = 0.55 + Math.sin(t * 3.5) * 0.04;
    for (let z = -0.42; z <= 0.42; z += 0.28) {
      edges.push({ a: { x: -0.68, y: coilPulse, z }, b: { x: 0.68, y: coilPulse, z }, color: CORAL, width: 1.5 });
      dots.push({ x: -0.68, y: coilPulse, z, r: 2.3, color: CORAL, glow: true });
      dots.push({ x: 0.68, y: coilPulse, z, r: 2.3, color: CORAL, glow: true });
    }
    // Roasting dish inside
    addBox(dots, edges, 0, -0.18, 0, 1.0, 0.26, 0.76, TEAL, 2.2, 1.25);
    return { dots, edges };
  }

  if (anim === 'glaze') {
    // Shallow pan + central glazed dish + cascading pour arc
    const rim = addRing(dots, edges, -0.16, 1.05, 16, INK, 2.0, 1.15);
    const bot = addRing(dots, edges, -0.38, 0.78, 16, MUTED, 1.7, 0.95);
    for (let i = 0; i < 16; i += 4) edges.push({ a: rim[i], b: bot[i], color: MUTED, width: 0.85 });
    addBox(dots, edges, 0, -0.16, 0, 0.68, 0.22, 0.52, INK, 2.2, 1.25);
    // Pouring glaze parabolic dot arc
    let prev: Vec3 | null = null;
    for (let i = 0; i < 10; i++) {
      const u = ((i / 10) + t * 0.55) % 1;
      const pt = {
        x: 0.95 - u * 0.95,
        y: 0.78 - u * u * 0.88,
        z: Math.sin(u * Math.PI * 2 + t * 2) * 0.14,
      };
      dots.push({ ...pt, r: 2.8 - u * 0.6, color: CORAL, glow: true });
      if (prev && prev.x > pt.x) {
        edges.push({ a: prev, b: pt, color: CORAL, width: 1.4 });
      }
      prev = pt;
    }
    // Spreading glossy ring on dish
    const rSpread = 0.25 + ((t * 0.45) % 0.55);
    addRing(dots, edges, -0.03, rSpread, 12, AMBER, 1.8, 1.0);
    return { dots, edges };
  }

  if (anim === 'plate') {
    // Elegant ceramic platter wireframe
    const outer = addRing(dots, edges, -0.22, 1.16, 18, INK, 2.1, 1.25);
    const inner = addRing(dots, edges, -0.32, 0.76, 18, MUTED, 1.7, 0.95);
    for (let i = 0; i < 18; i += 3) edges.push({ a: outer[i], b: inner[i], color: MUTED, width: 0.85 });
    // Center plated mound
    addRing(dots, edges, -0.12, 0.48, 10, CORAL, 2.4, 1.25);
    addRing(dots, edges, 0.06, 0.3, 8, CORAL, 2.2, 1.1);
    // Settling garnish dots
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.45;
      const y = 0.18 + Math.sin(t * 2.2 + i) * 0.16;
      dots.push({ x: Math.cos(a) * 0.32, y, z: Math.sin(a) * 0.32, r: 2.5, color: TEAL, glow: true });
    }
    return { dots, edges };
  }

  // Default: 'simmer' | 'boil' — 3D stockpot + concentric ripples + rising steam dots
  const isBoil = anim === 'boil';
  const top = addRing(dots, edges, 0.26, 0.98, 16, INK, 2.2, 1.3);
  const mid = addRing(dots, edges, -0.1, 0.96, 16, INK, 1.9, 1.0);
  const bot = addRing(dots, edges, -0.44, 0.88, 16, MUTED, 1.8, 0.95);
  for (let i = 0; i < 16; i += 2) {
    edges.push({ a: top[i], b: mid[i], color: INK, width: 0.95 });
    edges.push({ a: mid[i], b: bot[i], color: MUTED, width: 0.9 });
  }
  // Pot side handles
  edges.push(
    { a: { x: -0.98, y: 0.16, z: 0 }, b: { x: -1.24, y: 0.22, z: 0 }, color: INK, width: 2.0 },
    { a: { x: 0.98, y: 0.16, z: 0 }, b: { x: 1.24, y: 0.22, z: 0 }, color: INK, width: 2.0 }
  );
  // Expanding liquid surface ripple
  const rip1 = 0.2 + ((t * (isBoil ? 0.65 : 0.35)) % 0.68);
  addRing(dots, edges, 0.14, rip1, 14, TEAL, 1.9, 1.05);
  // Rising bubbles / steam dots
  for (let i = 0; i < (isBoil ? 10 : 7); i++) {
    const p = (t * (isBoil ? 1.1 : 0.65) + i * 0.19) % 1;
    const ang = i * 2.3;
    const rad = 0.18 + (i % 3) * 0.2;
    const pt = {
      x: Math.cos(ang) * rad + Math.sin(t * 2 + i) * 0.05,
      y: 0.12 + p * 0.85,
      z: Math.sin(ang) * rad,
    };
    dots.push({ ...pt, r: 2.5 * (1 - p * 0.4), color: i % 2 === 0 ? TEAL : CORAL, glow: p < 0.5 });
  }
  addHeatLattice(dots, edges, -0.72, t, isBoil);
  return { dots, edges };
}

export function Cooking3DStage({
  anim,
  heat,
  duration,
  cue,
  lang = 'zh-HK',
  compact = false,
}: Cooking3DStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbitRef = useRef({ yaw: 0.52, pitch: 0.38, dragging: false, lastX: 0, lastY: 0 });
  const [interacted, setInteracted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    const startMs = performance.now();

    const render = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(180, Math.round(rect.width));
      const height = Math.max(120, Math.round(rect.height));
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural blueprint dot grid on warm paper canvas
      ctx.fillStyle = 'rgba(20, 20, 19, 0.07)';
      const step = 18;
      for (let gx = step; gx < width; gx += step) {
        for (let gy = step; gy < height; gy += step) {
          ctx.fillRect(gx, gy, 1.2, 1.2);
        }
      }

      const elapsed = reduceMotion ? 1.2 : (now - startMs) / 1000;
      const orbit = orbitRef.current;
      if (!orbit.dragging && !reduceMotion) {
        orbit.yaw += 0.0085;
      }

      const cosY = Math.cos(orbit.yaw);
      const sinY = Math.sin(orbit.yaw);
      const cosP = Math.cos(orbit.pitch);
      const sinP = Math.sin(orbit.pitch);

      const fov = Math.min(width, height) * 1.18;
      const camZ = 4.35;
      const cx = width / 2;
      const cy = height * 0.54;

      const project = (p: Vec3) => {
        // Rotate Y then X
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosP - z1 * sinP;
        const z2 = p.y * sinP + z1 * cosP;
        const scale = fov / (camZ + z2);
        return { sx: cx + x1 * scale, sy: cy - y2 * scale, depth: z2, scale };
      };

      const { dots, edges } = buildScene(anim, elapsed);

      // Sort edges back-to-front by midpoint depth
      const projectedEdges = edges
        .map((e) => {
          const pa = project(e.a);
          const pb = project(e.b);
          return { ...e, pa, pb, avgDepth: (pa.depth + pb.depth) / 2 };
        })
        .sort((a, b) => b.avgDepth - a.avgDepth);

      for (const e of projectedEdges) {
        const depthAlpha = Math.max(0.22, Math.min(0.95, 0.72 - e.avgDepth * 0.22));
        ctx.save();
        ctx.globalAlpha = depthAlpha;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = e.width || 1.15;
        ctx.lineCap = 'round';
        if (e.dashed) ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(e.pa.sx, e.pa.sy);
        ctx.lineTo(e.pb.sx, e.pb.sy);
        ctx.stroke();
        ctx.restore();
      }

      // Sort dots back-to-front
      const projectedDots = dots
        .map((d) => ({ ...d, p: project(d) }))
        .sort((a, b) => b.p.depth - a.p.depth);

      for (const d of projectedDots) {
        const alpha = Math.max(0.32, Math.min(1, 0.85 - d.p.depth * 0.2));
        const r = Math.max(1.2, d.r * (d.p.scale / (fov / camZ)));
        ctx.save();
        ctx.globalAlpha = alpha;
        if (d.glow) {
          ctx.beginPath();
          ctx.fillStyle = d.color;
          ctx.globalAlpha = alpha * 0.22;
          ctx.arc(d.p.sx, d.p.sy, r * 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = alpha;
        }
        ctx.beginPath();
        ctx.fillStyle = d.color;
        ctx.arc(d.p.sx, d.p.sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (!reduceMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [anim]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    setInteracted(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!orbitRef.current.dragging) return;
    const dx = e.clientX - orbitRef.current.lastX;
    const dy = e.clientY - orbitRef.current.lastY;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    orbitRef.current.yaw += dx * 0.012;
    orbitRef.current.pitch = Math.max(-0.2, Math.min(1.1, orbitRef.current.pitch + dy * 0.01));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    orbitRef.current.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const modeLabel = ANIM_LABELS[anim]?.[lang] || ANIM_LABELS[anim]?.['zh-HK'] || '3D';

  return (
    <div className={`stage3d ${compact ? 'stage3d--compact' : ''}`}>
      <div className="stage3d-hud-top">
        <span className="stage3d-pill stage3d-pill--ink">3D・{modeLabel}</span>
        {heat && <span className="stage3d-pill stage3d-pill--coral">{heat}</span>}
        {duration && <span className="stage3d-pill">{duration}</span>}
      </div>

      <canvas
        ref={canvasRef}
        className="stage3d-canvas"
        aria-label={`3D wireframe cooking model: ${modeLabel}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />

      <div className="stage3d-hud-bottom">
        {cue ? (
          <span className="stage3d-cue">✓ {cue}</span>
        ) : (
          <span className="stage3d-hint">
            {interacted ? '360°' : lang === 'zh-HK' ? '拖曳旋轉 3D 模型' : 'Drag to rotate 3D'}
          </span>
        )}
      </div>
    </div>
  );
}
