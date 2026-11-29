"use client";

import { useRef, useState } from "react";
import { useScene } from "@/lib/use-scene";
import { ScrollTrigger } from "@/lib/gsap";
import {
  IconKernel,
  IconPulseSignal,
  IconNeuroSymbolic,
  IconSSO,
  IconCheck,
  IconExternalLink,
  IconShieldAlert,
} from "@/components/icons";

interface ArchitectureRow {
  index: string;
  module: string;
  subname: string;
  engineer: string;
  role: string;
  domain: string;
  problem: string;
  tech: string[];
  runtimeBoundary: string;
  precisionMetric: string;
  href?: string;
  icon: typeof IconKernel;
  color: string;
}

const ARCHITECTURE_DATA: ArchitectureRow[] = [
  {
    index: "01",
    module: "Aelfra Aegis // Kernel Defense",
    subname: "Kernel-Level Runtime Defense Engine",
    engineer: "Umar Ahmed",
    role: "Lead Systems & Security Engineer",
    domain: "Systems & Kernel Cybersecurity",
    problem: "Runtime supply chain attacks, package poisoning & credential theft (~/.aws/credentials).",
    tech: ["eBPF Probes", "Linux Kernel Ring 0", "Temporal Provenance Graphs", "Syscall Interception"],
    runtimeBoundary: "Linux Kernel Space (eBPF JIT)",
    precisionMetric: "< 4.2μs Intercept Overhead",
    href: "https://aelfra-aegis.vercel.app/",
    icon: IconKernel,
    color: "#4E635E",
  },
  {
    index: "02",
    module: "Aelfra Onboarding // People Ops",
    subname: "AI HR Performance & Attrition Management",
    engineer: "Syed Sirajuddin Zain",
    role: "Lead AI & Developer Experience Architect",
    domain: "People Operations & Machine Learning",
    problem: "Manual HR silos, biased annual reviews & sudden unmonitored employee attrition/burnout.",
    tech: ["NLP Sentiment Analysis", "Multi-Signal Aggregation", "Vector RAG (Local)", "Predictive Risk Engine"],
    runtimeBoundary: "Isolated User Space (Local Vector DB)",
    precisionMetric: "0-100 Live Retention Scoring",
    href: "https://ai-onboarding-agent-1.onrender.com",
    icon: IconPulseSignal,
    color: "#A6B49E",
  },
  {
    index: "03",
    module: "Aelfra Audit Matrix // CA Suite",
    subname: "Autonomous AI Chartered Accountant & Trade Audit",
    engineer: "Syed Hammad Hussain",
    role: "Lead Financial Intelligence & Graph Engineer",
    domain: "FinTech & Regulatory Governance",
    problem: "Invoice math floating-point hallucinations & multi-hop shell company vendor fraud.",
    tech: ["Neuro-Symbolic Architecture", "Deterministic Python Math", "Graph Database", "Local Policy RAG"],
    runtimeBoundary: "Deterministic Symbolic Runtime",
    precisionMetric: "100.00% Decimal Accuracy",
    href: "https://finos-suite.vercel.app/",
    icon: IconNeuroSymbolic,
    color: "#818C78",
  },
];

const FOUNDATION_PILLARS = [
  {
    title: "Unified SSO & RBAC Web Portal",
    subtitle: "Next.js Enterprise Framework",
    desc: "Single Sign-On authentication boundary across all micro-engines with granular cryptographic Role-Based Access Control and zero token leak.",
    icon: IconSSO,
    tag: "SSO DOMAIN",
  },
  {
    title: "Real-Time WebSocket Event Bus",
    subtitle: "Decoupled Event Orchestration",
    desc: "Bi-directional WebSocket streaming instantly propagating eBPF runtime alerts, onboarding pulse metrics, and ledger approvals across connected nodes.",
    icon: IconPulseSignal,
    tag: "LIVE EVENT BUS",
  },
  {
    title: "Air-Gapped Private VPC Isolation",
    subtitle: "Zero Cloud Exfiltration",
    desc: "100% on-premise or private cloud hardware execution. No proprietary source code, HR sentiment, or financial ledgers ever exit your secure perimeter.",
    icon: IconShieldAlert,
    tag: "AIR-GAPPED",
  },
];

export function ArchitectureMatrixSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeRowIndex, setActiveRowIndex] = useState<number>(0);

  useScene(sectionRef, () => {
    // Refresh ScrollTrigger to ensure all layout calculations are accurate
    ScrollTrigger.refresh();
  });

  return (
    <section
      id="matrix"
      ref={sectionRef}
      className="relative border-t border-line bg-abyssal py-24 md:py-36 overflow-hidden"
    >
      {/* Volumetric background glow */}
      <div
        className="bloom absolute left-1/3 top-1/4 h-[42rem] w-[42rem] -translate-x-1/2 bg-ocean-deep/15"
        aria-hidden
      />
      <div className="oceanic-grid pointer-events-none absolute inset-0 opacity-[0.12]" />

      <div className="relative mx-auto max-w-[110rem] px-6 md:px-10">
        {/* Section Header */}
        <div className="matrix-head flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-line pb-10">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-villa-nova shadow-[0_0_8px_#E2E0C8] animate-pulse" />
              <p className="label-story text-siren-song">CHAPTER 04 // MASTER ARCHITECTURE MATRIX</p>
            </div>
            <h2 className="display-chapter mt-3 max-w-3xl text-villa-nova">
              UNIFIED GOVERNANCE &amp;<br />
              <span className="italic text-siren-song">VERIFICATION MATRIX.</span>
            </h2>
          </div>
          <p className="body-editorial max-w-md text-foreground-muted text-sm sm:text-base leading-relaxed">
            A comprehensive architectural comparison of the three sovereign engines, runtime security boundaries, and enterprise governance primitives under the shared Next.js single sign-on foundation.
          </p>
        </div>

        {/* Master Summary Architecture Table */}
        <div className="matrix-table-wrap mt-12 overflow-x-auto rounded-3xl border border-line-hi bg-abyssal-surface/60 backdrop-blur-xl p-4 sm:p-6 shadow-2xl">
          <div className="min-w-[780px]">
            {/* Table Column Headers */}
            <div className="grid grid-cols-12 gap-4 border-b border-line/60 pb-4 font-mono text-[11px] font-bold uppercase tracking-wider text-siren-song">
              <span className="col-span-3">SPECIALIZED MODULE &amp; DOMAIN</span>
              <span className="col-span-2">LEAD ARCHITECT</span>
              <span className="col-span-3">CORE PROBLEM SOLVED</span>
              <span className="col-span-2">TECHNOLOGY &amp; BOUNDARY</span>
              <span className="col-span-2 text-right">VERIFIED GUARANTEE</span>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-line/40">
              {ARCHITECTURE_DATA.map((row, idx) => {
                const Icon = row.icon;
                const isSelected = activeRowIndex === idx;

                return (
                  <div
                    key={row.index}
                    onClick={() => setActiveRowIndex(idx)}
                    className={`matrix-table-row grid grid-cols-12 items-center gap-4 py-5 px-3 rounded-2xl transition-all cursor-pointer ${
                      isSelected
                        ? "bg-ocean-deep/30 border border-villa-nova/40 shadow-[0_0_30px_rgba(78,99,94,0.3)]"
                        : "hover:bg-abyssal-surface-hi/40 border border-transparent"
                    }`}
                  >
                    {/* Module Title & Icon */}
                    <div className="col-span-3 flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-hi bg-abyssal p-2 shadow-inner"
                        style={{ borderColor: isSelected ? row.color : undefined }}
                      >
                        <Icon className="h-5 w-5 text-villa-nova" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-villa-nova">
                            {row.index}. {row.module}
                          </span>
                        </div>
                        <p className="font-mono text-[10px] text-siren-song/80">{row.domain}</p>
                      </div>
                    </div>

                    {/* Lead Engineer */}
                    <div className="col-span-2">
                      <p className="font-sans text-xs font-bold text-villa-nova">{row.engineer}</p>
                      <p className="font-mono text-[10px] text-foreground-dim">{row.role}</p>
                    </div>

                    {/* Problem Description */}
                    <div className="col-span-3">
                      <p className="body-editorial text-xs text-foreground-muted leading-snug">
                        {row.problem}
                      </p>
                    </div>

                    {/* Technology Stack Pills */}
                    <div className="col-span-2 space-y-1.5">
                      <div className="flex flex-wrap gap-1">
                        {row.tech.slice(0, 2).map((t) => (
                          <span
                            key={t}
                            className="rounded bg-abyssal px-2 py-0.5 font-mono text-[9px] text-villa-nova border border-line"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <p className="font-mono text-[9.5px] text-siren-song">{row.runtimeBoundary}</p>
                    </div>

                    {/* Verified Guarantee & CTA */}
                    <div className="col-span-2 text-right space-y-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950/70 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                        <IconCheck className="h-3 w-3 text-emerald-400" />
                        {row.precisionMetric}
                      </span>
                      {row.href && (
                        <div>
                          <a
                            href={row.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 font-mono text-[10px] text-siren-song hover:text-villa-nova underline underline-offset-2"
                          >
                            <span>LIVE ENGINE</span>
                            <IconExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Foundation Shared Infrastructure Cards */}
        <div className="matrix-pillars-grid mt-16 grid gap-6 md:grid-cols-3">
          {FOUNDATION_PILLARS.map((p) => {
            const PillarIcon = p.icon;
            return (
              <div
                key={p.title}
                className="matrix-pillar-card cyber-card rounded-2xl p-7 md:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-line pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="rounded-lg bg-abyssal p-2 border border-line-hi">
                        <PillarIcon className="h-5 w-5 text-villa-nova" />
                      </div>
                      <span className="font-mono text-[10.5px] text-siren-song">{p.subtitle}</span>
                    </div>
                    <span className="villa-tag text-[0.6rem]">{p.tag}</span>
                  </div>

                  <h3 className="font-sans text-lg font-bold text-villa-nova mt-5">{p.title}</h3>
                  <p className="body-editorial text-xs sm:text-sm text-foreground-muted mt-3 leading-relaxed">
                    {p.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-line/40 flex items-center justify-between font-mono text-[10px] text-siren-song">
                  <span>ARCHITECTURE GUARANTEE</span>
                  <span className="text-emerald-400 font-semibold">100% SOVEREIGN</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
