"use client";

import { useRef, useState } from "react";
import { useScene } from "@/lib/use-scene";
import { ScrollTrigger } from "@/lib/gsap";
import { IconSSO, IconKernel, IconPulseSignal, IconNeuroSymbolic, IconCheck } from "@/components/icons";

const ORBITS = [
  {
    id: 0,
    label: "Aelfra Aegis",
    sublabel: "Kernel Defense",
    engineer: "Umar Ahmed",
    color: "#4E635E",
    pos: "left-1/2 top-0 -translate-x-1/2 -translate-y-1/2",
    icon: IconKernel,
  },
  {
    id: 1,
    label: "AI Onboarding",
    sublabel: "Vector RAG",
    engineer: "Syed Sirajuddin Zain",
    color: "#A6B49E",
    pos: "bottom-[6%] left-0 -translate-x-[12%] translate-y-1/2",
    icon: IconPulseSignal,
  },
  {
    id: 2,
    label: "Financial Audit",
    sublabel: "Neuro-Symbolic",
    engineer: "Syed Hammad Hussain",
    color: "#818C78",
    pos: "bottom-[6%] right-0 translate-x-[12%] translate-y-1/2",
    icon: IconNeuroSymbolic,
  },
];

const PILLARS = [
  {
    n: "01",
    k: "SHARED NEXT.JS PORTAL & IDENTITY",
    v: "A unified Next.js web portal with Single Sign-On (SSO) and granular Role-Based Access Control (RBAC) across all engines.",
    accent: "#4E635E",
    tag: "Unified Auth",
  },
  {
    n: "02",
    k: "REAL-TIME WEBSOCKET ORCHESTRATION",
    v: "Decoupled real-time WebSocket event orchestration ensuring instantaneous data flow and telemetry streaming between microservices.",
    accent: "#A6B49E",
    tag: "Live Websockets",
  },
  {
    n: "03",
    k: "ZERO-TRUST PERIMETER",
    v: "Self-hosted deployment inside your private VPC. No proprietary source code or financial records ever leave your boundary.",
    accent: "#818C78",
    tag: "VPC Air-Gapped",
  },
];

export function ConvergenceSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeOrbit, setActiveOrbit] = useState<number | null>(null);

  useScene(sectionRef, ({ gsap, reduced }) => {
    ScrollTrigger.refresh();

    if (!reduced) {
      // Split-Screen Collision: Left & Right collide into central alignment on scroll
      gsap.fromTo(
        ".conv-copy",
        { x: -50, opacity: 0.8 },
        {
          x: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
            end: "top 35%",
            scrub: 0.8,
          },
        }
      );

      gsap.fromTo(
        ".conv-diagram",
        { x: 50, opacity: 0.8 },
        {
          x: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
            end: "top 35%",
            scrub: 0.8,
          },
        }
      );

      // Continuous Orbital Rotation
      gsap.to(".conv-ring-slow", {
        rotation: 360,
        duration: 75,
        repeat: -1,
        ease: "none",
      });
      gsap.to(".conv-ring-mid", {
        rotation: -360,
        duration: 45,
        repeat: -1,
        ease: "none",
      });

      // Floating Satellite Micro-Levitation
      gsap.to(".conv-orbit", {
        y: "random(-5, 5)",
        duration: "random(3, 4.5)",
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.25,
      });
    }
  });

  return (
    <section id="convergence" ref={sectionRef} className="relative border-t border-line bg-abyssal py-24 md:py-36 overflow-hidden">
      {/* Background Volumetric Bloomin */}
      <div
        className="bloom absolute left-1/2 top-1/3 h-[40rem] w-[40rem] -translate-x-1/2 bg-ocean-deep/20"
        aria-hidden
      />
      <div className="oceanic-grid pointer-events-none absolute inset-0 opacity-[0.15]" />

      <div className="relative mx-auto max-w-[110rem] px-6 md:px-10">
        <div className="grid items-center gap-16 md:grid-cols-2 md:gap-12">
          {/* Left Narrative Column */}
          <div className="conv-copy">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-villa-nova shadow-[0_0_8px_#E2E0C8] animate-pulse" />
              <p className="label-story text-siren-song">CHAPTER 05 // CONVERGENCE</p>
            </div>
            <h2 className="display-chapter mt-4 text-villa-nova max-w-[14ch]">
              THREE ENGINES. <br />
              <span className="italic text-siren-song">ONE FOUNDATION.</span>
            </h2>
            <p className="body-editorial mt-6 max-w-lg text-foreground-muted text-sm sm:text-base leading-relaxed">
              This visualizes how the fragmented crisis elements unify into one secure network node. Aelfra operates as a shared Next.js web portal, governed by Single Sign-On (SSO), Role-Based Access Control (RBAC), and real-time WebSocket event orchestration.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="tech-chip text-[11px]">
                <IconCheck className="h-3.5 w-3.5 text-emerald-400" />
                Single VPC Deployment
              </span>
              <span className="tech-chip text-[11px]">
                <IconCheck className="h-3.5 w-3.5 text-emerald-400" />
                Zero Cloud Exfiltration
              </span>
            </div>
          </div>

          {/* Right Orbital Diagram */}
          <div className="conv-diagram relative mx-auto aspect-square w-full max-w-lg select-none">
            {/* Concentric Rotating Orbital Rings */}
            <div className="conv-ring conv-ring-slow absolute inset-0 rounded-full border border-line-hi/60 border-dashed" />
            <div className="conv-ring conv-ring-mid absolute inset-[13%] rounded-full border border-line-hi" />
            <div className="conv-ring absolute inset-[27%] rounded-full border border-siren-song/40" />

            {/* Central Core */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="ocean-glass-hi flex flex-col items-center gap-2 rounded-full px-8 py-8 sm:px-10 sm:py-10 text-center border border-line-hi shadow-[0_0_50px_rgba(78,99,94,0.4)]">
                <IconSSO className="h-8 w-8 text-villa-nova" />
                <p className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-villa-nova">AELFRA</p>
                <p className="label-story text-[0.58rem] sm:text-[0.62rem] text-siren-song">SOVEREIGN CORE</p>
              </div>
            </div>

            {/* Satellites */}
            {ORBITS.map((o) => {
              const OrbitIcon = o.icon;
              const isHovered = activeOrbit === o.id;
              return (
                <div
                  key={o.label}
                  onMouseEnter={() => setActiveOrbit(o.id)}
                  onMouseLeave={() => setActiveOrbit(null)}
                  className={`conv-orbit ocean-glass-hi absolute ${o.pos} whitespace-nowrap rounded-full px-3.5 py-2 sm:px-4 sm:py-2.5 border transition-all cursor-pointer ${
                    isHovered
                      ? "border-villa-nova scale-110 shadow-[0_0_30px_#E2E0C8]"
                      : "border-line-hi hover:border-siren-song"
                  }`}
                  style={{ boxShadow: isHovered ? `0 0 35px ${o.color}` : `0 0 20px -8px ${o.color}88` }}
                >
                  <div className="flex items-center gap-2">
                    <OrbitIcon className="h-4 w-4 text-villa-nova" />
                    <div className="flex flex-col">
                      <span className="font-sans text-xs font-bold text-villa-nova">{o.label}</span>
                      <span className="font-mono text-[9px] text-siren-song">{o.sublabel} ({o.engineer})</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3 Core Architecture Pillars */}
        <div className="conv-pillars mt-20 md:mt-28 grid gap-4 sm:gap-6 md:grid-cols-3">
          {PILLARS.map((p, idx) => {
            const isHighlighted = activeOrbit === idx;
            return (
              <div
                key={p.k}
                className={`conv-pillar cyber-card rounded-2xl p-7 sm:p-8 transition-all ${
                  isHighlighted ? "border-villa-nova bg-ocean-deep/30 shadow-[0_0_30px_rgba(226,224,200,0.2)]" : ""
                }`}
              >
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <span className="font-mono text-xs font-bold text-siren-song">{p.n} // PILLAR</span>
                  <span className="villa-tag text-[0.6rem]">{p.tag}</span>
                </div>
                <h3 className="font-sans text-base sm:text-lg font-bold text-villa-nova mt-4">{p.k}</h3>
                <p className="body-editorial mt-2.5 text-xs sm:text-sm text-foreground-muted leading-relaxed">
                  {p.v}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

