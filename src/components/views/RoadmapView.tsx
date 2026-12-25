"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, Plus, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFounderLens } from "@/context/FounderLensContext";
import { RoadmapMilestone } from "@/types/founderlens";
import { cn } from "@/lib/utils";

const PHASES: RoadmapMilestone["phase"][] = ["Now (30d)", "Next (60d)", "Later (90d)"];

export function RoadmapView() {
  const {
    roadmap,
    toggleRoadmapMilestone,
    addRoadmapMilestone,
    compositeScore,
    health,
  } = useFounderLens();

  const [title, setTitle] = useState("");
  const [phase, setPhase] = useState<RoadmapMilestone["phase"]>("Now (30d)");

  const completed = roadmap.filter((m) => m.completed).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addRoadmapMilestone(title, phase);
    setTitle("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-emerald-400">
            30 · 60 · 90 EXECUTION ROADMAP
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
            Milestones linked to startup health
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Completing milestones dynamically recalculates your Milestone Progress ({health.milestoneProgress}%) and overall Startup Health Score ({compositeScore}).
          </p>
        </div>

        <Badge variant="emerald" className="self-start sm:self-auto px-3 py-1">
          <Sparkles className="h-3.5 w-3.5" />
          {completed} / {roadmap.length} MILESTONES COMPLETE
        </Badge>
      </div>

      {/* Add milestone bar */}
      <Card className="p-4">
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a concrete milestone (e.g., Ship Stripe checkout for Founder Pro)..."
            className="flex-1"
          />
          <Select value={phase} onValueChange={(v) => setPhase(v as RoadmapMilestone["phase"])}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PHASES.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="submit" className="shrink-0">
            <Plus className="h-4 w-4" />
            Add milestone
          </Button>
        </form>
      </Card>

      {/* 3-Column Horizon Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {PHASES.map((p) => {
          const items = roadmap.filter((m) => m.phase === p);
          return (
            <Card key={p} className="p-5 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/[0.07]">
                <h2 className="text-sm font-semibold text-slate-100">{p}</h2>
                <span className="text-xs font-mono text-slate-400">{items.length}</span>
              </div>

              {items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/[0.1] p-4 text-center">
                  <p className="text-xs text-slate-400">No milestones in {p} yet.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleRoadmapMilestone(item.id)}
                      className={cn(
                        "w-full rounded-2xl border p-3.5 text-left transition-all",
                        item.completed
                          ? "border-emerald-400/25 bg-emerald-400/[0.05]"
                          : "border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05]"
                      )}
                    >
                      <div className="flex items-start gap-2.5">
                        {item.completed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "text-xs font-medium leading-snug",
                              item.completed ? "line-through text-slate-400" : "text-slate-100"
                            )}
                          >
                            {item.title}
                          </p>
                          <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-500">
                            <span>{item.owner}</span>
                            <span className="text-cyan-300">+{item.impactPoints} health</span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
