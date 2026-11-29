"use client";

import { useState, type ComponentType, type SVGProps } from "react";
import { IconArrowUpRight, IconExternalLink, IconCheck, IconGithub, IconLinkedin, IconGlobe, IconMail } from "@/components/icons";

export type ModuleData = {
  index: string;
  brandName?: string;
  short: string;
  title: string;
  engineer: string;
  role: string;
  problem: string;
  solution: string;
  cta: string;
  accent: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  interactiveType: "ebpf" | "rag" | "audit";
  href?: string;
  statusTag?: string;
  liveBadge?: string;
  engineerLinks?: {
    github?: string;
    repo?: string;
    linkedin?: string;
    portfolio?: string;
    live?: string;
    email?: string;
  };
};

const RAG_PRESETS = [
  {
    q: "How is billing retry logic handled?",
    source: "src/lib/billing/retry.ts:88",
    content: "Exponential backoff with jitter is applied up to max_retries = 5 before triggering deadlock fallback alert.",
    match: "98.8% MATCH",
  },
  {
    q: "Where is auth session token signed?",
    source: "src/server/auth/session-token.go:142",
    content: "Ed25519 asymmetric signature generated inside isolated enclave memory with 15-minute rotation ttl.",
    match: "99.4% MATCH",
  },
  {
    q: "Find Kafka event partition key policy",
    source: "src/pipelines/telemetry/kafka.rs:49",
    content: "Deterministic murmur3 hashing on tenant_id ensures partition locality without cross-node network locks.",
    match: "97.9% MATCH",
  },
];

export function ModuleCard({
  data,
  order,
  total,
  onLaunchEngine,
}: {
  data: ModuleData;
  order: number;
  total: number;
  onLaunchEngine?: (type: "ebpf" | "rag" | "audit") => void;
}) {
  const Icon = data.icon;
  const [activeTab, setActiveTab] = useState<number>(1);
  const [selectedRagIndex, setSelectedRagIndex] = useState<number>(0);
  const [customRagQuery, setCustomRagQuery] = useState<string>("");

  const currentRag = customRagQuery.trim().length > 0
    ? {
        q: customRagQuery,
        source: "src/lib/ai/local-index.ts:24",
        content: `Local vector embedding search executed for "${customRagQuery}". Zero cloud telemetry exfiltrated.`,
        match: "96.4% MATCH",
      }
    : RAG_PRESETS[selectedRagIndex];

  return (
    /* Sticky-stack scrollytelling on desktop; natural flow on smaller screens */
    <div className="module-spacer relative lg:h-[135vh]">
      <div
        className="module-card-inner flex items-center justify-center px-4 py-8 sm:px-6 md:px-10 lg:sticky lg:top-[8vh] lg:min-h-[84vh] lg:py-0"
        style={{ zIndex: order + 1 }}
      >
        <div
          className="ocean-glass-hi relative flex w-full max-w-[100rem] flex-col justify-between overflow-hidden rounded-[28px] border border-line-hi p-6 sm:p-9 md:p-11 transition-all"
          style={{
            boxShadow: `0 35px 100px -20px rgba(0,0,0,0.95), 0 0 50px -15px ${data.accent}44`,
          }}
        >
          {/* Subtle Ambient Radial Glow */}
          <div
            className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full blur-[100px] opacity-25"
            style={{ background: data.accent }}
            aria-hidden
          />

          {/* Watermark Index Number */}
          <span
            aria-hidden
            className="font-sans pointer-events-none absolute -right-4 -top-12 select-none text-[15rem] font-black leading-none text-villa-nova opacity-[0.03] sm:text-[20rem] md:-top-20 md:text-[24rem]"
          >
            {data.index}
          </span>

          {/* Module Header */}
          <div className="module-reveal relative flex flex-col sm:flex-row sm:items-start justify-between gap-4 sm:gap-6 border-b border-line pb-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="villa-tag text-[0.65rem]">
                  CHAPTER // {data.index} OF {String(total).padStart(2, "0")}
                </span>
                {data.brandName && (
                  <span className="rounded-full bg-ocean-deep/40 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-villa-nova border border-siren-song/30">
                    {data.brandName}
                  </span>
                )}
                {data.liveBadge && (
                  <span className="flex items-center gap-1.5 rounded-full bg-emerald-950/60 px-2.5 py-0.5 font-mono text-[9.5px] font-bold text-emerald-400 border border-emerald-500/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                    {data.liveBadge}
                  </span>
                )}
                <span className="font-mono text-xs uppercase tracking-wider text-siren-song hidden md:inline">
                  {data.short}
                </span>
              </div>
              <h3 className="display-chapter mt-3 max-w-3xl text-villa-nova">
                {data.title}
              </h3>
            </div>
            <div className="flex items-center gap-3">
              {data.href && (
                <a
                  href={data.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="OPEN"
                  className="hidden sm:inline-flex items-center gap-2 rounded-full border border-siren-song/40 bg-abyssal-surface-hi/80 px-4 py-2 font-mono text-xs text-villa-nova hover:border-villa-nova hover:bg-ocean-deep transition-all"
                  title="Open live app"
                >
                  <span className="text-[11px] uppercase tracking-wider">LIVE APP</span>
                  <IconExternalLink className="h-3.5 w-3.5 text-siren-song" />
                </a>
              )}
              <div className="hidden items-center justify-center rounded-2xl border border-line bg-abyssal/60 p-3.5 sm:flex shadow-inner">
                <Icon className="h-9 w-9 text-villa-nova" />
              </div>
            </div>
          </div>

          {/* Module Content & Interactive Demo Grid */}
          <div className="relative my-6 grid gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left Narrative Column */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-5">
              {/* Lead Engineer Badge */}
              <div className="ocean-glass flex flex-col justify-between gap-3.5 rounded-2xl border border-line p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="label-story text-siren-song">LEAD ARCHITECT</p>
                    <p className="mt-1 text-base sm:text-lg font-bold text-villa-nova">{data.engineer}</p>
                    <p className="font-mono text-xs text-foreground-dim">{data.role}</p>
                  </div>
                  <span
                    className="h-3 w-3 rounded-full shadow-[0_0_10px_#E2E0C8] animate-pulse"
                    style={{ background: data.accent }}
                  />
                </div>

                {data.engineerLinks && (
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-line/40">
                    {data.engineerLinks.github && (
                      <a
                        href={data.engineerLinks.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-abyssal/60 border border-line px-2.5 py-1 font-mono text-[10px] text-foreground-muted hover:text-villa-nova hover:border-siren-song transition-all"
                        title="GitHub Profile"
                      >
                        <IconGithub className="h-3 w-3 text-siren-song" />
                        <span>GitHub</span>
                      </a>
                    )}
                    {data.engineerLinks.repo && (
                      <a
                        href={data.engineerLinks.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-abyssal/60 border border-line px-2.5 py-1 font-mono text-[10px] text-foreground-muted hover:text-villa-nova hover:border-siren-song transition-all"
                        title="Source Code Repository"
                      >
                        <IconGithub className="h-3 w-3 text-siren-song" />
                        <span>Repo</span>
                      </a>
                    )}
                    {data.engineerLinks.linkedin && (
                      <a
                        href={data.engineerLinks.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-abyssal/60 border border-line px-2.5 py-1 font-mono text-[10px] text-foreground-muted hover:text-villa-nova hover:border-siren-song transition-all"
                        title="LinkedIn Profile"
                      >
                        <IconLinkedin className="h-3 w-3 text-siren-song" />
                        <span>LinkedIn</span>
                      </a>
                    )}
                    {data.engineerLinks.portfolio && (
                      <a
                        href={data.engineerLinks.portfolio}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-abyssal/60 border border-line px-2.5 py-1 font-mono text-[10px] text-foreground-muted hover:text-villa-nova hover:border-siren-song transition-all"
                        title="Personal Portfolio"
                      >
                        <IconGlobe className="h-3 w-3 text-siren-song" />
                        <span>Portfolio</span>
                      </a>
                    )}
                    {data.engineerLinks.live && (
                      <a
                        href={data.engineerLinks.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-abyssal/60 border border-line px-2.5 py-1 font-mono text-[10px] text-foreground-muted hover:text-villa-nova hover:border-siren-song transition-all"
                        title="Live Deployment"
                      >
                        <IconGlobe className="h-3 w-3 text-siren-song" />
                        <span>Live App</span>
                      </a>
                    )}
                    {data.engineerLinks.email && (
                      <a
                        href={data.engineerLinks.email}
                        className="inline-flex items-center gap-1.5 rounded-full bg-abyssal/60 border border-line px-2.5 py-1 font-mono text-[10px] text-foreground-muted hover:text-villa-nova hover:border-siren-song transition-all"
                        title="Direct Email"
                      >
                        <IconMail className="h-3 w-3 text-siren-song" />
                        <span>Email</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Problem / Solution Split */}
              <div className="space-y-3.5">
                <div className="rounded-xl border border-line bg-abyssal/40 p-4">
                  <p className="label-story text-siren-song">THE PROBLEM</p>
                  <p className="body-editorial mt-1 text-xs sm:text-sm text-foreground-muted leading-relaxed">
                    {data.problem}
                  </p>
                </div>
                <div className="rounded-xl border border-line-ocean bg-ocean-deep/20 p-4">
                  <p className="label-story text-villa-nova">THE SOVEREIGN SOLUTION</p>
                  <p className="body-editorial mt-1 text-xs sm:text-sm text-foreground-muted leading-relaxed">
                    {data.solution}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Interactive Simulation Widget */}
            <div className="ocean-glass flex flex-col justify-between rounded-2xl border border-line-hi p-5 sm:p-6 lg:col-span-7">
              {data.interactiveType === "ebpf" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                    <span className="font-mono text-xs font-semibold tracking-wider text-siren-song">
                      LIVE eBPF SYSCALL TELEMETRY // LINUX KERNEL
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full bg-ocean-deep px-2.5 py-0.5 font-mono text-[10px] text-villa-nova">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      PROBE ATTACHED
                    </span>
                  </div>

                  <div className="space-y-2 overflow-x-auto rounded-xl border border-line bg-abyssal/90 p-3.5 font-mono text-xs text-foreground-muted">
                    <div className="grid grid-cols-4 gap-2 border-b border-line/40 pb-2 text-siren-song text-[10.5px]">
                      <span>TIMESTAMP</span>
                      <span>SYSCALL</span>
                      <span>PROCESS</span>
                      <span className="text-right">ACTION</span>
                    </div>

                    <div className={`grid grid-cols-4 gap-2 items-center py-1 px-1.5 rounded transition-all ${activeTab === 0 ? "bg-ocean-deep/40 text-villa-nova" : ""}`}>
                      <span className="text-[11px]">18:54:02.102</span>
                      <span className="text-siren-song font-semibold truncate">execve(&quot;/bin/node&quot;)</span>
                      <span className="truncate">web_worker:4092</span>
                      <span className="text-right font-bold text-emerald-400">PERMITTED</span>
                    </div>

                    <div className={`grid grid-cols-4 gap-2 items-center py-1 px-1.5 rounded transition-all ${activeTab === 1 ? "bg-red-950/50 text-red-200 border border-red-500/30" : ""}`}>
                      <span className="text-[11px]">18:54:02.448</span>
                      <span className="text-red-400 font-semibold truncate">openat(&quot;/etc/shadow&quot;)</span>
                      <span className="text-red-300 truncate">npm_payload:7112</span>
                      <span className="text-right font-bold text-red-400">BLOCKED [eBPF]</span>
                    </div>

                    <div className={`grid grid-cols-4 gap-2 items-center py-1 px-1.5 rounded transition-all ${activeTab === 2 ? "bg-ocean-deep/40 text-villa-nova" : ""}`}>
                      <span className="text-[11px]">18:54:02.990</span>
                      <span className="text-siren-song font-semibold truncate">connect(&quot;10.0.4.1&quot;)</span>
                      <span className="truncate">internal_grpc</span>
                      <span className="text-right font-bold text-villa-nova">GRAPH VERIFIED</span>
                    </div>
                  </div>

                  {activeTab === 2 ? (
                    <div className="rounded-xl border border-line bg-abyssal/70 p-3 font-mono text-[11px] text-foreground-muted flex items-center justify-between">
                      <span className="text-siren-song">TEMPORAL PROVENANCE:</span>
                      <span className="text-villa-nova">Root node verified via SHA-256 eBPF trace graph.</span>
                    </div>
                  ) : activeTab === 1 ? (
                    <div className="rounded-xl border border-red-900/40 bg-red-950/20 p-3 font-mono text-[11px] text-red-300 flex items-center justify-between">
                      <span>ALERT // UNAUTHORIZED PRIVILEGE ESCALATION:</span>
                      <span className="font-bold text-red-400">Syscall terminated in 4.2μs</span>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-line bg-abyssal/70 p-3 font-mono text-[11px] text-foreground-muted flex items-center justify-between">
                      <span className="text-siren-song">NORMAL EXECUTION:</span>
                      <span className="text-villa-nova">Process matches allowed container profile.</span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {["Simulate Normal Call", "Simulate Payload Exploit", "View Provenance Graph"].map((btn, i) => (
                      <button
                        key={btn}
                        onClick={() => setActiveTab(i)}
                        className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-all ${
                          activeTab === i
                            ? "border-villa-nova bg-villa-nova font-bold text-abyssal"
                            : "border-line bg-abyssal/60 text-siren-song hover:border-siren-song"
                        }`}
                      >
                        {btn}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {data.interactiveType === "rag" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold tracking-wider text-siren-song">
                        PEOPLE OPS &amp; ATTRITION ENGINE // MULTI-SIGNAL AI
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActiveTab(0)}
                        className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] transition-all ${
                          activeTab === 0 ? "bg-villa-nova text-abyssal font-bold" : "bg-ocean-deep/50 text-villa-nova"
                        }`}
                      >
                        VECTOR RAG
                      </button>
                      <button
                        onClick={() => setActiveTab(1)}
                        className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] transition-all ${
                          activeTab === 1 ? "bg-villa-nova text-abyssal font-bold" : "bg-ocean-deep/50 text-villa-nova"
                        }`}
                      >
                        BURNOUT &amp; FLIGHT RISK
                      </button>
                    </div>
                  </div>

                  {activeTab === 0 ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {RAG_PRESETS.map((preset, idx) => (
                          <button
                            key={preset.q}
                            onClick={() => {
                              setCustomRagQuery("");
                              setSelectedRagIndex(idx);
                            }}
                            className={`rounded-full border px-2.5 py-1 font-mono text-[10.5px] transition-all ${
                              customRagQuery === "" && selectedRagIndex === idx
                                ? "border-villa-nova bg-villa-nova text-abyssal font-bold"
                                : "border-line bg-abyssal/70 text-foreground-muted hover:border-siren-song"
                            }`}
                          >
                            {preset.q}
                          </button>
                        ))}
                      </div>

                      <input
                        id={`rag-input-${data.index}`}
                        type="text"
                        placeholder="Type custom onboarding query (e.g. 'How is deadlock prevented?')..."
                        value={customRagQuery}
                        onChange={(e) => setCustomRagQuery(e.target.value)}
                        className="w-full rounded-xl border border-line bg-abyssal/90 px-4 py-2 font-mono text-xs text-villa-nova focus:border-siren-song focus:outline-none"
                      />

                      <div className="space-y-2 rounded-xl border border-line bg-abyssal/90 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-siren-song">
                          <span>EXACT CITATION SOURCE</span>
                          <span className="font-bold text-villa-nova font-mono">{currentRag.source}</span>
                        </div>
                        <p className="rounded border border-line bg-abyssal p-2.5 font-mono text-xs italic text-foreground-muted">
                          &quot;{currentRag.content}&quot;
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-foreground-dim">
                          <span>Verified by Local Embedding Index</span>
                          <span className="text-villa-nova font-medium">Zero Cloud Data Exfiltration</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 font-mono text-xs">
                      {/* Live Performance & Burnout Signals Grid */}
                      <div className="grid grid-cols-3 gap-2.5">
                        <div className="rounded-xl border border-line bg-abyssal/80 p-3 text-center">
                          <p className="text-[9.5px] text-siren-song uppercase">Performance Score</p>
                          <p className="mt-1 font-sans text-xl font-bold text-villa-nova">94.8<span className="text-xs font-normal text-siren-song">/100</span></p>
                          <span className="text-[9px] text-emerald-400 font-semibold">● High Task Velocity</span>
                        </div>
                        <div className="rounded-xl border border-line bg-abyssal/80 p-3 text-center">
                          <p className="text-[9.5px] text-siren-song uppercase">NLP Sentiment Mood</p>
                          <p className="mt-1 font-sans text-xl font-bold text-siren-song">Optimistic</p>
                          <span className="text-[9px] text-villa-nova">Daily Updates Parsed</span>
                        </div>
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-center">
                          <p className="text-[9.5px] text-emerald-400 uppercase">Flight-Risk Index</p>
                          <p className="mt-1 font-sans text-xl font-bold text-emerald-300">LOW (1.2%)</p>
                          <span className="text-[9px] text-emerald-400">Zero Retention Churn</span>
                        </div>
                      </div>

                      <div className="rounded-xl border border-line bg-abyssal/90 p-3.5 space-y-2">
                        <div className="flex justify-between items-center text-[10.5px]">
                          <span className="text-siren-song">MULTI-SIGNAL INGESTION STATUS</span>
                          <span className="text-villa-nova font-semibold">One-Click Attendance: ACTIVE</span>
                        </div>
                        <p className="text-[11px] text-foreground-muted leading-relaxed">
                          Automated aggregation active across daily GitHub commits, standup sentiment, and structured leave workflows. Predictive warning alerts leadership 45 days prior to potential senior engineer burnout.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {data.interactiveType === "audit" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                    <span className="font-mono text-xs font-semibold tracking-wider text-siren-song">
                      NEURO-SYMBOLIC AUDIT MATRIX // DETERMINISTIC RECONCILIATION
                    </span>
                    <span className="rounded-full bg-ocean-deep px-2.5 py-0.5 font-mono text-[10px] text-villa-nova">
                      100% DECIMAL PRECISION
                    </span>
                  </div>

                  <div className="grid gap-3 font-mono text-xs sm:grid-cols-2">
                    <div className="rounded-xl border border-red-900/40 bg-red-950/20 p-3.5">
                      <p className="text-[10px] font-bold uppercase text-red-400">RAW LLM OCR (Standard LLM)</p>
                      <p className="mt-1 text-foreground-muted">Invoice #9041: $14,290.00</p>
                      <p className="mt-1 text-[11px] text-red-400">⚠️ Floating point rounding error: $14,290.0019</p>
                      <p className="mt-1 text-[9.5px] text-red-300/80">Fails tax &amp; ledger reconciliation</p>
                    </div>

                    <div className="rounded-xl border border-siren-song/40 bg-ocean-deep/30 p-3.5">
                      <p className="text-[10px] font-bold uppercase text-villa-nova">NEURO-SYMBOLIC (Aelfra Engine)</p>
                      <p className="mt-1 text-villa-nova font-bold">Exact Decimal: $14,290.00</p>
                      <p className="mt-1 text-[11px] text-siren-song flex items-center gap-1">
                        <IconCheck className="h-3 w-3 text-emerald-400" />
                        Deterministic Python Decimal Match
                      </p>
                      <p className="mt-1 text-[9.5px] text-emerald-300">100% auditable mathematical proof</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-abyssal/90 p-3 font-mono text-[11px] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      <span className="text-siren-song">GRAPH SHELL-COMPANY SCANNER:</span>
                    </div>
                    <span className="font-bold text-villa-nova">0 SUSPICIOUS ROUTING SPOOF NODES</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Module Footer CTA */}
          <div className="module-reveal relative flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <span className="label-story text-[0.68rem] text-siren-song">
              {data.statusTag ?? `CHAPTER ${data.index} OF ${String(total).padStart(2, "0")}`}
            </span>
            {data.href ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onLaunchEngine?.(data.interactiveType)}
                  data-cursor="SIMULATE"
                  className="group flex items-center gap-2 rounded-full border border-siren-song/40 bg-abyssal-surface-hi/80 px-4 py-2.5 font-sans text-xs font-bold uppercase tracking-wider text-villa-nova hover:border-villa-nova hover:bg-ocean-deep transition-all cursor-pointer"
                >
                  <span>Simulate</span>
                  <IconArrowUpRight className="h-3.5 w-3.5 text-siren-song group-hover:text-villa-nova" />
                </button>
                <a
                  href={data.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="LAUNCH"
                  className="group flex items-center gap-2.5 rounded-full bg-villa-nova px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-wider text-abyssal shadow-[0_0_25px_rgba(226,224,200,0.35)] transition-all hover:bg-white hover:shadow-[0_0_35px_rgba(226,224,200,0.6)]"
                >
                  {data.cta}
                  <IconExternalLink className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onLaunchEngine?.(data.interactiveType)}
                data-cursor="LAUNCH"
                className="group flex items-center gap-2.5 rounded-full bg-villa-nova px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-wider text-abyssal shadow-[0_0_20px_rgba(226,224,200,0.3)] transition-all hover:bg-white cursor-pointer"
              >
                {data.cta}
                <IconArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
