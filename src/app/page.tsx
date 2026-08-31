"use client";

import { useState } from "react";
import { NavBar } from "@/components/nav-bar";
import { HeroSection } from "@/components/hero/hero-section";
import { CrisisSection } from "@/components/crisis/crisis-section";
import { ModulesSection } from "@/components/modules/modules-section";
import { ConvergenceSection } from "@/components/convergence/convergence-section";
import { ArchitectureMatrixSection } from "@/components/matrix/architecture-matrix-section";
import { FooterSection } from "@/components/footer/footer-section";
import { EngineModal, type EngineType } from "@/components/engine-modal";
import { AccessModal } from "@/components/access-modal";
import { TerminalModal } from "@/components/terminal-modal";
import { CustomCursor } from "@/components/cursor";

export default function Home() {
  const [isAccessModalOpen, setIsAccessModalOpen] = useState(false);
  const [isTerminalModalOpen, setIsTerminalModalOpen] = useState(false);
  const [activeEngineModal, setActiveEngineModal] = useState<EngineType | null>(null);

  return (
    <>
      <CustomCursor />
      <NavBar
        onOpenAccessModal={() => setIsAccessModalOpen(true)}
        onOpenTerminalModal={() => setIsTerminalModalOpen(true)}
      />
      <main className="relative bg-abyssal">
        <HeroSection />
        <CrisisSection />
        <ConvergenceSection />
        <ModulesSection onLaunchEngine={(type) => setActiveEngineModal(type)} />
        <ArchitectureMatrixSection />
        <FooterSection onOpenAccessModal={() => setIsAccessModalOpen(true)} />
      </main>
      <AccessModal
        isOpen={isAccessModalOpen}
        onClose={() => setIsAccessModalOpen(false)}
      />
      <TerminalModal
        isOpen={isTerminalModalOpen}
        onClose={() => setIsTerminalModalOpen(false)}
      />
      <EngineModal
        isOpen={activeEngineModal !== null}
        engineType={activeEngineModal ?? "ebpf"}
        onClose={() => setActiveEngineModal(null)}
      />
    </>
  );
}
