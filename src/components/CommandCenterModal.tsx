"use client";

import React, { useMemo, useState } from "react";
import {
  Compass,
  CreditCard,
  KeyRound,
  LayoutGrid,
  Radio,
  Search,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useFounderLens } from "@/context/FounderLensContext";

export function CommandCenterModal() {
  const {
    commandOpen,
    setCommandOpen,
    setActiveTab,
    openPersonaChat,
    setOnboardingOpen,
    setSessionModalOpen,
    simulateNewSignal,
    personas,
  } = useFounderLens();

  const [query, setQuery] = useState("");

  const commands = useMemo(
    () => [
      {
        id: "overview",
        label: "Go to Overview Dashboard",
        group: "Navigation",
        icon: LayoutGrid,
        run: () => setActiveTab("overview"),
      },
      {
        id: "ai-team",
        label: "Open Multi-Persona AI Team Tab",
        group: "Navigation",
        icon: Users,
        run: () => setActiveTab("ai-team"),
      },
      {
        id: "signals",
        label: "Open Real-Time Signal Center",
        group: "Navigation",
        icon: Radio,
        run: () => setActiveTab("signals"),
      },
      {
        id: "roadmap",
        label: "Open 30-60-90 Execution Roadmap",
        group: "Navigation",
        icon: Compass,
        run: () => setActiveTab("roadmap"),
      },
      {
        id: "pricing",
        label: "Compare Freemium & Tiered Pricing",
        group: "Navigation",
        icon: CreditCard,
        run: () => setActiveTab("pricing"),
      },
      {
        id: "settings",
        label: "Open Workspace & Auth Settings",
        group: "Navigation",
        icon: Settings,
        run: () => setActiveTab("settings"),
      },
      {
        id: "ask-boss",
        label: `Ask ${personas.boss.displayName} (Investor Alignment)`,
        group: "AI Personas",
        icon: Sparkles,
        run: () => openPersonaChat("boss", true),
      },
      {
        id: "ask-intern",
        label: `Ask ${personas.intern.displayName} (Checklist & QA)`,
        group: "AI Personas",
        icon: Sparkles,
        run: () => openPersonaChat("intern", true),
      },
      {
        id: "ask-pa",
        label: `Ask ${personas.assistant.displayName} (Daily Briefing)`,
        group: "AI Personas",
        icon: Sparkles,
        run: () => openPersonaChat("assistant", true),
      },
      {
        id: "ask-customer",
        label: `Ask ${personas.customer.displayName} (Candid ICP Feedback)`,
        group: "AI Personas",
        icon: Sparkles,
        run: () => openPersonaChat("customer", true),
      },
      {
        id: "onboarding",
        label: "Launch Founder Profiling Wizard",
        group: "Actions",
        icon: Sparkles,
        run: () => setOnboardingOpen(true),
      },
      {
        id: "jwt",
        label: "Inspect JWT Session & Refresh Token",
        group: "Actions",
        icon: KeyRound,
        run: () => setSessionModalOpen(true),
      },
      {
        id: "sim-signal",
        label: "Simulate Live Proactive AI Signal",
        group: "Actions",
        icon: Radio,
        run: () => simulateNewSignal(),
      },
    ],
    [
      personas,
      setActiveTab,
      openPersonaChat,
      setOnboardingOpen,
      setSessionModalOpen,
      simulateNewSignal,
    ]
  );

  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.group.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
      <DialogContent className="max-w-lg p-0 overflow-hidden gap-0">
        <DialogTitle className="sr-only">Command Center</DialogTitle>
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.08]">
          <Search className="h-4 w-4 text-cyan-400 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a view, ask a persona, or run an action..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <kbd className="rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No matching commands found.
            </p>
          ) : (
            filtered.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => {
                    cmd.run();
                    setCommandOpen(false);
                    setQuery("");
                  }}
                  className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs text-slate-200 hover:bg-white/[0.07] transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-cyan-400" />
                    <span>{cmd.label}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{cmd.group}</span>
                </button>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
