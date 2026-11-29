"use client";

import { useRef, useState } from "react";
import { useScene } from "@/lib/use-scene";
import { ScrollTrigger } from "@/lib/gsap";
import { IconKernel, IconNeuroSymbolic, IconPulseSignal } from "@/components/icons";
import { ModuleCard, type ModuleData } from "./module-card";

const MODULES: ModuleData[] = [
  {
    index: "01",
    brandName: "AELFRA AEGIS",
    short: "Linux Kernel Sandbox Runtime Defense",
    title: "Aelfra Aegis — Kernel-Level Runtime Defense Engine",
    engineer: "Umar Ahmed",
    role: "Lead Systems & Security Engineer",
    problem:
      "Threat actors obfuscate malicious code inside trusted packages that bypass static CI/CD scanners and execute payload exfiltrations directly in memory at runtime.",
    solution:
      "Deploys safe eBPF probes directly into the Linux kernel space to intercept unauthorized system calls (execve, openat, connect) and block payloads using Temporal Provenance Graphs.",
    cta: "Launch eBPF Engine",
    accent: "#4E635E",
    icon: IconKernel,
    interactiveType: "ebpf",
    href: "https://aelfra-aegis.vercel.app/",
    statusTag: "LIVE PRODUCTION // LINUX KERNEL eBPF",
    liveBadge: "LIVE VERCEL APP",
    engineerLinks: {
      github: "https://github.com/mr-umar-ahmed",
      portfolio: "https://umar-s-portfolio-ten.vercel.app/",
      linkedin: "https://www.linkedin.com/in/umar-ahmed-93658b272/",
    },
  },
  {
    index: "02",
    brandName: "AELFRA ONBOARDING",
    short: "Enterprise AI Onboarding & Vector RAG",
    title: "Enterprise AI Onboarding & Vector RAG Agent",
    engineer: "Syed Sirajuddin Zain",
    role: "Lead AI & Developer Experience Architect",
    problem:
      "New engineers take up to 4.2 months to become productive due to fragmented codebases, while engineering teams suffer silent burnout with zero early warning indicators.",
    solution:
      "Combines local RAG vector search over internal repositories with privacy-preserving sentiment analysis to provide instant line-level code citations and proactive retention metrics.",
    cta: "Launch People Ops Engine",
    accent: "#A6B49E",
    icon: IconPulseSignal,
    interactiveType: "rag",
    href: "https://ai-onboarding-agent-1.onrender.com",
    statusTag: "LIVE PRODUCTION // AIR-GAPPED VECTOR DB",
    liveBadge: "LIVE RENDER APP",
    engineerLinks: {
      github: "https://github.com/syedsirajuddinzain",
      live: "https://ai-onboarding-agent-1.onrender.com",
      linkedin: "https://www.linkedin.com/in/syed-sirajuddin-zain-1b582a366",
      portfolio: "https://zainportfoliooo.netlify.app",
    },
  },
  {
    index: "03",
    brandName: "AELFRA AUDIT MATRIX",
    short: "Autonomous AI Chartered Accountant",
    title: "Autonomous AI Chartered Accountant & Trade Audit",
    engineer: "Syed Hammad Hussain",
    role: "Lead Financial Intelligence & Graph Engineer",
    problem:
      "Standard LLMs hallucinate floating-point arithmetic causing costly reconciliation errors, while manual accounting fails to uncover multi-hop shell company vendor fraud.",
    solution:
      "Uses a Neuro-Symbolic architecture separating neural document perception from deterministic Python decimal math, combined with a multi-hop Graph Database for instant fraud detection.",
    cta: "Launch Financial Audit Engine",
    accent: "#818C78",
    icon: IconNeuroSymbolic,
    interactiveType: "audit",
    href: "https://finos-suite.vercel.app/",
    statusTag: "LIVE PRODUCTION // FINOS SUITE & GRAPH",
    liveBadge: "LIVE VERCEL APP",
    engineerLinks: {
      github: "https://github.com/Mr-Hammad-codes",
      repo: "https://github.com/Mr-Hammad-codes/AI-Ca",
      portfolio: "https://finos-suite.vercel.app/",
      linkedin: "https://www.linkedin.com/in/syed-hammad-hussain-012607393/",
      email: "mailto:syedhammadhussain416@gmail.com",
    },
  },
];

interface ModulesSectionProps {
  onLaunchEngine?: (type: "ebpf" | "rag" | "audit") => void;
}

export function ModulesSection({ onLaunchEngine }: ModulesSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);

  useScene(sectionRef, ({ gsap, reduced }) => {
    ScrollTrigger.refresh();

    const inners = gsap.utils.toArray<HTMLElement>(".module-card-inner");
    inners.forEach((inner, idx) => {
      ScrollTrigger.create({
        trigger: inner,
        start: "top 72%",
        onEnter: () => setActiveModuleIndex(idx),
        onEnterBack: () => setActiveModuleIndex(idx),
      });
    });

    if (reduced) return;

    // Clean, stable progressive card layering on desktop
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const spacers = gsap.utils.toArray<HTMLElement>(".module-spacer");
      spacers.forEach((spacer, i) => {
        if (i === 0) return;
        const prevInner = inners[i - 1];
        gsap.to(prevInner, {
          scale: 0.96,
          y: -16,
          filter: "brightness(0.65)",
          opacity: 0.85,
          ease: "power2.out",
          scrollTrigger: {
            trigger: spacer,
            start: "top 80%",
            end: "top 20%",
            scrub: true,
          },
        });
      });
    });

    return () => mm.revert();
  });

  return (
    <section id="modules" ref={sectionRef} className="relative bg-abyssal border-t border-line/40">
      <div className="modules-head mx-auto max-w-[110rem] px-6 pb-12 pt-20 md:px-10 md:pt-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-villa-nova shadow-[0_0_8px_#E2E0C8] animate-pulse" />
              <p className="label-story text-siren-song">THE MICRO-PLATFORM SUITE</p>
            </div>
            <h2 className="display-chapter mt-3 max-w-3xl text-villa-nova">
              THREE ENGINES.
              <br />
              INDEPENDENTLY LETHAL.
            </h2>
          </div>
          <p className="body-editorial max-w-lg text-foreground-muted text-sm sm:text-base">
            Not a fragmented bundle of SaaS plugins — three purpose-built sovereign engines, each solving a critical enterprise operational risk on a unified foundation.
          </p>
        </div>

        {/* Dynamic Module Progression Ticker */}
        <div className="mt-10 flex items-center justify-between border-t border-b border-line py-3">
          <div className="flex items-center gap-4">
            {MODULES.map((m, idx) => (
              <div
                key={m.index}
                className={`flex items-center gap-2 transition-all ${
                  activeModuleIndex === idx
                    ? "text-villa-nova font-bold opacity-100 scale-105"
                    : "text-foreground-dim opacity-50"
                }`}
              >
                <span className="font-mono text-xs">{m.index}</span>
                <span className="font-mono text-[11px] uppercase tracking-wider hidden sm:inline">
                  {m.brandName ?? m.short}
                </span>
                {idx < MODULES.length - 1 && (
                  <span className="text-line-hi text-xs ml-2">/</span>
                )}
              </div>
            ))}
          </div>

          <span className="font-mono text-[10px] text-siren-song uppercase tracking-widest hidden md:inline">
            SCROLL TO EXPLORE ARCHITECTURE ↓
          </span>
        </div>
      </div>

      <div className="relative pb-16">
        {MODULES.map((m, i) => (
          <ModuleCard
            key={m.title}
            data={m}
            order={i}
            total={MODULES.length}
            onLaunchEngine={onLaunchEngine}
          />
        ))}
      </div>
    </section>
  );
}

