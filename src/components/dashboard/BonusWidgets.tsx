"use client";

import React from "react";
import { CheckCircle2, Circle, Compass, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useFounderLens } from "@/context/FounderLensContext";
import { cn } from "@/lib/utils";

import { computeThesisFit } from "@/lib/healthEngine";

export function MilestoneSprintWidget({
  controls,
}: {
  controls?: React.ReactNode;
}) {
  const { roadmap, toggleRoadmapMilestone, setActiveTab } = useFounderLens();
  const sprintItems = roadmap.slice(0, 4);
  const doneCount = sprintItems.filter((m) => m.completed).length;

  return (
    <div className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.08] text-emerald-400">
            <Compass className="h-4 w-4" />
          </div>
          <h2 className="text-[15px] font-semibold text-slate-100">Active sprint focus</h2>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="emerald">
            {doneCount}/{sprintItems.length} DONE
          </Badge>
          {controls}
        </div>
      </div>

      {sprintItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 p-4 text-center">
          <p className="text-xs text-slate-400">No 30-day milestones added yet.</p>
          <button
            type="button"
            onClick={() => setActiveTab("roadmap")}
            className="mt-2 text-xs font-medium text-cyan-300 hover:text-cyan-200"
          >
            Add your first milestone →
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {sprintItems.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => toggleRoadmapMilestone(m.id)}
              className="w-full rounded-xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.05] px-3 py-2.5 flex items-center justify-between gap-3 text-left transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {m.completed ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-500 shrink-0" />
                )}
                <span
                  className={cn(
                    "text-xs truncate",
                    m.completed ? "line-through text-slate-500" : "text-slate-200 font-medium"
                  )}
                >
                  {m.title}
                </span>
              </div>
              <span className="text-[10px] font-mono text-cyan-300 shrink-0">
                +{m.impactPoints} pts
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function RunwaySnapshotWidget({
  controls,
}: {
  controls?: React.ReactNode;
}) {
  const { profile, investorTrends, compositeScore } = useFounderLens();
  const thesisFit = computeThesisFit(investorTrends, compositeScore);
  const priceLabel = profile.initialPricing?.trim()
    ? profile.initialPricing.split(" ")[0]
    : "TBD";

  return (
    <div className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.08] text-amber-400">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <h2 className="text-[15px] font-semibold text-slate-100">Pre-seed readiness</h2>
        </div>
        {controls}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="rounded-xl border border-white/[0.07] bg-slate-950/60 p-3">
          <p className="text-[10px] font-mono uppercase text-slate-400">Thesis fit</p>
          <p className="mt-1 text-xl font-bold text-emerald-300">{thesisFit}%</p>
          <p className="text-[11px] text-slate-400">
            {investorTrends.length > 0
              ? `${investorTrends.length} tracked sectors`
              : "Complete onboarding to calibrate"}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-slate-950/60 p-3">
          <p className="text-[10px] font-mono uppercase text-slate-400">Target price</p>
          <p className="mt-1 text-xl font-bold text-cyan-300 truncate">{priceLabel}</p>
          <p className="text-[11px] text-slate-400 truncate">{profile.businessModel}</p>
        </div>
      </div>

      <p className="text-xs text-slate-400 leading-relaxed">
        Stage: <span className="text-slate-200 font-medium">{profile.maturityStage}</span> · Cadence:{" "}
        <span className="text-slate-200 font-medium">{profile.weeklyHours}/wk</span>
      </p>
    </div>
  );
}
