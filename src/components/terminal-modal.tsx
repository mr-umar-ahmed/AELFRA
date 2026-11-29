"use client";

import { useEffect, useRef, useState } from "react";
import { useModalBehavior } from "@/lib/use-modal-behavior";

interface TerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type LogEntry = {
  type: "input" | "output" | "error" | "system";
  text: string;
};

const INITIAL_LOGS: LogEntry[] = [
  { type: "system", text: "AELFRA SOVEREIGN OS CLI v2.4.0 (x86_64-kernel-ebpf)" },
  { type: "system", text: "Type 'help' to view available sovereign system commands." },
];

const HELP_TEXT = `
AVAILABLE SOVEREIGN COMMANDS:
  status        - View eBPF probes, RAG vector index, and audit ledger health.
  aegis         - Launch Aelfra Aegis live kernel defense probe telemetry.
  ebpf          - Run live eBPF kernel syscall probe simulation (execve, openat).
  rag [query]   - Search internal repository vectors & return line citations.
  audit         - Run neuro-symbolic deterministic decimal reconciliation.
  architects    - Print lead system architect roster (Umar, Zain, Hammad).
  theme         - Print Ocean Deep color palette specification.
  clear         - Clear terminal screen buffer.
  exit          - Close interactive terminal.
`.trim();

const STATUS_TEXT = `
[SYSTEM TELEMETRY STATUS]
  ▸ AELFRA AEGIS (eBPF)   : ONLINE (https://aelfra-aegis.vercel.app/)
  ▸ LINUX KERNEL PROBES   : ACTIVE (eBPF 6.8 ring-buffer linked)
  ▸ VECTOR RAG INDEX      : ONLINE (https://ai-onboarding-agent-1.onrender.com)
  ▸ AUDIT GRAPH MATRIX    : VERIFIED (https://finos-suite.vercel.app/)
  ▸ DEPLOYMENT TARGET     : LOCAL PRIVATE VPC (Zero Cloud Exfiltration)
`.trim();

const EBPF_TEXT = `
[AELFRA AEGIS // eBPF SYSCALL MONITOR RUNNING]
  [18:54:02.102] PROBE #1: execve("/bin/curl") -> PID 4092 -> PERMITTED
  [18:54:02.448] PROBE #2: openat("/etc/shadow") -> PID 8192 (npm_payload) -> [BLOCKED BY eBPF]
  [18:54:02.990] PROBE #3: connect("192.168.1.1") -> PID 4092 -> VERIFIED
  Result: 1 malicious memory exfiltration attack intercepted at kernel boundary.
  Live Portal: https://aelfra-aegis.vercel.app/
`.trim();

const AUDIT_TEXT = `
[NEURO-SYMBOLIC AUDIT RECONCILIATION]
  ▸ Invoice #9041 Subtotal : $12,990.00
  ▸ Tax (10%)              : $1,299.00
  ▸ Expected Total         : $14,289.00
  ▸ Raw LLM OCR output     : $14,289.0019 (⚠️ Floating Point Hallucination)
  ▸ Neuro-Symbolic Output  : $14,289.00 (✓ Deterministic Python Decimal Math)
  ▸ Graph Vendor Match     : Passed (0 shell company nodes)
  Live Portal: https://finos-suite.vercel.app/
  Source Repo: https://github.com/Mr-Hammad-codes/AI-Ca
`.trim();

const ARCHITECTS_TEXT = `
[AELFRA LEAD ARCHITECTS ROSTER]
  1. Umar Ahmed           - Lead Systems & Security Engineer (Aelfra Aegis / Module 01)
     LinkedIn: https://www.linkedin.com/in/umar-ahmed-93658b272
     Portfolio: https://umar-s-portfolio-ten.vercel.app/
     GitHub: https://github.com/mr-umar-ahmed
  2. Syed Sirajuddin Zain - Lead AI & Developer Experience Architect (Module 02)
     LinkedIn: https://www.linkedin.com/in/syed-sirajuddin-zain-1b582a366
     Portfolio: https://zainportfoliooo.netlify.app
     Live App: https://ai-onboarding-agent-1.onrender.com
     GitHub: https://github.com/syedsirajuddinzain
  3. Syed Hammad Hussain  - Lead Financial Intelligence & Graph Engineer (Module 03)
     LinkedIn: https://www.linkedin.com/in/syed-hammad-hussain-012607393/
     Live App: https://finos-suite.vercel.app/
     GitHub: https://github.com/Mr-Hammad-codes
     AI-Ca Repo: https://github.com/Mr-Hammad-codes/AI-Ca
     Contact: syedhammadhussain416@gmail.com
`.trim();


const THEME_TEXT = `
[OCEAN DEEP COLOR PALETTE SWATCHES]
  ■ OCEAN DEEP : #4E635E (RGB 78, 99, 94)   - Muted Ocean Deep Teal Accent
  ■ VILLA NOVA : #E2E0C8 (RGB 226, 224, 200)- Warm Sand Linen High-Craft Text
  ■ SIREN SONG : #A6B49E (RGB 168, 180, 158)- Soft Mint Foam Border Tone
  ■ BIG RIVER  : #818C78 (RGB 129, 140, 120)- Earthy Moss Slate Surface
`.trim();

function ragText(query: string) {
  return `
[LOCAL RAG VECTOR SEARCH] Query: "${query}"
  ▸ CITATION #1 : src/lib/billing/retry.ts:88 (Match: 98.4%)
    Snippet: "Exponential backoff with jitter applied up to max_retries = 5."
  ▸ CITATION #2 : src/components/modules/module-card.tsx:24 (Match: 94.1%)
    Snippet: "Local RAG citation explorer showing line-level code verification."
  Verification: 0 cloud API calls made. Data stayed 100% inside perimeter.
  Live Portal: https://ai-onboarding-agent-1.onrender.com
`.trim();
}

export function TerminalModal({ isOpen, onClose }: TerminalModalProps) {
  const [inputVal, setInputVal] = useState("");
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useModalBehavior(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 100);
      return () => window.clearTimeout(id);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [logs]);

  if (!isOpen) return null;

  function handleCommandSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cmd = inputVal.trim();
    if (!cmd) return;

    const entry: LogEntry = { type: "input", text: `aelfra@sovereign-vpc:~$ ${cmd}` };
    const parts = cmd.toLowerCase().split(" ");
    const mainCmd = parts[0];

    let response: LogEntry | null = null;
    switch (mainCmd) {
      case "help":
      case "?":
        response = { type: "output", text: HELP_TEXT };
        break;
      case "status":
        response = { type: "output", text: STATUS_TEXT };
        break;
      case "aegis":
      case "ebpf":
        response = { type: "output", text: EBPF_TEXT };
        break;
      case "rag": {

        const query = parts.slice(1).join(" ") || "billing retry logic";
        response = { type: "output", text: ragText(query) };
        break;
      }
      case "audit":
        response = { type: "output", text: AUDIT_TEXT };
        break;
      case "architects":
        response = { type: "output", text: ARCHITECTS_TEXT };
        break;
      case "theme":
        response = { type: "output", text: THEME_TEXT };
        break;
      case "clear":
        setLogs([]);
        setInputVal("");
        return;
      case "exit":
        onClose();
        setInputVal("");
        return;
      default:
        response = {
          type: "error",
          text: `Command not recognized: '${mainCmd}'. Type 'help' for available commands.`,
        };
        break;
    }

    setLogs((prev) => (response ? [...prev, entry, response] : [...prev, entry]));
    setInputVal("");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-abyssal/90 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Aelfra sovereign CLI terminal"
        className="ocean-glass-hi relative flex h-[520px] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line-hi shadow-2xl"
      >
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-line bg-abyssal/90 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-500/80" />
            <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
            <span className="h-3 w-3 rounded-full bg-green-500/80" />
            <span className="ml-2 font-mono text-xs font-semibold text-siren-song">
              aelfra-cli — sovereign-vpc (x86_64)
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close terminal"
            className="px-2 font-mono text-xs text-siren-song hover:text-villa-nova"
          >
            ✕ CLOSE
          </button>
        </div>

        {/* Terminal Body */}
        <div
          className="flex-1 space-y-2 overflow-y-auto bg-abyssal/95 p-4 font-mono text-xs text-villa-nova"
          data-lenis-prevent
        >
          {logs.map((log, i) => (
            <div
              key={i}
              className={`whitespace-pre-wrap leading-relaxed ${
                log.type === "input"
                  ? "font-bold text-siren-song"
                  : log.type === "error"
                  ? "text-red-400"
                  : log.type === "system"
                  ? "italic text-foreground-dim"
                  : "text-villa-nova"
              }`}
            >
              {log.text}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Terminal Input Bar */}
        <form
          onSubmit={handleCommandSubmit}
          className="flex items-center border-t border-line bg-abyssal/90 px-4 py-3"
        >
          <label htmlFor="terminal-input" className="mr-2 font-mono text-xs font-bold text-siren-song">
            aelfra@sovereign-vpc:~$
          </label>
          <input
            id="terminal-input"
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="type 'help', 'status', 'ebpf', 'rag', 'audit'..."
            autoComplete="off"
            spellCheck={false}
            className="flex-1 border-none bg-transparent font-mono text-xs text-villa-nova focus:outline-none"
          />
          {/* Guarantees Enter submits in every browser/automation context */}
          <button type="submit" className="sr-only">
            Run command
          </button>
        </form>
      </div>
    </div>
  );
}
