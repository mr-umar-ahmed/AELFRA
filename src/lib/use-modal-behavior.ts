"use client";

import { useEffect } from "react";
import { useLenis } from "@/components/smooth-scroll-provider";

/**
 * Shared production behavior for overlay dialogs:
 * - Escape closes the dialog
 * - Lenis (and therefore the page) stops scrolling while it is open
 */
export function useModalBehavior(isOpen: boolean, onClose: () => void) {
  const lenis = useLenis();

  useEffect(() => {
    if (!isOpen) return;

    lenis?.stop();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      lenis?.start();
    };
  }, [isOpen, onClose, lenis]);
}
