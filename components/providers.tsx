"use client";

import type { ReactNode } from "react";
import { PwaRegister } from "@/components/pwa-register";
import { StudyProvider } from "@/components/study-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <StudyProvider>
      <PwaRegister />
      {children}
    </StudyProvider>
  );
}
