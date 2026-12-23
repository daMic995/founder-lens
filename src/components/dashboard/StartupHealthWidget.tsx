"use client";

import React, { useState } from "react";
import { Activity, SlidersHorizontal, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { useFounderLens } from "@/context/FounderLensContext";
import { cn } from "@/lib/utils";

export function StartupHealthWidget({
  controls,
}: {
  controls?: React.ReactNode;
}) {
  const { health, compositeScore, updateHealthMetric } = useFounderLens();
  const [simulateMode, setSimulateMode] = useState(false);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (compositeScore / 100) * circumference;

  const statusMeta =
    compositeScore >= 80
      ? { label: "STRONG", textClass: "text-emerald-400", stroke: "#34D399" }
      : compositeScore >= 65
      ? { label: "BUILDING", textClass: "text-cyan-400", stroke: "#00D0E2" }
      : { label: "AT RISK", textClass: "text-amber-400", stroke: "#FBBF24" };

  const bars: {
    key: "marketViability" | "technicalReadiness" | "milestoneProgress";
    label: string;
    value: number;
    barClass: string;
    dotClass: string;
  }[] = [
    {
      key: "marketViability",
      label: "Market viability",
      value: health.marketViability,
      barClass: "bg-gradient-to-r from-emerald-500 to-emerald-300",
      dotClass: "bg-emerald-400",
    },
    {
      key: "technicalReadiness",
      label: "Technical readiness",
      value: health.technicalReadiness,
      barClass: "bg-gradient-to-r from-cyan-500 to-cyan-300",
      dotClass: "bg-cyan-400",
    },
    {
      key: "milestoneProgress",
      label: "Milestone progress",
      value: health.milestoneProgress,
      barClass: "bg-gradient-to-r from-amber-500 to-amber-300",
      dotClass: "bg-amber-400",
    },
  ];

  return (
    <div className="p-5 sm:p-6">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.08] text-emerald-400">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-slate-100">Startup health</h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSimulateMode((s) => !s)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
              simulateMode
                ? "border-cyan-400/40 bg-cyan-400/15 text-cyan-200"
                : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200"
            )}
          >
            <SlidersHorizontal className="h-3 w-3" />
            {simulateMode ? "Done simulating" : "Simulate"}
          </button>
          <Badge variant="emerald">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            LIVE
          </Badge>
          {controls}
        </div>
      </div>

      {/* Main Gauge + Sub-scores */}
      <div className="flex flex-col md:flex-row items-center gap-7">
        {/* Circular Progress Gauge */}
        <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
          <svg className="h-36 w-36 -rotate-90" viewBox="0 0 140 140" aria-label={`Startup Health Score ${compositeScore}`}>
            <defs>
              <linearGradient id="healthGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={statusMeta.stroke} />
                <stop offset="100%" stopColor="#00D0E2" />
              </linearGradient>
            </defs>
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="rgba(148, 163, 184, 0.14)"
              strokeWidth="12"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="url(#healthGaugeGrad)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500 ease-out"
              style={{ filter: "drop-shadow(0 0 10px rgba(52, 211, 153, 0.35))" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-4xl font-bold tracking-tight text-slate-50 leading-none">
              {compositeScore}
            </span>
            <span className={cn("mt-1.5 text-[10px] font-mono font-semibold tracking-[0.16em]", statusMeta.textClass)}>
              {statusMeta.label}
            </span>
          </div>
        </div>

        {/* Sub-score Progress Bars */}
        <div className="flex-1 w-full space-y-4">
          {bars.map((bar) => (
            <div key={bar.key} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium flex items-center gap-2">
                  <span className={cn("h-1.5 w-1.5 rounded-full", bar.dotClass)} />
                  {bar.label}
                </span>
                <span className="font-mono font-semibold text-slate-100">{bar.value}%</span>
              </div>

              {simulateMode ? (
                <div className="py-1">
                  <Slider
                    value={[bar.value]}
                    onValueChange={([val]) => updateHealthMetric(bar.key, val)}
                    min={15}
                    max={100}
                    step={1}
                  />
                </div>
              ) : (
                <div className="h-2 w-full rounded-full bg-white/[0.07] overflow-hidden">
                  <div
                    className={cn("h-full rounded-full transition-all duration-500", bar.barClass)}
                    style={{ width: `${bar.value}%` }}
                  />
                </div>
              )}
            </div>
          ))}

          <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-emerald-300/90 font-medium">
              <TrendingUp className="h-3.5 w-3.5" />
              Up {health.weeklyDelta} points since last week
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              Weighted: 40% Market · 30% Tech · 30% Milestones
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
