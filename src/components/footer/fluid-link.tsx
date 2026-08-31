import type { ComponentType, SVGProps } from "react";
import { IconArrowUpRight } from "@/components/icons";

/**
 * CSS-only "fluid" hover: the label rolls up and is replaced by a
 * gradient-clipped duplicate with icon support.
 */
export function FluidLink({
  href,
  children,
  icon: Icon,
}: {
  href: string;
  children: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
}) {
  const isExternal = href.startsWith("http");
  const isMail = href.startsWith("mailto:");

  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="group relative inline-flex w-fit items-center gap-2 font-mono text-xs sm:text-sm text-foreground-muted hover:text-villa-nova transition-colors"
    >
      {Icon && (
        <Icon className="h-4 w-4 text-siren-song group-hover:text-villa-nova transition-colors shrink-0" />
      )}
      <span className="relative block overflow-hidden leading-tight">
        <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden
          className="absolute left-0 top-full block bg-gradient-to-r from-siren-song to-villa-nova bg-clip-text text-transparent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full font-semibold"
        >
          {children}
        </span>
      </span>
      <IconArrowUpRight className="h-3 w-3 -translate-x-1 text-siren-song opacity-40 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-hover:text-villa-nova" />
    </a>
  );
}

