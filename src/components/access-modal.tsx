"use client";

import { useEffect, useRef, useState } from "react";
import { useModalBehavior } from "@/lib/use-modal-behavior";

interface AccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AccessModal({ isOpen, onClose }: AccessModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    org: "",
  });
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useModalBehavior(isOpen, onClose);

  useEffect(() => {
    if (isOpen && !submitted) {
      const id = window.setTimeout(() => firstFieldRef.current?.focus(), 80);
      return () => window.clearTimeout(id);
    }
  }, [isOpen, submitted]);

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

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
        aria-label="Request Sovereign Access"
        className="ocean-glass-hi relative w-full max-w-lg rounded-3xl border border-line-hi p-8 shadow-2xl"
      >
        <button
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-6 top-6 p-2 font-mono text-xs text-siren-song hover:text-villa-nova"
        >
          ✕ CLOSE
        </button>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <span className="villa-tag text-[0.65rem]">ENTERPRISE ONBOARDING</span>
              <h3 className="display-title mt-2 text-villa-nova">Request Sovereign Access</h3>
              <p className="body-editorial mt-1 text-xs text-foreground-muted">
                Deploy Aelfra&apos;s Kernel Defense, AI Onboarding, and Financial Audit suite inside your private VPC.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="access-name" className="label-story text-[0.65rem] text-siren-song">
                  FULL NAME
                </label>
                <input
                  id="access-name"
                  ref={firstFieldRef}
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Dr. Alex Vance"
                  className="mt-1 w-full rounded-xl border border-line bg-abyssal/90 px-4 py-2.5 font-mono text-xs text-villa-nova focus:border-siren-song focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="access-email" className="label-story text-[0.65rem] text-siren-song">
                  WORK EMAIL
                </label>
                <input
                  id="access-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="alex@enterprise.com"
                  className="mt-1 w-full rounded-xl border border-line bg-abyssal/90 px-4 py-2.5 font-mono text-xs text-villa-nova focus:border-siren-song focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="access-org" className="label-story text-[0.65rem] text-siren-song">
                  ORGANIZATION / DEPLOYMENT TARGET
                </label>
                <input
                  id="access-org"
                  type="text"
                  required
                  value={formData.org}
                  onChange={(e) => setFormData({ ...formData, org: e.target.value })}
                  placeholder="Sovereign Defense Systems Inc."
                  className="mt-1 w-full rounded-xl border border-line bg-abyssal/90 px-4 py-2.5 font-mono text-xs text-villa-nova focus:border-siren-song focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-villa-nova py-3 font-sans text-xs font-bold uppercase tracking-wider text-abyssal shadow-[0_0_20px_rgba(226,224,200,0.3)] transition-all hover:bg-white"
            >
              SUBMIT DEPLOYMENT REQUEST
            </button>
          </form>
        ) : (
          <div className="space-y-4 py-8 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-siren-song/50 bg-ocean-deep/40 text-xl font-bold text-villa-nova">
              ✓
            </div>
            <h3 className="display-title text-villa-nova">Request Received</h3>
            <p className="body-editorial mx-auto max-w-sm text-xs text-foreground-muted">
              Thank you, <span className="font-bold text-villa-nova">{formData.name}</span>. Our lead architects (Umar Ahmed, Syed Sirajuddin Zain, Syed Hammad Hussain) have dispatched a sovereign deployment token to <span className="text-villa-nova">{formData.email}</span>.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="rounded-full bg-ocean-deep px-6 py-2 font-mono text-xs text-villa-nova transition-colors hover:bg-siren-song hover:text-abyssal"
            >
              RETURN TO PLATFORM
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
