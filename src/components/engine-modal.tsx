"use client";

import { useState } from "react";
import { useModalBehavior } from "@/lib/use-modal-behavior";
import {
  IconKernel,
  IconPulseSignal,
  IconNeuroSymbolic,
  IconCheck,
  IconExternalLink,
} from "@/components/icons";

export type EngineType = "ebpf" | "rag" | "audit";

interface EngineModalProps {
  isOpen: boolean;
  engineType: EngineType;
  onClose: () => void;
}

export function EngineModal({ isOpen, engineType, onClose }: EngineModalProps) {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [testInput, setTestInput] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [simulationLogs, setSimulationLogs] = useState<string[]>([]);

  useModalBehavior(isOpen, onClose);

  if (!isOpen) return null;

  const handleSimulateAction = (actionName: string) => {
    setIsProcessing(true);
    setSimulationLogs((prev) => [...prev, `[INIT] Starting ${actionName}...`]);

    setTimeout(() => {
      if (engineType === "ebpf") {
        setSimulationLogs((prev) => [
          ...prev,
          `[eBPF JIT] Hooked sys_enter_execve & sys_enter_openat`,
          `[ALERT] Process PID 8192 attempted credential exfiltration at ~/.aws/credentials`,
          `[BLOCKED] Kernel probe terminated process in 3.8μs`,
          `[VERIFIED] Temporal Provenance Graph node isolated`,
        ]);
      } else if (engineType === "rag") {
        setSimulationLogs((prev) => [
          ...prev,
          `[VECTOR SEARCH] Generated 1536-dim embedding locally`,
          `[SEARCH] Scanned 14,920 repository chunks in 11.4ms`,
          `[CITATION] src/lib/billing/retry.ts:88 (Score: 0.988)`,
          `[RETENTION] Multi-signal sentiment updated: 94.8/100 performance score`,
        ]);
      } else {
        setSimulationLogs((prev) => [
          ...prev,
          `[OCR PARSER] Multimodal document bounding boxes generated`,
          `[PYTHON MATH] Subtotal: $14,290.00 | Tax: $1,429.00 | Total: $15,719.00`,
          `[PRECISION] Exact decimal verification: 100.000% mathematical match`,
          `[GRAPH DB] Corporate routing lookup: 0 shell company hops detected`,
        ]);
      }
      setIsProcessing(false);
    }, 600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-abyssal/90 p-4 backdrop-blur-md"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="ocean-glass-hi relative w-full max-w-4xl rounded-3xl border border-line-hi p-6 sm:p-9 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-deep/40 border border-siren-song/40">
              {engineType === "ebpf" && <IconKernel className="h-6 w-6 text-villa-nova" />}
              {engineType === "rag" && <IconPulseSignal className="h-6 w-6 text-villa-nova" />}
              {engineType === "audit" && <IconNeuroSymbolic className="h-6 w-6 text-villa-nova" />}
            </div>
            <div>
              <h3 className="font-sans text-xl font-bold text-villa-nova">
                {engineType === "ebpf" && "Aelfra Aegis — Kernel Defense Engine"}
                {engineType === "rag" && "Aelfra Onboarding — Vector RAG & People Ops"}
                {engineType === "audit" && "Aelfra Audit Matrix — Autonomous AI CA"}
              </h3>
              <p className="font-mono text-xs text-siren-song">
                {engineType === "ebpf" && "Lead Architect: Umar Ahmed // Systems & Cybersecurity"}
                {engineType === "rag" && "Lead Architect: Syed Sirajuddin Zain // AI & People Ops"}
                {engineType === "audit" && "Lead Architect: Syed Hammad Hussain // FinTech & Graphs"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-full bg-abyssal/80 px-3 py-1.5 font-mono text-xs text-siren-song hover:text-villa-nova border border-line"
          >
            ✕ CLOSE
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex gap-2 border-b border-line/60 py-3 font-mono text-xs">
          {["overview", "simulator", "architecture"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-3 py-1.5 uppercase transition-all ${
                activeTab === tab
                  ? "bg-villa-nova text-abyssal font-bold"
                  : "bg-abyssal/60 text-foreground-muted hover:text-villa-nova"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-6 text-sm">
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-abyssal/80 p-4">
                  <p className="font-mono text-xs text-siren-song uppercase font-bold">Problem Statement</p>
                  <p className="body-editorial text-xs text-foreground-muted mt-2 leading-relaxed">
                    {engineType === "ebpf" &&
                      "Developers rely on open-source dependencies where threat actors obfuscate payloads that bypass static CI/CD scans and execute in memory at runtime to steal credentials."}
                    {engineType === "rag" &&
                      "Traditional onboarding takes 4.2 months with manual spreadsheets and unmonitored burnout signals, leading to unexpected senior engineer attrition."}
                    {engineType === "audit" &&
                      "Standard LLMs hallucinate floating point arithmetic causing accounting failure, while manual auditors miss multi-hop shell-company vendor spoofing."}
                  </p>
                </div>

                <div className="rounded-2xl border border-siren-song/40 bg-ocean-deep/20 p-4">
                  <p className="font-mono text-xs text-villa-nova uppercase font-bold">Sovereign Solution</p>
                  <p className="body-editorial text-xs text-foreground-muted mt-2 leading-relaxed">
                    {engineType === "ebpf" &&
                      "Direct kernel-space eBPF probes intercepting execve and openat syscalls with microsecond latency and temporal provenance graph verification."}
                    {engineType === "rag" &&
                      "Local vector database semantic code search coupled with multi-signal sentiment analysis, generating automated 0-100 retention scores."}
                    {engineType === "audit" &&
                      "Neuro-Symbolic architecture separating neural visual perception from deterministic Python decimal math, combined with multi-hop corporate routing graph verification."}
                  </p>
                </div>
              </div>

              {engineType === "ebpf" && (
                <div className="rounded-2xl border border-line bg-abyssal/90 p-4 flex items-center justify-between">
                  <div>
                    <p className="font-sans text-sm font-bold text-villa-nova">Live Production Deployment</p>
                    <p className="font-mono text-xs text-siren-song">Deployed and verifiable on Vercel</p>
                  </div>
                  <a
                    href="https://aelfra-aegis.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-villa-nova px-4 py-2 font-mono text-xs font-bold text-abyssal hover:bg-white"
                  >
                    <span>OPEN AEGIS LIVE APP</span>
                    <IconExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}

              {engineType === "rag" && (
                <div className="rounded-2xl border border-line bg-abyssal/90 p-4 flex items-center justify-between">
                  <div>
                    <p className="font-sans text-sm font-bold text-villa-nova">Live Production Deployment</p>
                    <p className="font-mono text-xs text-siren-song">Deployed and verifiable on Render</p>
                  </div>
                  <a
                    href="https://ai-onboarding-agent-1.onrender.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-villa-nova px-4 py-2 font-mono text-xs font-bold text-abyssal hover:bg-white"
                  >
                    <span>LAUNCH ONBOARDING AGENT</span>
                    <IconExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}

              {engineType === "audit" && (
                <div className="rounded-2xl border border-line bg-abyssal/90 p-4 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                  <div>
                    <p className="font-sans text-sm font-bold text-villa-nova">Live Production &amp; Source Repository</p>
                    <p className="font-mono text-xs text-siren-song">Deployed on Vercel // FinTech Neuro-Symbolic Suite</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href="https://github.com/Mr-Hammad-codes/AI-Ca"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-abyssal/80 border border-line px-4 py-2 font-mono text-xs font-bold text-villa-nova hover:border-siren-song"
                    >
                      <span>GITHUB REPO</span>
                      <IconExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href="https://finos-suite.vercel.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-villa-nova px-4 py-2 font-mono text-xs font-bold text-abyssal hover:bg-white"
                    >
                      <span>LAUNCH FINOS SUITE</span>
                      <IconExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "simulator" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <button
                  disabled={isProcessing}
                  onClick={() => handleSimulateAction("Live Telemetry Probe")}
                  className="rounded-lg bg-ocean-deep/60 px-4 py-2 font-mono text-xs text-villa-nova border border-siren-song/40 hover:bg-ocean-deep"
                >
                  {isProcessing ? "Processing..." : "▶ Trigger Live Simulation"}
                </button>
                <button
                  onClick={() => setSimulationLogs([])}
                  className="rounded-lg bg-abyssal px-3 py-2 font-mono text-xs text-foreground-dim border border-line hover:text-villa-nova"
                >
                  Clear Logs
                </button>
              </div>

              {/* Simulation Terminal Box */}
              <div className="rounded-2xl border border-line-hi bg-abyssal/95 p-4 font-mono text-xs text-villa-nova min-h-[160px] space-y-1.5">
                <div className="text-siren-song pb-1 border-b border-line/40 text-[11px]">
                  SOVEREIGN TELEMETRY FEED // AIR-GAPPED HARDWARE
                </div>
                {simulationLogs.length === 0 ? (
                  <p className="italic text-foreground-dim text-xs py-4 text-center">
                    Click &quot;Trigger Live Simulation&quot; to execute real-time engine telemetry.
                  </p>
                ) : (
                  simulationLogs.map((log, i) => (
                    <div key={i} className="text-[11.5px] leading-relaxed text-villa-nova">
                      {log}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "architecture" && (
            <div className="space-y-4 font-mono text-xs">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-line bg-abyssal/70 p-3.5">
                  <p className="text-[10px] text-siren-song uppercase">Runtime Isolation</p>
                  <p className="font-bold text-villa-nova mt-1 text-sm">
                    {engineType === "ebpf" && "Ring 0 Kernel JIT"}
                    {engineType === "rag" && "100% On-Premise Vector DB"}
                    {engineType === "audit" && "Deterministic Python Runtime"}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-abyssal/70 p-3.5">
                  <p className="text-[10px] text-siren-song uppercase">Exfiltration Risk</p>
                  <p className="font-bold text-emerald-400 mt-1 text-sm">0.00% (Air-Gapped)</p>
                </div>
                <div className="rounded-xl border border-line bg-abyssal/70 p-3.5">
                  <p className="text-[10px] text-siren-song uppercase">SSO Integration</p>
                  <p className="font-bold text-villa-nova mt-1 text-sm">Unified RBAC Token</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="border-t border-line pt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IconCheck className="h-4 w-4 text-emerald-400" />
            <span className="font-mono text-xs text-siren-song">Sovereign Local VPC Verified</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-villa-nova px-5 py-2 font-sans text-xs font-bold text-abyssal hover:bg-white"
          >
            RETURN TO PLATFORM
          </button>
        </div>
      </div>
    </div>
  );
}
