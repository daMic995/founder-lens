"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BellRing,
  Flame,
  Radio,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFounderLens } from "@/context/FounderLensContext";
import { SignalAlert } from "@/types/founderlens";
import { cn } from "@/lib/utils";

export function SignalFeedWidget({
  controls,
}: {
  controls?: React.ReactNode;
}) {
  const {
    signals,
    unreadSignalsCount,
    personas,
    markSignalRead,
    simulateNewSignal,
    openPersonaChat,
    setActiveTab,
    bootstrappingAi,
  } = useFounderLens();

  const [filter, setFilter] = useState<"all" | SignalAlert["category"]>("all");

  const visibleSignals = signals
    .filter((s) => (filter === "all" ? true : s.category === filter))
    .slice(0, 4);

  const categoryIcon = (cat: SignalAlert["category"]) => {
    switch (cat) {
      case "investor":
        return <TrendingUp className="h-4 w-4 text-emerald-400" />;
      case "demand":
        return <Flame className="h-4 w-4 text-rose-400" />;
      case "market":
        return <Radio className="h-4 w-4 text-amber-400" />;
      default:
        return <Sparkles className="h-4 w-4 text-cyan-400" />;
    }
  };

  return (
    <div className="p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.08] text-amber-400">
            <BellRing className="h-4 w-4" />
          </div>
          <h2 className="text-[15px] font-semibold text-slate-100">Signal feed</h2>
          {unreadSignalsCount > 0 && (
            <Badge variant="amber">{unreadSignalsCount} NEW</Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.02] p-0.5 text-[11px]">
            {(
              [
                ["all", "All"],
                ["investor", "Investors"],
                ["demand", "Demand"],
                ["market", "Market"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFilter(val)}
                className={cn(
                  "rounded-full px-2.5 py-1 transition-colors",
                  filter === val
                    ? "bg-white/[0.12] text-slate-100 font-medium"
                    : "text-slate-400 hover:text-slate-200"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[11px]"
            onClick={simulateNewSignal}
          >
            <Radio className="h-3 w-3 text-cyan-400" />
            Simulate alert
          </Button>
          {controls}
        </div>
      </div>

      {/* Signal List */}
      {visibleSignals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-slate-950/40 p-6 text-center">
          <p className="text-xs font-semibold text-slate-200">
            {bootstrappingAi
              ? "Generating tailored signals with Gemini..."
              : "No signals in this feed yet"}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 max-w-md mx-auto">
            {bootstrappingAi
              ? "Your AI team is analyzing your startup thesis and market positioning."
              : "Complete founder calibration or chat with your AI team to populate live market, investor, and customer signals."}
          </p>
        </div>
      ) : (
      <div className="divide-y divide-white/[0.06]">
        {visibleSignals.map((sig) => {
          const persona = personas[sig.personaId];
          return (
            <button
              key={sig.id}
              type="button"
              onClick={() => {
                markSignalRead(sig.id);
                openPersonaChat(sig.personaId, true);
              }}
              className="w-full py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-4 text-left group hover:bg-white/[0.02] -mx-2 px-2 rounded-xl transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03]">
                  {categoryIcon(sig.category)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-100 group-hover:text-cyan-200 transition-colors">
                      {sig.title}
                    </span>
                    {sig.unread && (
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    )}
                    {sig.metricTag && (
                      <span className="text-[10px] font-mono rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-slate-300">
                        {sig.metricTag}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    {sig.summary}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 text-[11px] font-mono text-slate-500">
                    <span className={cn("h-2 w-2 rounded-full", persona.orbClass)} />
                    <span>{persona.displayName}</span>
                    <span>·</span>
                    <span>{sig.timestamp}</span>
                  </div>
                </div>
              </div>

              <span className="shrink-0 self-center text-slate-500 group-hover:text-cyan-300 transition-colors">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          );
        })}
      </div>
      )}

      <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
        <span className="text-slate-500">
          Click any signal to open the responsible AI persona thread.
        </span>
        <button
          type="button"
          onClick={() => setActiveTab("signals")}
          className="text-cyan-300 hover:text-cyan-200 font-medium inline-flex items-center gap-1"
        >
          View all signals
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
