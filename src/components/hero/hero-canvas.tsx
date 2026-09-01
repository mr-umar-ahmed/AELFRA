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

// Numeric counterpart of C for Three.js color fields, which take hex
// numbers rather than CSS strings.
const CN = {
  oceanDeep: 0x4e635e,
  villaNova: 0xe2e0c8,
  sirenSong: 0xa6b49e,
  bigRiver: 0x818c78,
  abyssal: 0x090f0d,
};

type Props = {
  wrapperRef: RefObject<HTMLDivElement | null>;
  onStageChange?: (stageIndex: number) => void;
};

// Texture generator helper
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
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite })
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

/** Drifting silt/plankton particle field — pure atmosphere, cheap to render. */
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

// ── Shared System-Model Primitives ──────────────────────────────────────────
// The six stage models are built from a small, consistent vocabulary so a
// "node", a "connection", a "boundary" and a "signal" always mean the same
// thing visually, no matter which stage they appear in.

/** A solid vertex in a system graph — an entity, process, or probe point. */
function makeNode(radius: number, color: number, opacity = 1) {
  const geo = new THREE.IcosahedronGeometry(radius, 0);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity });
  return new THREE.Mesh(geo, mat);
}

/**
 * A closed contour — a security or computational boundary. `shape` distorts
 * an otherwise perfect circle so a boundary can read as a defended
 * perimeter rather than a decorative hoop. `orientation` picks whether the
 * ring faces the camera (xy) or lies flat as a layer (xz).
 */
function makeContourRing(
  radius: number,
  segments: number,
  color: number,
  opacity: number,
  shape?: (angle: number) => number,
  orientation: "xy" | "xz" = "xy"
) {
  const pts: number[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const r = radius * (shape ? shape(a) : 1);
    const x = Math.cos(a) * r;
    const w = Math.sin(a) * r;
    if (orientation === "xy") pts.push(x, w, 0);
    else pts.push(x, 0, w);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  return new THREE.LineLoop(geo, mat);
}

/** A ring of short radial ticks — instrumentation gradations, not decoration. */
function makeTickRing(
  radius: number,
  count: number,
  tickLen: number,
  color: number,
  opacity: number,
  orientation: "xy" | "xz" = "xy"
) {
  const pts: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const cx = Math.cos(a);
    const cw = Math.sin(a);
    const rOuter = radius + tickLen;
    if (orientation === "xy") {
      pts.push(cx * radius, cw * radius, 0, cx * rOuter, cw * rOuter, 0);
    } else {
      pts.push(cx * radius, 0, cw * radius, cx * rOuter, 0, cw * rOuter);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  return new THREE.LineSegments(geo, mat);
}

/** A single connection — a data pathway, dependency, or transaction edge. */
function makeEdge(a: [number, number, number], b: [number, number, number], color: number, opacity = 0.5) {
  return jLine([a, b], color, opacity);
}

/** A loose volumetric cluster of points — clustered knowledge or an embedding neighborhood. */
function makePointCluster(
  tex: THREE.Texture,
  count: number,
  spread: number,
  color: number,
  size: number,
  opacity: number
) {
  const positions = new Float32Array(count * 3);
  const jitter = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  for (let i = 0; i < count; i++) {
    positions[i * 3] = jitter() * spread;
    positions[i * 3 + 1] = jitter() * spread;
    positions[i * 3 + 2] = jitter() * spread;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    map: tex,
    color,
    size,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  return new THREE.Points(geo, mat);
}

/**
 * A point of light travelling a fixed path — a signal, syscall, or query in
 * flight. `pulse: true` fades the light in and out at each pass (a ping
 * that returns to its source); `pulse: false` loops continuously in one
 * direction (a steady stream). Advance every frame with stepSignal.
 */
type Signal = {
  sprite: THREE.Sprite;
  points: THREE.Vector3[];
  speed: number;
  phase: number;
  pulse: boolean;
};

function makeSignal(
  tex: THREE.Texture,
  points: [number, number, number][],
  opts: { size?: number; speed?: number; phase?: number; pulse?: boolean } = {}
): Signal {
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sprite = new THREE.Sprite(mat);
  const size = opts.size ?? 0.12;
  sprite.scale.set(size, size, 1);
  const verts = points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  sprite.position.copy(verts[0]);
  return {
    sprite,
    points: verts,
    speed: opts.speed ?? 0.25,
    phase: opts.phase ?? Math.random(),
    pulse: opts.pulse ?? true,
  };
}

function stepSignal(sig: Signal, t: number) {
  const segments = sig.points.length - 1;
  if (segments < 1) return;
  const raw = (t * sig.speed + sig.phase) % 1;
  const mat = sig.sprite.material as THREE.SpriteMaterial;
  if (sig.pulse) {
    const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
    const scaled = eased * segments;
    const i = Math.min(Math.floor(scaled), segments - 1);
    sig.sprite.position.lerpVectors(sig.points[i], sig.points[i + 1], scaled - i);
    mat.opacity = 0.15 + Math.sin(raw * Math.PI) * 0.85;
  } else {
    const scaled = raw * segments;
    const i = Math.min(Math.floor(scaled), segments - 1);
    sig.sprite.position.lerpVectors(sig.points[i], sig.points[i + 1], scaled - i);
    mat.opacity = 0.85;
  }
}

// ── Draw Functions (canvas-texture accents) ─────────────────────────────────
// Used sparingly, as one ingredient among many geometric primitives — never
// as the entire stage visual.

/** A small targeting/verification reticle plate, used as a HUD-like accent
 * on the two "core" stages that bookend the journey. */
function dReticle(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.strokeStyle = C.villaNova;
  ctx.lineWidth = 2;

  const bracket = w * 0.07;
  const inset = w * 0.14;
  ctx.globalAlpha = 0.85;
  const corners: [number, number, number, number][] = [
    [inset, inset, 1, 1],
    [w - inset, inset, -1, 1],
    [inset, h - inset, 1, -1],
    [w - inset, h - inset, -1, -1],
  ];
  corners.forEach(([x, y, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + bracket * sy);
    ctx.lineTo(x, y);
    ctx.lineTo(x + bracket * sx, y);
    ctx.stroke();
  });

  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const r1 = w * 0.33;
    const r2 = w * (i % 4 === 0 ? 0.4 : 0.36);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }

  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.06, cy);
  ctx.lineTo(cx + w * 0.06, cy);
  ctx.moveTo(cx, cy - w * 0.06);
  ctx.lineTo(cx, cy + w * 0.06);
  ctx.stroke();

  ctx.globalAlpha = 1;
}

// ── Stage System Builders ────────────────────────────────────────────────
// Each stage is a miniature system model: a core, layered boundaries or a
// graph of nodes, connections that mean something specific, and signals
// that animate what the structure does rather than just how it looks.

type StageRig = { group: THREE.Group; update: (t: number) => void };

/**
 * STAGE 1 — Sovereign Sentinel.
 * A defended intelligence nucleus: a bright core inside three boundaries,
 * with sentinel nodes orbiting on an independent horizontal ring and
 * reporting back along thin telemetry lines. The outer boundary is
 * deliberately non-circular — a defended perimeter, not a decorative hoop.
 */
function buildSentinelCore(isMobile: boolean, sharedTex: THREE.Texture): StageRig {
  const group = new THREE.Group();

  const CORE_R = 0.42;
  const core = makeNode(CORE_R, CN.villaNova);
  group.add(core);

  const nucleus = new THREE.Mesh(
    new THREE.TetrahedronGeometry(0.72, 0),
    new THREE.MeshBasicMaterial({ color: CN.sirenSong, wireframe: true, transparent: true, opacity: 0.8 })
  );
  group.add(nucleus);

  const innerRing = makeContourRing(1.15, 56, CN.sirenSong, 0.55);
  const midRing = makeContourRing(1.75, 64, CN.bigRiver, 0.4);
  const outerBoundary = makeContourRing(2.4, 84, CN.villaNova, 0.5, (a) => 1 + Math.sin(a * 3 + 0.6) * 0.08);
  group.add(innerRing, midRing, outerBoundary);

  const ticks = makeTickRing(2.4, isMobile ? 20 : 32, 0.14, CN.villaNova, 0.5);
  group.add(ticks);

  const reticle = plane(mkTex(dReticle, 256, 256), 1.3, 1.3);
  reticle.position.z = 0.4;
  group.add(reticle);

  // Sentinel nodes orbit on a horizontal ring independent of the
  // camera-facing boundaries above, so the structure reads as a volume
  // rather than a flat emblem.
  const orbitCount = isMobile ? 5 : 8;
  const orbitGroup = new THREE.Group();
  const signals: Signal[] = [];
  for (let i = 0; i < orbitCount; i++) {
    const a = (i / orbitCount) * Math.PI * 2;
    const pos: [number, number, number] = [Math.cos(a) * 1.95, Math.sin(a * 2) * 0.3, Math.sin(a) * 1.95];
    const node = makeNode(0.11, CN.sirenSong, 0.9);
    node.position.set(...pos);
    orbitGroup.add(node);
    orbitGroup.add(makeEdge([0, 0, 0], pos, CN.bigRiver, 0.35));
    const sig = makeSignal(sharedTex, [[0, 0, 0], pos], { size: 0.1, speed: 0.2 + i * 0.02, pulse: true });
    signals.push(sig);
    orbitGroup.add(sig.sprite);
  }
  group.add(orbitGroup);

  // Short sensor rays piercing the outer boundary.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const p1: [number, number, number] = [Math.cos(a) * 2.4, Math.sin(a) * 2.4, 0];
    const p2: [number, number, number] = [Math.cos(a) * 2.85, Math.sin(a) * 2.85, 0];
    group.add(makeEdge(p1, p2, CN.villaNova, 0.4));
  }

  function update(t: number) {
    core.scale.setScalar(CORE_R * (1 + Math.sin(t * 0.9) * 0.08));
    nucleus.rotation.y = t * 0.3;
    nucleus.rotation.x = t * 0.15;
    innerRing.rotation.z = t * 0.06;
    midRing.rotation.z = -t * 0.04;
    outerBoundary.rotation.z = t * 0.02;
    ticks.rotation.z = t * 0.025;
    reticle.rotation.z = -t * 0.12;
    orbitGroup.rotation.y = t * 0.15;
    signals.forEach((s) => stepSignal(s, t));
  }

  return { group, update };
}

/**
 * STAGE 2 — Enterprise Crisis.
 * One interconnected service graph under three simultaneous threat
 * domains. Stable edges hold steady; the three threat connections flicker
 * and the organization's own core beats irregularly, reading as failing
 * rather than merely decorative.
 */
function buildThreatNetwork(isMobile: boolean, sharedTex: THREE.Texture): StageRig {
  const group = new THREE.Group();

  const serviceCount = isMobile ? 5 : 7;
  const services: THREE.Vector3[] = [];
  for (let i = 0; i < serviceCount; i++) {
    const a = (i / serviceCount) * Math.PI * 2;
    const r = 1.6 + (Math.random() - 0.5) * 0.35;
    services.push(new THREE.Vector3(Math.cos(a) * r, (Math.random() - 0.5) * 1.0, Math.sin(a) * r));
  }
  services.forEach((p) => {
    const node = makeNode(0.17, CN.sirenSong, 0.95);
    node.position.copy(p);
    group.add(node);
  });
  for (let i = 0; i < services.length; i++) {
    const a = services[i];
    const b = services[(i + 1) % services.length];
    group.add(
      makeEdge(a.toArray() as [number, number, number], b.toArray() as [number, number, number], CN.bigRiver, 0.4)
    );
  }
  const mid = Math.floor(services.length / 2);
  group.add(
    makeEdge(
      services[0].toArray() as [number, number, number],
      services[mid].toArray() as [number, number, number],
      CN.bigRiver,
      0.25
    )
  );

  const ORG_CORE_R = 0.3;
  const orgCore = makeNode(ORG_CORE_R, CN.villaNova);
  group.add(orgCore);
  group.add(makeEdge([0, 0, 0], services[0].toArray() as [number, number, number], CN.bigRiver, 0.25));
  group.add(makeEdge([0, 0, 0], services[mid].toArray() as [number, number, number], CN.bigRiver, 0.25));

  // An irregular, pressured boundary — not a clean perimeter.
  const boundary = makeContourRing(2.5, 56, CN.bigRiver, 0.3, (a) => 1 + Math.sin(a * 5) * 0.1 + Math.sin(a * 2) * 0.05);
  group.add(boundary);

  // Three threat domains — runtime instability, workforce attrition, and
  // transaction fraud — each attacking the nearest live service.
  const THREAT_R = 0.24;
  const threatAngles = [0.5, 2.4, 4.3];
  const threatNodes: THREE.Mesh[] = [];
  const threatEdgeMats: THREE.LineBasicMaterial[] = [];
  const signals: Signal[] = [];
  threatAngles.forEach((angle, i) => {
    const pos: [number, number, number] = [Math.cos(angle) * 2.9, Math.sin(i * 1.7) * 0.7, Math.sin(angle) * 2.9];
    const node = makeNode(THREAT_R, CN.villaNova, 0.85);
    node.position.set(...pos);
    threatNodes.push(node);
    group.add(node);

    let nearest = services[0];
    services.forEach((s) => {
      if (s.distanceTo(node.position) < nearest.distanceTo(node.position)) nearest = s;
    });
    const nearestArr = nearest.toArray() as [number, number, number];
    const edge = makeEdge(pos, nearestArr, CN.villaNova, 0.5);
    threatEdgeMats.push(edge.material as THREE.LineBasicMaterial);
    group.add(edge);
    signals.push(makeSignal(sharedTex, [pos, nearestArr], { size: 0.11, speed: 0.4 + i * 0.1, pulse: true }));

    // Fraud reads as a faint duplicate of itself, slightly displaced — an
    // anomalous copy rather than a distinct failure mode.
    if (i === 2) {
      const ghost = makeNode(THREAT_R, CN.villaNova, 0.3);
      ghost.position.set(pos[0] + 0.2, pos[1] + 0.14, pos[2] - 0.12);
      group.add(ghost);
    }
  });
  signals.forEach((s) => group.add(s.sprite));

  function update(t: number) {
    orgCore.scale.setScalar(ORG_CORE_R * (1 + Math.sin(t * 2.6) * 0.16));
    boundary.rotation.z = t * 0.012;
    threatNodes.forEach((n, i) => {
      n.scale.setScalar(THREAT_R * (1 + Math.sin(t * (6 + i * 3)) * 0.15));
    });
    threatEdgeMats.forEach((m, i) => {
      m.opacity = 0.25 + Math.abs(Math.sin(t * (4 + i * 2.2))) * 0.45;
    });
    signals.forEach((s) => stepSignal(s, t));
  }

  return { group, update };
}

/**
 * STAGE 3 — Aelfra Aegis (Kernel).
 * A literal layered stack — application, syscalls, the kernel boundary,
 * eBPF observability, and system events — with syscalls rendered as
 * pulses travelling down fixed vertical columns through every layer, and
 * probes on the observability layer reaching up to the boundary they
 * watch.
 */
function buildKernelArchitecture(isMobile: boolean, sharedTex: THREE.Texture): StageRig {
  const group = new THREE.Group();

  type Layer = { y: number; r: number; color: number; op: number; shape?: (a: number) => number };
  const layers: Layer[] = [
    { y: 2.3, r: 1.1, color: CN.sirenSong, op: 0.45 },
    { y: 1.15, r: 1.8, color: CN.bigRiver, op: 0.4 },
    { y: 0, r: 2.4, color: CN.villaNova, op: 0.6, shape: (a) => 1 + Math.sin(a * 10) * 0.025 },
    { y: -1.15, r: 1.8, color: CN.bigRiver, op: 0.4 },
    { y: -2.3, r: 1.1, color: CN.sirenSong, op: 0.35 },
  ];
  const segs = isMobile ? 36 : 52;
  const ringMeshes = layers.map((l) => {
    const ring = makeContourRing(l.r, segs, l.color, l.op, l.shape, "xz");
    ring.position.y = l.y;
    group.add(ring);
    return ring;
  });

  const KERNEL_CORE_R = 0.3;
  const kernelCore = makeNode(KERNEL_CORE_R, CN.villaNova);
  group.add(kernelCore);

  // Syscalls: fixed vertical columns from the application layer straight
  // down through the kernel boundary to system events.
  const columnCount = isMobile ? 4 : 6;
  const signals: Signal[] = [];
  for (let i = 0; i < columnCount; i++) {
    const a = (i / columnCount) * Math.PI * 2;
    const top: [number, number, number] = [Math.cos(a) * 1.8, 2.3, Math.sin(a) * 1.8];
    const bottom: [number, number, number] = [Math.cos(a) * 1.8, -2.3, Math.sin(a) * 1.8];
    group.add(makeEdge(top, bottom, CN.bigRiver, 0.3));
    signals.push(
      makeSignal(sharedTex, [top, bottom], { size: 0.1, speed: 0.18 + (i % 3) * 0.06, phase: i / columnCount, pulse: false })
    );
  }
  signals.forEach((s) => group.add(s.sprite));

  // eBPF probes sit on the observability layer and reach up to touch the
  // boundary they instrument.
  const probeCount = isMobile ? 4 : 6;
  const probes: THREE.Mesh[] = [];
  for (let i = 0; i < probeCount; i++) {
    const a = (i / probeCount) * Math.PI * 2 + 0.3;
    const pos: [number, number, number] = [Math.cos(a) * 1.8, -1.15, Math.sin(a) * 1.8];
    const probe = makeNode(0.1, CN.villaNova, 0.9);
    probe.position.set(...pos);
    probes.push(probe);
    group.add(probe);
    group.add(makeEdge(pos, [Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4], CN.villaNova, 0.35));
  }

  const ticks = makeTickRing(2.4, isMobile ? 24 : 36, 0.12, CN.villaNova, 0.45, "xz");
  group.add(ticks);

  function update(t: number) {
    kernelCore.scale.setScalar(KERNEL_CORE_R * (1 + Math.sin(t * 0.8) * 0.1));
    ringMeshes[2].rotation.y = t * 0.06;
    ticks.rotation.y = -t * 0.03;
    probes.forEach((p, i) => {
      p.scale.setScalar(0.1 * (1 + Math.sin(t * 1.6 + i) * 0.3));
    });
    signals.forEach((s) => stepSignal(s, t));
  }

  return { group, update };
}

/**
 * STAGE 4 — AI Onboarding RAG.
 * Source documents feed down into an embedding cloud; the AI core
 * retrieves from that cloud continuously, and a feedback path carries the
 * result back up as new context — the retrieval loop made visible.
 */
function buildVectorIntelligence(isMobile: boolean, sharedTex: THREE.Texture): StageRig {
  const group = new THREE.Group();

  const sourceCount = isMobile ? 4 : 6;
  const boxGeo = new THREE.BoxGeometry(0.3, 0.4, 0.05);
  const sourcePositions: [number, number, number][] = [];
  for (let i = 0; i < sourceCount; i++) {
    const spread = sourceCount > 1 ? (i / (sourceCount - 1) - 0.5) * 2.6 : 0;
    const pos: [number, number, number] = [spread, 2.5 + Math.random() * 0.3, (Math.random() - 0.5) * 0.7];
    sourcePositions.push(pos);
    const doc = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: CN.sirenSong, transparent: true, opacity: 0.85 }));
    doc.position.set(...pos);
    doc.rotation.y = Math.random() * 0.6 - 0.3;
    group.add(doc);
  }

  const funnel: [number, number, number] = [0, 1.0, 0];
  const signals: Signal[] = [];
  sourcePositions.forEach((p, i) => {
    group.add(makeEdge(p, funnel, CN.bigRiver, 0.3));
    signals.push(makeSignal(sharedTex, [p, funnel], { size: 0.08, speed: 0.28 + i * 0.04, pulse: false }));
  });

  const cloud = makePointCluster(sharedTex, isMobile ? 100 : 170, 1.15, CN.sirenSong, 0.13, 0.65);
  cloud.position.set(0, 0.1, 0);
  group.add(cloud);

  const AI_CORE_R = 0.36;
  const aiCore = makeNode(AI_CORE_R, CN.villaNova);
  aiCore.position.set(0, -2.1, 0);
  group.add(aiCore);

  group.add(makeEdge([0, 0.1, 0], [0, -2.1, 0], CN.villaNova, 0.4));
  signals.push(makeSignal(sharedTex, [[0, 0.1, 0], [0, -2.1, 0]], { size: 0.12, speed: 0.3, pulse: false }));

  // The feedback path loops back out and up into the cloud — context
  // returned, not just context taken.
  const loopPts: [number, number, number][] = [
    [0, -2.1, 0],
    [1.0, -1.1, 0.3],
    [1.1, -0.1, 0.1],
    [0.55, 0.4, 0],
  ];
  for (let i = 0; i < loopPts.length - 1; i++) {
    group.add(makeEdge(loopPts[i], loopPts[i + 1], CN.bigRiver, 0.3));
  }
  signals.push(makeSignal(sharedTex, loopPts, { size: 0.09, speed: 0.18, pulse: false }));

  signals.forEach((s) => group.add(s.sprite));

  function update(t: number) {
    aiCore.scale.setScalar(AI_CORE_R * (1 + Math.sin(t * 0.7) * 0.08));
    cloud.rotation.y = t * 0.06;
    cloud.rotation.x = Math.sin(t * 0.15) * 0.12;
    signals.forEach((s) => stepSignal(s, t));
  }

  return { group, update };
}

/**
 * STAGE 5 — Autonomous AI Audit.
 * A financial entity graph under continuous, autonomous traversal. Most
 * relationships hold steady; two are flagged and pulse independently, and
 * periodic verification sweeps radiate from the analysis core while two
 * signals walk the full graph without ever stopping.
 */
function buildAuditGraph(isMobile: boolean, sharedTex: THREE.Texture): StageRig {
  const group = new THREE.Group();

  const ANALYSIS_CORE_R = 0.28;
  const analysisCore = makeNode(ANALYSIS_CORE_R, CN.villaNova);
  group.add(analysisCore);

  const n = isMobile ? 8 : 12;
  const nodePositions: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 1.8 + Math.sin(i * 2.1) * 0.5;
    nodePositions.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(i * 1.7) * 1.0, Math.sin(a) * r));
  }
  nodePositions.forEach((p) => {
    const node = makeNode(0.15, CN.sirenSong, 0.9);
    node.position.copy(p);
    group.add(node);
  });

  for (let i = 0; i < n; i++) {
    const a = nodePositions[i];
    const b = nodePositions[(i + 1) % n];
    group.add(
      makeEdge(a.toArray() as [number, number, number], b.toArray() as [number, number, number], CN.bigRiver, 0.3)
    );
  }
  const spokeStep = Math.max(1, Math.ceil(n / 3));
  for (let i = 0; i < n; i += spokeStep) {
    group.add(makeEdge([0, 0, 0], nodePositions[i].toArray() as [number, number, number], CN.bigRiver, 0.15));
  }

  // Two flagged relationships, independently animated.
  const anomalyPairs: [number, number][] = [
    [1, Math.floor(n / 2)],
    [3, n - 2],
  ];
  const edgeMats: THREE.LineBasicMaterial[] = [];
  const anomalyHalos: THREE.LineLoop[] = [];
  anomalyPairs.forEach(([ai, bi]) => {
    if (ai === bi || ai >= n || bi >= n || ai < 0 || bi < 0) return;
    const a = nodePositions[ai];
    const b = nodePositions[bi];
    const edge = makeEdge(a.toArray() as [number, number, number], b.toArray() as [number, number, number], CN.villaNova, 0.55);
    edgeMats.push(edge.material as THREE.LineBasicMaterial);
    group.add(edge);
    const halo = makeContourRing(0.24, 24, CN.villaNova, 0.6);
    halo.position.copy(b);
    group.add(halo);
    anomalyHalos.push(halo);
  });

  // Verification sweeps expanding outward from the analysis core.
  const sweepCount = 2;
  const SWEEP_CYCLE = 3.2;
  const sweeps = Array.from({ length: sweepCount }, () => makeContourRing(1, 40, CN.villaNova, 0.5));
  sweeps.forEach((s) => group.add(s));

  // Two signals continuously walking the full entity cycle.
  const cyclePoints: [number, number, number][] = [...nodePositions, nodePositions[0]].map(
    (p) => p.toArray() as [number, number, number]
  );
  const signals = [
    makeSignal(sharedTex, cyclePoints, { size: 0.11, speed: 0.09, pulse: false }),
    makeSignal(sharedTex, cyclePoints, { size: 0.09, speed: 0.09, phase: 0.5, pulse: false }),
  ];
  signals.forEach((s) => group.add(s.sprite));

  function update(t: number) {
    analysisCore.scale.setScalar(ANALYSIS_CORE_R * (1 + Math.sin(t * 0.9) * 0.1));
    anomalyHalos.forEach((h, i) => h.scale.setScalar(1 + Math.sin(t * (2 + i)) * 0.25));
    edgeMats.forEach((m, i) => {
      m.opacity = 0.4 + Math.abs(Math.sin(t * (1.5 + i * 0.5))) * 0.5;
    });
    sweeps.forEach((s, i) => {
      const local = ((t + i * (SWEEP_CYCLE / sweepCount)) % SWEEP_CYCLE) / SWEEP_CYCLE;
      s.scale.setScalar(Math.max(0.001, local * 2.4));
      (s.material as THREE.LineBasicMaterial).opacity = 0.5 * (1 - local);
    });
    signals.forEach((s) => stepSignal(s, t));
  }

  return { group, update };
}

/**
 * STAGE 6 — Unified Convergence.
 * The sovereign core: perimeter, kernel, vector intelligence, and audit
 * are each reduced to a small emblem and wired directly into one nucleus.
 * Signal flow runs inward here, not outward — everything arrives at the
 * core instead of radiating from it.
 */
function buildConvergenceCore(isMobile: boolean, sharedTex: THREE.Texture): StageRig {
  const group = new THREE.Group();

  const CORE_R = 0.6;
  const coreInner = makeNode(CORE_R, CN.villaNova);
  const coreOuter = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.95, 1),
    new THREE.MeshBasicMaterial({ color: CN.sirenSong, wireframe: true, transparent: true, opacity: 0.5 })
  );
  group.add(coreInner, coreOuter);

  const ringCount = isMobile ? 3 : 4;
  const rings = Array.from({ length: ringCount }, (_, i) =>
    makeContourRing(1.8 + i * 0.8, 72, i % 2 === 0 ? CN.bigRiver : CN.sirenSong, 0.32 - i * 0.03)
  );
  rings.forEach((r) => group.add(r));
  const outerRingR = 1.8 + (ringCount - 1) * 0.8;

  const ticks = makeTickRing(outerRingR, isMobile ? 28 : 42, 0.15, CN.villaNova, 0.4);
  group.add(ticks);

  const reticle = plane(mkTex(dReticle, 256, 256), 1.6, 1.6);
  reticle.position.z = 0.5;
  group.add(reticle);

  // Four subsystem emblems — compressed echoes of the earlier stages —
  // wired into the core with signals flowing inward.
  const outerR = outerRingR + 1.0;
  const subsystems: THREE.Group[] = [];
  const signals: Signal[] = [];

  function addSubsystem(angle: number, build: (g: THREE.Group) => void) {
    const pos: [number, number, number] = [Math.cos(angle) * outerR, Math.sin(angle * 1.3) * 0.6, Math.sin(angle) * outerR];
    const sub = new THREE.Group();
    sub.position.set(...pos);
    build(sub);
    group.add(sub);
    subsystems.push(sub);
    group.add(makeEdge([0, 0, 0], pos, CN.bigRiver, 0.35));
    signals.push(makeSignal(sharedTex, [pos, [0, 0, 0]], { size: 0.12, speed: 0.16 + subsystems.length * 0.015, pulse: false }));
  }

  // Runtime defense — a miniature perimeter.
  addSubsystem(0.4, (g) => {
    g.add(makeContourRing(0.35, 28, CN.villaNova, 0.6));
    g.add(makeNode(0.12, CN.villaNova));
  });
  // Kernel — a miniature layered stack.
  addSubsystem(Math.PI / 2 + 0.3, (g) => {
    [-0.2, 0, 0.2].forEach((y) => {
      const ring = makeContourRing(0.28, 20, CN.bigRiver, 0.5, undefined, "xz");
      ring.position.y = y;
      g.add(ring);
    });
  });
  // Vector intelligence — a miniature embedding cluster.
  addSubsystem(Math.PI + 0.4, (g) => {
    g.add(makePointCluster(sharedTex, isMobile ? 18 : 28, 0.3, CN.sirenSong, 0.1, 0.7));
    g.add(makeNode(0.09, CN.villaNova));
  });
  // Audit — a miniature relationship graph.
  addSubsystem((3 * Math.PI) / 2 - 0.3, (g) => {
    const tri: [number, number, number][] = [
      [0.24, 0, 0],
      [-0.12, 0, 0.2],
      [-0.12, 0, -0.2],
    ];
    tri.forEach((p) => {
      const node = makeNode(0.06, CN.sirenSong, 0.9);
      node.position.set(...p);
      g.add(node);
    });
    g.add(makeEdge(tri[0], tri[1], CN.bigRiver, 0.4));
    g.add(makeEdge(tri[1], tri[2], CN.bigRiver, 0.4));
    g.add(makeEdge(tri[2], tri[0], CN.bigRiver, 0.4));
  });

  signals.forEach((s) => group.add(s.sprite));

  function update(t: number) {
    coreInner.scale.setScalar(CORE_R * (1 + Math.sin(t * 0.6) * 0.06));
    coreOuter.rotation.y = t * 0.15;
    coreOuter.rotation.x = t * 0.08;
    rings.forEach((r, i) => {
      r.rotation.z = (i % 2 === 0 ? 1 : -1) * t * (0.03 + i * 0.008);
    });
    ticks.rotation.z = t * 0.02;
    reticle.rotation.z = t * 0.1;
    subsystems.forEach((s, i) => {
      s.rotation.y = t * 0.2 + i;
    });
    signals.forEach((s) => stepSignal(s, t));
  }

  return { group, update };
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
  { t: 1.00, cz: -215, cy: 2.2, cx: 0,    lz: -245, ly: 1.0, lx: 0, stage: 5 },
];

/**
 * Scroll-progress target (0..1 of the hero wrapper) for each of the 6 stages.
 * Derived from the camera keyframes so the HUD dots land exactly on a stage,
 * nudged slightly past the boundary so the stage reliably activates.
 */
export const STAGE_SCROLL_TARGETS: number[] = (() => {
  const targets: number[] = [];
  for (let s = 0; s < 6; s++) {
    const key = KEYS.find((k) => k.stage === s);
    targets.push(key ? Math.min(1, key.t + (s === 0 ? 0 : 0.02)) : 1);
  }
  return targets;
})();

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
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

  // The scene must be built exactly once. The stage callback is read through
  // a ref so a new callback identity never tears down the WebGL world.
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
    scene.fog = new THREE.FogExp2(0x090f0d, 0.018);

    const isMobile = window.innerWidth < 768;
    const camera = new THREE.PerspectiveCamera(isMobile ? 75 : 54, window.innerWidth / window.innerHeight, 0.1, 400);
    camera.position.set(0, 2.2, 20);

    scene.add(new THREE.AmbientLight(0xe2e0c8, 0.8));
    const dl = new THREE.DirectionalLight(0x4e635e, 0.9);
    dl.position.set(6, 12, 8);
    scene.add(dl);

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

    // ── 6 Stage System Models ───────────────────────────────────────────
    // A single shared "signal" texture (a soft villa-nova dot) is reused
    // across every travelling pulse and point cluster below, instead of
    // baking a fresh canvas texture per instance.
    const sharedTex = particleTexture();

    const sentinel = buildSentinelCore(isMobile, sharedTex);
    sentinel.group.position.set(0, 0.8, -6);
    G.add(sentinel.group);

    const crisis = buildThreatNetwork(isMobile, sharedTex);
    crisis.group.position.set(0, 2.0, -45);
    G.add(crisis.group);

    const kernel = buildKernelArchitecture(isMobile, sharedTex);
    kernel.group.position.set(-3.5, 1.8, -85);
    G.add(kernel.group);

    const rag = buildVectorIntelligence(isMobile, sharedTex);
    rag.group.position.set(3.5, 1.8, -125);
    G.add(rag.group);

    const audit = buildAuditGraph(isMobile, sharedTex);
    audit.group.position.set(-3.2, 1.8, -165);
    G.add(audit.group);

    const convergence = buildConvergenceCore(isMobile, sharedTex);
    convergence.group.position.set(0, 2.0, -215);
    G.add(convergence.group);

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

    // Subtle cursor parallax — the camera leans toward the pointer, like it's
    // looking around inside the scene. Purely additive to the scroll path.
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
    // The hero starts at scroll 0, so it is active on load even before the
    // first toggle fires.
    heroActive = true;

    let raf = 0;
    const timer = new THREE.Timer();

    // Stage groups indexed by stage, used to trigger a brief "arrival" pulse
    // whenever the camera crosses into a new chapter.
    const stageGroups = [
      sentinel.group,
      crisis.group,
      kernel.group,
      rag.group,
      audit.group,
      convergence.group,
    ];
    let pulseTarget: THREE.Object3D | null = null;
    let pulseStart = 0;
    const PULSE_DURATION = 0.7;

    const particlePos = particleField.geo.attributes.position as THREE.BufferAttribute;

    function animate() {
      raf = requestAnimationFrame(animate);
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);
      const T = timer.getElapsed();

      // Skip rendering entirely while the hero is scrolled out of view and
      // the camera has settled — saves GPU for the DOM sections below.
      const settled = Math.abs(progress.raw - progress.smooth) < 0.0005;
      if (!heroActive && settled) return;

      progress.smooth += (progress.raw - progress.smooth) * (reduced ? 1 : 1 - Math.exp(-dt * 5));

      // Smooth the raw mouse sample so parallax never feels twitchy.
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
        pulseTarget = stageGroups[currentStage] ?? null;
        pulseStart = T;
      }

      // Brief arrival pulse on whichever checkpoint the camera just reached.
      if (pulseTarget) {
        const elapsed = T - pulseStart;
        if (elapsed < PULSE_DURATION) {
          const f = elapsed / PULSE_DURATION;
          const bump = Math.sin(f * Math.PI) * 0.1;
          pulseTarget.scale.setScalar(1 + bump);
        } else {
          pulseTarget.scale.setScalar(1);
          pulseTarget = null;
        }
      }

      if (!reduced) {
        sentinel.group.position.y = 0.8 + Math.sin(T * 0.6) * 0.06;
        sentinel.group.rotation.z = Math.sin(T * 0.3) * 0.02;
        sentinel.update(T);

        crisis.group.position.y = 2.0 + Math.sin(T * 0.5 + 1) * 0.05;
        crisis.update(T);

        kernel.group.position.y = 1.8 + Math.sin(T * 0.7 + 2) * 0.08;
        kernel.update(T);

        rag.group.position.y = 1.8 + Math.sin(T * 0.8 + 3) * 0.1;
        rag.update(T);

        audit.group.position.y = 1.8 + Math.sin(T * 0.6 + 4) * 0.07;
        audit.update(T);

        convergence.group.rotation.z = T * 0.08;
        convergence.update(T);

        // Drift the ambient particle field slowly past the camera, wrapping
        // each mote back to the far distance once it passes the viewer.
        for (let i = 0; i < particleField.speeds.length; i++) {
          let z = particlePos.getZ(i) + particleField.speeds[i] * dt * 6;
          if (z > 20) z = -260 + Math.random() * 20;
          particlePos.setZ(i, z);
        }
        particlePos.needsUpdate = true;
        particleField.points.rotation.y = T * 0.004;
      }

      renderer.render(scene, camera);
    }
    animate();

    function onResize() {
      const isMobile = window.innerWidth < 768;
      camera.fov = isMobile ? 75 : 54;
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
      // Free every GPU resource this scene allocated.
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
    // Build once on mount — everything dynamic flows through refs above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}