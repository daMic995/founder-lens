"use client";

import React from "react";
import { ExternalLink } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { PersonaWorkspaceCore } from "@/components/personas/PersonaWorkspaceCore";
import { useFounderLens } from "@/context/FounderLensContext";
import { PersonaId } from "@/types/founderlens";
import { cn } from "@/lib/utils";

const PERSONA_ORDER: PersonaId[] = ["boss", "intern", "assistant", "customer"];

export function AiTeamDrawer() {
  const {
    teamDrawerOpen,
    setTeamDrawerOpen,
    activePersonaId,
    setActivePersonaId,
    personas,
    setActiveTab,
  } = useFounderLens();

  return (
    <Sheet open={teamDrawerOpen} onOpenChange={setTeamDrawerOpen}>
      <SheetContent side="right" className="p-0 flex flex-col">
        {/* Drawer Header */}
        <div className="px-6 pt-5 pb-4 border-b border-white/[0.08]">
          <div className="flex items-center justify-between pr-9">
            <SheetHeader>
              <SheetTitle className="text-base">FounderLens AI Team</SheetTitle>
              <SheetDescription>4 distinct perspectives, one direction</SheetDescription>
            </SheetHeader>
            <button
              type="button"
              onClick={() => {
                setTeamDrawerOpen(false);
                setActiveTab("ai-team");
              }}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300 hover:text-cyan-300 transition-colors"
            >
              Full view
              <ExternalLink className="h-3 w-3" />
            </button>
          </div>

          {/* 4-Persona Pill Selector */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {PERSONA_ORDER.map((pid) => {
              const p = personas[pid];
              const active = activePersonaId === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => setActivePersonaId(pid)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all",
                    active
                      ? "border-cyan-400/50 bg-cyan-400/12 text-slate-50 shadow-sm"
                      : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]"
                  )}
                >
                  <span className={cn("h-3.5 w-3.5 rounded-full shrink-0", p.orbClass)} />
                  <span className="text-[11px] font-medium truncate">
                    {p.id === "assistant" && p.displayName === "Personal Assistant"
                      ? "Assistant"
                      : p.displayName.replace(/^The /, "")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Persona Chat & Module */}
        <div className="flex-1 min-h-0 px-6 py-4">
          <PersonaWorkspaceCore personaId={activePersonaId} compact />
        </div>
      </SheetContent>
    </Sheet>
  );
}
