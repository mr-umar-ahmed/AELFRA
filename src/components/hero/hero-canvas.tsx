"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { ScrollTrigger } from "@/lib/gsap";

const C = {
  oceanDeep: "#4E635E",
  villaNova: "#E2E0C8",
  sirenSong: "#A6B49E",
  bigRiver: "#818C78",
  abyssal: "#090F0D",
};

export const STAGE_SCROLL_TARGETS = [0.0, 0.15, 0.32, 0.48, 0.65, 0.82];

type Props = {
  wrapperRef: RefObject<HTMLDivElement | null>;
  onStageChange?: (stageIndex: number) => void;
};

// Texture generator helper for high-clarity HUD badges
function mkTex(drawFn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 512, h = 512) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function plane(tex: THREE.Texture, w: number, h: number, depthWrite = false) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite, side: THREE.DoubleSide })
  );
}

function jLine(pts: [number, number, number][], col = 0xe2e0c8, op = 1) {
  const verts: number[] = [];
  pts.forEach(([x, y, z]) => {
    verts.push(x + (Math.random() - 0.5) * 0.02, y + (Math.random() - 0.5) * 0.02, z || 0);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  return new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, opacity: op, transparent: op < 1 }));
}

function glowSprite(color: string, size: number, opacity = 0.55) {
  const tex = mkTex((ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grad.addColorStop(0, color);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }, 256, 256);
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const s = new THREE.Sprite(mat);
  s.scale.set(size, size, 1);
  return s;
}

// Soft round point sprite used for the ambient particle field.
function particleTexture() {
  return mkTex((ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grad.addColorStop(0, "rgba(226,224,200,0.9)");
    grad.addColorStop(0.4, "rgba(226,224,200,0.4)");
    grad.addColorStop(1, "rgba(226,224,200,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }, 64, 64);
}

/** Drifting silt/plankton particle field */
function buildParticleField(count: number) {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 26;
    positions[i * 3 + 1] = Math.random() * 10 - 2;
    positions[i * 3 + 2] = Math.random() * -260 + 15;
    speeds[i] = 0.15 + Math.random() * 0.35;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    map: particleTexture(),
    size: 0.16,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(geo, mat);
  return { points, positions, speeds, geo };
}

// ── 3D Procedural Model Builders for Each Stage ─────────────────────────────

// Stage 1: 3D Sovereign Sentinel Aegis Gem & Orbiting Rings
function build3DShield() {
  const group = new THREE.Group();

  // 1. Central 3D Icosahedron Core
  const coreGeo = new THREE.IcosahedronGeometry(1.3, 0);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x162420,
    emissive: 0x4e635e,
    emissiveIntensity: 0.6,
    roughness: 0.2,
    metalness: 0.8,
    wireframe: false,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  group.add(coreMesh);

  // Wireframe lattice overlay
  const wireGeo = new THREE.IcosahedronGeometry(1.34, 0);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xe2e0c8,
    wireframe: true,
    transparent: true,
    opacity: 0.7,
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  group.add(wireMesh);

  // 2. Concentric Orbiting Quantum Rings
  const ring1Geo = new THREE.TorusGeometry(2.2, 0.04, 16, 64);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xe2e0c8,
    emissive: 0xa6b49e,
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });
  const ring1 = new THREE.Mesh(ring1Geo, ringMat);
  ring1.rotation.x = Math.PI / 3;
  group.add(ring1);

  const ring2Geo = new THREE.TorusGeometry(2.7, 0.03, 16, 64);
  const ring2 = new THREE.Mesh(ring2Geo, ringMat);
  ring2.rotation.y = Math.PI / 4;
  group.add(ring2);

  // 3. 4 Orbiting Sentinel Crystals
  const satGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const crystalGeo = new THREE.OctahedronGeometry(0.32, 0);
    const crystalMat = new THREE.MeshBasicMaterial({ color: 0xe2e0c8, wireframe: true });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.set(Math.cos(angle) * 3.2, Math.sin(angle) * 3.2, 0);
    satGroup.add(crystal);
  }
  group.add(satGroup);

  // 4. Floating Holographic HUD Badge
  const hudTex = mkTex((ctx) => {
    ctx.textAlign = "center";
    ctx.font = "bold 34px monospace";
    ctx.fillStyle = C.villaNova;
    ctx.fillText("SOVEREIGN SENTINEL", 256, 200);
    ctx.font = "bold 20px monospace";
    ctx.fillStyle = C.sirenSong;
    ctx.fillText("AELFRA AEGIS KERNEL BOUNDARY", 256, 240);
  });
  const hudBadge = plane(hudTex, 4.0, 4.0);
  hudBadge.position.set(0, -2.4, 0);
  group.add(hudBadge);

  return { group, coreMesh, wireMesh, ring1, ring2, satGroup };
}

// Stage 2: 3D Enterprise Crisis Monolith & Threat Orbiters
function build3DCrisisNode() {
  const group = new THREE.Group();

  // 1. Central Fractured Monolith
  const monoGeo = new THREE.BoxGeometry(3.6, 4.6, 0.8);
  const monoMat = new THREE.MeshStandardMaterial({
    color: 0x101514,
    emissive: 0x221111,
    roughness: 0.4,
    metalness: 0.9,
  });
  const monolith = new THREE.Mesh(monoGeo, monoMat);
  group.add(monolith);

  const monoWireGeo = new THREE.EdgesGeometry(monoGeo);
  const monoWireMat = new THREE.LineBasicMaterial({ color: 0xef4444, linewidth: 2 });
  const monoWire = new THREE.LineSegments(monoWireGeo, monoWireMat);
  group.add(monoWire);

  // 2. 3 Orbiting Threat Cubes (Runtime, Attrition, Fraud)
  const threats = [
    { label: "01 RUNTIME", color: 0xef4444, x: -2.8, y: 1.2, z: 0.8 },
    { label: "02 BURNOUT", color: 0xf59e0b, x: 2.8, y: 0.6, z: -0.8 },
    { label: "03 FRAUD",   color: 0xe2e0c8, x: 0.0, y: -2.2, z: 1.4 },
  ];

  const threatMeshes: THREE.Mesh[] = [];
  threats.forEach((t) => {
    const box = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.65, 0),
      new THREE.MeshStandardMaterial({
        color: 0x101916,
        emissive: t.color,
        emissiveIntensity: 0.8,
        wireframe: true,
      })
    );
    box.position.set(t.x, t.y, t.z);
    group.add(box);
    threatMeshes.push(box);

    // Connecting Synaptic Line to Monolith
    group.add(jLine([[0, 0, 0], [t.x, t.y, t.z]], t.color, 0.45));
  });

  // 3. HUD Badge
  const hudTex = mkTex((ctx) => {
    ctx.textAlign = "center";
    ctx.font = "bold 34px monospace";
    ctx.fillStyle = "#EF4444";
    ctx.fillText("ENTERPRISE LIABILITY CRISIS", 256, 200);
    ctx.font = "20px monospace";
    ctx.fillStyle = C.villaNova;
    ctx.fillText("SILOED RISK MATRIX", 256, 240);
  });
  const hudBadge = plane(hudTex, 5.0, 5.0);
  hudBadge.position.set(0, 3.2, 0);
  group.add(hudBadge);

  return { group, monolith, threatMeshes };
}

// Stage 3: 3D eBPF Kernel Towers (Umar Ahmed)
function build3DKernelTowers() {
  const group = new THREE.Group();

  const towers: THREE.Mesh[] = [];
  const rings: THREE.Mesh[] = [];

  // 3 Trinity Towers
  [-2.2, 0, 2.2].forEach((x, i) => {
    const h = 4.2 + i * 0.6;
    const towerGeo = new THREE.CylinderGeometry(0.7, 0.85, h, 6);
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0x101916,
      emissive: 0x4e635e,
      emissiveIntensity: 0.4,
      roughness: 0.3,
      metalness: 0.7,
    });
    const tower = new THREE.Mesh(towerGeo, towerMat);
    tower.position.set(x, h / 2 - 1.5, 0);
    group.add(tower);
    towers.push(tower);

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(towerGeo),
      new THREE.LineBasicMaterial({ color: 0xe2e0c8, opacity: 0.6, transparent: true })
    );
    tower.add(edges);

    // Orbiting eBPF Probe Ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.2, 0.04, 16, 32),
      new THREE.MeshBasicMaterial({ color: 0xa6b49e, wireframe: true })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 1.5 + i * 0.4, 0);
    group.add(ring);
    rings.push(ring);
  });

  // HUD
  const hudTex = mkTex((ctx) => {
    ctx.textAlign = "center";
    ctx.font = "bold 30px monospace";
    ctx.fillStyle = C.villaNova;
    ctx.fillText("MODULE 01: LINUX KERNEL DEFENSE", 256, 180);
    ctx.font = "20px monospace";
    ctx.fillStyle = C.sirenSong;
    ctx.fillText("Lead: Umar Ahmed // eBPF Engine", 256, 220);
  });
  const hudBadge = plane(hudTex, 5.2, 5.2);
  hudBadge.position.set(0, -2.5, 0);
  group.add(hudBadge);

  return { group, towers, rings };
}

// Stage 4: 3D AI Onboarding Vector RAG Neural Node (Syed Sirajuddin Zain)
function build3DRagCore() {
  const group = new THREE.Group();

  // 1. Central Dodecahedron Core
  const coreGeo = new THREE.DodecahedronGeometry(1.4, 0);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x162420,
    emissive: 0xa6b49e,
    emissiveIntensity: 0.6,
    roughness: 0.2,
    metalness: 0.8,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  group.add(coreMesh);

  const coreEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(coreGeo),
    new THREE.LineBasicMaterial({ color: 0xe2e0c8, opacity: 0.8, transparent: true })
  );
  group.add(coreEdges);

  // 2. Double-Helix Vector Orbit Rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.4, 0.035, 16, 64),
    new THREE.MeshBasicMaterial({ color: 0xe2e0c8, wireframe: true })
  );
  ring1.rotation.x = Math.PI / 4;
  group.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.4, 0.035, 16, 64),
    new THREE.MeshBasicMaterial({ color: 0xa6b49e, wireframe: true })
  );
  ring2.rotation.y = Math.PI / 4;
  group.add(ring2);

  // 3. Orbiting Vector Satellites
  const satGroup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const sat = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xe2e0c8, emissive: 0xa6b49e })
    );
    sat.position.set(Math.cos(angle) * 3.0, Math.sin(angle) * 3.0, (i % 2 === 0 ? 1 : -1) * 0.8);
    satGroup.add(sat);
    group.add(jLine([[0, 0, 0], [sat.position.x, sat.position.y, sat.position.z]], 0xa6b49e, 0.35));
  }
  group.add(satGroup);

  // HUD
  const hudTex = mkTex((ctx) => {
    ctx.textAlign = "center";
    ctx.font = "bold 28px monospace";
    ctx.fillStyle = C.villaNova;
    ctx.fillText("MODULE 02: AI ONBOARDING RAG", 256, 180);
    ctx.font = "20px monospace";
    ctx.fillStyle = C.sirenSong;
    ctx.fillText("Lead: Syed Sirajuddin Zain // Vector Engine", 256, 220);
  });
  const hudBadge = plane(hudTex, 5.2, 5.2);
  hudBadge.position.set(0, -2.6, 0);
  group.add(hudBadge);

  return { group, coreMesh, ring1, ring2, satGroup };
}

// Stage 5: 3D Autonomous AI Audit Graph Matrix (Syed Hammad Hussain)
function build3DAuditMatrix() {
  const group = new THREE.Group();

  // 1. Dual Nested Polyhedron Core
  const octGeo = new THREE.OctahedronGeometry(1.6, 0);
  const octMat = new THREE.MeshStandardMaterial({
    color: 0x162420,
    emissive: 0x818c78,
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });
  const octMesh = new THREE.Mesh(octGeo, octMat);
  group.add(octMesh);

  const icoWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.1, 0)),
    new THREE.LineBasicMaterial({ color: 0xe2e0c8, opacity: 0.65, transparent: true })
  );
  group.add(icoWire);

  // 2. Rotating Calibrated Financial Ledger Dial
  const dial = new THREE.Mesh(
    new THREE.RingGeometry(2.5, 2.7, 32),
    new THREE.MeshBasicMaterial({ color: 0xa6b49e, side: THREE.DoubleSide, wireframe: true })
  );
  group.add(dial);

  // 3. Orbiting Transaction Nodes
  const transGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.4, 0.4),
      new THREE.MeshBasicMaterial({ color: 0xe2e0c8, wireframe: true })
    );
    box.position.set(Math.cos(angle) * 3.4, Math.sin(angle) * 3.4, 0);
    transGroup.add(box);
  }
  group.add(transGroup);

  // HUD
  const hudTex = mkTex((ctx) => {
    ctx.textAlign = "center";
    ctx.font = "bold 28px monospace";
    ctx.fillStyle = C.villaNova;
    ctx.fillText("MODULE 03: FINANCIAL AUDIT", 256, 180);
    ctx.font = "20px monospace";
    ctx.fillStyle = C.sirenSong;
    ctx.fillText("Lead: Syed Hammad Hussain // Graph Core", 256, 220);
  });
  const hudBadge = plane(hudTex, 5.2, 5.2);
  hudBadge.position.set(0, -2.7, 0);
  group.add(hudBadge);

  return { group, octMesh, icoWire, dial, transGroup };
}

// Stage 6: 3D Unified Convergence Hyperspace Portal
function build3DConvergencePortal() {
  const group = new THREE.Group();

  // 1. Central 3D Quantum Torus Knot
  const knotGeo = new THREE.TorusKnotGeometry(2.2, 0.35, 128, 32, 2, 3);
  const knotMat = new THREE.MeshStandardMaterial({
    color: 0x162420,
    emissive: 0x4e635e,
    emissiveIntensity: 0.7,
    roughness: 0.2,
    metalness: 0.9,
    wireframe: false,
  });
  const knotMesh = new THREE.Mesh(knotGeo, knotMat);
  group.add(knotMesh);

  const knotWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(knotGeo),
    new THREE.LineBasicMaterial({ color: 0xe2e0c8, opacity: 0.4, transparent: true })
  );
  group.add(knotWire);

  // 2. Concentric Quantum Portal Rings
  const rings: THREE.Mesh[] = [];
  [3.6, 4.8, 6.0].forEach((r, i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.04, 16, 64),
      new THREE.MeshBasicMaterial({ color: i === 1 ? 0xe2e0c8 : 0xa6b49e, wireframe: true })
    );
    group.add(ring);
    rings.push(ring);
  });

  // HUD
  const hudTex = mkTex((ctx) => {
    ctx.textAlign = "center";
    ctx.font = "bold 34px monospace";
    ctx.fillStyle = C.villaNova;
    ctx.fillText("AELFRA CONVERGENCE", 256, 180);
    ctx.font = "20px monospace";
    ctx.fillStyle = C.sirenSong;
    ctx.fillText("UNIFIED SOVEREIGN CORE", 256, 220);
  });
  const hudBadge = plane(hudTex, 6.0, 6.0);
  hudBadge.position.set(0, -3.2, 0);
  group.add(hudBadge);

  return { group, knotMesh, knotWire, rings };
}

// Camera Path Keyframes along Z axis
type Key = { t: number; cz: number; cy: number; cx: number; lz: number; ly: number; lx: number; stage: number };
const KEYS: Key[] = [
  { t: 0.00, cz: 20,   cy: 2.2, cx: 0,    lz: -5,   ly: 1.5, lx: 0, stage: 0 },
  { t: 0.15, cz: -15,  cy: 2.0, cx: 0.3,  lz: -35,  ly: 1.5, lx: 0, stage: 1 },
  { t: 0.32, cz: -55,  cy: 2.2, cx: -0.3, lz: -75,  ly: 1.5, lx: 0, stage: 2 },
  { t: 0.48, cz: -95,  cy: 2.4, cx: 0.3,  lz: -115, ly: 1.5, lx: 0, stage: 3 },
  { t: 0.65, cz: -135, cy: 2.4, cx: -0.3, lz: -155, ly: 1.5, lx: 0, stage: 4 },
  { t: 0.82, cz: -175, cy: 2.6, cx: 0,    lz: -195, ly: 1.8, lx: 0, stage: 5 },
  { t: 1.00, cz: -230, cy: 2.4, cx: 0,    lz: -260, ly: 1.8, lx: 0, stage: 5 },
];

function easeInOut(k: number) {
  return 0.5 * (1 - Math.cos(Math.PI * k));
}

function samplePath(p: number) {
  let a = KEYS[0], b = KEYS[KEYS.length - 1];
  for (let i = 0; i < KEYS.length - 1; i++) {
    if (p >= KEYS[i].t && p <= KEYS[i + 1].t) {
      a = KEYS[i];
      b = KEYS[i + 1];
      break;
    }
  }
  const range = b.t - a.t;
  const f = range < 0.001 ? 0 : easeInOut((p - a.t) / range);
  return {
    cz: a.cz + (b.cz - a.cz) * f,
    cy: a.cy + (b.cy - a.cy) * f,
    cx: a.cx + (b.cx - a.cx) * f,
    lz: a.lz + (b.lz - a.lz) * f,
    ly: a.ly + (b.ly - a.ly) * f,
    lx: a.lx + (b.lx - a.lx) * f,
    stage: a.stage,
  };
}

export function HeroCanvas({ wrapperRef, onStageChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const onStageChangeRef = useRef(onStageChange);
  useEffect(() => {
    onStageChangeRef.current = onStageChange;
  }, [onStageChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x090f0d, 1);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090f0d);
    scene.fog = new THREE.FogExp2(0x090f0d, 0.016);

    const isMobile = window.innerWidth < 768;
    const camera = new THREE.PerspectiveCamera(isMobile ? 75 : 54, window.innerWidth / window.innerHeight, 0.1, 400);
    camera.position.set(0, 2.2, 20);

    // ── Lighting ────────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0xe2e0c8, 0.9));
    const dl = new THREE.DirectionalLight(0xe2e0c8, 1.2);
    dl.position.set(8, 14, 10);
    scene.add(dl);

    const pointLight = new THREE.PointLight(0x4e635e, 2.5, 30);
    pointLight.position.set(0, 3, 0);
    scene.add(pointLight);

    const G = new THREE.Group();
    scene.add(G);

    // ── 3D Digital Runway Road ─────────────────────────────────────────────
    const roadGroup = new THREE.Group();
    const roadMat = new THREE.MeshBasicMaterial({ color: 0x101916, transparent: true, opacity: 0.7 });
    const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(6, 260), roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, -1.2, -120);
    roadGroup.add(roadMesh);

    for (let z = 10; z > -250; z -= 6) {
      roadGroup.add(jLine([[-3, -1.2, z], [-3, -1.2, z - 6]], 0x818c78, 0.3));
      roadGroup.add(jLine([[3, -1.2, z], [3, -1.2, z - 6]], 0x818c78, 0.3));
      if (z % 18 === 0) {
        roadGroup.add(jLine([[0, -1.2, z], [0, -1.2, z - 8]], 0xe2e0c8, 0.4));
      }
    }
    G.add(roadGroup);

    // Volumetric Glows along path
    const glows = [
      { color: "rgba(78,99,94,0.8)", size: 22, x: 0, y: 2, z: -10 },
      { color: "rgba(226,224,200,0.5)", size: 18, x: -5, y: 1, z: -50 },
      { color: "rgba(166,180,158,0.6)", size: 20, x: 5, y: 2, z: -90 },
      { color: "rgba(129,140,120,0.6)", size: 20, x: -4, y: 1, z: -130 },
      { color: "rgba(78,99,94,0.85)", size: 24, x: 0, y: 2, z: -180 },
      { color: "rgba(226,224,200,0.6)", size: 26, x: 0, y: 2, z: -230 },
    ];
    glows.forEach((g) => {
      const sprite = glowSprite(g.color, g.size, 0.35);
      sprite.position.set(g.x, g.y, g.z);
      G.add(sprite);
    });

    // ── Build 6 Stage 3D Models ───────────────────────────────────────────
    const shield3D = build3DShield();
    shield3D.group.position.set(0, 1.2, -6);
    G.add(shield3D.group);

    const crisis3D = build3DCrisisNode();
    crisis3D.group.position.set(0, 1.8, -45);
    G.add(crisis3D.group);

    const kernel3D = build3DKernelTowers();
    kernel3D.group.position.set(-3.5, 1.6, -85);
    G.add(kernel3D.group);

    const rag3D = build3DRagCore();
    rag3D.group.position.set(3.5, 1.8, -125);
    G.add(rag3D.group);

    const audit3D = build3DAuditMatrix();
    audit3D.group.position.set(-3.2, 1.8, -165);
    G.add(audit3D.group);

    const portal3D = build3DConvergencePortal();
    portal3D.group.position.set(0, 2.0, -215);
    G.add(portal3D.group);

    // ── Ambient Particle Field ──────────────────────────────────────────
    const isMobileParticles = window.innerWidth < 768;
    const particleField = buildParticleField(isMobileParticles ? 220 : 480);
    G.add(particleField.points);

    // ── Side Beacons along the path ──────────────────────────────────────
    for (let z = 0; z > -240; z -= 14) {
      const side = z % 28 === 0 ? -4.5 : 4.5;
      const bGlow = glowSprite("rgba(226,224,200,0.6)", 3, 0.4);
      bGlow.position.set(side, 1.5, z);
      G.add(bGlow);
    }

    // ── Scroll & Animation Lerp ────────────────────────────────────────────
    const progress = { raw: 0, smooth: 0 };
    let currentStage = 0;
    let heroActive = true;

    const mouse = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    function onMouseMove(e: MouseEvent) {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    }
    if (!reduced) window.addEventListener("mousemove", onMouseMove, { passive: true });

    const st = ScrollTrigger.create({
      trigger: wrapper,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        progress.raw = self.progress;
      },
      onToggle: (self) => {
        heroActive = self.isActive;
      },
    });
    heroActive = true;

    let raf = 0;
    const timer = new THREE.Timer();
    const particlePos = particleField.geo.attributes.position as THREE.BufferAttribute;

    function animate() {
      raf = requestAnimationFrame(animate);
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);
      const T = timer.getElapsed();

      const settled = Math.abs(progress.raw - progress.smooth) < 0.0005;
      if (!heroActive && settled) return;

      progress.smooth += (progress.raw - progress.smooth) * (reduced ? 1 : 1 - Math.exp(-dt * 5));

      mouse.smoothX += (mouse.x - mouse.smoothX) * (1 - Math.exp(-dt * 4));
      mouse.smoothY += (mouse.y - mouse.smoothY) * (1 - Math.exp(-dt * 4));

      const cam = samplePath(progress.smooth);
      const sway = reduced ? 0 : Math.sin(T * 0.25) * 0.18;
      const parallaxX = reduced ? 0 : mouse.smoothX * 0.7;
      const parallaxY = reduced ? 0 : -mouse.smoothY * 0.35;
      camera.position.set(cam.cx + sway + parallaxX, cam.cy + parallaxY, cam.cz);
      camera.lookAt(cam.lx + sway * 0.3 + parallaxX * 1.4, cam.ly + parallaxY * 1.2, cam.lz);

      if (cam.stage !== currentStage) {
        currentStage = cam.stage;
        onStageChangeRef.current?.(currentStage);
      }

      // ── Animate 3D Models in Real Time ──────────────────────────────────
      if (!reduced) {
        // Stage 1: Shield rotations
        shield3D.coreMesh.rotation.y = T * 0.4;
        shield3D.wireMesh.rotation.y = -T * 0.3;
        shield3D.ring1.rotation.z = T * 0.6;
        shield3D.ring2.rotation.x = -T * 0.5;
        shield3D.satGroup.rotation.z = T * 0.35;

        // Stage 2: Crisis Monolith pulse & threat satellites
        crisis3D.monolith.rotation.y = Math.sin(T * 0.3) * 0.1;
        crisis3D.threatMeshes.forEach((m, idx) => {
          m.rotation.x = T * (0.8 + idx * 0.2);
          m.rotation.y = T * 0.6;
          m.position.y += Math.sin(T * 2 + idx) * 0.003;
        });

        // Stage 3: Kernel towers rings scanning
        kernel3D.rings.forEach((r, idx) => {
          r.rotation.z = T * (0.8 + idx * 0.3);
          r.position.y = 1.4 + Math.sin(T * 1.5 + idx) * 0.6;
        });

        // Stage 4: RAG Core polyhedral spin & orbiting satellites
        rag3D.coreMesh.rotation.x = T * 0.5;
        rag3D.coreMesh.rotation.y = T * 0.7;
        rag3D.ring1.rotation.z = T * 0.6;
        rag3D.ring2.rotation.x = -T * 0.6;
        rag3D.satGroup.rotation.z = T * 0.4;

        // Stage 5: Audit Matrix dual spin & dial
        audit3D.octMesh.rotation.y = T * 0.5;
        audit3D.icoWire.rotation.x = -T * 0.3;
        audit3D.dial.rotation.z = T * 0.25;
        audit3D.transGroup.rotation.z = -T * 0.35;

        // Stage 6: Quantum Portal Knot continuous warp
        portal3D.knotMesh.rotation.x = T * 0.4;
        portal3D.knotMesh.rotation.y = T * 0.6;
        portal3D.knotWire.rotation.x = T * 0.4;
        portal3D.knotWire.rotation.y = T * 0.6;
        portal3D.rings[0].rotation.z = T * 0.5;
        portal3D.rings[1].rotation.x = -T * 0.4;
        portal3D.rings[2].rotation.y = T * 0.3;
      }

      // Drift particle field forward gently
      if (!reduced) {
        const arr = particlePos.array as Float32Array;
        for (let i = 0; i < particleField.speeds.length; i++) {
          arr[i * 3 + 2] += particleField.speeds[i] * dt * 3.5;
          if (arr[i * 3 + 2] > 18) arr[i * 3 + 2] = -250;
        }
        particlePos.needsUpdate = true;
      }

      renderer.render(scene, camera);
    }
    animate();

    function onResize() {
      if (!camera || !renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      if (!reduced) window.removeEventListener("mousemove", onMouseMove);
      st.kill();
      scene.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.Line ||
          obj instanceof THREE.Sprite ||
          obj instanceof THREE.Points
        ) {
          obj.geometry?.dispose?.();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat: THREE.Material & { map?: THREE.Texture | null }) => {
            mat?.map?.dispose?.();
            mat?.dispose?.();
          });
        }
      });
      timer.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}