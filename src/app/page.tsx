import React from "react";
import { FounderLensProvider } from "@/context/FounderLensContext";
import { AppShell } from "@/components/AppShell";

export default function HomePage() {
  return (
    <FounderLensProvider>
      <AppShell />
    </FounderLensProvider>
  );
}
