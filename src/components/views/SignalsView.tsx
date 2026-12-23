"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCheck,
  Flame,
  Radio,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFounderLens } from "@/context/FounderLensContext";
import { SignalAlert } from "@/types/founderlens";
import { cn } from "@/lib/utils";

export function SignalsView() {
  const {
    signals,
    unreadSignalsCount,
    personas,
    markSignalRead,
    markAllSignalsRead,
    simulateNewSignal,
    openPersonaChat,
  } = useFounderLens();

  const [category, setCategory] = useState<"all" | SignalAlert["category"]>("all");
  const [query, setQuery] = useState("");

  const filtered = signals.filter((s) => {
    const matchCat = category === "all" || s.category === category;
    const matchQuery =
      !query.trim() ||
      s.title.toLowerCase().includes(query.toLowerCase()) ||
      s.summary.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-amber-400">
            REAL-TIME SIGNAL CENTER
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
            Market, investor &amp; customer signals
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Proactive alerts surfaced by your AI team so you react to real demand instead of noise.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={markAllSignalsRead} disabled={unreadSignalsCount === 0}>
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </Button>
          <Button size="sm" onClick={simulateNewSignal}>
            <Radio className="h-3.5 w-3.5" />
            Simulate live signal
          </Button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1.5">
          {(
            [
              ["all", "All signals"],
              ["investor", "Investor trends"],
              ["demand", "Customer demand"],
              ["market", "Market shifts"],
              ["ops", "Ops & briefs"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                category === id
                  ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                  : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-slate-200"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter alerts..."
            className="pl-9 h-9 text-xs"
          />
        </div>
      </div>

      {/* Feed Cards */}
      <div className="grid grid-cols-1 gap-3">
        {filtered.map((sig) => {
          const persona = personas[sig.personaId];
          return (
            <Card
              key={sig.id}
              className={cn(
                "p-5 transition-all hover:border-white/20",
                sig.unread && "border-amber-400/25"
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-2xl border border-white/[0.08] bg-white/[0.04] flex items-center justify-center shrink-0">
                    {sig.category === "investor" ? (
                      <TrendingUp className="h-4 w-4 text-emerald-400" />
                    ) : sig.category === "demand" ? (
                      <Flame className="h-4 w-4 text-rose-400" />
                    ) : sig.category === "market" ? (
                      <Radio className="h-4 w-4 text-amber-400" />
                    ) : (
                      <Sparkles className="h-4 w-4 text-cyan-400" />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-100">{sig.title}</h3>
                      {sig.unread && <Badge variant="amber">NEW</Badge>}
                      {sig.metricTag && <Badge variant="secondary">{sig.metricTag}</Badge>}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-300 leading-relaxed max-w-2xl">
                      {sig.summary}
                    </p>
                    <div className="mt-2 flex items-center gap-2 text-[11px] font-mono text-slate-500">
                      <span className={cn("h-2 w-2 rounded-full", persona.orbClass)} />
                      <span>{persona.displayName}</span>
                      <span>·</span>
                      <span>{sig.timestamp}</span>
                    </div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 self-start sm:self-center"
                  onClick={() => {
                    markSignalRead(sig.id);
                    openPersonaChat(sig.personaId, true);
                  }}
                >
                  Discuss with {persona.displayName.replace(/^The /, "")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
