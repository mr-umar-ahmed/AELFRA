"use client";

import { useEffect, useRef } from "react";

/**
 * Awwwards-style magnetic cursor: a solid dot that tracks the pointer 1:1
 * and a trailing ring that eases behind it, expanding with a label over any
 * element carrying a `data-cursor` attribute.
 *
 * Written imperatively (refs + one persistent RAF, zero per-frame React
 * state) so it costs nothing on the React tree. Activates only on
 * fine-pointer devices and hides the native cursor while mounted.
 */
export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!finePointer || !root || !dot || !ring || !label) return;

    document.documentElement.classList.add("has-custom-cursor");
    root.style.display = "block";

    const pos = { x: -100, y: -100 };
    const trail = { x: -100, y: -100 };
    let visible = false;
    let hovered = false;
    let hoverText = "";

    function applyHoverState() {
      if (!ring || !label) return;
      ring.style.width = hovered ? "64px" : "40px";
      ring.style.height = hovered ? "64px" : "40px";
      ring.style.opacity = visible ? (hovered ? "1" : "0.6") : "0";
      ring.style.borderColor = hovered
        ? "var(--color-villa-nova)"
        : "rgba(166, 180, 158, 0.6)";
      ring.style.background = hovered
        ? "rgba(78, 99, 94, 0.4)"
        : "rgba(78, 99, 94, 0.2)";
      label.textContent = hoverText;
    }

    function onMouseMove(e: MouseEvent) {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        trail.x = pos.x;
        trail.y = pos.y;
        if (dot) dot.style.opacity = "1";
      }

      const target = e.target as HTMLElement | null;
      const tagged = target?.closest?.("[data-cursor]") as HTMLElement | null;
      const interactive =
        tagged ?? target?.closest?.("button, a, input, [role='button']");

      const nextHovered = Boolean(interactive);
      const nextText = tagged?.getAttribute("data-cursor") ?? "";
      if (nextHovered !== hovered || nextText !== hoverText) {
        hovered = nextHovered;
        hoverText = nextText;
        applyHoverState();
      }
    }

    function onMouseLeave() {
      visible = false;
      if (dot) dot.style.opacity = "0";
      if (ring) ring.style.opacity = "0";
    }

    function onMouseDown() {
      if (ring) ring.style.transform = "translate(-50%, -50%) scale(0.85)";
    }
    function onMouseUp() {
      if (ring) ring.style.transform = "translate(-50%, -50%) scale(1)";
    }

    let raf = 0;
    function render() {
      raf = requestAnimationFrame(render);
      const ease = reduced ? 1 : 0.18;
      trail.x += (pos.x - trail.x) * ease;
      trail.y += (pos.y - trail.y) * ease;
      if (dot) {
        dot.style.left = `${pos.x}px`;
        dot.style.top = `${pos.y}px`;
      }
      if (ring) {
        ring.style.left = `${trail.x}px`;
        ring.style.top = `${trail.y}px`;
      }
    }
    raf = requestAnimationFrame(render);

    applyHoverState();
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.documentElement.addEventListener("mouseleave", onMouseLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[120] hidden overflow-hidden"
    >
      {/* Primary dot — 1:1 with the pointer */}
      <div
        ref={dotRef}
        className="fixed h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-villa-nova opacity-0 shadow-[0_0_10px_#E2E0C8]"
        style={{ left: "-100px", top: "-100px" }}
      />

      {/* Trailing ring + contextual label */}
      <div
        ref={ringRef}
        className="fixed flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-[2px] transition-[width,height,opacity,background,border-color,transform] duration-300"
        style={{
          left: "-100px",
          top: "-100px",
          width: "40px",
          height: "40px",
          opacity: 0,
          borderColor: "rgba(166, 180, 158, 0.6)",
          background: "rgba(78, 99, 94, 0.2)",
        }}
      >
        <span
          ref={labelRef}
          className="px-1 text-center font-mono text-[9px] font-bold uppercase tracking-wider text-villa-nova"
        />
      </div>
    </div>
  );
}
