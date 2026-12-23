"use client";

import React from "react";
import { Activity, Clock, Lock, SlidersHorizontal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PersonaWorkspaceCore } from "@/components/personas/PersonaWorkspaceCore";
import { useFounderLens } from "@/context/FounderLensContext";
import { PersonaId } from "@/types/founderlens";
import { cn } from "@/lib/utils";

const PERSONA_ORDER: PersonaId[] = ["boss", "intern", "assistant", "customer"];

export function AiTeamTabView() {
  const {
    personas,
    activePersonaId,
    setActivePersonaId,
    setPersonaSettingsId,
  } = useFounderLens();

  const activePersona = personas[activePersonaId];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-400">
            MULTI-PERSONA OPERATING TEAM
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
            Your 4-persona AI co-pilot team
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Collaborate across strategic, execution, operational, and customer viewpoints — with tunable JSON parameters and locked role integrity.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setPersonaSettingsId(activePersonaId)}
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
          Tune {activePersona.displayName} JSON
        </Button>
      </div>

      {/* 3-Column Sense-Inspired Workspace: Roster | Live Chat + Module | Activity & JSON */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Roster */}
        <div className="xl:col-span-3 space-y-2.5">
          {PERSONA_ORDER.map((pid) => {
            const p = personas[pid];
            const selected = pid === activePersonaId;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => setActivePersonaId(pid)}
                className={cn(
                  "w-full rounded-2xl border p-4 text-left transition-all",
                  selected
                    ? "glass-elevated border-cyan-400/45 shadow-[0_0_24px_-12px_rgba(0,208,226,0.45)]"
                    : "glass-surface border-white/[0.08] hover:border-white/20"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={cn("h-8 w-8 rounded-full shrink-0", p.orbClass)} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-100 truncate">
                        {p.displayName}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {p.lockedRole}
                      </p>
                    </div>
                  </div>
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                </div>
                <p className="mt-2.5 text-[11px] text-slate-400 leading-relaxed">
                  {p.toneSummary}
                </p>
                <div className="mt-3 flex items-center gap-2 text-[10px] font-mono text-slate-500">
                  <span>strict {p.parameters.strictness.toFixed(2)}</span>
                  <span>·</span>
                  <span>empathy {p.parameters.emotional_weight.toFixed(2)}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Center Live Chat & Signature Module */}
        <Card className="xl:col-span-6 p-5 h-[660px] flex flex-col">
          <PersonaWorkspaceCore personaId={activePersonaId} />
        </Card>

        {/* Right Activity Log & Live JSON Calibration Summary */}
        <div className="xl:col-span-3 space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3.5">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-100">
                <Activity className="h-4 w-4 text-cyan-400" />
                Activity log
              </span>
              <Badge variant="secondary">{activePersona.activityLog.length}</Badge>
            </div>
            <div className="space-y-3">
              {activePersona.activityLog.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                >
                  <p className="text-xs text-slate-200 leading-snug">{item.action}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {item.timestamp}
                    </span>
                    <span
                      className={cn(
                        item.status === "live"
                          ? "text-emerald-400"
                          : item.status === "scheduled"
                          ? "text-amber-300"
                          : "text-cyan-300"
                      )}
                    >
                      {item.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                <Lock className="h-3.5 w-3.5 text-amber-400" />
                Active JSON profile
              </span>
              <button
                type="button"
                onClick={() => setPersonaSettingsId(activePersonaId)}
                className="text-[11px] font-mono text-cyan-300 hover:text-cyan-200"
              >
                Edit
              </button>
            </div>
            <pre className="rounded-xl border border-white/[0.06] bg-black/40 p-3 text-[10px] font-mono text-slate-300 overflow-x-auto leading-relaxed">
              {JSON.stringify(
                {
                  display_name: activePersona.displayName,
                  role_locked: activePersona.lockedRole,
                  emotional_weight: activePersona.parameters.emotional_weight,
                  strictness: activePersona.parameters.strictness,
                  feedback_history: activePersona.parameters.feedback_history,
                },
                null,
                2
              )}
            </pre>
          </Card>
        </div>
      </div>
    </div>
  );
}
