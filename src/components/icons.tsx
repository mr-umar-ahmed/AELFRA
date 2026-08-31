import type { SVGProps } from "react";

/**
 * Minimalist line-art icon set — 1.5px stroke, currentColor, no fill.
 * Deliberately geometric/technical rather than "friendly AI" iconography.
 */
type IconProps = SVGProps<SVGSVGElement>;

const base = {
  viewBox: "0 0 32 32",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function IconShieldAlert(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M16 3.5 27 8v8c0 8-5 13.5-11 16.5C10 29.5 5 24 5 16V8l11-4.5Z" />
      <path d="M16 12v6" />
      <circle cx="16" cy="22" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconAttritionDrop(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 12 12 17 18 11 27 19" />
      <path d="M20 19h7v-7" />
    </svg>
  );
}

export function IconLedgerCrack(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="6" y="5" width="20" height="22" rx="1.5" />
      <path d="M10 11h5M10 15h4" />
      <path d="M17 20l3-4 2 3 4-6" />
    </svg>
  );
}

export function IconKernel(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="11" y="11" width="10" height="10" rx="1" />
      <path d="M16 3v6M16 23v6M3 16h6M23 16h6M7 7l4 4M25 7l-4 4M7 25l4-4M25 25l-4-4" />
    </svg>
  );
}

export function IconGraph(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="9" cy="9" r="3.2" />
      <circle cx="23" cy="9" r="3.2" />
      <circle cx="16" cy="24" r="3.2" />
      <path d="M11.8 10.8 13.5 21M20.2 10.8 18.5 21M12.2 9h7.6" />
    </svg>
  );
}

export function IconNeuroSymbolic(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M16 4v5M16 23v5M4 16h5M23 16h5" />
      <path d="M8 8l3.5 3.5M24 8l-3.5 3.5M8 24l3.5-3.5M24 24l-3.5-3.5" />
      <circle cx="16" cy="16" r="5.2" />
    </svg>
  );
}

export function IconSSO(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="16" cy="16" r="10.5" />
      <circle cx="16" cy="16" r="3.2" />
      <path d="M16 5.5v5M16 21.5v5M5.5 16h5M21.5 16h5" />
    </svg>
  );
}

export function IconPulseSignal(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 17h5l2.5-8 4 16 2.5-11 2 3h5" />
    </svg>
  );
}

export function IconArrowUpRight(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M9 23 23 9M12 9h11v11" />
    </svg>
  );
}

export function IconGithub(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}

export function IconLinkedin(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function IconGlobe(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

export function IconMail(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

export function IconExternalLink(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

