"use client";

import { useRef } from "react";
import { useScene } from "@/lib/use-scene";
import { ScrollTrigger } from "@/lib/gsap";
import { FluidLink } from "./fluid-link";
import { IconGithub, IconLinkedin, IconGlobe, IconMail, IconExternalLink } from "@/components/icons";

const TEAM = [
  {
    name: "Umar Ahmed",
    role: "Kernel Layer // Lead Systems & Security Engineer",
    module: "Aelfra Aegis (Linux Kernel Sandbox)",
    accent: "#4E635E",
    colorName: "OCEAN DEEP (#4E635E)",
    links: [
      {
        label: "GitHub (@mr-umar-ahmed)",
        href: "https://github.com/mr-umar-ahmed",
        icon: IconGithub,
      },
      {
        label: "Personal Portfolio",
        href: "https://umar-s-portfolio-ten.vercel.app/",
        icon: IconGlobe,
      },
      {
        label: "LinkedIn Profile",
        href: "https://www.linkedin.com/in/umar-ahmed-93658b272/",
        icon: IconLinkedin,
      },
    ],
  },
  {
    name: "Syed Sirajuddin Zain",
    role: "People Layer // Lead AI Architect",
    module: "Enterprise AI Onboarding & Vector RAG",
    accent: "#A6B49E",
    colorName: "SIREN SONG (#A6B49E)",
    links: [
      {
        label: "AI Onboarding Agent (Live)",
        href: "https://ai-onboarding-agent-1.onrender.com",
        icon: IconGlobe,
      },
      {
        label: "Personal Portfolio",
        href: "https://zainportfoliooo.netlify.app",
        icon: IconGlobe,
      },
      {
        label: "GitHub (@syedsirajuddinzain)",
        href: "https://github.com/syedsirajuddinzain",
        icon: IconGithub,
      },
      {
        label: "LinkedIn Profile",
        href: "https://www.linkedin.com/in/syed-sirajuddin-zain-1b582a366",
        icon: IconLinkedin,
      },
    ],
  },
  {
    name: "Syed Hammad Hussain",
    role: "Ledger Layer // Lead Financial Intelligence Engineer",
    module: "Autonomous AI Chartered Accountant & Audit",
    accent: "#818C78",
    colorName: "BIG RIVER (#818C78)",
    links: [
      {
        label: "Finos Suite (Live)",
        href: "https://finos-suite.vercel.app/",
        icon: IconGlobe,
      },
      {
        label: "AI-Ca Repository",
        href: "https://github.com/Mr-Hammad-codes/AI-Ca",
        icon: IconGithub,
      },
      {
        label: "GitHub (@Mr-Hammad-codes)",
        href: "https://github.com/Mr-Hammad-codes",
        icon: IconGithub,
      },
      {
        label: "LinkedIn Profile",
        href: "https://www.linkedin.com/in/syed-hammad-hussain-012607393/",
        icon: IconLinkedin,
      },
      {
        label: "Email: syedhammadhussain416@gmail.com",
        href: "mailto:syedhammadhussain416@gmail.com",
        icon: IconMail,
      },
    ],
  },
  {
    name: "AELFRA PLATFORM",
    role: "Sovereign Intelligence Architecture",
    module: "Open Source Repository",
    accent: "#E2E0C8",
    colorName: "VILLA NOVA (#E2E0C8)",
    links: [
      {
        label: "GitHub Repository",
        href: "https://github.com/mr-umar-ahmed/AELFRA",
        icon: IconGithub,
      },
      {
        label: "Launch Aelfra Aegis",
        href: "https://aelfra-aegis.vercel.app/",
        icon: IconExternalLink,
      },
      {
        label: "Launch Onboarding Agent",
        href: "https://ai-onboarding-agent-1.onrender.com",
        icon: IconExternalLink,
      },
      {
        label: "Launch Finos Suite (AI-Ca)",
        href: "https://finos-suite.vercel.app/",
        icon: IconExternalLink,
      },
    ],
  },
];

interface FooterSectionProps {
  onOpenAccessModal?: () => void;
}

export function FooterSection({ onOpenAccessModal }: FooterSectionProps) {
  const footerRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);

  useScene(footerRef, ({ gsap, reduced }) => {
    ScrollTrigger.refresh();

    if (!reduced && marqueeRef.current) {
      // Base continuous marquee movement
      const marqueeAnim = gsap.to(".footer-marquee-track", {
        xPercent: -50,
        duration: 32,
        ease: "none",
        repeat: -1,
      });

      // Velocity acceleration & direction flip
      ScrollTrigger.create({
        trigger: footerRef.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const velocity = self.getVelocity();
          const speedFactor = 1 + Math.abs(velocity / 600);
          gsap.to(marqueeAnim, {
            timeScale: (velocity < 0 ? -1 : 1) * speedFactor,
            duration: 0.4,
            overwrite: true,
          });

          // Headline subtle tracking stretch
          const tracking = gsap.utils.clamp(-0.05, 0.05, velocity / 15000);
          gsap.to(".footer-huge-title", {
            letterSpacing: `${tracking}em`,
            duration: 0.5,
            overwrite: true,
          });
        },
      });
    }
  });

  return (
    <footer id="footer" ref={footerRef} className="relative overflow-hidden border-t border-line bg-abyssal pt-16 md:pt-24 pb-8">
      <div
        className="bloom absolute right-0 top-0 h-[40rem] w-[40rem] translate-x-1/3 -translate-y-1/3 bg-ocean-deep/10"
        aria-hidden
      />

      <div className="relative mx-auto max-w-[110rem] px-6 md:px-10">
        
        {/* Massive Muted Typography */}
        <div className="mb-16 md:mb-24 flex flex-col justify-end">
          <h2 className="footer-huge-title text-[clamp(3.5rem,13vw,11rem)] font-black leading-[0.8] tracking-tighter text-foreground-dim/20 uppercase transition-colors hover:text-foreground-dim/40 duration-700 select-none">
            AELFRA<br/>SYSTEMS
          </h2>
          <p className="mt-6 max-w-2xl text-base md:text-lg text-foreground-muted/70 font-mono">
            Architecting sovereign intelligence at the kernel boundary.
          </p>
        </div>

        {/* 4 Cards (3 Architects + 1 Repo) */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {TEAM.map((m) => (
            <div
              key={m.name}
              className="footer-member group relative overflow-hidden rounded-2xl border border-line-hi bg-abyssal-surface/40 p-6 md:p-8 transition-all hover:bg-abyssal-surface-hi/50 hover:border-villa-nova/30 flex flex-col justify-between"
            >
              {/* Subtle top glow bar */}
              <div
                className="absolute top-0 left-0 right-0 h-[2px] opacity-70 transition-transform duration-500 origin-left scale-x-0 group-hover:scale-x-100"
                style={{ background: m.accent }}
              />

              <div>
                <div className="flex items-center justify-between border-b border-line/60 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="inline-block h-3.5 w-3.5 rounded-full border border-white/20 shadow-[0_0_8px_rgba(0,0,0,0.5)]"
                      style={{ background: m.accent }}
                    />
                    <span className="font-mono text-[10px] text-siren-song">{m.colorName}</span>
                  </div>
                  <span className="villa-tag text-[0.6rem]">CORE LEAD</span>
                </div>

                <h3 className="text-xl md:text-2xl font-bold mt-5 text-villa-nova/90 group-hover:text-villa-nova transition-colors">{m.name}</h3>
                <p className="font-mono text-[11px] md:text-xs text-foreground-muted mt-2 font-semibold leading-relaxed">
                  {m.role}
                </p>
                <p className="label-story text-[0.65rem] text-siren-song/60 mt-2">
                  {m.module}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-line/40 flex flex-col gap-3.5">
                {m.links.map((link) => (
                  <FluidLink key={link.label} href={link.href} icon={link.icon}>
                    {link.label}
                  </FluidLink>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Infinite Velocity-Accelerated Marquee */}
      <div ref={marqueeRef} className="relative mt-20 select-none overflow-hidden py-4 border-t border-b border-line/40 opacity-40 hover:opacity-80 transition-opacity">
        <div className="footer-marquee-track flex w-max whitespace-nowrap font-mono text-xs font-bold tracking-widest text-siren-song uppercase">
          <span className="px-6">
            AELFRA AEGIS // KERNEL DEFENSE&nbsp;&nbsp;·&nbsp;&nbsp;AI ONBOARDING // VECTOR RAG&nbsp;&nbsp;·&nbsp;&nbsp;AUTONOMOUS CA // NEURO-SYMBOLIC&nbsp;&nbsp;·&nbsp;&nbsp;ZERO CLOUD EXFILTRATION&nbsp;&nbsp;·&nbsp;&nbsp;
          </span>
          <span className="footer-marquee-dup px-6" aria-hidden>
            AELFRA AEGIS // KERNEL DEFENSE&nbsp;&nbsp;·&nbsp;&nbsp;AI ONBOARDING // VECTOR RAG&nbsp;&nbsp;·&nbsp;&nbsp;AUTONOMOUS CA // NEURO-SYMBOLIC&nbsp;&nbsp;·&nbsp;&nbsp;ZERO CLOUD EXFILTRATION&nbsp;&nbsp;·&nbsp;&nbsp;
          </span>
        </div>
      </div>

      {/* Bottom Copyright and Technical Tag */}
      <div className="relative mt-24 border-t border-line/30 pt-8 px-6 md:px-10">
        <div className="mx-auto flex max-w-[110rem] flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <p className="font-mono text-xs md:text-sm text-foreground-dim uppercase tracking-widest">
            Powered by a Unified Single Sign-On (SSO) & WebSocket Architecture
          </p>
          <div className="flex items-center gap-2 opacity-50 hover:opacity-100 transition-opacity">
            <span className="font-mono text-[10px] text-foreground-dim">PALETTE:</span>
            <span className="h-2 w-2 rounded-full bg-[var(--color-ocean-deep)]" title="Primary" />
            <span className="h-2 w-2 rounded-full bg-[var(--color-villa-nova)]" title="Secondary" />
            <span className="h-2 w-2 rounded-full bg-[var(--color-siren-song)]" title="Accent" />
            <span className="h-2 w-2 rounded-full bg-[var(--color-big-river)]" title="Muted" />
          </div>
        </div>
      </div>
    </footer>
  );
}

